(() => {
  // =====================================================================
  //  CẤU HÌNH FIREBASE REALTIME DATABASE
  //  Dán thông tin dự án của bạn vào đây (xem hướng dẫn trong README.txt).
  //  Để TRỐNG thì bảng xếp hạng chạy ở chế độ cục bộ (chỉ lưu trên trình
  //  duyệt này, dùng để thử) — chưa phải bảng xếp hạng chung cho mọi người.
  // =====================================================================
  const FIREBASE_CONFIG = {
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    appId: ""
  };
  const FIREBASE_VERSION = "10.14.1";

  const MODES = [
    { id: "speedrun", title: "Đua Tốc Độ 1 → 36", metric: "time", accent: "#38bdf8", unit: "THỜI GIAN" },
    { id: "survival", title: "Sinh Tồn Hạt Nhân", metric: "score", accent: "#f59e0b", unit: "ĐIỂM" },
    { id: "orbital", title: "Phòng Thủ Quỹ Đạo", metric: "score", accent: "#14b8a6", unit: "ĐIỂM" },
    { id: "gravity", title: "Băng Chuyền Hố Đen", metric: "score", accent: "#8b5cf6", unit: "ĐIỂM" }
  ];
  const TOP_N = 10;
  const MAX_TIME_MS = 180_000;

  const NAME_STORAGE = "krypton180_player_name";
  const OWNED_STORAGE = "krypton180_owned_names"; // { khoá: tên hiển thị } đã đăng ký từ trình duyệt này

  const MSG = {
    taken: "Tên này đã có người sử dụng. Vui lòng thử lại với một tên khác.",
    invalid: "Tên cần 2–16 ký tự, chỉ gồm chữ cái, số, dấu cách, “_”, “-” hoặc “.”.",
    network: "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại."
  };

  const $ = (id) => document.getElementById(id);

  // ---------- Tiện ích ----------
  // Khoá so sánh trùng tên: bỏ dấu, không phân biệt hoa/thường, bỏ ký tự đặc biệt.
  function nameKey(name) {
    return name
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/đ/g, "d")
      .replace(/[^a-z0-9]/g, "");
  }

  function cleanName(raw) {
    return raw.replace(/\s+/g, " ").trim();
  }

  function validateName(name) {
    if (name.length < 2 || name.length > 16) return false;
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _.\-]*$/u.test(name)) return false;
    return nameKey(name).length >= 2;
  }

  function formatTime(ms) {
    const totalCs = Math.floor(Math.max(0, ms) / 10);
    const cs = totalCs % 100;
    const totalSec = Math.floor(totalCs / 100);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  }

  function isBetter(modeId, a, b) {
    return modeId === "speedrun" ? a.timeMs < b.timeMs : a.score > b.score;
  }

  function sortTop(modeId, entries) {
    return entries
      .filter((e) => e && typeof e.name === "string")
      .sort((a, b) => {
        if (modeId === "speedrun") return a.timeMs - b.timeMs || a.ts - b.ts;
        return b.score - a.score || a.ts - b.ts;
      })
      .slice(0, TOP_N);
  }

  function lsGet(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch { return fallback; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* bỏ qua */ }
  }
  function readJSON(key) {
    try { return JSON.parse(lsGet(key, "{}")) || {}; } catch { return {}; }
  }

  // ---------- Backend cục bộ (dự phòng / chạy thử) ----------
  function createLocalBackend() {
    const PLAYERS = "krypton180_lb_players";
    const scoresKey = (m) => `krypton180_lb_scores_${m}`;
    const listeners = new Set();
    const notify = () => listeners.forEach((fn) => fn());
    // Đồng bộ giữa các tab cùng trình duyệt
    window.addEventListener("storage", (e) => {
      if (e.key && e.key.startsWith("krypton180_lb_")) notify();
    });

    return {
      kind: "local",
      async claim(key, name) {
        const players = readJSON(PLAYERS);
        if (players[key]) return false;
        players[key] = { name, ts: Date.now() };
        lsSet(PLAYERS, JSON.stringify(players));
        return true;
      },
      async put(modeId, key, entry) {
        const all = readJSON(scoresKey(modeId));
        if (all[key] && !isBetter(modeId, entry, all[key])) return false;
        all[key] = entry;
        lsSet(scoresKey(modeId), JSON.stringify(all));
        notify();
        return true;
      },
      listen(modeId, cb) {
        const run = () => cb(Object.values(readJSON(scoresKey(modeId))));
        listeners.add(run);
        run();
        return () => listeners.delete(run);
      }
    };
  }

  // ---------- Backend Firebase (thời gian thực, dùng chung) ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Không tải được ${src}`));
      document.head.appendChild(s);
    });
  }

  async function createFirebaseBackend() {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/`;
    await loadScript(base + "firebase-app-compat.js");
    await loadScript(base + "firebase-database-compat.js");
    firebase.initializeApp(FIREBASE_CONFIG);
    const db = firebase.database();

    return {
      kind: "firebase",
      // Đăng ký tên nguyên tử: nếu khoá đã tồn tại thì trả về false.
      async claim(key, name) {
        try {
          const res = await db.ref(`players/${key}`).transaction((cur) => (cur ? undefined : { name, ts: Date.now() }));
          return res.committed;
        } catch (err) {
          if (err && err.code === "PERMISSION_DENIED") return false; // rules chặn ghi đè = tên đã có người dùng
          throw err;
        }
      },
      async put(modeId, key, entry) {
        const res = await db.ref(`scores/${modeId}/${key}`).transaction((cur) =>
          !cur || isBetter(modeId, entry, cur) ? entry : undefined
        );
        return res.committed;
      },
      listen(modeId, cb) {
        const ref = db.ref(`scores/${modeId}`);
        const query = modeId === "speedrun"
          ? ref.orderByChild("timeMs").limitToFirst(TOP_N)
          : ref.orderByChild("score").limitToLast(TOP_N);
        const onValue = (snap) => {
          const arr = [];
          snap.forEach((child) => { arr.push(child.val()); }); // KHÔNG return giá trị (return truthy sẽ dừng vòng lặp)
          cb(arr);
        };
        query.on("value", onValue, () => cb(null));
        return () => query.off("value", onValue);
      }
    };
  }

  const useFirebase = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL);
  const backendReady = (async () => {
    if (!useFirebase) return createLocalBackend();
    try {
      return await createFirebaseBackend();
    } catch (err) {
      console.warn("[Leaderboard] Không kết nối được Firebase, chuyển sang chế độ cục bộ.", err);
      return createLocalBackend();
    }
  })();

  // ---------- Người chơi ----------
  function getName() { return lsGet(NAME_STORAGE, ""); }
  function hasPlayer() { return Boolean(getName()); }

  const ui = {
    chip: $("playerChip"),
    chipName: $("playerChipName"),
    modal: $("nameModal"),
    backdrop: $("nameBackdrop"),
    form: $("nameForm"),
    input: $("nameInput"),
    error: $("nameError"),
    submit: $("nameSubmit"),
    cancel: $("nameCancel"),
    grid: $("lbGrid"),
    status: $("lbStatus"),
    saveStatus: $("lbSaveStatus")
  };

  function syncChip() {
    const name = getName();
    ui.chipName.textContent = name ? name : "Nhập tên";
    ui.chip.title = name ? "Đổi tên người chơi" : "Nhập tên để lên bảng xếp hạng";
  }

  let pendingResolve = null;

  function openNameModal() {
    return new Promise((resolve) => {
      if (pendingResolve) pendingResolve(false);
      pendingResolve = resolve;
      ui.error.textContent = "";
      ui.input.value = "";
      ui.submit.disabled = false;
      ui.modal.hidden = false;
      setTimeout(() => ui.input.focus(), 30);
    });
  }

  function closeNameModal(result) {
    ui.modal.hidden = true;
    if (pendingResolve) {
      const r = pendingResolve;
      pendingResolve = null;
      r(result);
    }
  }

  function showNameError(msg) {
    ui.error.textContent = msg;
    ui.input.classList.remove("shake");
    void ui.input.offsetWidth; // chạy lại animation
    ui.input.classList.add("shake");
    ui.input.focus();
  }

  ui.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (ui.submit.disabled) return;
    const name = cleanName(ui.input.value);
    if (!validateName(name)) return showNameError(MSG.invalid);

    const key = nameKey(name);
    const owned = readJSON(OWNED_STORAGE);
    ui.submit.disabled = true;
    ui.error.textContent = "";
    try {
      let finalName = owned[key]; // tên do chính trình duyệt này đã đăng ký trước đó
      if (!finalName) {
        const backend = await backendReady;
        const ok = await backend.claim(key, name);
        if (!ok) {
          ui.submit.disabled = false;
          return showNameError(MSG.taken);
        }
        owned[key] = name;
        lsSet(OWNED_STORAGE, JSON.stringify(owned));
        finalName = name;
      }
      lsSet(NAME_STORAGE, finalName);
      syncChip();
      renderAll();
      closeNameModal(true);
    } catch (err) {
      console.warn("[Leaderboard] claim error", err);
      ui.submit.disabled = false;
      showNameError(MSG.network);
    }
  });

  ui.cancel.addEventListener("click", () => closeNameModal(false));
  ui.backdrop.addEventListener("click", () => closeNameModal(false));
  window.addEventListener("keydown", (e) => {
    if (!ui.modal.hidden && e.key === "Escape") closeNameModal(false);
  });
  ui.chip.addEventListener("click", () => {
    if ($("screenPlay").classList.contains("active")) return; // không đổi tên giữa lượt chơi
    openNameModal();
  });

  // ---------- Gửi điểm ----------
  async function submit(modeId, { score, timeMs, completed }) {
    const mode = MODES.find((m) => m.id === modeId);
    const say = (t) => { ui.saveStatus.textContent = t; };
    const name = getName();
    if (!mode || !name) return say("");

    if (mode.metric === "time" && !completed) {
      return say("Cần hoàn thành đủ 36 nguyên tố để ghi tên lên bảng xếp hạng.");
    }
    if (!(score > 0)) return say("Chưa có điểm để ghi nhận lên bảng xếp hạng.");

    say("Đang lưu kết quả lên bảng xếp hạng…");
    try {
      const backend = await backendReady;
      const entry = { name, score: Math.round(score), ts: Date.now() };
      if (mode.metric === "time") entry.timeMs = Math.min(MAX_TIME_MS, Math.max(1, Math.round(timeMs)));
      const saved = await backend.put(modeId, nameKey(name), entry);
      say(saved
        ? "Đã cập nhật thành tích mới của bạn lên bảng xếp hạng."
        : "Kết quả chưa vượt thành tích tốt nhất của bạn trên bảng xếp hạng.");
    } catch (err) {
      console.warn("[Leaderboard] put error", err);
      say("Không thể lưu lên bảng xếp hạng lúc này. Vui lòng kiểm tra mạng.");
    }
  }

  // ---------- Hiển thị 4 bảng Top 10 ----------
  const latest = {}; // modeId -> mảng đã sắp xếp (hoặc null nếu lỗi)
  const lists = {};

  function buildGrid() {
    MODES.forEach((m, idx) => {
      const card = document.createElement("article");
      card.className = "lb-card";
      card.style.setProperty("--accent", m.accent);
      card.innerHTML = `
        <div class="lb-card-head">
          <span class="lb-card-id">0${idx + 1} // TOP ${TOP_N}</span>
          <span class="lb-card-unit">${m.unit}</span>
        </div>
        <h4></h4>
        <ol class="lb-list"></ol>`;
      card.querySelector("h4").textContent = m.title;
      lists[m.id] = card.querySelector(".lb-list");
      ui.grid.appendChild(card);
    });
  }

  function renderMode(mode) {
    const ol = lists[mode.id];
    const entries = latest[mode.id];
    const meKey = hasPlayer() ? nameKey(getName()) : null;
    ol.innerHTML = "";

    for (let i = 0; i < TOP_N; i++) {
      const e = entries && entries[i];
      const li = document.createElement("li");
      li.className = "lb-row" + (e ? "" : " empty") + (e && meKey && nameKey(e.name) === meKey ? " me" : "");
      const rk = document.createElement("span");
      rk.className = `lb-rank r${i + 1}`;
      rk.textContent = String(i + 1);
      const nm = document.createElement("span");
      nm.className = "lb-name";
      const val = document.createElement("span");
      val.className = "lb-val";
      if (e) {
        nm.textContent = e.name;
        val.textContent = mode.metric === "time" ? formatTime(e.timeMs) : Number(e.score).toLocaleString("vi-VN");
      } else {
        nm.textContent = i === 0 ? (entries ? "Chưa có ai — hãy là người đầu tiên!" : "Đang tải…") : "—";
        val.textContent = "";
      }
      li.append(rk, nm, val);
      ol.appendChild(li);
    }
  }

  function renderAll() { MODES.forEach(renderMode); }

  async function startListening() {
    const backend = await backendReady;
    if (backend.kind === "firebase") {
      ui.status.textContent = "TRỰC TIẾP • CẬP NHẬT THỜI GIAN THỰC";
      ui.status.className = "lb-status";
    } else {
      ui.status.textContent = "CHẾ ĐỘ CỤC BỘ • CHƯA KẾT NỐI MÁY CHỦ";
      ui.status.className = "lb-status local";
    }
    MODES.forEach((m) => {
      backend.listen(m.id, (arr) => {
        latest[m.id] = arr ? sortTop(m.id, arr) : null;
        renderMode(m);
      });
    });
  }

  buildGrid();
  renderAll();
  syncChip();
  startListening();

  window.Leaderboard = {
    hasPlayer,
    requestName: openNameModal,
    submit
  };
})();

(() => {
  const MAX_LIMIT_MS = 180_000; // Giới hạn tối đa 3 phút (180.00 giây)
  const FREEZE_DURATION_MS = 3_000;
  const FREEZE_COMBO_STEP = 5;
  const PENALTY_MS = 3_000;
  const BONUS_MS = 1_000;

  const ELEMENTS = window.ELEMENTS_36;
  const BY_Z = new Map(ELEMENTS.map((el) => [el.z, el]));

  const STORAGE_KEYS = {
    speedrunBestMs: "krypton180_speedrun_best_ms",
    survivalBestScore: "krypton180_survival_best_score",
    orbitalBestScore: "krypton180_orbital_best_score",
    gravityBestScore: "krypton180_gravity_best_score",
    leaderboards: "krypton180_leaderboards",
    muted: "krypton180_muted"
  };

  const MODE_TITLES = {
    speedrun: "Đua Tốc Độ 1 → 36",
    survival: "Sinh Tồn Hạt Nhân",
    orbital: "Phòng Thủ Quỹ Đạo",
    gravity: "Băng Chuyền Hố Đen"
  };

  const BOARD_SHOW = 5;

  const $ = (id) => document.getElementById(id);

  const screens = {
    home: $("screenHome"),
    play: $("screenPlay"),
    result: $("screenResult")
  };

  const els = {
    cosmosCanvas: $("cosmosCanvas"),
    brandBtn: $("brandBtn"),
    btnReference: $("btnReference"),
    btnSound: $("btnSound"),
    soundIconWrap: $("soundIconWrap"),
    btnStartSpeedrun: $("btnStartSpeedrun"),
    btnStartSurvival: $("btnStartSurvival"),
    btnStartOrbital: $("btnStartOrbital"),
    btnStartGravity: $("btnStartGravity"),
    bestSpeedrunLabel: $("bestSpeedrunLabel"),
    bestSurvivalLabel: $("bestSurvivalLabel"),
    bestOrbitalLabel: $("bestOrbitalLabel"),
    bestGravityLabel: $("bestGravityLabel"),
    boardSpeedrun: $("boardSpeedrun"),
    boardSurvival: $("boardSurvival"),
    boardOrbital: $("boardOrbital"),
    boardGravity: $("boardGravity"),
    pilotValue: $("pilotValue"),
    btnQuit: $("btnQuit"),

    timerBox: $("timerBox"),
    timerLabel: $("timerLabel"),
    timerDisplay: $("timerDisplay"),
    timerBarFill: $("timerBarFill"),
    timerSub: $("timerSub"),
    progressLabel: $("progressLabel"),
    progressValue: $("progressValue"),
    shieldBox: $("shieldBox"),
    shieldValue: $("shieldValue"),
    comboPill: $("comboPill"),
    comboValue: $("comboValue"),
    scoreValue: $("scoreValue"),

    quizStageWrap: $("quizStageWrap"),
    arcadeStageWrap: $("arcadeStageWrap"),
    arcadePhaseBadge: $("arcadePhaseBadge"),
    arcadeFreezeBanner: $("arcadeFreezeBanner"),
    arcadeToast: $("arcadeToast"),
    arcadeCanvas: $("arcadeCanvas"),
    arcadeOverlay: $("arcadeOverlay"),
    arcadeOverlayTitle: $("arcadeOverlayTitle"),
    arcadeOverlaySub: $("arcadeOverlaySub"),
    orbitalControls: $("orbitalControls"),
    gravityControls: $("gravityControls"),

    stageBadge: $("stageBadge"),
    miniPeriodicGrid: $("miniPeriodicGrid"),
    spectralLineBar: $("spectralLineBar"),
    promptType: $("promptType"),
    originReadout: $("originReadout"),
    freezeBanner: $("freezeBanner"),
    atomVisualizer: $("atomVisualizer"),
    shellReadout: $("shellReadout"),
    promptBadge: $("promptBadge"),
    promptTitle: $("promptTitle"),
    promptClue: $("promptClue"),
    feedbackToast: $("feedbackToast"),
    optionsGrid: $("optionsGrid"),

    btnCatalyst: $("btnCatalyst"),
    btnSpectrum: $("btnSpectrum"),
    catalystLabel: $("catalystLabel"),
    spectrumLabel: $("spectrumLabel"),
    catalystCount: $("catalystCount"),
    spectrumCount: $("spectrumCount"),

    resultStatusBadge: $("resultStatusBadge"),
    resultHeadline: $("resultHeadline"),
    resultSubline: $("resultSubline"),
    resultTimeLabel: $("resultTimeLabel"),
    resultTimeValue: $("resultTimeValue"),
    resultRankValue: $("resultRankValue"),
    resultAccValue: $("resultAccValue"),
    resultScoreValue: $("resultScoreValue"),
    resultBoardNote: $("resultBoardNote"),
    reviewList: $("reviewList"),
    btnPlayAgain: $("btnPlayAgain"),
    btnSwitchHome: $("btnSwitchHome"),

    refModal: $("refModal"),
    refBackdrop: $("refBackdrop"),
    btnCloseRef: $("btnCloseRef"),
    refGrid: $("refGrid"),
    refInspector: $("refInspector"),

    playerModal: $("playerModal"),
    playerBackdrop: $("playerBackdrop"),
    playerForm: $("playerForm"),
    playerName: $("playerName"),
    playerClass: $("playerClass"),
    playerModeLabel: $("playerModeLabel"),
    btnCancelPlayer: $("btnCancelPlayer")
  };

  let pendingMode = null;
  let currentPlayer = null;
  const leaderboardUnsubscribers = [];

  // --- Electron Shell Configuration (Z = 1..36) ---
  function getElectronShells(z) {
    if (z <= 2) return [z];
    if (z <= 10) return [2, z - 2];
    if (z <= 18) return [2, 8, z - 10];
    if (z <= 20) return [2, 8, 8, z - 18];
    if (z === 24) return [2, 8, 13, 1]; // Cr
    if (z === 29) return [2, 8, 18, 1]; // Cu
    if (z <= 30) return [2, 8, z - 10 - 2, 2];
    return [2, 8, 18, z - 28];
  }

  function renderAtomSVG(z, accentColor, revealSymbol = "?") {
    const shells = getElectronShells(z);
    const cx = 73;
    const cy = 73;
    const radii = [19, 32, 46, 61];
    let svgParts = [];

    // Subtle astrolabe crosshair
    svgParts.push(`<line x1="8" y1="${cy}" x2="138" y2="${cy}" stroke="rgba(148,163,184,0.1)" stroke-width="1"/>`);
    svgParts.push(`<line x1="${cx}" y1="8" x2="${cx}" y2="138" stroke="rgba(148,163,184,0.1)" stroke-width="1"/>`);

    shells.forEach((count, idx) => {
      const r = radii[idx];
      const dur = 6 + idx * 4.5;
      const dir = idx % 2 === 0 ? "360" : "-360";
      svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(148,163,184,0.26)" stroke-width="1" stroke-dasharray="${idx === 3 ? '3 3' : 'none'}"/>`);

      let dots = "";
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const ex = (cx + r * Math.cos(angle)).toFixed(1);
        const ey = (cy + r * Math.sin(angle)).toFixed(1);
        const dotColor = idx === shells.length - 1 ? accentColor : "#7dd3fc";
        dots += `<circle cx="${ex}" cy="${ey}" r="${idx === shells.length - 1 ? 2.6 : 2}" fill="${dotColor}"/>`;
      }
      svgParts.push(`
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${dir} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>
          ${dots}
        </g>
      `);
    });

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="11" fill="rgba(8,13,26,0.95)" stroke="${accentColor}" stroke-width="1.5"/>`);
    svgParts.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#eef2ff" font-size="10" font-family="IBM Plex Mono, monospace" font-weight="700">${revealSymbol}</text>`);

    els.atomVisualizer.innerHTML = `<svg viewBox="0 0 146 146" width="146" height="146">${svgParts.join("")}</svg>`;
    els.shellReadout.textContent = `CẤU HÌNH LỚP e⁻: ${shells.join(" · ")}`;
  }

  // --- Deep-Space Starfield Canvas ---
  let activeSpectralHex = "#38bdf8";

  function initCosmosCanvas() {
    const canvas = els.cosmosCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let stars = [];
    let meteors = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(180, Math.floor((width * height) / 7500));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.35,
        alpha: Math.random() * 0.65 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
        vx: (Math.random() - 0.5) * 0.05,
        vy: Math.random() * 0.06 + 0.01,
        tint: Math.random() > 0.82 ? "#bae6fd" : Math.random() > 0.9 ? "#fde68a" : "#e2e8f0"
      }));
    }

    function drawFrame(t) {
      ctx.clearRect(0, 0, width, height);

      // Faint spectral nebula glow tied to active element
      const grad = ctx.createRadialGradient(width * 0.78, height * 0.22, 10, width * 0.78, height * 0.22, Math.max(width, height) * 0.45);
      grad.addColorStop(0, `${activeSpectralHex}18`);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        if (!reducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y > height) s.y = 0;
        }
        const twinkle = reducedMotion ? s.alpha : s.alpha * (0.65 + 0.35 * Math.sin(t * 0.002 + s.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion && Math.random() < 0.006 && meteors.length < 2) {
        meteors.push({
          x: Math.random() * width * 0.8 + width * 0.1,
          y: Math.random() * height * 0.35,
          vx: 4 + Math.random() * 3,
          vy: 1.8 + Math.random() * 1.5,
          life: 1
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        ctx.globalAlpha = m.life * 0.45;
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 6, m.y - m.vy * 6);
        ctx.stroke();
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.025;
        if (m.life <= 0) meteors.splice(i, 1);
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion) {
        requestAnimationFrame(drawFrame);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(drawFrame);
  }

  // --- Audio Synthesizer ---
  let audioCtx = null;
  let isMuted = localStorage.getItem(STORAGE_KEYS.muted) === "1";

  function syncMuteIcon() {
    els.soundIconWrap.innerHTML = isMuted
      ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`
      : `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
  }

  function playTone(freq, duration = 0.09, type = "sine", gainVal = 0.07) {
    if (isMuted) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors
    }
  }

  function sfxCorrect(combo) {
    const base = 460 + Math.min(combo, 10) * 32;
    playTone(base, 0.08, "triangle", 0.08);
    setTimeout(() => playTone(base * 1.25, 0.1, "triangle", 0.06), 55);
  }

  function sfxWrong() {
    playTone(185, 0.16, "sawtooth", 0.07);
  }

  function sfxFreeze() {
    playTone(720, 0.1, "sine", 0.08);
    setTimeout(() => playTone(980, 0.16, "sine", 0.08), 70);
  }

  // --- Formatting & Utilities ---
  function formatTime(ms) {
    const clamped = Math.max(0, Math.min(MAX_LIMIT_MS, ms));
    const totalCs = Math.floor(clamped / 10);
    const cs = totalCs % 100;
    const totalSec = Math.floor(totalCs / 100);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // --- State ---
  let state = null;
  let rafId = null;

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function cleanLabel(value, max) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
  }

  function identityKey(entry) {
    return `${entry.name.trim().toLowerCase()}|${entry.className.trim().toLowerCase()}`;
  }

  function emptyBoards() {
    return { speedrun: [], survival: [], orbital: [], gravity: [] };
  }

  function loadBoards() {
    const boards = emptyBoards();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.leaderboards) || "null");
      if (!raw || typeof raw !== "object") return boards;
      for (const mode of Object.keys(boards)) {
        if (!Array.isArray(raw[mode])) continue;
        boards[mode] = raw[mode].filter((entry) =>
          entry &&
          typeof entry.name === "string" &&
          typeof entry.className === "string" &&
          Number.isFinite(Number(entry.value))
        ).map((entry) => ({
          name: cleanLabel(entry.name, 40),
          className: cleanLabel(entry.className, 20),
          value: Number(entry.value)
        })).filter((entry) => entry.name && entry.className);
      }
    } catch {
      return emptyBoards();
    }
    return boards;
  }

  function saveBoards(boards) {
    localStorage.setItem(STORAGE_KEYS.leaderboards, JSON.stringify(boards));
  }

  function recordLeaderboard(mode, player, value) {
    const boards = loadBoards();
    const list = boards[mode] || [];
    const entry = {
      name: player.name,
      className: player.className,
      value
    };
    const key = identityKey(entry);
    const lowerBetter = mode === "speedrun";
    const idx = list.findIndex((item) => identityKey(item) === key);
    let improved = false;
    if (idx === -1) {
      list.push(entry);
      improved = true;
    } else {
      const previous = list[idx];
      const better = lowerBetter ? value < previous.value : value > previous.value;
      if (better) {
        list[idx] = entry;
        improved = true;
      }
    }
    list.sort((a, b) => lowerBetter ? a.value - b.value : b.value - a.value);
    boards[mode] = list.slice(0, 20);
    saveBoards(boards);
    const place = boards[mode].findIndex((item) => identityKey(item) === key);
    if (window.KryptonLeaderboard) {
      window.KryptonLeaderboard.submit(mode, entry).catch((error) => {
        console.warn("Không thể đồng bộ leaderboard:", error);
      });
    }
    return { place: place === -1 ? null : place + 1, improved };
  }

  function applyRemoteBoards(mode, rows) {
    const boards = loadBoards();
    boards[mode] = rows.slice(0, 20).map((row) => ({
      name: cleanLabel(row.name, 40),
      className: cleanLabel(row.className, 20),
      value: Number(row.value)
    })).filter((row) => row.name && row.className && Number.isFinite(row.value));
    saveBoards(boards);
    updateHomeBests();
  }

  function subscribeLeaderboards() {
    if (!window.KryptonLeaderboard) return;
    for (const mode of Object.keys(MODE_TITLES)) {
      const unsubscribe = window.KryptonLeaderboard.subscribe(mode, (rows) => {
        applyRemoteBoards(mode, rows);
      }, (error) => console.warn(`Leaderboard ${mode}:`, error));
      if (typeof unsubscribe === "function") leaderboardUnsubscribers.push(unsubscribe);
    }
  }

  function fillBoard(listEl, rows, formatValue) {
    listEl.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("li");
      empty.className = "board-empty";
      empty.textContent = "Chưa có kết quả.";
      listEl.appendChild(empty);
      return;
    }
    rows.slice(0, BOARD_SHOW).forEach((row) => {
      const item = document.createElement("li");
      const who = document.createElement("span");
      who.className = "board-name";
      who.append(document.createTextNode(`${row.name} `));
      const klass = document.createElement("span");
      klass.className = "board-class";
      klass.textContent = row.className;
      who.append(klass);
      const value = document.createElement("span");
      value.className = "board-value";
      value.textContent = formatValue(row.value);
      item.append(who, value);
      listEl.appendChild(item);
    });
  }

  function updateHomeBests() {
    const boards = loadBoards();
    const bestMs = boards.speedrun[0]?.value || Number(localStorage.getItem(STORAGE_KEYS.speedrunBestMs));
    els.bestSpeedrunLabel.textContent = bestMs > 0 ? `KỶ LỤC: ${formatTime(bestMs)}` : "KỶ LỤC: —";

    const bestScore = boards.survival[0]?.value || Number(localStorage.getItem(STORAGE_KEYS.survivalBestScore));
    els.bestSurvivalLabel.textContent = bestScore > 0 ? `ĐIỂM CAO: ${bestScore.toLocaleString("vi-VN")}` : "ĐIỂM CAO: —";

    const bestOrbital = boards.orbital[0]?.value || Number(localStorage.getItem(STORAGE_KEYS.orbitalBestScore));
    els.bestOrbitalLabel.textContent = bestOrbital > 0 ? `ĐIỂM CAO: ${bestOrbital.toLocaleString("vi-VN")}` : "ĐIỂM CAO: —";

    const bestGravity = boards.gravity[0]?.value || Number(localStorage.getItem(STORAGE_KEYS.gravityBestScore));
    els.bestGravityLabel.textContent = bestGravity > 0 ? `ĐIỂM CAO: ${bestGravity.toLocaleString("vi-VN")}` : "ĐIỂM CAO: —";

    fillBoard(els.boardSpeedrun, boards.speedrun, (value) => formatTime(value));
    fillBoard(els.boardSurvival, boards.survival, (value) => value.toLocaleString("vi-VN"));
    fillBoard(els.boardOrbital, boards.orbital, (value) => value.toLocaleString("vi-VN"));
    fillBoard(els.boardGravity, boards.gravity, (value) => value.toLocaleString("vi-VN"));
  }

  function openPlayerGate(mode = null) {
    pendingMode = mode;
    els.playerModeLabel.textContent = mode
      ? `Chế độ: ${MODE_TITLES[mode] || mode}.`
      : "Nhập thông tin để vào trạm quan sát. Thông tin này dùng cho cả 4 bảng xếp hạng.";
    els.playerForm.reset();
    els.playerModal.hidden = false;
    els.playerName.focus();
  }

  function closePlayerGate() {
    if (!currentPlayer) return;
    pendingMode = null;
    els.playerModal.hidden = true;
  }

  function buildPeriodicGrid(container, isRef = false) {
    container.innerHTML = "";
    for (let p = 1; p <= 4; p++) {
      for (let g = 1; g <= 18; g++) {
        const el = ELEMENTS.find((e) => e.period === p && e.group === g);
        if (!el) {
          const spacer = document.createElement("div");
          spacer.className = isRef ? "ref-cell spacer" : "mini-cell spacer";
          spacer.style.visibility = "hidden";
          container.appendChild(spacer);
          continue;
        }
        const cell = document.createElement(isRef ? "button" : "div");
        if (isRef) {
          cell.type = "button";
          cell.className = `ref-cell cat-${el.cat}`;
          cell.innerHTML = `<span class="z">${el.z}</span><span class="sym">${el.symbol}</span>`;
          cell.addEventListener("click", () => inspectElement(el, cell));
        } else {
          cell.className = "mini-cell";
          cell.dataset.z = String(el.z);
          cell.title = `#${el.z} ${el.nameEn} (${el.nameVi})`;
          cell.innerHTML = `<span class="z">${el.z}</span><span>·</span>`;
        }
        container.appendChild(cell);
      }
    }
  }

  function inspectElement(el, activeCell) {
    els.refGrid.querySelectorAll(".ref-cell.active").forEach((c) => c.classList.remove("active"));
    activeCell.classList.add("active");
    const shells = getElectronShells(el.z).join(" · ");
    els.refInspector.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
        <strong style="font-size:1.05rem;">#${el.z} — ${el.symbol} (${el.nameEn} / ${el.nameVi})</strong>
        <span style="font-family:var(--mono);font-size:0.78rem;color:${el.spectral};">LỚP e⁻: ${shells}</span>
      </div>
      <div style="font-family:var(--mono);font-size:0.78rem;color:#7dd3fc;margin-bottom:6px;">
        CHU KỲ ${el.period} • CỘT ${el.group} • ${el.catLabel.toUpperCase()} • NGUỒN GỐC: ${el.origin.toUpperCase()}
      </div>
      <p style="margin-bottom:4px;">${el.clue} ${el.reaction}</p>
      <p style="color:#8b9bb4;"><em>Mẹo ghi nhớ:</em> ${el.tip}</p>
    `;
  }

  function buildQuestionForElement(el, mode) {
    let variant;
    if (mode === "speedrun") {
      if (el.z <= 10) variant = "symbol_from_z";
      else if (el.z <= 18) variant = el.z % 2 === 0 ? "reaction_clue" : "category_match";
      else variant = el.z % 3 === 0 ? "symbol_from_z" : "period4_clue";
    } else {
      const pool = ["symbol_from_z", "reaction_clue", "category_match", "period4_clue"];
      variant = pool[Math.floor(Math.random() * pool.length)];
    }

    const nearby = ELEMENTS.filter((o) => o.z !== el.z).sort((a, b) => {
      const aSim = a.symbol[0] === el.symbol[0] ? -5 : 0;
      const bSim = b.symbol[0] === el.symbol[0] ? -5 : 0;
      return (Math.abs(a.z - el.z) + aSim) - (Math.abs(b.z - el.z) + bSim);
    });
    const distractors = shuffle(nearby.slice(0, 10)).slice(0, 5);
    const options = shuffle([el, ...distractors]);

    let promptType = "CHẶNG I // PHỔ HẠT NHÂN";
    let badge = `Z = ${el.z}`;
    let title = `${el.nameEn} (${el.nameVi})`;
    let clue = el.clue;

    if (variant === "reaction_clue") {
      promptType = "CHẶNG II // PHẢN ỨNG & ĐẶC TRƯNG";
      badge = `CHU KỲ ${el.period} • CỘT ${el.group}`;
      title = `Xác định nguyên tố (Z = ${el.z})`;
      clue = `${el.reaction} (${el.clue})`;
    } else if (variant === "category_match") {
      promptType = "CHẶNG II // PHÂN NHÓM QUANG PHỔ";
      badge = `${el.catLabel.toUpperCase()} • Z = ${el.z}`;
      title = `Tìm ${el.catLabel.toLowerCase()} có Z = ${el.z}`;
      clue = el.clue;
    } else if (variant === "period4_clue") {
      promptType = el.z >= 19 ? "CHẶNG III // BẢN ĐỒ CHU KỲ 4" : "GIẢI MÃ PHỔ TỔNG HỢP";
      badge = `QUỸ ĐẠO #${el.z} • CHU KỲ ${el.period}`;
      title = el.z >= 21 && el.z <= 30 ? `Kim loại chuyển tiếp #${el.z}` : `Giải mã ô #${el.z}`;
      clue = `${el.clue} (${el.catLabel})`;
    }

    return { target: el, options, promptType, badge, title, clue };
  }

  function isArcadeMode(mode) {
    return mode === "orbital" || mode === "gravity";
  }

  function updateArcadeHUD() {
    if (!state) return;
    els.progressValue.textContent = `${state.correctCount}`;
    els.comboValue.textContent = `${state.combo}x`;
    els.comboPill.classList.toggle("hot", state.combo >= 5);
    els.scoreValue.textContent = state.score.toLocaleString("vi-VN");
    els.catalystCount.textContent = String(state.catalystLeft);
    els.spectrumCount.textContent = String(state.spectrumLeft);
    els.btnCatalyst.disabled = state.catalystLeft <= 0;
    els.btnSpectrum.disabled = state.spectrumLeft <= 0;
  }

  function startGame(mode, playerInfo) {
    const sourcePlayer = playerInfo || currentPlayer;
    const player = {
      name: cleanLabel(sourcePlayer && sourcePlayer.name, 40),
      className: cleanLabel(sourcePlayer && sourcePlayer.className, 20)
    };
    if (!player.name || !player.className) {
      openPlayerGate(mode);
      return;
    }

    cancelAnimationFrame(rafId);
    if (window.ArcadeEngine) window.ArcadeEngine.stop();
    closePlayerGate();
    const now = performance.now();

    state = {
      mode,
      player,
      startPerf: now,
      lastFramePerf: now,
      elapsedMs: 0,
      remainingMs: MAX_LIMIT_MS,
      freezeMs: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      wrongCount: 0,
      currentIndex: 0,
      answeredSet: new Set(),
      skippedSet: new Set(),
      catalystLeft: 1,
      spectrumLeft: 1,
      locked: false,
      questionStartPerf: now,
      statsByZ: new Map(),
      survivalDeck: shuffle(ELEMENTS),
      currentQuestion: null
    };

    els.pilotValue.textContent = `${player.name} • ${player.className}`;
    els.pilotValue.title = `${player.name} • ${player.className}`;

    els.feedbackToast.textContent = "";
    els.feedbackToast.className = "feedback-toast";
    els.timerBox.classList.remove("warning", "frozen");
    els.freezeBanner.classList.remove("show");
    els.arcadeFreezeBanner.classList.remove("show");

    const arcade = isArcadeMode(mode);
    els.quizStageWrap.hidden = arcade;
    els.arcadeStageWrap.hidden = !arcade;
    els.shieldBox.hidden = !arcade;

    if (mode === "speedrun") {
      els.timerLabel.textContent = "CHRONOMETER // MET (SPEEDRUN)";
      els.timerSub.textContent = "ĐÍCH: KRYPTON (36) < 03:00.00";
      els.progressLabel.textContent = "NGUYÊN TỐ";
      els.catalystLabel.textContent = "Xúc tác (Bỏ qua)";
      els.spectrumLabel.textContent = "Lọc quang phổ (-50%)";
    } else if (mode === "survival") {
      els.timerLabel.textContent = "COUNTDOWN // SINH TỒN 180s";
      els.timerSub.textContent = "ĐÚNG +1s • SAI -3s • COMBO 5 ĐÓNG BĂNG 3s";
      els.progressLabel.textContent = "NGUYÊN TỐ";
      els.catalystLabel.textContent = "Xúc tác (Bỏ qua)";
      els.spectrumLabel.textContent = "Lọc quang phổ (-50%)";
    } else if (mode === "orbital") {
      els.timerLabel.textContent = "ORBITAL DEFENSE // 03:00";
      els.timerSub.textContent = "SỐNG SÓT 180s • COMBO 5 ĐÓNG BĂNG & LÀM CHẬM";
      els.progressLabel.textContent = "ĐÃ BẮN HẠ";
      els.shieldValue.textContent = "3 / 3";
      els.catalystLabel.textContent = "Xúc tác EMP (Phá 1 viên)";
      els.spectrumLabel.textContent = "Lọc quang phổ (Khóa tia)";
    } else {
      els.timerLabel.textContent = "GRAVITY CONVEYOR // 03:00";
      els.timerSub.textContent = "ĐỔI LUẬT MỖI 45s • COMBO 5 ĐÓNG BĂNG 3s";
      els.progressLabel.textContent = "ĐÃ PHÂN LOẠI";
      els.shieldValue.textContent = "3 / 3";
      els.catalystLabel.textContent = "Xúc tác (Tự bẻ lái)";
      els.spectrumLabel.textContent = "Lọc quang phổ (Sáng cổng)";
    }

    showScreen("play");

    if (arcade) {
      updateArcadeHUD();
      window.ArcadeEngine.start(
        mode,
        {
          canvas: els.arcadeCanvas,
          phaseBadge: els.arcadePhaseBadge,
          toast: els.arcadeToast,
          overlay: els.arcadeOverlay,
          overlayTitle: els.arcadeOverlayTitle,
          overlaySub: els.arcadeOverlaySub,
          orbitalControls: els.orbitalControls,
          gravityControls: els.gravityControls
        },
        {
          onCorrect(targetEl, reactionMs, setMsg) {
            if (!state) return;
            const st = getStatsEntry(targetEl.z);
            st.totalMs += reactionMs;
            state.combo += 1;
            state.maxCombo = Math.max(state.maxCombo, state.combo);
            state.correctCount += 1;
            state.answeredSet.add(targetEl.z);
            activeSpectralHex = targetEl.spectral || "#38bdf8";

            const mult = state.combo >= 5 ? 2 : 1;
            const pts = (100 + Math.min(state.combo, 10) * 15) * mult;
            state.score += pts;

            if (state.combo > 0 && state.combo % FREEZE_COMBO_STEP === 0) {
              state.freezeMs = FREEZE_DURATION_MS;
              sfxFreeze();
              setMsg(`CRYO-STASIS 0°K! Combo ${state.combo} làm chậm quỹ đạo 3s (+${pts}đ)`);
            } else {
              sfxCorrect(state.combo);
              setMsg(`${targetEl.symbol} (${targetEl.nameVi}) +${pts}đ`);
            }
            updateArcadeHUD();
          },
          onWrong(targetEl, lostShield, setMsg) {
            if (!state) return;
            const st = getStatsEntry(targetEl.z);
            st.wrong += 1;
            state.wrongCount += 1;
            state.combo = 0;
            sfxWrong();
            if (typeof setMsg === "function") setMsg(`${targetEl.symbol} (${targetEl.nameVi}) — Sai lệch!`);
            updateArcadeHUD();
          },
          updateShields(cur, max) {
            if (els.shieldValue) els.shieldValue.textContent = `${cur} / ${max}`;
          },
          endGame(completed) {
            if (state) finishGame(completed);
          }
        },
        () => (state ? MAX_LIMIT_MS - state.remainingMs : 0)
      );
    } else {
      buildPeriodicGrid(els.miniPeriodicGrid, false);
      loadNextQuestion();
    }

    tickTimer();
  }

  function getStatsEntry(z) {
    if (!state.statsByZ.has(z)) {
      state.statsByZ.set(z, { wrong: 0, totalMs: 0 });
    }
    return state.statsByZ.get(z);
  }

  function updateTrackerUI() {
    if (!state || isArcadeMode(state.mode)) return;
    const cells = els.miniPeriodicGrid.querySelectorAll(".mini-cell[data-z]");
    const currentZ = state.currentQuestion ? state.currentQuestion.target.z : -1;

    cells.forEach((cell) => {
      const z = Number(cell.dataset.z);
      const el = BY_Z.get(z);
      cell.classList.remove("done", "now", "skipped");

      if (state.skippedSet.has(z)) {
        cell.classList.add("skipped");
        cell.innerHTML = `<span class="z">${z}</span><span>${el.symbol}</span>`;
      } else if (state.answeredSet.has(z)) {
        cell.classList.add("done");
        cell.innerHTML = `<span class="z">${z}</span><span>${el.symbol}</span>`;
      } else if (z === currentZ) {
        cell.classList.add("now");
        cell.innerHTML = `<span class="z">${z}</span><span>?</span>`;
      } else {
        cell.innerHTML = `<span class="z">${z}</span><span>·</span>`;
      }
    });

    if (state.mode === "speedrun") {
      const z = currentZ;
      if (z <= 10) els.stageBadge.textContent = "CHẶNG I • TỔNG HỢP NHẸ (H → Ne)";
      else if (z <= 18) els.stageBadge.textContent = "CHẶNG II • VỎ SAO CHU KỲ 3 (Na → Ar)";
      else els.stageBadge.textContent = "CHẶNG III • SIÊU TÂN TINH CHU KỲ 4 (K → Kr)";
      els.progressValue.textContent = `${Math.min(state.currentIndex + 1, 36)} / 36`;
    } else {
      els.stageBadge.textContent = `SINH TỒN VŨ TRỤ • ĐÃ TỔNG HỢP ${state.correctCount} MẪU`;
      els.progressValue.textContent = `${state.answeredSet.size} / 36`;
    }

    els.comboValue.textContent = `${state.combo}x`;
    els.comboPill.classList.toggle("hot", state.combo >= 5);
    els.scoreValue.textContent = state.score.toLocaleString("vi-VN");

    els.catalystCount.textContent = String(state.catalystLeft);
    els.spectrumCount.textContent = String(state.spectrumLeft);
    els.btnCatalyst.disabled = state.catalystLeft <= 0 || state.locked;
    els.btnSpectrum.disabled = state.spectrumLeft <= 0 || state.locked;
  }

  function loadNextQuestion() {
    let target;
    if (state.mode === "speedrun") {
      if (state.currentIndex >= ELEMENTS.length) {
        finishGame(true);
        return;
      }
      target = ELEMENTS[state.currentIndex];
    } else {
      if (state.survivalDeck.length === 0) {
        state.survivalDeck = shuffle(ELEMENTS);
      }
      target = state.survivalDeck.pop();
    }

    state.currentQuestion = buildQuestionForElement(target, state.mode);
    state.questionStartPerf = performance.now();
    state.locked = false;

    const q = state.currentQuestion;
    activeSpectralHex = target.spectral || "#38bdf8";
    els.spectralLineBar.style.background = activeSpectralHex;
    els.spectralLineBar.style.boxShadow = `0 0 16px ${activeSpectralHex}`;

    els.promptType.textContent = q.promptType;
    els.originReadout.textContent = `NGUỒN GỐC: ${target.origin.toUpperCase()}`;
    els.promptBadge.textContent = q.badge;
    els.promptTitle.textContent = q.title;
    els.promptClue.textContent = q.clue;

    renderAtomSVG(target.z, activeSpectralHex, "?");

    els.optionsGrid.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.z = String(opt.z);
      btn.innerHTML = `
        <span class="key-hint">${idx + 1}</span>
        <span class="option-symbol">${opt.symbol}</span>
      `;
      btn.addEventListener("click", () => handleAnswer(opt, btn));
      els.optionsGrid.appendChild(btn);
    });

    updateTrackerUI();
  }

  function handleAnswer(selectedEl, btnEl) {
    if (!state || state.locked) return;
    const q = state.currentQuestion;
    const target = q.target;
    const spentMs = performance.now() - state.questionStartPerf;
    const stat = getStatsEntry(target.z);

    if (selectedEl.z === target.z) {
      state.locked = true;
      stat.totalMs += spentMs;
      btnEl.classList.add("correct");
      renderAtomSVG(target.z, activeSpectralHex, target.symbol);

      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      state.correctCount += 1;
      state.answeredSet.add(target.z);

      const mult = state.combo >= 5 ? 2 : 1;
      const pts = (100 + Math.min(state.combo, 10) * 15) * mult;
      state.score += pts;

      if (state.mode === "survival") {
        state.remainingMs = Math.min(MAX_LIMIT_MS, state.remainingMs + BONUS_MS);
      }

      if (state.combo > 0 && state.combo % FREEZE_COMBO_STEP === 0) {
        state.freezeMs = FREEZE_DURATION_MS;
        sfxFreeze();
        showToast(`CRYO-STASIS 0°K // Combo ${state.combo} đóng băng đồng hồ 3.0s (+${pts}đ)`, "info");
      } else {
        sfxCorrect(state.combo);
        const bonusTxt = state.mode === "survival" ? " • +1.0s" : "";
        showToast(`XÁC NHẬN: ${target.symbol} — ${target.nameEn} (${target.nameVi}) +${pts}đ${bonusTxt}`, "ok");
      }

      if (state.mode === "speedrun") {
        state.currentIndex += 1;
      }

      updateTrackerUI();
      setTimeout(() => {
        if (!state) return;
        if (state.mode === "speedrun" && state.currentIndex >= ELEMENTS.length) {
          finishGame(true);
        } else {
          loadNextQuestion();
        }
      }, 240);
    } else {
      stat.wrong += 1;
      state.wrongCount += 1;
      state.combo = 0;
      btnEl.classList.add("wrong");
      btnEl.disabled = true;
      sfxWrong();

      if (state.mode === "survival") {
        state.remainingMs = Math.max(0, state.remainingMs - PENALTY_MS);
        showToast(`SAI LỆCH PHỔ: ${selectedEl.symbol} là ${selectedEl.nameVi}. Mất -3.0s!`, "err");
      } else {
        state.elapsedMs = Math.min(MAX_LIMIT_MS, state.elapsedMs + PENALTY_MS);
        showToast(`SAI LỆCH PHỔ: ${selectedEl.symbol} là ${selectedEl.nameVi}. Phạt +3.0s!`, "err");
      }

      updateTrackerUI();
    }
  }

  function showToast(msg, kind) {
    els.feedbackToast.textContent = msg;
    els.feedbackToast.className = `feedback-toast ${kind}`;
  }

  function useCatalyst() {
    if (!state || state.locked || state.catalystLeft <= 0) return;
    if (isArcadeMode(state.mode)) {
      if (window.ArcadeEngine && window.ArcadeEngine.useCatalyst()) {
        state.catalystLeft -= 1;
        playTone(620, 0.12, "sine", 0.08);
        updateArcadeHUD();
      }
      return;
    }
    state.catalystLeft -= 1;
    state.locked = true;
    const target = state.currentQuestion.target;
    state.skippedSet.add(target.z);
    state.answeredSet.add(target.z);
    state.correctCount += 1;
    renderAtomSVG(target.z, activeSpectralHex, target.symbol);

    if (state.mode === "speedrun") {
      state.currentIndex += 1;
    }

    playTone(620, 0.12, "sine", 0.08);
    showToast(`XÚC TÁC KÍCH HOẠT: Mở khóa nhanh ${target.symbol} (${target.nameEn})`, "info");
    updateTrackerUI();

    setTimeout(() => {
      if (!state) return;
      if (state.mode === "speedrun" && state.currentIndex >= ELEMENTS.length) {
        finishGame(true);
      } else {
        loadNextQuestion();
      }
    }, 260);
  }

  function useSpectrum() {
    if (!state || state.locked || state.spectrumLeft <= 0) return;
    if (isArcadeMode(state.mode)) {
      if (window.ArcadeEngine && window.ArcadeEngine.useSpectrum()) {
        state.spectrumLeft -= 1;
        playTone(540, 0.1, "triangle", 0.08);
        updateArcadeHUD();
      }
      return;
    }
    state.spectrumLeft -= 1;
    const targetZ = state.currentQuestion.target.z;
    const wrongBtns = Array.from(els.optionsGrid.querySelectorAll(".option-btn"))
      .filter((b) => Number(b.dataset.z) !== targetZ && !b.disabled && !b.classList.contains("eliminated"));

    shuffle(wrongBtns).slice(0, 3).forEach((b) => b.classList.add("eliminated"));
    playTone(540, 0.1, "triangle", 0.08);
    showToast("LỌC QUANG PHỔ: Đã loại bỏ 3 vạch nhiễu!", "info");
    updateTrackerUI();
  }

  function tickTimer() {
    if (!state) return;
    const now = performance.now();
    const dt = Math.min(80, now - state.lastFramePerf);
    state.lastFramePerf = now;
    const isFrozen = state.freezeMs > 0;

    if (isFrozen) {
      state.freezeMs = Math.max(0, state.freezeMs - dt);
      els.timerBox.classList.add("frozen");
      els.freezeBanner.classList.add("show");
      els.arcadeFreezeBanner.classList.add("show");
    } else {
      els.timerBox.classList.remove("frozen");
      els.freezeBanner.classList.remove("show");
      els.arcadeFreezeBanner.classList.remove("show");

      if (state.mode === "speedrun") {
        state.elapsedMs = Math.min(MAX_LIMIT_MS, state.elapsedMs + dt);
      } else {
        state.remainingMs = Math.max(0, state.remainingMs - dt);
      }
    }

    if (state.mode === "speedrun") {
      els.timerDisplay.textContent = formatTime(state.elapsedMs);
      const pct = (state.elapsedMs / MAX_LIMIT_MS) * 100;
      els.timerBarFill.style.width = `${pct.toFixed(2)}%`;
      els.timerBox.classList.toggle("warning", MAX_LIMIT_MS - state.elapsedMs <= 30_000);

      if (state.elapsedMs >= MAX_LIMIT_MS) {
        finishGame(false);
        return;
      }
    } else {
      els.timerDisplay.textContent = formatTime(state.remainingMs);
      const pct = ((MAX_LIMIT_MS - state.remainingMs) / MAX_LIMIT_MS) * 100;
      els.timerBarFill.style.width = `${pct.toFixed(2)}%`;
      els.timerBox.classList.toggle("warning", state.remainingMs <= 30_000);

      if (state.remainingMs <= 0) {
        finishGame(true);
        return;
      }
    }

    if (isArcadeMode(state.mode) && window.ArcadeEngine) {
      window.ArcadeEngine.tick(dt / 1000, isFrozen);
      if (!state) return;
    }

    rafId = requestAnimationFrame(tickTimer);
  }

  function computeRank(mode, completed, timeMs, score) {
    if (mode === "speedrun") {
      if (!completed) return "Chưa chạm đỉnh Kr";
      if (timeMs < 90_000) return "Kiến trúc sư Siêu tân tinh";
      if (timeMs < 135_000) return "Kỹ sư Chu kỳ 4";
      return "Quan sát viên Trạm Vũ trụ";
    }
    if (mode === "orbital") {
      if (!completed) return score >= 2500 ? "Xạ thủ Quỹ đạo" : "Vệ binh Tiền đồn";
      if (score >= 5000) return "Chỉ huy Lá chắn Z";
      return "Hộ vệ Trạm Sao";
    }
    if (mode === "gravity") {
      if (!completed) return score >= 2500 ? "Kỹ thuật viên Hấp dẫn" : "Người giữ Cổng";
      if (score >= 5000) return "Bậc thầy Chân trời Sự kiện";
      return "Điều phối viên Quỹ đạo";
    }
    if (score >= 4500) return "Bậc thầy Phổ Sao";
    if (score >= 2500) return "Chuyên gia Hạt nhân";
    return "Tân binh Đài thiên văn";
  }

  function finishGame(completed) {
    cancelAnimationFrame(rafId);
    if (window.ArcadeEngine) window.ArcadeEngine.stop();
    const snapshot = state;
    state = null;
    activeSpectralHex = "#38bdf8";

    const isSpeedrun = snapshot.mode === "speedrun";
    const arcade = isArcadeMode(snapshot.mode);
    const totalAttempts = snapshot.correctCount + snapshot.wrongCount;
    const acc = totalAttempts > 0 ? Math.round((snapshot.correctCount / totalAttempts) * 100) : 0;

    let finalTimeMs = isSpeedrun
      ? snapshot.elapsedMs
      : arcade
        ? MAX_LIMIT_MS - snapshot.remainingMs
        : MAX_LIMIT_MS;

    if (isSpeedrun && completed) {
      const prevBest = Number(localStorage.getItem(STORAGE_KEYS.speedrunBestMs));
      if (!prevBest || finalTimeMs < prevBest) {
        localStorage.setItem(STORAGE_KEYS.speedrunBestMs, String(Math.round(finalTimeMs)));
      }
    } else if (snapshot.mode === "survival") {
      const prevScore = Number(localStorage.getItem(STORAGE_KEYS.survivalBestScore));
      if (snapshot.score > prevScore) {
        localStorage.setItem(STORAGE_KEYS.survivalBestScore, String(snapshot.score));
      }
    } else if (snapshot.mode === "orbital") {
      const prevScore = Number(localStorage.getItem(STORAGE_KEYS.orbitalBestScore));
      if (snapshot.score > prevScore) {
        localStorage.setItem(STORAGE_KEYS.orbitalBestScore, String(snapshot.score));
      }
    } else if (snapshot.mode === "gravity") {
      const prevScore = Number(localStorage.getItem(STORAGE_KEYS.gravityBestScore));
      if (snapshot.score > prevScore) {
        localStorage.setItem(STORAGE_KEYS.gravityBestScore, String(snapshot.score));
      }
    }
    let boardNote = "";
    if (snapshot.player) {
      if (isSpeedrun && !completed) {
        boardNote = `${snapshot.player.name} • ${snapshot.player.className} chưa hoàn thành 36 nguyên tố, nên lượt này chưa vào bảng tốc độ.`;
      } else {
        const metric = isSpeedrun ? Math.round(finalTimeMs) : snapshot.score;
        const standing = recordLeaderboard(snapshot.mode, snapshot.player, metric);
        const who = `${snapshot.player.name} • ${snapshot.player.className}`;
        if (standing.place && standing.place <= BOARD_SHOW) {
          boardNote = standing.improved
            ? `${who} đang hạng ${standing.place} trên bảng.`
            : `${who} giữ hạng ${standing.place}. Lượt này chưa vượt kết quả cũ.`;
        } else if (standing.improved) {
          boardNote = `${who} đã lưu kết quả. Top ${BOARD_SHOW} vẫn phía trên.`;
        } else {
          boardNote = `${who} chưa vượt kết quả tốt nhất đã lưu.`;
        }
      }
    }
    updateHomeBests();
    els.resultBoardNote.textContent = boardNote;

    els.resultStatusBadge.className = "result-status";
    if (isSpeedrun && !completed) {
      els.resultStatusBadge.classList.add("timeout");
      els.resultStatusBadge.textContent = "REACTOR SHUTDOWN // 03:00.00";
      els.resultHeadline.textContent = `Dừng ở nguyên tố #${Math.min(snapshot.currentIndex + 1, 36)} (${ELEMENTS[Math.min(snapshot.currentIndex, 35)].symbol})`;
      els.resultSubline.textContent = "Đồng hồ đã chạm giới hạn 3 phút. Xem lại các mẫu nguyên tố mất nhiều thời gian nhất bên dưới.";
    } else if (isSpeedrun) {
      els.resultStatusBadge.textContent = "NUCLEOSYNTHESIS COMPLETE // 36/36";
      els.resultHeadline.textContent = "Đã tổng hợp tới Krypton (Kr) dưới 3 phút!";
      els.resultSubline.textContent = "Toàn bộ chuỗi phản ứng từ Hydrogen (1) tới Krypton (36) đã ổn định.";
    } else if (snapshot.mode === "orbital") {
      if (!completed) {
        els.resultStatusBadge.classList.add("timeout");
        els.resultStatusBadge.textContent = "HULL BREACHED // HẾT LÁ CHẮN";
        els.resultHeadline.textContent = `Trạm trụ được ${formatTime(finalTimeMs)} • ${snapshot.score.toLocaleString("vi-VN")} điểm`;
        els.resultSubline.textContent = `Bạn đã bắn hạ ${snapshot.correctCount} thiên thạch nguyên tố trước khi giáp bị phá vỡ.`;
      } else {
        els.resultStatusBadge.textContent = "ORBITAL DEFENSE CLEARED // 03:00.00";
        els.resultHeadline.textContent = `Bảo vệ trạm trọn 3 phút! (${snapshot.score.toLocaleString("vi-VN")} điểm)`;
        els.resultSubline.textContent = `Tổng cộng ${snapshot.correctCount} thiên thạch đã bị đánh chặn an toàn.`;
      }
    } else if (snapshot.mode === "gravity") {
      if (!completed) {
        els.resultStatusBadge.classList.add("timeout");
        els.resultStatusBadge.textContent = "CONTAINMENT LOST // HỐ ĐEN NUỐT LÕI";
        els.resultHeadline.textContent = `Duy trì phân luồng ${formatTime(finalTimeMs)} • ${snapshot.score.toLocaleString("vi-VN")} điểm`;
        els.resultSubline.textContent = `Bạn đã phân loại đúng ${snapshot.correctCount} hạt nguyên tố trước khi cạn lá chắn.`;
      } else {
        els.resultStatusBadge.textContent = "GRAVITY SORT COMPLETE // 03:00.00";
        els.resultHeadline.textContent = `Làm chủ Băng chuyền Hố Đen! (${snapshot.score.toLocaleString("vi-VN")} điểm)`;
        els.resultSubline.textContent = `Phân luồng chuẩn xác ${snapshot.correctCount} hạt nguyên tố qua cả 4 pha đổi luật.`;
      }
    } else {
      els.resultStatusBadge.textContent = "SURVIVAL LOG // 03:00.00";
      els.resultHeadline.textContent = `Tổng năng lượng: ${snapshot.score.toLocaleString("vi-VN")}`;
      els.resultSubline.textContent = `Bạn đã giải mã thành công ${snapshot.correctCount} mẫu nguyên tố trong vòng 3 phút.`;
    }

    els.resultTimeLabel.textContent = isSpeedrun ? "THỜI GIAN BẤM GIỜ" : "THỜI LƯỢNG TRỤ VỮNG";
    els.resultTimeValue.textContent = formatTime(finalTimeMs);
    els.resultRankValue.textContent = computeRank(snapshot.mode, completed, finalTimeMs, snapshot.score);

    const avgSec = snapshot.correctCount > 0 ? (finalTimeMs / 1000 / snapshot.correctCount).toFixed(2) : "—";
    els.resultAccValue.textContent = `${acc}% • ${avgSec}s/mẫu`;
    els.resultScoreValue.textContent = `${snapshot.score.toLocaleString("vi-VN")} • ${snapshot.maxCombo}x`;

    const entries = Array.from(snapshot.statsByZ.entries())
      .map(([z, st]) => ({ el: BY_Z.get(z), wrong: st.wrong, totalMs: st.totalMs }))
      .sort((a, b) => (b.wrong * 10_000 + b.totalMs) - (a.wrong * 10_000 + a.totalMs))
      .slice(0, 3);

    els.reviewList.innerHTML = "";
    if (entries.length === 0) {
      els.reviewList.innerHTML = `<p style="color:#8b9bb4;">Chưa có dữ liệu phản hồi trong lượt này.</p>`;
    } else {
      entries.forEach(({ el, wrong, totalMs }) => {
        const div = document.createElement("div");
        div.className = "review-item";
        const errText = wrong > 0 ? `Sai ${wrong} lần` : `${(totalMs / 1000).toFixed(1)}s phản xạ`;
        div.innerHTML = `
          <div class="review-sym" style="border-color:${el.spectral};"><span>#${el.z}</span>${el.symbol}</div>
          <div class="review-body">
            <strong>${el.nameEn} (${el.nameVi}) — <span style="color:#f59e0b">${errText}</span></strong>
            <p>${el.tip}</p>
          </div>
        `;
        els.reviewList.appendChild(div);
      });
    }

    els.btnPlayAgain.dataset.mode = snapshot.mode;
    showScreen("result");
  }

  function quitToHome() {
    cancelAnimationFrame(rafId);
    if (window.ArcadeEngine) window.ArcadeEngine.stop();
    state = null;
    activeSpectralHex = "#38bdf8";
    showScreen("home");
  }

  function openReference() {
    buildPeriodicGrid(els.refGrid, true);
    els.refModal.hidden = false;
  }

  function closeReference() {
    els.refModal.hidden = true;
  }

  // Event bindings
  els.btnStartSpeedrun.addEventListener("click", () => startGame("speedrun", currentPlayer));
  els.btnStartSurvival.addEventListener("click", () => startGame("survival", currentPlayer));
  els.btnStartOrbital.addEventListener("click", () => startGame("orbital", currentPlayer));
  els.btnStartGravity.addEventListener("click", () => startGame("gravity", currentPlayer));
  els.btnPlayAgain.addEventListener("click", () => startGame(els.btnPlayAgain.dataset.mode || "speedrun", currentPlayer));
  els.playerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const player = {
      name: cleanLabel(els.playerName.value, 40),
      className: cleanLabel(els.playerClass.value, 20)
    };
    if (!player.name || !player.className) return;
    if (!currentPlayer) {
      currentPlayer = player;
      els.pilotValue.textContent = `${player.name} • ${player.className}`;
      els.pilotValue.title = `${player.name} • ${player.className}`;
      pendingMode = null;
      els.playerModal.hidden = true;
      return;
    }
    const mode = pendingMode;
    if (mode) startGame(mode, player);
  });
  els.btnCancelPlayer.hidden = true;
  els.playerBackdrop.addEventListener("click", () => {
    if (currentPlayer) closePlayerGate();
  });
  els.btnSwitchHome.addEventListener("click", quitToHome);
  els.btnQuit.addEventListener("click", quitToHome);
  els.brandBtn.addEventListener("click", quitToHome);
  els.brandBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      quitToHome();
    }
  });

  els.btnCatalyst.addEventListener("click", useCatalyst);
  els.btnSpectrum.addEventListener("click", useSpectrum);

  els.btnReference.addEventListener("click", openReference);
  els.btnCloseRef.addEventListener("click", closeReference);
  els.refBackdrop.addEventListener("click", closeReference);

  els.btnSound.addEventListener("click", () => {
    isMuted = !isMuted;
    localStorage.setItem(STORAGE_KEYS.muted, isMuted ? "1" : "0");
    syncMuteIcon();
  });

  window.addEventListener("keydown", (e) => {
    if (!els.playerModal.hidden && e.key === "Escape") {
      if (currentPlayer) closePlayerGate();
      return;
    }
    if (!els.refModal.hidden && e.key === "Escape") {
      closeReference();
      return;
    }
    if (!state || !screens.play.classList.contains("active")) return;

    if (e.key.toLowerCase() === "q") {
      useCatalyst();
      return;
    }
    if (e.key.toLowerCase() === "w") {
      useSpectrum();
      return;
    }

    if (isArcadeMode(state.mode)) {
      if (window.ArcadeEngine) window.ArcadeEngine.handleKey(e.key);
      return;
    }

    if (e.key >= "1" && e.key <= "6") {
      const idx = Number(e.key) - 1;
      const buttons = els.optionsGrid.querySelectorAll(".option-btn");
      const targetBtn = buttons[idx];
      if (targetBtn && !targetBtn.disabled && !targetBtn.classList.contains("eliminated")) {
        targetBtn.click();
      }
    }
  });

  // Init
  initCosmosCanvas();
  syncMuteIcon();
  updateHomeBests();
  subscribeLeaderboards();
  openPlayerGate();
})();

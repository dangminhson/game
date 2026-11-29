(() => {
  const ELEMENTS = window.ELEMENTS_36;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Gravity Sort Rules (each partitions Z=1..36 cleanly into 4 gates)
  const GAS_Z = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36]);
  const LIGHT_METAL_Z = new Set([3, 4, 11, 12, 13, 19, 20]);

  const GRAVITY_RULES = [
    {
      name: "PHA 1 // PHÂN THEO NHÓM HÓA HỌC",
      gates: [
        { title: "Kiềm & Kiềm thổ", sub: "Li, Be, Na, Mg, K, Ca" },
        { title: "KL Chuyển tiếp & Sau CT", sub: "Al, Sc–Zn, Ga" },
        { title: "Phi kim & Á kim", sub: "H, B, C, N, O, Si, P, S, Ge, As, Se" },
        { title: "Halogen & Khí hiếm", sub: "F, Cl, Br, He, Ne, Ar, Kr" }
      ],
      classify(el) {
        if (el.cat === "alkali" || el.cat === "alkaline") return 0;
        if (el.cat === "transition" || el.cat === "post-transition") return 1;
        if (el.cat === "nonmetal" || el.cat === "metalloid") return 2;
        return 3;
      }
    },
    {
      name: "PHA 2 // PHÂN THEO CHU KỲ (SỐ LỚP e⁻)",
      gates: [
        { title: "Chu kỳ 1 & 2", sub: "1–2 lớp (H → Ne)" },
        { title: "Chu kỳ 3", sub: "3 lớp (Na → Ar)" },
        { title: "Chu kỳ 4 (s & d)", sub: "K, Ca, Sc → Zn" },
        { title: "Chu kỳ 4 (p)", sub: "Ga, Ge, As, Se, Br, Kr" }
      ],
      classify(el) {
        if (el.z <= 10) return 0;
        if (el.z <= 18) return 1;
        if (el.z <= 30) return 2;
        return 3;
      }
    },
    {
      name: "PHA 3 // TRẠNG THÁI & BẢN CHẤT",
      gates: [
        { title: "Chất khí (ĐK thường)", sub: "H, He, N, O, F, Ne, Cl, Ar, Kr" },
        { title: "Kim loại nhẹ (s & Al)", sub: "Li, Be, Na, Mg, Al, K, Ca" },
        { title: "Kim loại d & Gali", sub: "Sc → Zn, Ga" },
        { title: "Phi kim rắn/lỏng & Á kim", sub: "B, C, Si, P, S, Ge, As, Se, Br" }
      ],
      classify(el) {
        if (GAS_Z.has(el.z)) return 0;
        if (LIGHT_METAL_Z.has(el.z)) return 1;
        if (el.z >= 21 && el.z <= 31) return 2;
        return 3;
      }
    },
    {
      name: "PHA 4 // HYPER-WARP: NHÓM HÓA HỌC",
      gates: [
        { title: "Kiềm & Kiềm thổ", sub: "Li, Be, Na, Mg, K, Ca" },
        { title: "KL Chuyển tiếp & Sau CT", sub: "Al, Sc–Zn, Ga" },
        { title: "Phi kim & Á kim", sub: "H, B, C, N, O, Si, P, S, Ge, As, Se" },
        { title: "Halogen & Khí hiếm", sub: "F, Cl, Br, He, Ne, Ar, Kr" }
      ],
      classify(el) {
        if (el.cat === "alkali" || el.cat === "alkaline") return 0;
        if (el.cat === "transition" || el.cat === "post-transition") return 1;
        if (el.cat === "nonmetal" || el.cat === "metalloid") return 2;
        return 3;
      }
    }
  ];

  let active = null;

  function setToast(msg, kind = "") {
    if (!active) return;
    const el = active.dom.toast;
    el.textContent = msg;
    el.className = `arcade-hint ${kind}`;
  }

  function resizeCanvas() {
    if (!active) return;
    const canvas = active.dom.canvas;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    active.width = Math.max(320, rect.width);
    active.height = Math.max(240, rect.height);
    canvas.width = Math.floor(active.width * dpr);
    canvas.height = Math.floor(active.height * dpr);
    active.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticles(x, y, color, count = 14, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      active.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.5 + Math.random() * 2.5,
        color,
        life: 1
      });
    }
  }

  // ==================== ORBITAL DEFENSE ====================
  function makeAsteroidLabel(el, waveIdx) {
    if (waveIdx === 0) return `Z=${el.z} • ${el.nameVi}`;
    if (waveIdx === 1) return Math.random() > 0.4 ? `Z=${el.z} • ${el.catLabel}` : `${el.nameEn} (${el.nameVi})`;
    if (waveIdx === 2) return Math.random() > 0.45 ? `Z=${el.z} • 3d` : `${el.nameVi} (Z=${el.z})`;
    // Wave 4 harder clues
    if (el.z === 35) return "Lỏng nâu đỏ (Z=35)";
    if (el.z === 36) return "Khí hiếm đích #36";
    if (el.z === 31) return "Tan trên tay (Z=31)";
    return Math.random() > 0.5 ? `Z=${el.z} • ${el.catLabel}` : `${el.nameEn}`;
  }

  function initOrbital(ctxObj) {
    active = {
      ...ctxObj,
      mode: "orbital",
      shields: 3,
      maxShields: 3,
      asteroids: [],
      lasers: [],
      particles: [],
      ammoSlots: [],
      spawnTimerMs: 600,
      turretAngle: -Math.PI / 2,
      jamMs: 0,
      shakeMs: 0,
      highlightedZ: null,
      deck: shuffle(ELEMENTS.filter((e) => e.z <= 10)),
      lastWave: -1
    };
    resizeCanvas();
    active.dom.orbitalControls.hidden = false;
    active.dom.gravityControls.hidden = true;
    active.dom.overlay.hidden = true;
    spawnAsteroid();
    syncAmmoDeck();
    setToast("Chọn hoặc bấm phím 1–6 bắn chặn thiên thạch!", "");
  }

  function getOrbitalWave(elapsedMs) {
    if (elapsedMs < 45_000) return 0;
    if (elapsedMs < 90_000) return 1;
    if (elapsedMs < 135_000) return 2;
    return 3;
  }

  function getPoolForWave(waveIdx) {
    if (waveIdx === 0) return ELEMENTS.filter((e) => e.z <= 10);
    if (waveIdx === 1) return ELEMENTS.filter((e) => e.z >= 11 && e.z <= 18);
    if (waveIdx === 2) return ELEMENTS.filter((e) => e.z >= 19 && e.z <= 30);
    return ELEMENTS.filter((e) => e.z >= 19 && e.z <= 36);
  }

  function spawnAsteroid() {
    if (!active) return;
    const elapsedMs = active.getElapsedMs();
    const waveIdx = getOrbitalWave(elapsedMs);
    if (waveIdx !== active.lastWave) {
      active.lastWave = waveIdx;
      active.deck = shuffle(getPoolForWave(waveIdx));
      const waveTitles = [
        "WAVE 1 // ĐAI HYDROGEN – NEON (1–10)",
        "WAVE 2 // VÀNH ĐAI CHU KỲ 3 (11–18)",
        "WAVE 3 // MƯA SAO BĂNG DÃY 3d (K–Zn)",
        "WAVE 4 // XUNG KÍCH CHU KỲ 4 → KRYPTON"
      ];
      active.dom.phaseBadge.textContent = waveTitles[waveIdx];
    }

    if (active.deck.length === 0) {
      active.deck = shuffle(getPoolForWave(waveIdx));
    }

    // Avoid duplicate Z simultaneously if possible
    let candidate = active.deck.pop();
    if (active.asteroids.some((a) => a.el.z === candidate.z) && active.deck.length > 0) {
      active.deck.unshift(candidate);
      candidate = active.deck.pop();
    }

    const cx = active.width / 2;
    const cy = active.height / 2;
    const angle = Math.random() * Math.PI * 2;
    const spawnDist = Math.hypot(cx, cy) + 26;
    const x = cx + Math.cos(angle) * spawnDist;
    const y = cy + Math.sin(angle) * spawnDist;

    // Speed scales gently with wave
    const baseSpeed = 24 + waveIdx * 6 + Math.random() * 8;

    active.asteroids.push({
      el: candidate,
      label: makeAsteroidLabel(candidate, waveIdx),
      x,
      y,
      angle,
      speed: baseSpeed,
      radius: 22,
      spawnedAt: performance.now(),
      rot: Math.random() * Math.PI * 2,
      rotSpd: (Math.random() - 0.5) * 1.4
    });

    syncAmmoDeck();
  }

  function syncAmmoDeck() {
    if (!active) return;
    // Keep existing slots stable; only replace unused slots with needed targets
    const needed = active.asteroids
      .slice()
      .sort((a, b) => distToCore(a) - distToCore(b))
      .map((a) => a.el);

    if (active.ammoSlots.length !== 6) {
      active.ammoSlots = shuffle(ELEMENTS).slice(0, 6);
    }

    const activeZSet = new Set(needed.map((e) => e.z));
    for (const targetEl of needed) {
      if (!active.ammoSlots.some((s) => s.z === targetEl.z)) {
        // Find a slot not currently active on screen
        const replaceIdx = active.ammoSlots.findIndex((s) => !activeZSet.has(s.z));
        if (replaceIdx !== -1) {
          active.ammoSlots[replaceIdx] = targetEl;
        }
      }
    }

    // Ensure distractors look distinct/unique
    const usedZ = new Set(active.ammoSlots.map((s) => s.z));
    const pool = shuffle(ELEMENTS.filter((e) => !usedZ.has(e.z)));
    for (let i = 0; i < 6; i++) {
      if (!active.ammoSlots[i] && pool.length) {
        active.ammoSlots[i] = pool.pop();
      }
    }

    renderOrbitalButtons();
  }

  function renderOrbitalButtons() {
    if (!active) return;
    const container = active.dom.orbitalControls;
    container.innerHTML = "";
    active.ammoSlots.forEach((el, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ammo-btn";
      if (active.highlightedZ === el.z) btn.classList.add("reticle-lock");
      btn.innerHTML = `
        <span class="key-hint">${idx + 1}</span>
        <span class="ammo-sym">${el.symbol}</span>
        <span class="ammo-sub">Z=${el.z}</span>
      `;
      btn.addEventListener("click", () => fireOrbitalAmmo(el, btn));
      container.appendChild(btn);
    });
  }

  function distToCore(a) {
    return Math.hypot(a.x - active.width / 2, a.y - active.height / 2);
  }

  function fireOrbitalAmmo(el, btnEl) {
    if (!active || active.jamMs > 0) return;
    const matches = active.asteroids
      .filter((a) => a.el.z === el.z)
      .sort((a, b) => distToCore(a) - distToCore(b));

    if (matches.length > 0) {
      const targetAst = matches[0];
      const cx = active.width / 2;
      const cy = active.height / 2;
      active.turretAngle = Math.atan2(targetAst.y - cy, targetAst.x - cx);
      active.lasers.push({
        x1: cx + Math.cos(active.turretAngle) * 26,
        y1: cy + Math.sin(active.turretAngle) * 26,
        x2: targetAst.x,
        y2: targetAst.y,
        color: targetAst.el.spectral || "#38bdf8",
        life: 1
      });
      spawnParticles(targetAst.x, targetAst.y, targetAst.el.spectral || "#38bdf8", 16, 150);

      const idx = active.asteroids.indexOf(targetAst);
      if (idx !== -1) active.asteroids.splice(idx, 1);
      if (active.highlightedZ === targetAst.el.z) active.highlightedZ = null;

      const reactionMs = performance.now() - targetAst.spawnedAt;
      active.hooks.onCorrect(targetAst.el, reactionMs, (msg) => setToast(msg, "ok"));

      if (active.asteroids.length === 0) {
        spawnAsteroid();
      } else {
        syncAmmoDeck();
      }
    } else {
      active.jamMs = 420;
      if (btnEl) {
        btnEl.classList.add("jammed");
        setTimeout(() => btnEl.classList.remove("jammed"), 380);
      }
      active.hooks.onWrong(el, false, () => setToast(`BẮN TRƯỢT! Không có thiên thạch ${el.symbol} trên radar.`, "err"));
    }
  }

  function updateOrbital(dtSec, isFrozen) {
    const cx = active.width / 2;
    const cy = active.height / 2;
    const coreRadius = 30;
    const slowFactor = isFrozen ? 0.25 : 1;

    if (active.jamMs > 0) active.jamMs = Math.max(0, active.jamMs - dtSec * 1000);
    if (active.shakeMs > 0) active.shakeMs = Math.max(0, active.shakeMs - dtSec * 1000);

    const waveIdx = getOrbitalWave(active.getElapsedMs());
    const spawnIntervalMs = Math.max(1550, 2950 - waveIdx * 380);
    const maxOnScreen = waveIdx >= 2 ? 4 : 3;

    active.spawnTimerMs -= dtSec * 1000 * slowFactor;
    if (active.spawnTimerMs <= 0) {
      active.spawnTimerMs = spawnIntervalMs;
      if (active.asteroids.length < maxOnScreen) {
        spawnAsteroid();
      }
    }

    for (let i = active.asteroids.length - 1; i >= 0; i--) {
      const a = active.asteroids[i];
      const dx = cx - a.x;
      const dy = cy - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0) {
        a.x += (dx / dist) * a.speed * slowFactor * dtSec;
        a.y += (dy / dist) * a.speed * slowFactor * dtSec;
      }
      a.rot += a.rotSpd * dtSec;

      if (dist <= coreRadius + a.radius * 0.65) {
        active.asteroids.splice(i, 1);
        active.shields -= 1;
        active.shakeMs = 340;
        if (active.highlightedZ === a.el.z) active.highlightedZ = null;
        spawnParticles(a.x, a.y, "#f43f5e", 22, 175);
        active.hooks.onWrong(a.el, true, () =>
          setToast(`VA CHẠM! ${a.el.symbol} (${a.el.nameVi}) xuyên giáp (-1 Lá chắn)`, "err")
        );
        active.hooks.updateShields(active.shields, active.maxShields);

        if (active.shields <= 0) {
          active.hooks.endGame(false);
          return;
        }
        if (active.asteroids.length === 0) spawnAsteroid();
        else syncAmmoDeck();
      }
    }

    for (let i = active.lasers.length - 1; i >= 0; i--) {
      active.lasers[i].life -= dtSec * 4.5;
      if (active.lasers[i].life <= 0) active.lasers.splice(i, 1);
    }
  }

  function drawOrbital() {
    const ctx = active.ctx;
    const w = active.width;
    const h = active.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (active.shakeMs > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    }

    const cx = w / 2;
    const cy = h / 2;

    // Radar rings
    [70, 130, 195].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
      ctx.setLineDash([4, 6]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Lasers
    for (const l of active.lasers) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, l.life);
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 3.5;
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Asteroids
    for (const a of active.asteroids) {
      const color = a.el.spectral || "#38bdf8";
      ctx.save();
      ctx.translate(a.x, a.y);

      // Threat aura if close
      const d = Math.hypot(a.x - cx, a.y - cy);
      if (d < 115) {
        ctx.beginPath();
        ctx.arc(0, 0, a.radius + 6, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(244, 63, 94, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Hex/polygon rock
      ctx.save();
      ctx.rotate(a.rot);
      ctx.beginPath();
      for (let k = 0; k < 7; k++) {
        const ang = (Math.PI * 2 * k) / 7;
        const rad = a.radius * (k % 2 === 0 ? 1 : 0.84);
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(10, 17, 34, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();

      // Label tag
      ctx.font = "700 11px 'IBM Plex Mono', monospace";
      const textWidth = ctx.measureText(a.label).width;
      const boxW = textWidth + 14;
      ctx.fillStyle = "rgba(3, 5, 12, 0.88)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.fillRect(-boxW / 2, a.radius + 5, boxW, 19);
      ctx.strokeRect(-boxW / 2, a.radius + 5, boxW, 19);

      ctx.fillStyle = "#eef2ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(a.label, 0, a.radius + 14.5);

      ctx.restore();
    }

    // Central Station Core + Shield Arcs
    for (let s = 0; s < active.shields; s++) {
      const start = -Math.PI / 2 + s * ((Math.PI * 2) / 3) + 0.14;
      const end = start + ((Math.PI * 2) / 3) - 0.28;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, start, end);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Turret Barrel
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(active.turretAngle);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(10, -3, 18, 6);
    ctx.restore();

    // Core orb
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fillStyle = "#091020";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    ctx.fillStyle = "#bae6fd";
    ctx.font = "700 10px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CORE", cx, cy);

    drawParticles(ctx);
    ctx.restore();
  }

  // ==================== GRAVITY SORT (BLACK HOLE CONVEYOR) ====================
  const GATE_COLORS = ["#fb923c", "#38bdf8", "#34d399", "#a78bfa"];
  const GATE_KEYS = ["A / 1", "S / 2", "D / 3", "F / 4"];

  function initGravity(ctxObj) {
    active = {
      ...ctxObj,
      mode: "gravity",
      shields: 3,
      maxShields: 3,
      particles: [],
      flyingOrbs: [],
      queue: [],
      deck: shuffle(ELEMENTS),
      leadX: 70,
      leadStartTime: performance.now(),
      ruleIndex: 0,
      graceMs: 1200,
      highlightedGate: null,
      bhSpin: 0,
      shakeMs: 0
    };
    resizeCanvas();
    active.dom.orbitalControls.hidden = true;
    active.dom.gravityControls.hidden = false;
    active.dom.overlay.hidden = true;

    for (let i = 0; i < 4; i++) pushGravityQueue();
    renderGravityGates(true);
    setToast("Bấm A / S / D / F (hoặc 1–4) để phân luồng hạt trước khi rơi vào Hố Đen!", "");
  }

  function pushGravityQueue() {
    if (active.deck.length === 0) active.deck = shuffle(ELEMENTS);
    active.queue.push(active.deck.pop());
  }

  function getGravityRuleIdx(elapsedMs) {
    if (elapsedMs < 45_000) return 0;
    if (elapsedMs < 90_000) return 1;
    if (elapsedMs < 135_000) return 2;
    return 3;
  }

  function renderGravityGates(announce = false) {
    if (!active) return;
    const rule = GRAVITY_RULES[active.ruleIndex];
    active.dom.phaseBadge.textContent = rule.name;

    const container = active.dom.gravityControls;
    container.innerHTML = "";
    rule.gates.forEach((g, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gate-btn g${idx}`;
      if (active.highlightedGate === idx) btn.classList.add("gate-highlight");
      btn.innerHTML = `
        <span class="gate-keys">[${GATE_KEYS[idx]}]</span>
        <span class="gate-title">${g.title}</span>
        <span class="gate-examples">${g.sub}</span>
      `;
      btn.addEventListener("click", () => chooseGravityGate(idx, btn));
      container.appendChild(btn);
    });

    if (announce) {
      active.dom.overlayTitle.textContent = rule.name;
      active.dom.overlaySub.textContent = "Quan sát 4 cổng phân loại mới bên dưới!";
      active.dom.overlay.hidden = false;
      setTimeout(() => {
        if (active && active.mode === "gravity") active.dom.overlay.hidden = true;
      }, 1500);
    }
  }

  function chooseGravityGate(gateIdx, btnEl) {
    if (!active || active.queue.length === 0) return;
    const lead = active.queue[0];
    const rule = GRAVITY_RULES[active.ruleIndex];
    const expected = rule.classify(lead);
    const bhX = active.width - 74;
    const cy = active.height * 0.48;

    const gateTargetY = (active.height * 0.2) + gateIdx * (active.height * 0.2);

    if (gateIdx === expected) {
      active.queue.shift();
      pushGravityQueue();

      active.flyingOrbs.push({
        x: active.leadX,
        y: cy,
        tx: bhX - 55,
        ty: gateTargetY,
        color: GATE_COLORS[gateIdx],
        sym: lead.symbol,
        t: 0
      });
      spawnParticles(active.leadX, cy, GATE_COLORS[gateIdx], 12, 130);

      if (btnEl) {
        btnEl.classList.add("gate-hit");
        setTimeout(() => btnEl.classList.remove("gate-hit"), 200);
      }

      const reactionMs = performance.now() - active.leadStartTime;
      active.leadX = 76;
      active.leadStartTime = performance.now();
      active.highlightedGate = null;

      active.hooks.onCorrect(lead, reactionMs, (msg) => setToast(msg, "ok"));
      renderGravityGates(false);
    } else {
      active.shields -= 1;
      active.shakeMs = 300;
      if (btnEl) {
        btnEl.classList.add("gate-miss");
        setTimeout(() => btnEl.classList.remove("gate-miss"), 320);
      }
      spawnParticles(active.leadX, cy, "#f43f5e", 16, 150);

      const expectedGateName = rule.gates[expected].title;
      active.hooks.onWrong(lead, true, () =>
        setToast(`NHẦM CỔNG! ${lead.symbol} (${lead.nameVi}) thuộc "${expectedGateName}" (-1 Lá chắn)`, "err")
      );
      active.hooks.updateShields(active.shields, active.maxShields);

      // Advance orb so player isn't stuck on same one after penalty
      active.queue.shift();
      pushGravityQueue();
      active.leadX = 76;
      active.leadStartTime = performance.now();
      active.highlightedGate = null;
      renderGravityGates(false);

      if (active.shields <= 0) {
        active.hooks.endGame(false);
      }
    }
  }

  function updateGravity(dtSec, isFrozen) {
    active.bhSpin += dtSec * 2.2;
    if (active.shakeMs > 0) active.shakeMs = Math.max(0, active.shakeMs - dtSec * 1000);

    const elapsedMs = active.getElapsedMs();
    const nextRule = getGravityRuleIdx(elapsedMs);
    if (nextRule !== active.ruleIndex) {
      active.ruleIndex = nextRule;
      active.graceMs = 1700;
      active.highlightedGate = null;
      active.leadX = Math.min(active.leadX, active.width * 0.35);
      renderGravityGates(true);
    }

    for (let i = active.flyingOrbs.length - 1; i >= 0; i--) {
      const f = active.flyingOrbs[i];
      f.t += dtSec * 5;
      if (f.t >= 1) active.flyingOrbs.splice(i, 1);
    }

    if (active.graceMs > 0) {
      active.graceMs = Math.max(0, active.graceMs - dtSec * 1000);
      return;
    }

    const trackEnd = active.width - 102;
    const trackLen = Math.max(200, trackEnd - 76);
    const speedBase = active.ruleIndex === 3 ? trackLen / 4.4 : trackLen / (6.6 - active.ruleIndex * 0.65);
    const speed = isFrozen ? speedBase * 0.22 : speedBase;

    active.leadX += speed * dtSec;

    if (active.leadX >= trackEnd) {
      const lost = active.queue.shift();
      pushGravityQueue();
      active.shields -= 1;
      active.shakeMs = 340;
      active.highlightedGate = null;
      spawnParticles(trackEnd + 18, active.height * 0.48, "#f43f5e", 20, 160);

      active.hooks.onWrong(lost, true, () =>
        setToast(`BỊ HỐ ĐEN NUỐT! ${lost.symbol} (${lost.nameVi}) rơi qua chân trời sự kiện (-1 Lá chắn)`, "err")
      );
      active.hooks.updateShields(active.shields, active.maxShields);

      active.leadX = 76;
      active.leadStartTime = performance.now();
      renderGravityGates(false);

      if (active.shields <= 0) {
        active.hooks.endGame(false);
      }
    }
  }

  function drawGravity() {
    const ctx = active.ctx;
    const w = active.width;
    const h = active.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (active.shakeMs > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    }

    const trackY = h * 0.48;
    const startX = 76;
    const bhX = w - 68;
    const trackEnd = w - 102;

    // Conveyor guide rail
    const railGrad = ctx.createLinearGradient(startX, trackY, trackEnd, trackY);
    railGrad.addColorStop(0, "rgba(56, 189, 248, 0.25)");
    railGrad.addColorStop(0.7, "rgba(167, 139, 250, 0.35)");
    railGrad.addColorStop(1, "rgba(244, 63, 94, 0.7)");
    ctx.strokeStyle = railGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX - 30, trackY);
    ctx.lineTo(bhX, trackY);
    ctx.stroke();

    // 4 Gate receptor markers on right side
    for (let g = 0; g < 4; g++) {
      const gy = h * 0.2 + g * (h * 0.2);
      ctx.fillStyle = GATE_COLORS[g];
      ctx.globalAlpha = active.highlightedGate === g ? 0.95 : 0.45;
      ctx.fillRect(bhX - 58, gy - 12, 6, 24);
      ctx.font = "700 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "right";
      ctx.fillText(GATE_KEYS[g], bhX - 64, gy + 3);
    }
    ctx.globalAlpha = 1;

    // Black Hole Event Horizon
    ctx.save();
    ctx.translate(bhX, trackY);
    ctx.rotate(active.bhSpin);
    for (let r = 46; r >= 26; r -= 7) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 1.45);
      ctx.strokeStyle = r > 35 ? "rgba(167, 139, 250, 0.35)" : "rgba(251, 146, 60, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(bhX, trackY, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#000000";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#a78bfa";
    ctx.stroke();

    // Flying sorted orbs
    for (const f of active.flyingOrbs) {
      const px = f.x + (f.tx - f.x) * f.t;
      const py = f.y + (f.ty - f.y) * f.t;
      ctx.beginPath();
      ctx.arc(px, py, 16 * (1 - f.t * 0.3), 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.fill();
    }

    // Upcoming queue preview (top-left)
    ctx.fillStyle = "#8b9bb4";
    ctx.font = "700 10px 'IBM Plex Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText("HÀNG CHỜ TIẾP THEO:", 18, 26);

    for (let i = 1; i < active.queue.length; i++) {
      const qEl = active.queue[i];
      const qx = 18 + (i - 1) * 56;
      ctx.fillStyle = "rgba(14, 22, 41, 0.9)";
      ctx.strokeStyle = qEl.spectral || "#38bdf8";
      ctx.lineWidth = 1.2;
      ctx.fillRect(qx, 36, 48, 30);
      ctx.strokeRect(qx, 36, 48, 30);
      ctx.fillStyle = "#eef2ff";
      ctx.font = "800 13px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(qEl.symbol, qx + 24, 55);
    }

    // Active Lead Element Capsule
    if (active.queue.length > 0) {
      const lead = active.queue[0];
      const pct = Math.min(1, Math.max(0, (active.leadX - startX) / Math.max(1, trackEnd - startX)));
      const color = lead.spectral || "#38bdf8";

      ctx.save();
      ctx.translate(active.leadX, trackY);

      // Danger ring near black hole
      if (pct > 0.7) {
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(244, 63, 94, 0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 31, 0, Math.PI * 2);
      ctx.fillStyle = "#0b1326";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 21px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lead.symbol, 0, -4);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 10px 'IBM Plex Mono', monospace";
      const subText = active.ruleIndex >= 2 ? `Z = ${lead.z}` : lead.nameVi;
      ctx.fillText(subText, 0, 15);
      ctx.restore();
    }

    drawParticles(ctx);
    ctx.restore();
  }

  function drawParticles(ctx) {
    for (const p of active.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ==================== PUBLIC ARCADE INTERFACE ====================
  window.ArcadeEngine = {
    start(mode, dom, hooks, getElapsedMs) {
      const ctx = dom.canvas.getContext("2d");
      const base = { dom, hooks, ctx, getElapsedMs, width: 640, height: 340 };
      if (mode === "orbital") initOrbital(base);
      else initGravity(base);
      window.addEventListener("resize", resizeCanvas);
    },

    stop() {
      window.removeEventListener("resize", resizeCanvas);
      active = null;
    },

    tick(dtSec, isFrozen) {
      if (!active) return;
      for (let i = active.particles.length - 1; i >= 0; i--) {
        const p = active.particles[i];
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.life -= dtSec * 2.2;
        if (p.life <= 0) active.particles.splice(i, 1);
      }

      if (active.mode === "orbital") {
        updateOrbital(dtSec, isFrozen);
        if (active) drawOrbital();
      } else {
        updateGravity(dtSec, isFrozen);
        if (active) drawGravity();
      }
    },

    useCatalyst() {
      if (!active) return false;
      if (active.mode === "orbital") {
        if (active.asteroids.length === 0) return false;
        const closest = active.asteroids.slice().sort((a, b) => distToCore(a) - distToCore(b))[0];
        const cx = active.width / 2;
        const cy = active.height / 2;
        active.turretAngle = Math.atan2(closest.y - cy, closest.x - cx);
        active.lasers.push({ x1: cx, y1: cy, x2: closest.x, y2: closest.y, color: "#67e8f9", life: 1 });
        spawnParticles(closest.x, closest.y, "#67e8f9", 18, 160);
        active.asteroids.splice(active.asteroids.indexOf(closest), 1);
        active.hooks.onCorrect(closest.el, 500, () => setToast(`XÚC TÁC EMP: Phá hủy tức thì ${closest.el.symbol} (${closest.el.nameVi})!`, "info"));
        if (active.asteroids.length === 0) spawnAsteroid();
        else syncAmmoDeck();
        return true;
      } else {
        if (active.queue.length === 0) return false;
        const lead = active.queue[0];
        const expected = GRAVITY_RULES[active.ruleIndex].classify(lead);
        chooseGravityGate(expected, null);
        setToast(`XÚC TÁC: Tự động bẻ lái ${lead.symbol} vào đúng cổng!`, "info");
        return true;
      }
    },

    useSpectrum() {
      if (!active) return false;
      if (active.mode === "orbital") {
        if (active.asteroids.length === 0) return false;
        const closest = active.asteroids.slice().sort((a, b) => distToCore(a) - distToCore(b))[0];
        active.highlightedZ = closest.el.z;
        renderOrbitalButtons();
        setToast(`LỌC QUANG PHỔ: Đã khóa mục tiêu ${closest.el.symbol} cho thiên thạch gần nhất!`, "info");
        return true;
      } else {
        if (active.queue.length === 0) return false;
        const lead = active.queue[0];
        active.highlightedGate = GRAVITY_RULES[active.ruleIndex].classify(lead);
        renderGravityGates(false);
        setToast(`LỌC QUANG PHỔ: Cổng đúng cho ${lead.symbol} đã được phát sáng!`, "info");
        return true;
      }
    },

    handleKey(key) {
      if (!active) return;
      const lower = key.toLowerCase();
      if (active.mode === "orbital") {
        if (key >= "1" && key <= "6") {
          const idx = Number(key) - 1;
          const btn = active.dom.orbitalControls.querySelectorAll(".ammo-btn")[idx];
          if (btn) btn.click();
        }
      } else {
        const keyMap = { "1": 0, "a": 0, "2": 1, "s": 1, "3": 2, "d": 2, "4": 3, "f": 3 };
        if (lower in keyMap) {
          const idx = keyMap[lower];
          const btn = active.dom.gravityControls.querySelectorAll(".gate-btn")[idx];
          if (btn) btn.click();
        }
      }
    }
  };
})();

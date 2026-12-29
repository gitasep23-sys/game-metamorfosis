// Main game controller & loop for Petualangan Metamorfosis
(() => {
  const SAVE_KEY = "metamorfosis_sd3_save_v1";
  const LEVELS = window.GAME_DATA.levels;

  const canvas = document.getElementById("gameCanvas");
  const renderer = new window.GameRenderer(canvas);

  const el = {
    hud: document.getElementById("hud"),
    hudHearts: document.getElementById("hudHearts"),
    hudScore: document.getElementById("hudScore"),
    cycleStrip: document.getElementById("cycleStrip"),
    goalBarFill: document.getElementById("goalBarFill"),
    goalBarText: document.getElementById("goalBarText"),
    btnSound: document.getElementById("btnSound"),
    btnPause: document.getElementById("btnPause"),
    missionBanner: document.getElementById("missionBanner"),
    missionBadge: document.getElementById("missionBadge"),
    missionText: document.getElementById("missionText"),
    evolveOverlay: document.getElementById("evolveOverlay"),
    evolveEmoji: document.getElementById("evolveEmoji"),
    evolveTitle: document.getElementById("evolveTitle"),
    evolveDesc: document.getElementById("evolveDesc"),
    btnEvolveNext: document.getElementById("btnEvolveNext"),
    titleScreen: document.getElementById("titleScreen"),
    totalStarsLabel: document.getElementById("totalStarsLabel"),
    btnPlay: document.getElementById("btnPlay"),
    btnLevels: document.getElementById("btnLevels"),
    btnLearn: document.getElementById("btnLearn"),
    levelScreen: document.getElementById("levelScreen"),
    levelGrid: document.getElementById("levelGrid"),
    btnCloseLevels: document.getElementById("btnCloseLevels"),
    btnBackTitleFromLevels: document.getElementById("btnBackTitleFromLevels"),
    learnScreen: document.getElementById("learnScreen"),
    learnTabs: document.getElementById("learnTabs"),
    learnContent: document.getElementById("learnContent"),
    btnCloseLearn: document.getElementById("btnCloseLearn"),
    btnBackTitleFromLearn: document.getElementById("btnBackTitleFromLearn"),
    quizScreen: document.getElementById("quizScreen"),
    quizProgress: document.getElementById("quizProgress"),
    quizEmoji: document.getElementById("quizEmoji"),
    quizQuestion: document.getElementById("quizQuestion"),
    quizOptions: document.getElementById("quizOptions"),
    quizFeedback: document.getElementById("quizFeedback"),
    btnQuizNext: document.getElementById("btnQuizNext"),
    pauseScreen: document.getElementById("pauseScreen"),
    pauseMeta: document.getElementById("pauseMeta"),
    btnResume: document.getElementById("btnResume"),
    btnRestartLevel: document.getElementById("btnRestartLevel"),
    btnQuitToTitle: document.getElementById("btnQuitToTitle"),
    resultScreen: document.getElementById("resultScreen"),
    resultBadge: document.getElementById("resultBadge"),
    resultStars: document.getElementById("resultStars"),
    resultTitle: document.getElementById("resultTitle"),
    resultSummary: document.getElementById("resultSummary"),
    resultCycle: document.getElementById("resultCycle"),
    resultScore: document.getElementById("resultScore"),
    resultQuiz: document.getElementById("resultQuiz"),
    btnNextLevel: document.getElementById("btnNextLevel"),
    btnReplayLevel: document.getElementById("btnReplayLevel"),
    btnResultMenu: document.getElementById("btnResultMenu"),
    gameOverScreen: document.getElementById("gameOverScreen"),
    gameOverMsg: document.getElementById("gameOverMsg"),
    btnRetryStage: document.getElementById("btnRetryStage"),
    btnRetryMenu: document.getElementById("btnRetryMenu"),
    controlHint: document.getElementById("controlHint"),
    controlHintText: document.getElementById("controlHintText"),
    touchControls: document.getElementById("touchControls"),
    touchLeft: document.getElementById("touchLeft"),
    touchRight: document.getElementById("touchRight"),
    touchDown: document.getElementById("touchDown"),
    touchJump: document.getElementById("touchJump")
  };

  let save = loadSave();
  let width = window.innerWidth;
  let height = window.innerHeight;
  let lastTime = performance.now();

  const keys = { left: false, right: false, up: false, down: false, jump: false };
  let jumpJustPressed = false;

  const state = {
    screen: "title", // title | playing | paused | evolving | quiz | result | gameover
    time: 0,
    levelIndex: 0,
    stageIndex: 0,
    levelId: "butterfly",
    stageId: "egg",
    theme: "meadow",
    mode: "meadow-egg",
    hearts: 3,
    score: 0,
    collected: 0,
    target: 5,
    scrollX: 0,
    spawnTimer: 0,
    hazardTimer: 0,
    missionTimer: 0,
    player: null,
    platforms: [],
    collectibles: [],
    hazards: [],
    particles: [],
    popups: [],
    confetti: [],
    quizIndex: 0,
    quizCorrect: 0,
    quizAnswered: false,
    learnTabIndex: 0
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.stars === "object") return parsed;
      }
    } catch (_) {}
    return { stars: { butterfly: 0, frog: 0, grasshopper: 0 }, bestScore: {} };
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  function getTotalStars() {
    return LEVELS.reduce((acc, lv) => acc + (save.stars[lv.id] || 0), 0);
  }

  function updateTitleStars() {
    el.totalStarsLabel.textContent = `⭐ Bintang Kamu: ${getTotalStars()} / ${LEVELS.length * 3}`;
  }

  function handleResize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.resize(width, height, dpr);
    if (state.screen === "playing" && state.platforms.length > 0) {
      buildPlatformsForStage();
    }
  }

  function showOnlyOverlay(target) {
    [
      el.titleScreen,
      el.levelScreen,
      el.learnScreen,
      el.quizScreen,
      el.pauseScreen,
      el.resultScreen,
      el.gameOverScreen,
      el.evolveOverlay
    ].forEach((node) => node.classList.add("hidden"));
    if (target) target.classList.remove("hidden");
  }

  function setHudVisible(visible) {
    el.hud.classList.toggle("hidden", !visible);
    el.controlHint.classList.toggle("hidden", !visible);
    el.touchControls.classList.toggle("hidden", !visible);
    if (!visible) el.missionBanner.classList.add("hidden");
  }

  function goToTitle() {
    state.screen = "title";
    state.theme = "meadow";
    state.mode = "meadow-egg";
    state.confetti = [];
    window.sound.stopMusic();
    setHudVisible(false);
    updateTitleStars();
    showOnlyOverlay(el.titleScreen);
  }

  function openLevelSelect() {
    window.sound.click();
    el.levelGrid.innerHTML = "";
    LEVELS.forEach((lv, idx) => {
      const stars = save.stars[lv.id] || 0;
      const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
      const chain = lv.stages.map((s) => `${s.icon} ${s.name}`).join(" → ");
      const card = document.createElement("div");
      card.className = `level-card theme-${lv.theme}`;
      card.innerHTML = `
        <div class="level-emoji">${lv.icon}</div>
        <span class="level-type-pill ${lv.isPerfect ? "pill-perfect" : "pill-imperfect"}">${lv.typeLabel}</span>
        <h3>${lv.title}</h3>
        <div class="level-chain">${chain}</div>
        <div class="level-stars" aria-label="${stars} dari 3 bintang">${starStr}</div>
        <button class="btn btn-primary" type="button">Main ▶</button>
      `;
      card.querySelector("button").addEventListener("click", () => startLevel(idx));
      el.levelGrid.appendChild(card);
    });
    showOnlyOverlay(el.levelScreen);
  }

  function openLearnScreen() {
    window.sound.click();
    renderLearnTabs();
    renderLearnContent();
    showOnlyOverlay(el.learnScreen);
  }

  function renderLearnTabs() {
    el.learnTabs.innerHTML = "";
    LEVELS.forEach((lv, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `learn-tab ${idx === state.learnTabIndex ? "active" : ""}`;
      btn.textContent = `${lv.icon} ${lv.title}`;
      btn.addEventListener("click", () => {
        window.sound.click();
        state.learnTabIndex = idx;
        renderLearnTabs();
        renderLearnContent();
      });
      el.learnTabs.appendChild(btn);
    });
  }

  function renderLearnContent() {
    const lv = LEVELS[state.learnTabIndex];
    const html = `
      <div class="learn-stages">
        ${lv.stages
          .map(
            (s, i) => `
          <div class="learn-stage-card">
            <div class="learn-stage-num">Tahap ${i + 1}</div>
            <div class="learn-stage-emoji">${s.icon}</div>
            <h4>${s.name}</h4>
            <p>${s.fact}</p>
          </div>
        `
          )
          .join("")}
      </div>
    `;
    el.learnContent.innerHTML = html;
  }

  function startLevel(levelIndex) {
    window.sound.ensureContext();
    window.sound.click();
    state.levelIndex = levelIndex;
    state.stageIndex = 0;
    state.score = 0;
    state.hearts = 3;
    state.confetti = [];
    window.sound.startMusic();
    startStage(0);
  }

  function startStage(stageIndex) {
    const lv = LEVELS[state.levelIndex];
    const st = lv.stages[stageIndex];
    state.stageIndex = stageIndex;
    state.levelId = lv.id;
    state.stageId = st.id;
    state.theme = lv.theme;
    state.mode = st.mode;
    state.collected = 0;
    state.target = st.target;
    state.spawnTimer = 0.2;
    state.hazardTimer = 1.6;
    state.collectibles = [];
    state.hazards = [];
    state.particles = [];
    state.popups = [];

    const groundY = getGroundY();
    state.player = {
      x: state.mode === "shield" ? width / 2 : Math.max(90, width * 0.16),
      y:
        state.mode === "swim" || state.mode === "fly"
          ? height * 0.5
          : state.mode === "shield"
          ? height * 0.44
          : groundY - 22,
      vx: 0,
      vy: 0,
      r: 22,
      facing: 1,
      onGround: false,
      invuln: 0,
      shieldTimer: 0,
      squashX: 1,
      squashY: 1,
      coyote: 0
    };

    buildPlatformsForStage();
    seedInitialCollectibles();

    state.screen = "playing";
    showOnlyOverlay(null);
    setHudVisible(true);
    updateHud();
    showMissionBanner(`Tahap ${stageIndex + 1}: ${st.name}`, st.mission);
    el.controlHintText.textContent = st.hint;
  }

  function getGroundY() {
    if (state.theme === "pond" && state.mode !== "swim") return height - 68;
    return height - 62;
  }

  function buildPlatformsForStage() {
    state.platforms = [];
    const gY = getGroundY();
    if (state.mode === "platform" || state.mode === "glide") {
      // Safe stepping ledges tailored to viewport
      const layouts =
        state.theme === "pond"
          ? [
              { x: 0.06, y: gY - 24, w: 0.2 },
              { x: 0.34, y: gY - 108, w: 0.18 },
              { x: 0.6, y: gY - 178, w: 0.18 },
              { x: 0.78, y: gY - 62, w: 0.17 },
              { x: 0.14, y: gY - 210, w: 0.17 },
              { x: 0.44, y: gY - 275, w: 0.16 }
            ]
          : [
              { x: 0.12, y: gY - 105, w: 0.2 },
              { x: 0.4, y: gY - 175, w: 0.2 },
              { x: 0.68, y: gY - 115, w: 0.2 },
              { x: 0.25, y: gY - 265, w: 0.18 },
              { x: 0.56, y: gY - 280, w: 0.18 }
            ];
      layouts.forEach((l) => {
        state.platforms.push({
          x: width * l.x,
          y: Math.max(155, l.y),
          w: Math.max(96, width * l.w),
          h: 22
        });
      });
      if (state.theme === "pond" && state.player && state.player.y > gY - 20) {
        state.player.x = state.platforms[0].x + state.platforms[0].w / 2;
        state.player.y = state.platforms[0].y - 24;
      }
    }
  }

  function getCollectibleKind() {
    if (state.levelId === "butterfly") {
      if (state.stageId === "egg") return "dew";
      if (state.stageId === "larva") return "leaf";
      if (state.stageId === "pupa") return "sunorb";
      return "nectar";
    }
    if (state.levelId === "frog") {
      if (state.stageId === "egg") return "bubble";
      if (state.stageId === "tadpole") return "algae";
      return "bug";
    }
    if (state.stageId === "egg") return "sunorb";
    if (state.stageId === "nymph") return "grass";
    return "leaf";
  }

  function seedInitialCollectibles() {
    const count = state.mode === "shield" ? 2 : 3;
    for (let i = 0; i < count; i++) {
      spawnCollectible();
    }
  }

  function spawnCollectible() {
    const kind = getCollectibleKind();
    const gY = getGroundY();
    let x = 80 + Math.random() * (width - 160);
    let y = gY - 40;

    if (state.mode === "meadow-egg") {
      y = gY - 26 - Math.random() * 68;
    } else if (state.mode === "shield") {
      x = 90 + Math.random() * (width - 180);
      y = 95;
    } else if (state.mode === "swim") {
      x = width + 36;
      y = 125 + Math.random() * (height - 230);
    } else if (state.mode === "fly") {
      x = width + 36;
      y = 125 + Math.random() * (gY - 190);
    } else if (state.platforms.length > 0 && Math.random() < 0.72) {
      const p = state.platforms[Math.floor(Math.random() * state.platforms.length)];
      x = p.x + 24 + Math.random() * Math.max(20, p.w - 48);
      y = p.y - 34 - Math.random() * 28;
    } else {
      y = gY - 46 - Math.random() * 90;
    }

    state.collectibles.push({
      x,
      y,
      r: 16,
      kind,
      phase: Math.random() * Math.PI * 2,
      vx: state.mode === "swim" || state.mode === "fly" ? -(95 + Math.random() * 55) : 0,
      vy: state.mode === "shield" ? 95 + Math.random() * 45 : 0
    });
  }

  function spawnHazard() {
    const gY = getGroundY();
    const fromRight = Math.random() < 0.55;
    const x = fromRight ? width + 36 : -36;
    const dir = fromRight ? -1 : 1;

    if (state.mode === "meadow-egg") {
      const kind = state.levelId === "butterfly" ? "ant" : "beetle";
      state.hazards.push({
        kind,
        x,
        y: gY - 14,
        vx: dir * (105 + Math.random() * 45),
        vy: 0,
        r: 16,
        phase: Math.random() * 6
      });
    } else if (state.mode === "shield") {
      state.hazards.push({
        kind: "rain",
        x: 70 + Math.random() * (width - 140),
        y: -25,
        vx: 0,
        vy: 165 + Math.random() * 65,
        r: 14,
        phase: Math.random() * 6
      });
    } else if (state.mode === "swim") {
      state.hazards.push({
        kind: "fish",
        x: width + 40,
        y: 120 + Math.random() * (height - 220),
        vx: -(135 + Math.random() * 65),
        vy: 0,
        r: 19,
        phase: Math.random() * 6
      });
    } else if (state.mode === "fly") {
      state.hazards.push({
        kind: "bird",
        x: width + 40,
        y: 125 + Math.random() * (gY - 210),
        vx: -(150 + Math.random() * 70),
        vy: 0,
        r: 20,
        phase: Math.random() * 6
      });
    } else {
      // platform / glide
      const useSpider = state.levelId === "grasshopper" && Math.random() < 0.45;
      if (useSpider) {
        const sx = 120 + Math.random() * (width - 240);
        state.hazards.push({
          kind: "spider",
          x: sx,
          y: 150 + Math.random() * 140,
          vx: 0,
          vy: 55,
          minY: 140,
          maxY: Math.min(gY - 70, 320),
          r: 16,
          phase: Math.random() * 6
        });
      } else {
        state.hazards.push({
          kind: "bird",
          x,
          y: Math.max(150, gY - 120 - Math.random() * 160),
          vx: dir * (120 + Math.random() * 55),
          vy: 0,
          r: 19,
          phase: Math.random() * 6
        });
      }
    }
  }

  function addParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 150;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        r: 3 + Math.random() * 4.5,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function addPopup(x, y, text, color = "#f97316") {
    state.popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function showMissionBanner(badge, text) {
    el.missionBadge.textContent = badge;
    el.missionText.textContent = text;
    el.missionBanner.classList.remove("hidden");
    state.missionTimer = 5.5;
  }

  function updateHud() {
    const lv = LEVELS[state.levelIndex];
    el.hudHearts.textContent = "❤️".repeat(state.hearts) + "🤍".repeat(Math.max(0, 3 - state.hearts));
    el.hudScore.textContent = state.score;

    el.cycleStrip.innerHTML = lv.stages
      .map((s, idx) => {
        const cls = idx < state.stageIndex ? "done" : idx === state.stageIndex ? "active" : "";
        const arrow = idx < lv.stages.length - 1 ? '<span class="cycle-arrow">→</span>' : "";
        return `<span class="cycle-step ${cls}">${s.icon}<span class="cycle-step-label"> ${s.name}</span></span>${arrow}`;
      })
      .join("");

    const pct = Math.min(100, Math.round((state.collected / state.target) * 100));
    el.goalBarFill.style.width = `${pct}%`;
    el.goalBarText.textContent = `${lv.stages[state.stageIndex].collectName}: ${state.collected}/${state.target}`;
  }

  function damagePlayer() {
    const p = state.player;
    if (p.invuln > 0 || p.shieldTimer > 0) {
      if (p.shieldTimer > 0) {
        addParticles(p.x, p.y, "#fde047", 10);
        addPopup(p.x, p.y - 30, "TERLINDUNG!", "#ca8a04");
        window.sound.shield();
      }
      return;
    }

    state.hearts -= 1;
    p.invuln = 1.65;
    p.vy = -210;
    addParticles(p.x, p.y, "#ef4444", 12);
    addPopup(p.x, p.y - 34, "Aduh!", "#dc2626");
    window.sound.hurt();
    updateHud();

    if (state.hearts <= 0) {
      state.screen = "gameover";
      const lv = LEVELS[state.levelIndex];
      const st = lv.stages[state.stageIndex];
      el.gameOverMsg.textContent = `Ayo coba lagi tahap ${st.name} (${lv.title}) — kamu pasti bisa!`;
      showOnlyOverlay(el.gameOverScreen);
    }
  }

  function completeStage() {
    const lv = LEVELS[state.levelIndex];
    const st = lv.stages[state.stageIndex];
    const isLast = state.stageIndex >= lv.stages.length - 1;
    window.sound.evolve();
    addParticles(state.player.x, state.player.y, "#fde047", 28);
    state.score += 50;
    updateHud();

    if (isLast) {
      state.screen = "evolving";
      el.evolveEmoji.textContent = st.icon;
      el.evolveTitle.textContent = st.evolveTitle;
      el.evolveDesc.textContent = `${st.evolveDesc} Sekarang yuk jawab 2 kuis ceria!`;
      el.btnEvolveNext.textContent = "MULAI KUIS! 🎯";
      showOnlyOverlay(el.evolveOverlay);
    } else {
      const nextSt = lv.stages[state.stageIndex + 1];
      state.screen = "evolving";
      el.evolveEmoji.textContent = nextSt.icon;
      el.evolveTitle.textContent = st.evolveTitle;
      el.evolveDesc.textContent = st.evolveDesc;
      el.btnEvolveNext.textContent = `JADI ${nextSt.name.toUpperCase()}! ▶`;
      showOnlyOverlay(el.evolveOverlay);
    }
  }

  function startQuiz() {
    state.quizIndex = 0;
    state.quizCorrect = 0;
    state.screen = "quiz";
    setHudVisible(false);
    renderQuizQuestion();
    showOnlyOverlay(el.quizScreen);
  }

  function renderQuizQuestion() {
    const lv = LEVELS[state.levelIndex];
    const q = lv.quiz[state.quizIndex];
    state.quizAnswered = false;
    el.quizProgress.textContent = `Kuis Ceria ${state.quizIndex + 1}/${lv.quiz.length}`;
    el.quizEmoji.textContent = q.emoji;
    el.quizQuestion.textContent = q.question;
    el.quizFeedback.classList.add("hidden");
    el.btnQuizNext.classList.add("hidden");
    el.quizOptions.innerHTML = "";

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt";
      btn.textContent = opt;
      btn.addEventListener("click", () => handleQuizAnswer(idx, btn));
      el.quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(idx, btnEl) {
    if (state.quizAnswered) return;
    state.quizAnswered = true;
    const lv = LEVELS[state.levelIndex];
    const q = lv.quiz[state.quizIndex];
    const allBtns = Array.from(el.quizOptions.querySelectorAll(".quiz-opt"));
    allBtns.forEach((b) => (b.disabled = true));

    if (idx === q.correct) {
      btnEl.classList.add("correct");
      state.quizCorrect += 1;
      state.score += 100;
      el.quizFeedback.className = "quiz-feedback good";
      el.quizFeedback.textContent = `🎉 ${q.explain}`;
      window.sound.correct();
    } else {
      btnEl.classList.add("wrong");
      allBtns[q.correct].classList.add("correct");
      el.quizFeedback.className = "quiz-feedback info";
      el.quizFeedback.textContent = `😊 Hampir tepat! ${q.explain}`;
      window.sound.wrong();
    }
    el.quizFeedback.classList.remove("hidden");
    el.btnQuizNext.classList.remove("hidden");
    el.btnQuizNext.textContent =
      state.quizIndex < lv.quiz.length - 1 ? "Pertanyaan Berikutnya ▶" : "Lihat Hasil! 🏆";
  }

  function showResults() {
    const lv = LEVELS[state.levelIndex];
    const stars = state.quizCorrect === lv.quiz.length ? 3 : state.quizCorrect >= 1 ? 2 : 1;
    if (stars > (save.stars[lv.id] || 0)) save.stars[lv.id] = stars;
    if (state.score > (save.bestScore[lv.id] || 0)) save.bestScore[lv.id] = state.score;
    persistSave();

    state.screen = "result";
    el.resultStars.textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    el.resultBadge.textContent = stars === 3 ? "JUARA METAMORFOSIS!" : "HEBAT SEKALI!";
    el.resultTitle.textContent = `Siklus ${lv.title} Selesai!`;
    el.resultSummary.textContent = `${lv.title} termasuk ${lv.typeLabel}. ${lv.shortDesc}`;
    el.resultCycle.innerHTML = lv.stages.map((s) => `<span>${s.icon} ${s.name}</span>`).join(" <span>→</span> ");
    el.resultScore.textContent = state.score;
    el.resultQuiz.textContent = `${state.quizCorrect}/${lv.quiz.length}`;

    const hasNext = state.levelIndex < LEVELS.length - 1;
    el.btnNextLevel.textContent = hasNext
      ? `Main: ${LEVELS[state.levelIndex + 1].title} ▶`
      : "Pilih Hewan Lain 🐾";

    spawnConfetti();
    window.sound.victory();
    showOnlyOverlay(el.resultScreen);
  }

  function spawnConfetti() {
    const colors = ["#ff8a1f", "#facc15", "#4ade80", "#38bdf8", "#c084fc", "#fb7185"];
    state.confetti = [];
    for (let i = 0; i < 80; i++) {
      state.confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.6,
        vx: (Math.random() - 0.5) * 90,
        vy: 90 + Math.random() * 140,
        w: 8 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8
      });
    }
  }

  function togglePause() {
    if (state.screen === "playing") {
      state.screen = "paused";
      const lv = LEVELS[state.levelIndex];
      const st = lv.stages[state.stageIndex];
      el.pauseMeta.textContent = `${lv.icon} ${lv.title} • Tahap ${state.stageIndex + 1}: ${st.name}`;
      showOnlyOverlay(el.pauseScreen);
    } else if (state.screen === "paused") {
      state.screen = "playing";
      showOnlyOverlay(null);
    }
  }

  function update(dt) {
    state.time += dt;

    // Confetti updates during victory screen
    if (state.screen === "result") {
      state.confetti.forEach((cf) => {
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.rot += cf.vrot * dt;
        if (cf.y > height + 30) {
          cf.y = -20;
          cf.x = Math.random() * width;
        }
      });
    }

    if (state.screen !== "playing") {
      jumpJustPressed = false;
      return;
    }

    if (state.missionTimer > 0) {
      state.missionTimer -= dt;
      if (state.missionTimer <= 0) {
        el.missionBanner.classList.add("hidden");
      }
    }

    const p = state.player;
    const gY = getGroundY();

    if (p.invuln > 0) p.invuln -= dt;
    if (p.shieldTimer > 0) p.shieldTimer -= dt;
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 10);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 10);

    // Input movement by mode
    const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (moveDir !== 0) p.facing = moveDir;

    if (state.mode === "swim" || state.mode === "fly") {
      const accel = state.mode === "fly" ? 270 : 250;
      p.vx = moveDir * accel;
      const vDir = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      if (vDir !== 0) {
        p.vy = vDir * accel;
      } else {
        p.vy += (state.mode === "fly" ? 190 : 120) * dt;
      }
      if (jumpJustPressed) {
        p.vy = state.mode === "fly" ? -295 : -250;
        p.squashX = 1.15;
        p.squashY = 0.88;
        window.sound.flap();
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = Math.max(40, Math.min(width - 40, p.x));
      p.y = Math.max(105, Math.min(gY - 26, p.y));
      state.scrollX += 80 * dt;
    } else if (state.mode === "shield") {
      p.vx = moveDir * 330;
      p.x += p.vx * dt;
      p.x = Math.max(52, Math.min(width - 52, p.x));
      p.y = height * 0.44 + Math.sin(state.time * 2.5) * 10;
      if (jumpJustPressed && p.shieldTimer <= 0.15) {
        p.shieldTimer = 1.15;
        p.squashX = 1.12;
        p.squashY = 1.12;
        window.sound.shield();
      }
    } else {
      // meadow-egg, platform, glide
      const speed = state.mode === "meadow-egg" ? 260 : 300;
      p.vx = moveDir * speed;
      const prevY = p.y;

      const gravity =
        state.mode === "glide" && keys.jump && p.vy > 0 ? 290 : 1080;
      p.vy += gravity * dt;

      if (p.onGround) p.coyote = 0.12;
      else p.coyote = Math.max(0, p.coyote - dt);

      if ((jumpJustPressed || keys.up) && p.coyote > 0) {
        const jumpPower =
          state.mode === "meadow-egg"
            ? -430
            : state.levelId === "frog" && state.stageId === "adult"
            ? -620
            : state.mode === "glide"
            ? -590
            : -565;
        p.vy = jumpPower;
        p.onGround = false;
        p.coyote = 0;
        p.squashX = 0.85;
        p.squashY = 1.18;
        window.sound.jump();
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = Math.max(36, Math.min(width - 36, p.x));
      p.onGround = false;

      // Platform one-way collisions
      if (p.vy >= 0) {
        for (const plat of state.platforms) {
          const withinX = p.x + 14 > plat.x && p.x - 14 < plat.x + plat.w;
          const wasAbove = prevY + p.r <= plat.y + 12;
          const nowOn = p.y + p.r >= plat.y;
          if (withinX && wasAbove && nowOn) {
            p.y = plat.y - p.r;
            if (p.vy > 180) {
              p.squashX = 1.16;
              p.squashY = 0.86;
            }
            p.vy = 0;
            p.onGround = true;
            break;
          }
        }
      }

      // Ground or pond water bounce
      if (p.y + p.r >= gY) {
        if (state.theme === "pond" && state.platforms.length > 0) {
          // Gentle splash bounce back up onto nearest lily pad so kids never get frustrated
          p.y = gY - p.r - 4;
          p.vy = -520;
          addParticles(p.x, gY, "#7dd3fc", 10);
          window.sound.flap();
        } else {
          p.y = gY - p.r;
          if (p.vy > 220) {
            p.squashX = 1.14;
            p.squashY = 0.86;
          }
          p.vy = 0;
          p.onGround = true;
        }
      }
      state.scrollX += moveDir * 40 * dt;
    }

    // Spawners
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.collectibles.length < 4) {
      spawnCollectible();
      state.spawnTimer = state.mode === "shield" ? 1.4 : 1.75;
    }

    state.hazardTimer -= dt;
    if (state.hazardTimer <= 0 && state.hazards.length < (state.mode === "shield" ? 4 : 3)) {
      spawnHazard();
      state.hazardTimer = state.mode === "shield" ? 1.35 : 2.35;
    }

    // Update collectibles
    for (let i = state.collectibles.length - 1; i >= 0; i--) {
      const c = state.collectibles[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const dist = Math.hypot(c.x - p.x, c.y - p.y);
      if (dist < p.r + c.r + 8) {
        state.collectibles.splice(i, 1);
        state.collected += 1;
        state.score += 20;
        addParticles(c.x, c.y, "#fde047", 14);
        const cheer = state.mode === "platform" ? "NYAM!" : "+20";
        addPopup(c.x, c.y - 16, cheer, "#ea580c");
        window.sound.collect();
        updateHud();

        if (state.collected >= state.target) {
          completeStage();
          jumpJustPressed = false;
          return;
        }
        continue;
      }
      if (c.x < -60 || c.y > height + 50) {
        state.collectibles.splice(i, 1);
      }
    }

    // Update hazards
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const hz = state.hazards[i];
      if (hz.kind === "spider") {
        hz.y += hz.vy * dt;
        if (hz.y > hz.maxY || hz.y < hz.minY) hz.vy *= -1;
      } else {
        hz.x += hz.vx * dt;
        hz.y += hz.vy * dt;
      }
      const dist = Math.hypot(hz.x - p.x, hz.y - p.y);
      if (dist < p.r + hz.r - 4) {
        if (p.shieldTimer > 0 && hz.kind === "rain") {
          state.hazards.splice(i, 1);
          state.score += 10;
          addParticles(hz.x, hz.y, "#7dd3fc", 10);
          addPopup(hz.x, hz.y - 14, "TANGKIS!", "#0284c7");
          window.sound.shield();
          updateHud();
          continue;
        }
        damagePlayer();
        if (hz.kind !== "spider") state.hazards.splice(i, 1);
        continue;
      }
      if (hz.x < -90 || hz.x > width + 90 || hz.y > height + 50) {
        state.hazards.splice(i, 1);
      }
    }

    // Update particles & popups
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 280 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 48 * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    jumpJustPressed = false;
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    renderer.drawScene(state);
    requestAnimationFrame(loop);
  }

  // ===== Keyboard Input =====
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(code)) {
      e.preventDefault();
    }
    if (code === "ArrowLeft" || code === "KeyA") keys.left = true;
    if (code === "ArrowRight" || code === "KeyD") keys.right = true;
    if (code === "ArrowUp" || code === "KeyW") {
      if (!keys.up) jumpJustPressed = true;
      keys.up = true;
    }
    if (code === "ArrowDown" || code === "KeyS") keys.down = true;
    if (code === "Space") {
      if (!keys.jump) jumpJustPressed = true;
      keys.jump = true;
    }
    if (code === "Escape" || code === "KeyP") {
      if (state.screen === "playing" || state.screen === "paused") togglePause();
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    if (code === "ArrowLeft" || code === "KeyA") keys.left = false;
    if (code === "ArrowRight" || code === "KeyD") keys.right = false;
    if (code === "ArrowUp" || code === "KeyW") keys.up = false;
    if (code === "ArrowDown" || code === "KeyS") keys.down = false;
    if (code === "Space") keys.jump = false;
  });

  // ===== Touch Input =====
  function bindTouch(button, keyName, isAction = false) {
    const press = (ev) => {
      ev.preventDefault();
      window.sound.ensureContext();
      if (isAction && !keys[keyName]) jumpJustPressed = true;
      keys[keyName] = true;
      button.classList.add("pressed");
    };
    const release = (ev) => {
      ev.preventDefault();
      keys[keyName] = false;
      button.classList.remove("pressed");
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  }
  bindTouch(el.touchLeft, "left");
  bindTouch(el.touchRight, "right");
  bindTouch(el.touchDown, "down");
  bindTouch(el.touchJump, "jump", true);

  // ===== Button Wiring =====
  el.btnPlay.addEventListener("click", () => startLevel(0));
  el.btnLevels.addEventListener("click", openLevelSelect);
  el.btnCloseLevels.addEventListener("click", goToTitle);
  el.btnBackTitleFromLevels.addEventListener("click", goToTitle);
  el.btnLearn.addEventListener("click", openLearnScreen);
  el.btnCloseLearn.addEventListener("click", goToTitle);
  el.btnBackTitleFromLearn.addEventListener("click", goToTitle);

  el.btnSound.addEventListener("click", () => {
    const muted = window.sound.toggleMute();
    el.btnSound.textContent = muted ? "🔇" : "🔊";
  });
  el.btnPause.addEventListener("click", togglePause);
  el.btnResume.addEventListener("click", togglePause);
  el.btnRestartLevel.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnQuitToTitle.addEventListener("click", goToTitle);

  el.btnEvolveNext.addEventListener("click", () => {
    window.sound.click();
    const lv = LEVELS[state.levelIndex];
    if (state.stageIndex >= lv.stages.length - 1) {
      startQuiz();
    } else {
      startStage(state.stageIndex + 1);
    }
  });

  el.btnQuizNext.addEventListener("click", () => {
    window.sound.click();
    const lv = LEVELS[state.levelIndex];
    if (state.quizIndex < lv.quiz.length - 1) {
      state.quizIndex += 1;
      renderQuizQuestion();
    } else {
      showResults();
    }
  });

  el.btnNextLevel.addEventListener("click", () => {
    if (state.levelIndex < LEVELS.length - 1) {
      startLevel(state.levelIndex + 1);
    } else {
      openLevelSelect();
    }
  });
  el.btnReplayLevel.addEventListener("click", () => startLevel(state.levelIndex));
  el.btnResultMenu.addEventListener("click", goToTitle);

  el.btnRetryStage.addEventListener("click", () => {
    state.hearts = 3;
    startStage(state.stageIndex);
  });
  el.btnRetryMenu.addEventListener("click", goToTitle);

  window.addEventListener("resize", handleResize);
  handleResize();
  updateTitleStars();
  requestAnimationFrame(loop);
})();

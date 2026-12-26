(() => {
  'use strict';

  // ============================================================
  //  VECTOR RUN — a 2D vector parkour game
  //  World units: the ground is always at y = 500.
  // ============================================================

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const GROUND = 500;
  const GRAVITY = 1700;
  const JUMP_V = -700;
  const WALL_CLIMB = -560;
  const WALL_TIME = 0.42;
  const PLAYER_W = 25;
  const PLAYER_H = 58;
  const SLIDE_H = 34;
  const SLIDE_TIME = 0.58;
  const TRICK_TIME = 0.34;
  const ORB_POINTS = 25;
  const TRICK_POINTS = 150;
  const WALL_BONUS = 50;
  const COMBO_WINDOW = 4.0;
  const TAU = Math.PI * 2;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  // An arc of orbs between two x positions. baseY is near the ground, peakY is the apex.
  function arcOrbs(x1, x2, baseY, peakY, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      out.push({ x: lerp(x1, x2, t), y: lerp(baseY, peakY, Math.sin(Math.PI * t)) });
    }
    return out;
  }

  const LEVELS = [
    {
      name: 'LES TOITS',
      style: 'rooftops',
      length: 2840,
      speed: { start: 225, max: 395, accel: 27 },
      crates: [
        { x: 420, w: 38, h: 50 },
        { x: 670, w: 40, h: 62 },
        { x: 2540, w: 42, h: 60 }
      ],
      bars: [
        { x: 920, w: 130, h: 44, clearance: 46 }
      ],
      walls: [
        { x: 1680, w: 44, h: 148 }
      ],
      gaps: [
        { x: 1240, w: 112 },
        { x: 2020, w: 120 }
      ],
      platforms: [
        { x: 1100, y: 404, w: 140, h: 16 }
      ],
      orbs: [
        { x: 220, y: 438 }, { x: 280, y: 432 }, { x: 340, y: 434 },
        ...arcOrbs(385, 455, 396, 372, 3),
        ...arcOrbs(635, 705, 396, 370, 3),
        { x: 960, y: 372 }, { x: 985, y: 364 }, { x: 1010, y: 364 }, { x: 1035, y: 372 },
        { x: 1130, y: 356 }, { x: 1170, y: 344 }, { x: 1210, y: 356 },
        ...arcOrbs(1248, 1384, 396, 348, 5),
        { x: 1650, y: 340 }, { x: 1696, y: 318 }, { x: 1740, y: 338 },
        ...arcOrbs(2028, 2164, 396, 346, 5),
        ...arcOrbs(2505, 2575, 396, 372, 3),
        { x: 2700, y: 434 }, { x: 2765, y: 430 }
      ],
      theme: {
        sky0: '#061324', sky1: '#0f2c49', sky2: '#356780',
        stars: 'rgba(222,240,255,0.78)',
        sun: '#ff9f73', sunCore: '#ffe2c0', sunGlow: 'rgba(255,149,109,0.34)', sunRings: false,
        far: '#183d5b', mid: '#102c47', near: '#081b30',
        windowWarm: '#ffd18a', windowCool: '#7ce7e0',
        fog: 'rgba(255,156,118,0.2)', haze: 'rgba(205,238,255,0.055)',
        accent: '#5fe8cf', accent2: '#ffa27d', hazard: '#ffb454', wall: '#61e6ff', orb: '#ffd166',
        runner: '#f4fbff', runnerBack: '#9dbdd4', scarf: '#5fe8cf',
        ground: '#0b1929', groundDeep: '#07121f', groundTop: '#5fe8cf', groundPanel: '#172d42', groundSeam: 'rgba(150,220,240,0.09)',
        platform: '#294860', platformTop: '#5fe8cf', platformUnder: '#0c1c2d',
        danger: '#ff6b6b', shade: '#040c16'
      }
    },
    {
      name: 'ZONE INDUSTRIELLE',
      style: 'industrial',
      length: 3260,
      speed: { start: 235, max: 410, accel: 28 },
      crates: [
        { x: 360, w: 44, h: 54 },
        { x: 1770, w: 48, h: 66 }
      ],
      bars: [
        { x: 600, w: 150, h: 46, clearance: 46 },
        { x: 2580, w: 150, h: 46, clearance: 46 }
      ],
      walls: [
        { x: 1390, w: 46, h: 154 },
        { x: 2900, w: 48, h: 160 }
      ],
      gaps: [
        { x: 860, w: 135 },
        { x: 2140, w: 138 }
      ],
      platforms: [
        { x: 1110, y: 404, w: 140, h: 16 }
      ],
      orbs: [
        { x: 220, y: 436 }, { x: 275, y: 430 },
        ...arcOrbs(328, 392, 396, 370, 3),
        { x: 630, y: 372 }, { x: 660, y: 362 }, { x: 690, y: 362 }, { x: 720, y: 372 },
        ...arcOrbs(868, 1012, 396, 346, 5),
        { x: 1140, y: 356 }, { x: 1180, y: 346 }, { x: 1220, y: 356 },
        { x: 1360, y: 334 }, { x: 1402, y: 312 }, { x: 1444, y: 332 },
        ...arcOrbs(1735, 1805, 394, 366, 3),
        ...arcOrbs(2148, 2302, 394, 344, 5),
        { x: 2610, y: 372 }, { x: 2640, y: 362 }, { x: 2680, y: 362 }, { x: 2710, y: 372 },
        { x: 2870, y: 328 }, { x: 2912, y: 306 }, { x: 2954, y: 326 },
        { x: 3080, y: 436 }, { x: 3140, y: 428 }, { x: 3200, y: 434 }
      ],
      theme: {
        sky0: '#160d22', sky1: '#3a1c34', sky2: '#7d3f42',
        stars: 'rgba(255,230,210,0.62)',
        sun: '#ff9a52', sunCore: '#ffe0a8', sunGlow: 'rgba(255,130,70,0.32)', sunRings: false,
        far: '#4c2a47', mid: '#2f1936', near: '#190e23',
        windowWarm: '#ffc46b', windowCool: '#ff7f75',
        fog: 'rgba(255,150,90,0.22)', haze: 'rgba(255,190,150,0.055)',
        accent: '#ffb45c', accent2: '#ff7a8a', hazard: '#ffe066', wall: '#6fe7ff', orb: '#ffe066',
        runner: '#fff8f0', runnerBack: '#caa995', scarf: '#ffb45c',
        ground: '#170f21', groundDeep: '#0c0714', groundTop: '#ffb45c', groundPanel: '#2b1e35', groundSeam: 'rgba(255,205,160,0.085)',
        platform: '#3a283f', platformTop: '#ffb45c', platformUnder: '#1a1022',
        danger: '#ff6b6b', shade: '#0a0510'
      }
    },
    {
      name: 'NÉONS',
      style: 'neon',
      length: 3900,
      speed: { start: 245, max: 425, accel: 29 },
      crates: [
        { x: 350, w: 44, h: 56 },
        { x: 1980, w: 46, h: 66 }
      ],
      bars: [
        { x: 700, w: 145, h: 46, clearance: 46 },
        { x: 2960, w: 150, h: 46, clearance: 46 }
      ],
      walls: [
        { x: 1560, w: 48, h: 160 },
        { x: 3280, w: 48, h: 168 }
      ],
      gaps: [
        { x: 1030, w: 142 },
        { x: 2470, w: 142 },
        { x: 3600, w: 130 }
      ],
      platforms: [
        { x: 1300, y: 398, w: 130, h: 16 },
        { x: 3380, y: 398, w: 204, h: 16 }
      ],
      orbs: [
        { x: 215, y: 436 }, { x: 270, y: 430 },
        ...arcOrbs(318, 382, 396, 374, 3),
        { x: 730, y: 372 }, { x: 760, y: 362 }, { x: 790, y: 362 }, { x: 820, y: 372 },
        ...arcOrbs(1038, 1196, 396, 344, 5),
        { x: 1326, y: 356 }, { x: 1365, y: 346 }, { x: 1404, y: 356 },
        { x: 1530, y: 328 }, { x: 1574, y: 304 }, { x: 1618, y: 324 },
        ...arcOrbs(1945, 2015, 394, 368, 3),
        ...arcOrbs(2478, 2636, 394, 342, 5),
        { x: 2990, y: 372 }, { x: 3020, y: 362 }, { x: 3050, y: 362 }, { x: 3080, y: 372 },
        { x: 3250, y: 320 }, { x: 3294, y: 296 }, { x: 3338, y: 316 },
        { x: 3412, y: 356 }, { x: 3444, y: 346 }, { x: 3476, y: 356 }, { x: 3528, y: 356 },
        { x: 3615, y: 334 }, { x: 3660, y: 302 }, { x: 3705, y: 286 }, { x: 3750, y: 302 }, { x: 3795, y: 334 },
        { x: 3832, y: 396 }
      ],
      theme: {
        sky0: '#070817', sky1: '#18103f', sky2: '#462169',
        stars: 'rgba(225,225,255,0.82)',
        sun: '#ff5fcf', sunCore: '#ffd0f4', sunGlow: 'rgba(255,90,215,0.32)', sunRings: true,
        far: '#27175e', mid: '#180f43', near: '#0a0723',
        windowWarm: '#ff6fdd', windowCool: '#5ff3ff',
        fog: 'rgba(255,95,215,0.2)', haze: 'rgba(170,140,255,0.065)',
        accent: '#ff7be0', accent2: '#5ff3ff', hazard: '#ffd166', wall: '#5ff3ff', orb: '#ffd166',
        runner: '#f7fbff', runnerBack: '#b3aed6', scarf: '#ff7be0',
        ground: '#0c0a24', groundDeep: '#070515', groundTop: '#ff7be0', groundPanel: '#1b1742', groundSeam: 'rgba(160,235,255,0.095)',
        platform: '#2a2460', platformTop: '#ff7be0', platformUnder: '#0f0b2b',
        danger: '#ff6b6b', shade: '#050415'
      }
    }
  ];

  const TOTAL_ORBS = LEVELS.reduce((n, l) => n + l.orbs.length, 0);

  // ============================================================
  //  DOM
  // ============================================================
  const $ = id => document.getElementById(id);
  const el = {
    body: document.body,
    levelTag: $('levelTag'), levelName: $('levelName'),
    progressBar: $('progressBar'), progressFill: $('progressFill'), progressKnob: $('progressKnob'),
    scoreVal: $('scoreVal'), timeVal: $('timeVal'), trickVal: $('trickVal'),
    orbVal: $('orbVal'), orbTotal: $('orbTotal'),
    comboBadge: $('comboBadge'), hint: $('hint'),
    muteBtn: $('muteBtn'), pauseBtn: $('pauseBtn'),
    touchJump: $('touchJump'), touchSlide: $('touchSlide'), touchTrick: $('touchTrick'),
    overlay: $('overlay'), modal: document.querySelector('.modal'),
    modalEyebrow: $('modalEyebrow'), modalBadge: $('modalBadge'),
    modalTitle: $('modalTitle'), modalText: $('modalText'), modalKeys: $('modalKeys'),
    modalStats: $('modalStats'), modalNote: $('modalNote'),
    start: $('start'), startLabel: $('startLabel'), secondary: $('secondaryBtn')
  };

  // ============================================================
  //  State
  // ============================================================
  let W = 0, H = 0, dpr = 1, scale = 1, groundY = 0, horizonY = 0, viewW = 0, viewH = 0, belowH = 0;
  let state = 'menu';
  let levelIndex = 0;
  let world = null;
  let player = null;
  let camera = 0;
  let clock = 0;

  let score = 0, tricks = 0, orbsCollected = 0, orbsLevel = 0;
  let runTotalTime = 0, levelTime = 0;
  let levelStartScore = 0, levelStartTricks = 0, levelStartOrbs = 0;
  let combo = 0, comboTimer = 0, bestCombo = 0;
  let wallRunsTotal = 0, wallRunsLevel = 0;
  let lastBonus = 0, lastOrbPerfect = false;
  let finishingTimer = 0, overlayMode = 'title';
  let modalTimer = null;

  let keys = Object.create(null);
  const touchHeld = { jump: false };
  let particles = [];
  let popups = [];
  let ghosts = [];
  let ghostTimer = 0;
  let speedLines = [];
  let shake = 0, flash = 0, flashColor = '#ffffff';
  let runPhase = 0, slideSparkTimer = 0, wallSparkTimer = 0, dustTimer = 0;
  let stars = [];
  let hintText = '';
  let hintClass = '';
  let lastHud = '';
  let lastCombo = 0;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchQuery = window.matchMedia ? window.matchMedia('(hover: none) and (pointer: coarse)') : null;
  let touchUi = !!(touchQuery && touchQuery.matches);

  // ============================================================
  //  Storage (best run)
  // ============================================================
  const BEST_KEY = 'vectorRunBest_v1';
  const MUTE_KEY = 'vectorRunMuted_v1';
  let best = null;
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (raw) best = JSON.parse(raw);
  } catch (e) { best = null; }
  if (!best || typeof best.score !== 'number') best = null;

  function saveBest(next) {
    best = next;
    try { localStorage.setItem(BEST_KEY, JSON.stringify(next)); } catch (e) { /* private mode */ }
  }

  function fmtNum(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  // ============================================================
  //  Audio — small generative WebAudio synth (no assets)
  // ============================================================
  const audio = (() => {
    let actx = null, master = null, noiseBuffer = null;
    let muted = false;
    try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* ignore */ }

    function ensure() {
      if (actx) {
        if (actx.state === 'suspended') { try { actx.resume(); } catch (e) { /* ignore */ } }
        return actx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        actx = new AC();
        master = actx.createGain();
        master.gain.value = muted ? 0 : 0.24;
        master.connect(actx.destination);
        const len = Math.floor(actx.sampleRate * 0.75);
        noiseBuffer = actx.createBuffer(1, len, actx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      } catch (e) { actx = null; }
      return actx;
    }

    function wake() {
      const c = ensure();
      if (c && !muted && c.state === 'suspended') { try { c.resume(); } catch (e) { /* ignore */ } }
    }

    function tone({ freq, to = null, dur = 0.15, type = 'triangle', vol = 0.25, delay = 0 }) {
      if (muted) return;
      const c = ensure(); if (!c) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.04);
    }

    function noise({ dur = 0.2, vol = 0.2, from = 1200, to = 400, q = 0.9, delay = 0 }) {
      if (muted) return;
      const c = ensure(); if (!c || !noiseBuffer) return;
      const t0 = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filt = c.createBiquadFilter();
      filt.type = 'bandpass'; filt.Q.value = q;
      filt.frequency.setValueAtTime(Math.max(40, from), t0);
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt); filt.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.03);
    }

    return {
      wake,
      isMuted: () => muted,
      setMuted(v) {
        muted = !!v;
        try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* ignore */ }
        if (master && actx) master.gain.setTargetAtTime(muted ? 0 : 0.24, actx.currentTime, 0.02);
      },
      click() { tone({ freq: 520, to: 760, dur: 0.07, type: 'triangle', vol: 0.13 }); },
      jump() { tone({ freq: 300, to: 680, dur: 0.14, type: 'triangle', vol: 0.22 }); noise({ dur: 0.08, vol: 0.06, from: 900, to: 1600 }); },
      land(hard) { tone({ freq: 140, to: 62, dur: 0.12, type: 'sine', vol: hard ? 0.36 : 0.24 }); noise({ dur: 0.08, vol: hard ? 0.16 : 0.09, from: 480, to: 180 }); },
      slide() { noise({ dur: 0.32, vol: 0.16, from: 1900, to: 460, q: 0.7 }); tone({ freq: 210, to: 120, dur: 0.22, type: 'sawtooth', vol: 0.05 }); },
      orb(pitch) { const f = 880 + (pitch % 4) * 110; tone({ freq: f, dur: 0.08, type: 'triangle', vol: 0.16 }); tone({ freq: f * 1.5, dur: 0.14, type: 'triangle', vol: 0.15, delay: 0.055 }); },
      flip() { tone({ freq: 380, to: 1120, dur: 0.24, type: 'triangle', vol: 0.14 }); noise({ dur: 0.16, vol: 0.06, from: 1200, to: 2600 }); },
      trick(comboN) { const f = 620 + comboN * 55; tone({ freq: f, to: f * 1.5, dur: 0.12, type: 'triangle', vol: 0.18 }); tone({ freq: f * 2, dur: 0.18, type: 'sine', vol: 0.13, delay: 0.07 }); },
      fail() { tone({ freq: 260, to: 120, dur: 0.2, type: 'sawtooth', vol: 0.1 }); },
      wallStart() { noise({ dur: 0.26, vol: 0.16, from: 1400, to: 520 }); tone({ freq: 220, to: 460, dur: 0.16, type: 'sawtooth', vol: 0.07 }); },
      wallDone() { tone({ freq: 520, to: 780, dur: 0.1, type: 'triangle', vol: 0.15 }); tone({ freq: 1040, dur: 0.14, type: 'sine', vol: 0.11, delay: 0.07 }); },
      crash() { noise({ dur: 0.42, vol: 0.34, from: 260, to: 70, q: 0.6 }); tone({ freq: 190, to: 38, dur: 0.36, type: 'sawtooth', vol: 0.17 }); },
      finish() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone({ freq: f, dur: 0.24, type: 'triangle', vol: 0.17, delay: i * 0.085 });
          tone({ freq: f / 2, dur: 0.3, type: 'sine', vol: 0.08, delay: i * 0.085 });
        });
      },
      pause() { tone({ freq: 420, to: 300, dur: 0.1, type: 'triangle', vol: 0.1 }); },
      resume() { tone({ freq: 300, to: 480, dur: 0.1, type: 'triangle', vol: 0.1 }); }
    };
  })();

  // ============================================================
  //  Canvas sizing & view
  // ============================================================
  function resize() {
    W = Math.max(320, window.innerWidth || 1280);
    H = Math.max(300, window.innerHeight || 720);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    scale = clamp(Math.min(W / 1120, H / 640), 0.6, 1.16);
    viewW = W / scale;
    viewH = H / scale;
    const narrow = W < 700 && H > W * 1.2;
    const landscapeShort = H < 520 && W > H;
    groundY = Math.round(H * (narrow ? 0.64 : landscapeShort ? 0.7 : 0.72));
    horizonY = groundY;
    belowH = (H - groundY) / scale;
    el.modal.style.setProperty('--vh', H + 'px');
    buildStars();
    if (world) {
      camera = clamp(camera, 0, world.length);
    }
  }

  function buildStars() {
    stars = [];
    let s = 90210 + levelIndex * 7919;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const count = Math.round(clamp(W * groundY / 14000, 42, 120));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rnd() * (W + 80) - 40,
        y: rnd() * groundY * 0.72 + 8,
        r: 0.5 + rnd() * 1.5,
        a: 0.25 + rnd() * 0.65,
        tw: 0.6 + rnd() * 2.2,
        ph: rnd() * TAU,
        depth: 0.01 + rnd() * 0.035
      });
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));

  // ============================================================
  //  Deterministic hash for procedural skylines
  // ============================================================
  function hash(a, b = 0, c = 0) {
    const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + levelIndex * 19.19) * 43758.5453123;
    return x - Math.floor(x);
  }

  // ============================================================
  //  Backdrop rendering (screen space)
  // ============================================================
  function drawBackdrop(t) {
    const th = world ? world.theme : LEVELS[0].theme;
    const camPx = camera * scale;

    // ---- sky
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(horizonY, 1));
    sky.addColorStop(0, th.sky0);
    sky.addColorStop(0.52, th.sky1);
    sky.addColorStop(1, th.sky2);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // below ground line (hidden by the world deck, prevents gaps at the sides)
    const under = ctx.createLinearGradient(0, horizonY, 0, H);
    under.addColorStop(0, th.ground);
    under.addColorStop(1, th.groundDeep);
    ctx.fillStyle = under;
    ctx.fillRect(0, horizonY - 1, W, H - horizonY + 1);

    // ---- stars (slight parallax + twinkle)
    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      let x = (s.x - camPx * s.depth) % (W + 60);
      if (x < -30) x += W + 60;
      const a = s.a * (0.6 + 0.4 * Math.sin(t * s.tw + s.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffffff';
      if (s.r > 1.5) {
        ctx.fillRect(x - s.r * 2.2, s.y - 0.5, s.r * 4.4, 1);
        ctx.fillRect(x - 0.5, s.y - s.r * 2.2, 1, s.r * 4.4);
      }
      ctx.beginPath();
      ctx.arc(x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // ---- stylised sun / moon with scanline cutouts
    drawSun(th, t, camPx);

    // ---- soft cloud bands
    drawClouds(th, t, camPx);

    // ---- skyline layers: far, mid, near
    drawSkyline(th, t, 0.085, {
      step: 68, minH: H * 0.075, maxH: H * 0.23, gap: 0.28,
      color: th.far, win: th.windowWarm, winSize: [2, 3], winGap: [9, 10], density: 0.1, winAlpha: 0.42,
      baseLift: 2, roof: 0.25, layer: 'far', seed: 11.3
    });
    drawSkyline(th, t, 0.18, {
      step: 104, minH: H * 0.1, maxH: H * 0.36, gap: 0.35,
      color: th.mid, win: th.windowWarm, win2: th.windowCool, winSize: [4, 5], winGap: [15, 16], density: 0.2, winAlpha: 0.62,
      baseLift: 0, roof: 0.5, layer: 'mid', seed: 23.7
    });
    drawSkyline(th, t, 0.34, {
      step: 148, minH: H * 0.08, maxH: H * 0.3, gap: 0.42,
      color: th.near, win: th.windowWarm, win2: th.windowCool, winSize: [6, 7], winGap: [25, 26], density: 0.24, winAlpha: 0.72,
      baseLift: 0, roof: 0.72, layer: 'near', seed: 37.1
    });

    // ---- horizon fog glow
    const fog = ctx.createLinearGradient(0, horizonY - H * 0.24, 0, horizonY + 4);
    fog.addColorStop(0, 'rgba(0,0,0,0)');
    fog.addColorStop(0.62, th.fog);
    fog.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, horizonY - H * 0.24, W, H * 0.28);
  }

  function drawSun(th, t, camPx) {
    const r = clamp(Math.min(W, H) * 0.108, 46, 128);
    const sx = W * 0.735 - Math.min(camPx * 0.012, W * 0.1);
    const sy = horizonY - H * 0.3 + Math.sin(t * 0.18) * 2;
    // outer glow
    const glow = ctx.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 3.6);
    glow.addColorStop(0, th.sunGlow);
    glow.addColorStop(0.5, th.sunGlow.replace(/[\d.]+\)$/, m => (parseFloat(m) * 0.38).toFixed(3) + ')'));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - r * 3.7, sy - r * 3.7, r * 7.4, r * 7.4);

    if (th.sunRings) {
      ctx.save();
      ctx.strokeStyle = th.accent2;
      ctx.globalAlpha = 0.2 + 0.08 * Math.sin(t * 1.4);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy, r * 1.28, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 0.12;
      ctx.beginPath(); ctx.arc(sx, sy, r * 1.55, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // disc with horizontal cut-out bands in its lower half
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, TAU);
    ctx.clip();
    const disc = ctx.createLinearGradient(0, sy - r, 0, sy + r);
    disc.addColorStop(0, th.sunCore);
    disc.addColorStop(0.5, th.sun);
    disc.addColorStop(1, th.sun);
    ctx.fillStyle = disc;
    const strip = Math.max(5, r * 0.085);
    let idx = 0;
    for (let y = sy - r; y < sy + r; y += strip, idx++) {
      const p = (y - (sy - r)) / (2 * r);
      // Solid top, then progressively wider slits toward the horizon.
      if (p > 0.56) {
        const slit = p > 0.82 ? 0.56 : p > 0.7 ? 0.42 : 0.26;
        ctx.fillRect(sx - r, y, 2 * r, strip * (1 - slit) + 0.4);
      } else {
        ctx.fillRect(sx - r, y, 2 * r, strip + 0.5);
      }
    }
    ctx.restore();

    // thin bright rim
    ctx.save();
    ctx.strokeStyle = th.sunCore;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function drawClouds(th, t, camPx) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const seed = i * 5.31 + 2.1;
      const w = W * (0.2 + hash(seed, 3) * 0.28);
      const h = clamp(H * (0.012 + hash(seed, 5) * 0.018), 8, 26);
      let x = (hash(seed, 1) * (W + w * 2) - camPx * (0.02 + i * 0.006) * 1.2) % (W + w * 2);
      if (x < -w) x += W + w * 2;
      x -= w * 0.6;
      const y = horizonY * (0.24 + hash(seed, 7) * 0.42);
      const g = ctx.createLinearGradient(x, y - h, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, th.haze);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5 + Math.sin(t * 0.07 + i) * 10, y, w * 0.5, h, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSkyline(th, t, factor, spec) {
    const off = camera * scale * factor;
    const first = Math.floor(off / spec.step) - 1;
    const count = Math.ceil(W / spec.step) + 3;
    const horizon = horizonY + 3;

    for (let i = first; i < first + count; i++) {
      const r1 = hash(i, 1.3, spec.seed);
      const r2 = hash(i, 4.7, spec.seed);
      const r3 = hash(i, 8.1, spec.seed);
      const r4 = hash(i, 11.9, spec.seed);
      const r5 = hash(i, 15.3, spec.seed);
      const bw = spec.step * (1 - spec.gap + r3 * 0.16);
      const bh = spec.minH + (spec.maxH - spec.minH) * (0.22 + 0.78 * Math.pow(r2, 1.35));
      const x = i * spec.step - off + (r3 - 0.5) * 14;
      const y = horizon - bh;
      if (x > W + 40 || x + bw < -40) continue;

      // main block
      ctx.fillStyle = spec.color;
      ctx.fillRect(x, y, bw, bh + spec.baseLift + 2);

      // roof silhouettes
      if (spec.layer !== 'far') {
        const kind = r4;
        if (kind > 0.72) {
          // stepped crown
          ctx.fillRect(x + bw * 0.16, y - 10 - r5 * 8, bw * 0.68, 18);
          ctx.fillRect(x + bw * 0.32, y - 20 - r5 * 14, bw * 0.36, 26);
        } else if (kind > 0.48) {
          // antenna + blinking beacon
          const ax = x + bw * (0.3 + r5 * 0.4);
          ctx.fillRect(ax, y - 26 - r5 * 28, 2, 32 + r5 * 28);
          ctx.fillRect(ax - 5, y - 18, 12, 1.5);
          const blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 2.1));
          ctx.save();
          ctx.globalAlpha = blink;
          ctx.fillStyle = th.style === 'industrial' ? '#ff6b6b' : th.accent2;
          ctx.beginPath(); ctx.arc(ax + 1, y - 28 - r5 * 28, 2.4, 0, TAU); ctx.fill();
          ctx.restore();
        } else if (kind > 0.3 && spec.layer === 'near' && th.style === 'industrial') {
          // industrial sawtooth roof
          ctx.beginPath();
          const teeth = 3 + Math.floor(r5 * 2);
          const tw = bw / teeth;
          ctx.moveTo(x, y + 1);
          for (let k = 0; k < teeth; k++) {
            ctx.lineTo(x + k * tw, y - 13);
            ctx.lineTo(x + (k + 1) * tw, y + 1);
          }
          ctx.closePath();
          ctx.fill();
        } else if (r5 > 0.55) {
          // small rooftop box
          ctx.fillRect(x + bw * 0.56, y - 9, bw * 0.24, 12);
        }
      } else if (r4 > 0.6) {
        ctx.fillRect(x + bw * 0.34, y - 6, bw * 0.3, 9);
      }

      // lit windows
      const gapX = spec.winGap[0], gapY = spec.winGap[1];
      const ww = spec.winSize[0], wh = spec.winSize[1];
      const startX = x + Math.max(4, (bw % gapX) * 0.5);
      const endX = x + bw - 4;
      const topPad = spec.layer === 'far' ? 6 : 12;
      const rows = Math.min(18, Math.floor((bh - topPad - 4) / gapY));
      const cols = Math.max(0, Math.floor((endX - startX) / gapX));

      // two batches to limit fillStyle churn
      for (let pass = 0; pass < 2; pass++) {
        let color = pass === 0 ? spec.win : spec.win2;
        if (!color) continue;
        ctx.fillStyle = color;
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const h = hash(i * 53 + col * 7.1 + (row + 2) * 13.7, pass * 5.3, spec.seed + 3);
            const h2 = hash(i * 19 + col * 3.3 + (row + 5) * 29.1, 7.7, spec.seed);
            if (h > spec.density) continue;
            // when a building has a signed color bias, use a third hash for the second color
            if (spec.win2 && ((pass === 0) !== (h2 > 0.45))) continue;
            const alpha = spec.winAlpha * (0.55 + 0.45 * hash(i + col * 2.2, row * 4.1, spec.seed));
            ctx.globalAlpha = alpha;
            ctx.fillRect(startX + col * gapX, y + topPad + row * gapY, ww, wh);
          }
        }
      }
      ctx.globalAlpha = 1;

      // edge light on the sun-facing side
      if (spec.layer !== 'far') {
        ctx.save();
        ctx.globalAlpha = spec.layer === 'near' ? 0.2 : 0.13;
        ctx.fillStyle = th.accent2;
        ctx.fillRect(x + bw - 1.5, y, 1.5, bh);
        ctx.restore();
      }

      // neon / industrial details on the nearest layer
      if (spec.layer === 'near') {
        if (th.style === 'neon') {
          drawNeonSign(x, y, bw, bh, i, r4, r5, th, t);
        } else if (th.style === 'industrial' && r4 > 0.58) {
          // chimney / pipe with steam
          const cx = x + bw * (0.62 + r5 * 0.12);
          const ch = 26 + r5 * 36;
          ctx.fillStyle = spec.color;
          ctx.fillRect(cx, y - ch, 8, ch + 4);
          ctx.fillStyle = th.accent2;
          ctx.globalAlpha = 0.55;
          ctx.fillRect(cx, y - ch, 8, 3);
          ctx.globalAlpha = 1;
          for (let k = 0; k < 3; k++) {
            const p = ((t * 0.12 + k * 0.33 + r4) % 1);
            ctx.globalAlpha = (1 - p) * 0.14;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx + 4 + Math.sin(p * 4 + i) * 9 + p * 20, y - ch - 6 - p * 46, 6 + p * 16, 0, TAU);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        } else if (th.style === 'rooftops' && r4 > 0.5 && r5 > 0.55) {
          // rooftop water tank / AC unit
          const tx = x + bw * 0.16;
          ctx.fillStyle = spec.color;
          ctx.fillRect(tx, y - 15, 22, 12);
          ctx.fillRect(tx + 2, y - 2, 2, 6);
          ctx.fillRect(tx + 18, y - 2, 2, 6);
          ctx.fillStyle = th.accent2;
          ctx.globalAlpha = 0.5;
          ctx.fillRect(tx - 1, y - 16, 24, 2);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function drawNeonSign(x, y, bw, bh, i, r4, r5, th, t) {
    if (r4 < 0.34) return;
    const vertical = r5 > 0.45;
    const col = hash(i, 27.3, 4.4) > 0.5 ? th.accent2 : th.accent;
    const pulse = 0.65 + 0.35 * Math.sin(t * (1.1 + r4 * 1.8) + i * 1.7);
    ctx.save();
    if (vertical) {
      const sw = 9, sh = Math.min(58, bh * 0.45), sx = x + bw - 16, sy = y + 22;
      ctx.globalAlpha = 0.16 * pulse;
      ctx.fillStyle = col;
      ctx.fillRect(sx - 5, sy - 5, sw + 10, sh + 10);
      ctx.globalAlpha = 0.88 * pulse;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, sh);
      ctx.fillStyle = col;
      ctx.fillRect(sx + 3, sy + 5, 3, sh * 0.2);
      ctx.globalAlpha = 0.55;
      ctx.fillRect(sx + 3, sy + sh * 0.32, 3, sh * 0.16);
      ctx.fillRect(sx + 3, sy + sh * 0.55, 3, sh * 0.24);
    } else {
      const sw = Math.min(62, bw * 0.56), sh = 13, sx = x + 12, sy = y + 26 + (r4 * 26);
      ctx.globalAlpha = 0.15 * pulse;
      ctx.fillStyle = col;
      ctx.fillRect(sx - 4, sy - 4, sw + 8, sh + 8);
      ctx.globalAlpha = 0.85 * pulse;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, sh);
      ctx.fillStyle = col;
      for (let k = 0; k < 4; k++) {
        const w = sw * (0.12 + hash(i + k * 3.7, 4.4) * 0.12);
        ctx.globalAlpha = (0.4 + hash(i + k, 1.2) * 0.5) * pulse;
        ctx.fillRect(sx + 6 + k * (sw - 12) / 4, sy + 4, w, sh - 8);
      }
    }
    ctx.restore();
  }

  // ============================================================
  //  World construction
  // ============================================================
  function buildSegments(gaps, length) {
    const sorted = gaps.slice().sort((a, b) => a.x - b.x);
    const segs = [];
    let start = -3000;
    for (const g of sorted) {
      if (g.x > start) segs.push({ x1: start, x2: g.x });
      start = Math.max(start, g.x + g.w);
    }
    segs.push({ x1: start, x2: length + 3000 });
    return segs;
  }

  function makeWorld(index) {
    const def = LEVELS[index];
    const th = def.theme;
    return {
      index, def, name: def.name, style: def.style, length: def.length, theme: th,
      speed: def.speed,
      crates: def.crates.map(c => ({ ...c, top: GROUND - c.h })),
      bars: def.bars.map(b => ({ ...b, top: GROUND - b.clearance - b.h, bottom: GROUND - b.clearance })),
      walls: def.walls.map(w => ({ ...w, top: GROUND - w.h })),
      gaps: def.gaps.map(g => ({ ...g })),
      platforms: def.platforms.map(p => ({ ...p })),
      segments: buildSegments(def.gaps, def.length),
      orbs: def.orbs.map((o, i) => ({ x: o.x, y: o.y, phase: i * 1.37, collected: false }))
    };
  }

  function makePlayer(w) {
    return {
      x: 70, y: GROUND - PLAYER_H, w: PLAYER_W, h: PLAYER_H,
      vx: w.speed.start, vy: 0,
      baseSpeed: w.speed.start, maxSpeed: w.speed.max, accel: w.speed.accel,
      onGround: true, wasGround: true, coyote: 0.1, jumpBuffer: 0,
      slide: 0, slideBoost: 0,
      flip: 0, rot: 0, flipsDone: 0, trickStarted: false, trickQueued: false,
      wall: null, wallTime: 0,
      dead: false, finished: false, fallTimer: 0,
      scroll: 0
    };
  }

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
  }

  function syncTheme(index) {
    const th = LEVELS[index].theme;
    const root = document.documentElement.style;
    root.setProperty('--accent', th.accent);
    root.setProperty('--accent-rgb', hexToRgb(th.accent));
    root.setProperty('--accent2', th.accent2);
    root.setProperty('--accent2-rgb', hexToRgb(th.accent2));
    root.setProperty('--hazard', th.hazard);
    root.setProperty('--orb', th.orb);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', th.sky0);
  }

  // ============================================================
  //  Level loading / run lifecycle
  // ============================================================
  function loadLevel(index) {
    levelIndex = index;
    world = makeWorld(index);
    syncTheme(index);
    buildStars();
    player = makePlayer(world);
    camera = 0;
    particles = [];
    popups = [];
    ghosts = [];
    speedLines = [];
    ghostTimer = 0;
    runPhase = 0;
    slideSparkTimer = 0;
    wallSparkTimer = 0;
    dustTimer = 0;
    shake = 0;
    flash = 0;
    finishingTimer = 0;
    levelTime = 0;
    orbsLevel = 0;
    wallRunsLevel = 0;
    combo = 0;
    comboTimer = 0;
    lastCombo = 0;
    lastBonus = 0;
    lastOrbPerfect = false;
    hintText = '';
    hintClass = '';
    el.comboBadge.classList.remove('show', 'pop');
    syncHudStatic();
    syncHud(true);
  }

  function syncHudStatic() {
    const th = world.theme;
    el.levelTag.textContent = `NIVEAU 0${levelIndex + 1} / 0${LEVELS.length}`;
    el.levelName.textContent = world.name;
    el.orbTotal.textContent = '/' + world.orbs.length;
    el.orbVal.textContent = '0';
    document.body.dataset.level = String(levelIndex + 1);
    el.pauseBtn.setAttribute('aria-label', 'Pause');
    el.pauseBtn.title = 'Pause (P)';
    // keep the accent in sync for elements that use it through JS-driven styles
    el.progressFill.style.background = `linear-gradient(90deg, rgba(${hexToRgb(th.accent)}, 0.45), ${th.accent})`;
  }

  function clearInputs() {
    keys = Object.create(null);
    touchHeld.jump = false;
    for (const b of [el.touchJump, el.touchSlide, el.touchTrick]) b.classList.remove('is-down');
  }

  function resetRunData() {
    score = 0; tricks = 0; orbsCollected = 0;
    runTotalTime = 0; wallRunsTotal = 0;
    combo = 0; comboTimer = 0; bestCombo = 0; lastBonus = 0;
  }

  function snapshotLevelStart() {
    levelStartScore = score;
    levelStartTricks = tricks;
    levelStartOrbs = orbsCollected;
    combo = 0;
    comboTimer = 0;
    lastCombo = 0;
    el.comboBadge.classList.remove('show', 'pop');
  }

  function startRun() {
    audio.wake();
    hideOverlay();
    clearInputs();
    resetRunData();
    loadLevel(0);
    snapshotLevelStart();
    state = 'playing';
    document.body.dataset.state = 'playing';
    audio.click();
    flash = 0.5; flashColor = '#ffffff';
    if (reducedMotion) flash = 0;
  }

  function nextLevel() {
    if (levelIndex >= LEVELS.length - 1) return;
    audio.wake();
    hideOverlay();
    clearInputs();
    loadLevel(levelIndex + 1);
    snapshotLevelStart();
    state = 'playing';
    document.body.dataset.state = 'playing';
    audio.click();
    flash = 0.5; flashColor = world.theme.accent;
    if (reducedMotion) flash = 0;
  }

  function retryLevel() {
    if (state === 'menu') { startRun(); return; }
    audio.wake();
    hideOverlay();
    clearInputs();
    score = levelStartScore;
    tricks = levelStartTricks;
    orbsCollected = levelStartOrbs;
    loadLevel(levelIndex);
    state = 'playing';
    document.body.dataset.state = 'playing';
    audio.click();
    flash = 0.35; flashColor = '#ffffff';
    if (reducedMotion) flash = 0;
  }

  function goMenu() {
    audio.wake();
    hideOverlay();
    clearInputs();
    resetRunData();
    loadLevel(0);
    state = 'menu';
    document.body.dataset.state = 'menu';
    audio.click();
    renderTitleModal();
  }

  function pauseGame() {
    if (state !== 'playing' || !player || player.finished) return;
    state = 'paused';
    document.body.dataset.state = 'paused';
    clearInputs();
    audio.pause();
    renderPauseModal();
  }

  function resumeGame() {
    if (state !== 'paused') return;
    hideOverlay();
    clearInputs();
    state = 'playing';
    document.body.dataset.state = 'playing';
    audio.resume();
  }

  function togglePause() {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  }

  // ============================================================
  //  HUD sync
  // ============================================================
  let lastProgressInt = -1;
  function syncHud(force) {
    if (!world || !player) return;
    const timeNow = runTotalTime + levelTime;
    const timeStr = timeNow.toFixed(2);
    if (force || el.scoreVal.textContent !== fmtNum(score)) el.scoreVal.textContent = fmtNum(score);
    if (force || el.timeVal.textContent !== timeStr) el.timeVal.textContent = timeStr;
    if (force || el.trickVal.textContent !== String(tricks)) el.trickVal.textContent = String(tricks);
    if (force || el.orbVal.textContent !== String(orbsLevel)) el.orbVal.textContent = String(orbsLevel);

    const p = clamp((player.x - 70) / Math.max(1, world.length - 70), 0, 1);
    el.progressFill.style.transform = `scaleX(${p.toFixed(4)})`;
    el.progressKnob.style.left = (p * 100).toFixed(2) + '%';
    const pct = Math.round(p * 100);
    if (pct !== lastProgressInt) {
      lastProgressInt = pct;
      el.progressBar.setAttribute('aria-valuenow', String(pct));
    }

    // combo pill
    const showCombo = state === 'playing' && combo >= 2 && comboTimer > 0;
    if (showCombo) {
      if (combo !== lastCombo) {
        el.comboBadge.innerHTML = `COMBO <b>×${combo}</b>`;
        el.comboBadge.classList.remove('pop');
        void el.comboBadge.offsetWidth;
        el.comboBadge.classList.add('pop');
        lastCombo = combo;
      }
      el.comboBadge.classList.add('show');
    } else {
      el.comboBadge.classList.remove('show');
      if (combo < 2) lastCombo = 0;
    }
  }

  function pulseScore() {
    el.scoreVal.classList.remove('bump');
    void el.scoreVal.offsetWidth;
    el.scoreVal.classList.add('bump');
  }

  function flashScreen(color, amount = 0.55) {
    if (reducedMotion) return;
    flashColor = color;
    flash = Math.max(flash, amount);
  }

  function updateHint() {
    let text = '', cls = '';
    if (state === 'playing' && player && !player.finished && !player.dead) {
      const p = player;
      const front = p.x + p.w;
      let bestDist = 520;
      const consider = (x, str, urgent) => {
        const d = x - front;
        if (d > -6 && d < bestDist) { bestDist = d; text = str; cls = urgent ? 'alert' : ''; }
      };
      // On touch screens, word the hints with the on-screen button labels.
      const K = touchUi
        ? { jump: 'SAUT', hold: 'Maintiens SAUT', slide: 'GLISSER', trick: 'FLIP' }
        : { jump: 'ESPACE', hold: 'Maintiens ESPACE', slide: '↓', trick: 'X' };
      if (!p.onGround && !p.wall && p.flip <= 0 && p.vy > -160) {
        // give a discrete trick reminder while floating in the air
        consider(front + 260, `${K.trick} · figure en l’air, retombe sur tes pieds`, false);
      }
      for (const g of world.gaps) {
        if (g.x + g.w > front) consider(g.x, `${K.jump} · franchis le vide`, true);
      }
      for (const w of world.walls) {
        if (w.x + w.w > front) consider(w.x - 16, `${K.hold} · WALL-RUN`, true);
      }
      for (const b of world.bars) {
        if (b.x + b.w > front) consider(b.x - 10, touchUi ? 'GLISSER · passe sous la barre' : '↓ · GLISSE sous la barre', true);
      }
      for (const c of world.crates) {
        if (c.x + c.w > front) consider(c.x, touchUi ? 'SAUT · franchis l’obstacle' : 'ESPACE · saute par-dessus l’obstacle', false);
      }
      if (!text) {
        text = p.flip > 0 ? 'FIGURE ! Retombe sur tes pieds pour marquer' : `${K.trick} en l’air · enchaîne les figures`;
        cls = '';
      }
    }
    if (text !== hintText) {
      hintText = text;
      el.hint.textContent = text;
      el.hint.classList.toggle('fade', !text);
    }
    if (cls !== hintClass) {
      hintClass = cls;
      el.hint.classList.toggle('alert', cls === 'alert');
    }
  }

  // ============================================================
  //  Modal rendering
  // ============================================================
  let secondaryAction = null;

  function hideOverlay() {
    clearTimeout(modalTimer);
    modalTimer = null;
    el.overlay.hidden = true;
    if (el.overlay.contains(document.activeElement)) {
      try { document.activeElement.blur(); } catch (e) { /* ignore */ }
    }
  }

  function showOverlay(cfg) {
    overlayMode = cfg.mode || 'title';
    el.modalEyebrow.textContent = cfg.eyebrow || '';
    el.modalTitle.innerHTML = cfg.title || '';
    el.modalText.textContent = cfg.text || '';
    el.modalText.hidden = !cfg.text;
    if (cfg.badge) {
      el.modalBadge.hidden = false;
      el.modalBadge.textContent = cfg.badge;
    } else {
      el.modalBadge.hidden = true;
    }

    if (cfg.keys && cfg.keys.length) {
      el.modalKeys.hidden = false;
      el.modalKeys.innerHTML = cfg.keys.map(k =>
        `<div class="key-item${k.accent ? ' accent' : ''}"><span class="keycaps">${k.keys.map(x => `<kbd>${x}</kbd>`).join('')}</span><span>${k.label}</span></div>`
      ).join('');
    } else {
      el.modalKeys.hidden = true;
      el.modalKeys.innerHTML = '';
    }

    if (cfg.stats && cfg.stats.length) {
      el.modalStats.hidden = false;
      el.modalStats.innerHTML = cfg.stats.map(s =>
        `<div class="result-card${s.highlight ? ' highlight' : ''}"><span>${s.label}</span><strong>${s.value}${s.unit ? `<small>${s.unit}</small>` : ''}</strong></div>`
      ).join('');
    } else {
      el.modalStats.hidden = true;
      el.modalStats.innerHTML = '';
    }

    el.startLabel.textContent = cfg.primaryLabel || 'JOUER';
    el.start.setAttribute('aria-label', cfg.primaryAria || 'Play');
    if (cfg.secondaryLabel) {
      el.secondary.hidden = false;
      el.secondary.textContent = cfg.secondaryLabel;
      secondaryAction = cfg.secondaryAction || 'menu';
    } else {
      el.secondary.hidden = true;
      secondaryAction = null;
    }
    el.modalNote.textContent = cfg.note || '';
    el.modalNote.hidden = !cfg.note;

    el.overlay.hidden = false;
    // retrigger entry animations
    el.overlay.style.animation = 'none';
    el.modal.style.animation = 'none';
    void el.overlay.offsetWidth;
    el.overlay.style.animation = '';
    el.modal.style.animation = '';

    const modeAtOpen = overlayMode;
    setTimeout(() => {
      if (!el.overlay.hidden && overlayMode === modeAtOpen) {
        try { el.start.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }, 30);
  }

  function renderTitleModal() {
    overlayMode = 'title';
    let note = 'Astuce : déclenche une figure en l’air. Atterris correctement pour gagner des points !';
    let badge = '';
    if (best) {
      note = `Meilleur score : ${fmtNum(best.score)} pts · Meilleur temps : ${Number(best.time || 0).toFixed(2)} s.`;
      badge = `RECORD ${fmtNum(best.score)} PTS`;
    }
    showOverlay({
      mode: 'title',
      eyebrow: 'UN JEU DE PARKOUR 2D',
      badge,
      title: 'VECTOR <span class="accent">RUN</span>',
      text: 'Enchaîne les obstacles, prends de la vitesse et réalise des figures. Chaque niveau ajoute de nouveaux défis : toits, murs, plateformes et grands sauts.',
      keys: touchUi
        ? [
          { keys: ['SAUT'], label: 'Sauter · maintiens pour le wall-run', accent: true },
          { keys: ['GLISSER'], label: 'Glisser sous les barres' },
          { keys: ['FLIP'], label: 'Figure en l’air · enchaîne pour un double' },
          { keys: ['PAUSE'], label: 'Mettre en pause ou relancer' }
        ]
        : [
          { keys: ['ESPACE', '↑'], label: 'Sauter & wall-run', accent: true },
          { keys: ['↓'], label: 'Glisser sous les barres' },
          { keys: ['X'], label: 'Figure en l’air' },
          { keys: ['R'], label: 'Recommencer le niveau' }
        ],
      primaryLabel: 'JOUER', primaryAria: 'Play',
      note
    });
  }

  function renderPauseModal() {
    showOverlay({
      mode: 'pause',
      eyebrow: 'CHRONO EN PAUSE',
      title: 'PAUSE',
      text: 'Reprends ton souffle. Le temps et les figures sont figés.',
      stats: [
        { label: 'SCORE', value: fmtNum(score), highlight: true },
        { label: 'TEMPS', value: (runTotalTime + levelTime).toFixed(2), unit: 's' },
        { label: 'FIGURES', value: String(tricks) }
      ],
      primaryLabel: 'REPRENDRE', primaryAria: 'Resume',
      secondaryLabel: 'RECOMMENCER', secondaryAction: 'restart',
      note: touchUi ? 'Le chrono reste figé jusqu’à la reprise.' : 'P / Échap : reprendre · R : recommencer le niveau'
    });
  }

  function renderLevelCompleteModal() {
    const next = LEVELS[levelIndex + 1];
    let note = `Bonus de fin : +${fmtNum(lastBonus)} pts${lastOrbPerfect ? ' (toutes les orbes !)' : ''} · ${touchUi ? 'Continue vers le niveau suivant' : 'Entrée pour continuer'}`;
    showOverlay({
      mode: 'levelComplete',
      eyebrow: `NIVEAU 0${levelIndex + 1} TERMINÉ`,
      title: 'NIVEAU <span class="accent">TERMINÉ !</span>',
      text: `Bien joué ! Direction « ${next.name} » : nouveaux décors, nouveaux réflexes.`,
      stats: [
        { label: 'SCORE', value: fmtNum(score), highlight: true },
        { label: 'TEMPS NIVEAU', value: levelTime.toFixed(2), unit: 's' },
        { label: 'FIGURES', value: String(tricks) },
        { label: 'ORBES', value: `${orbsLevel}<small>/${world.orbs.length}</small>` }
      ],
      primaryLabel: 'CONTINUER', primaryAria: 'Continue',
      note
    });
  }

  function renderRunCompleteModal(isNewBest) {
    const orbText = `${orbsCollected}/${TOTAL_ORBS}`;
    let note = best
      ? `Record personnel : ${fmtNum(best.score)} pts en ${Number(best.time).toFixed(2)} s.`
      : 'Tous les niveaux sont terminés.';
    showOverlay({
      mode: 'complete',
      eyebrow: 'PARKOUR TERMINÉ',
      badge: isNewBest ? 'NOUVEAU RECORD' : '',
      title: 'RUN <span class="accent">COMPLÉTÉ !</span>',
      text: `Tu as terminé les ${LEVELS.length} niveaux en ${runTotalTime.toFixed(2)} s avec ${tricks} figures et ${orbText} orbes.`,
      stats: [
        { label: 'SCORE FINAL', value: fmtNum(score), highlight: true },
        { label: 'TEMPS TOTAL', value: runTotalTime.toFixed(2), unit: 's' },
        { label: 'FIGURES', value: String(tricks) },
        { label: 'ORBES', value: orbText }
      ],
      primaryLabel: 'REJOUER', primaryAria: 'Replay',
      secondaryLabel: 'MENU', secondaryAction: 'menu',
      note
    });
  }

  function renderCrashModal(reason) {
    let text = 'Tu as heurté un obstacle. Réessaie et ajuste ton timing.';
    if (reason === 'gap') text = 'Tu as raté une réception. Saute juste avant le bord et garde ton élan.';
    else if (reason === 'bar') text = 'Cette barre est trop basse : glisse avec ↓ pour passer dessous.';
    else if (reason === 'wall') text = 'Ce mur est trop haut pour un saut simple : maintiens ESPACE contre lui pour le wall-run.';
    else if (reason === 'wall-slip') text = 'Le wall-run demande de maintenir ESPACE contre le mur.';
    showOverlay({
      mode: 'crash',
      eyebrow: 'CHUTE LIBRE',
      title: 'OUPS <span class="accent">RATÉ !</span>',
      text,
      primaryLabel: 'RÉESSAYER', primaryAria: 'Retry',
      secondaryLabel: 'MENU', secondaryAction: 'menu',
      note: touchUi ? 'Appuie sur RÉESSAYER pour retenter le niveau.' : 'Entrée ou R : réessayer · M : couper le son'
    });
  }

  function evaluateBest() {
    const candidate = {
      score, time: runTotalTime, tricks, orbs: orbsCollected, date: Date.now()
    };
    const isNew = !best || candidate.score > best.score || (candidate.score === best.score && candidate.time < best.time);
    if (isNew) saveBest(candidate);
    return isNew;
  }

  // ============================================================
  //  Input actions (called by keyboard + touch handlers)
  // ============================================================
  function isJumpHeld() {
    return !!(keys.Space || keys.ArrowUp || keys.KeyW || touchHeld.jump);
  }

  function handleJumpPress() {
    if (state !== 'playing' || !player || player.finished || player.dead) return;
    player.jumpBuffer = 0.14;
  }

  function handleSlidePress() {
    if (state !== 'playing' || !player || player.finished || player.dead) return;
    const p = player;
    if (p.wall) return;
    if (p.onGround) {
      if (p.slide <= 0.02) startSlide();
    } else if (p.vy < 780) {
      // fast-fall while airborne
      p.vy += 620;
      p.flip = 0; p.rot = 0; p.trickQueued = false;
      if (p.trickStarted) { p.trickStarted = false; p.flipsDone = 0; }
      audio.slide();
      spawnJumpDust(p, true);
    }
  }

  function handleTrickPress() {
    if (state !== 'playing' || !player || player.finished || player.dead) return;
    const p = player;
    if (p.onGround || p.wall) return;
    if (p.flip > 0) {
      // Buffer a follow-up flip: press X again during a flip to chain a double.
      if (!p.trickQueued) {
        p.trickQueued = true;
        spawnTrickBurst(p, 3, 55, true);
      }
      return;
    }
    p.trickStarted = true;
    p.flip = TRICK_TIME;
    p.trickQueued = false;
    p.rot = 0;
    audio.flip();
    spawnTrickBurst(p, 5, 90);
  }

  function setPlayerHeight(nextH) {
    const p = player;
    if (!p || p.h === nextH) return;
    const bottom = p.y + p.h;
    p.h = nextH;
    p.y = bottom - nextH;
  }

  function canStandAt(p) {
    if (!world) return true;
    if (p.h >= PLAYER_H) return true;
    const bottom = p.y + p.h;
    const top = bottom - PLAYER_H;
    const l = p.x + 2, r = p.x + p.w - 2;
    for (const b of world.bars) {
      if (r > b.x + 1 && l < b.x + b.w - 1 && top < b.bottom - 1 && bottom > b.top + 1) return false;
    }
    return true;
  }

  function startSlide() {
    const p = player;
    if (!canStandAt(p) && p.h < PLAYER_H) return;
    setPlayerHeight(SLIDE_H);
    p.slide = SLIDE_TIME;
    p.slideBoost = Math.max(p.slideBoost, 78);
    p.jumpBuffer = 0;
    audio.slide();
    spawnSlideSparks(p, 6);
  }

  function doJump() {
    const p = player;
    if (p.h < PLAYER_H && !canStandAt(p)) return false;
    if (p.h < PLAYER_H) setPlayerHeight(PLAYER_H);
    p.vy = JUMP_V;
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.slide = 0;
    p.flip = 0; p.rot = 0; p.trickQueued = false;
    p.flipsDone = 0;
    p.trickStarted = false;
    audio.jump();
    spawnJumpDust(p);
    return true;
  }

  function overGapAt(x) {
    if (!world) return false;
    const footCenter = x + PLAYER_W * 0.5;
    for (const g of world.gaps) {
      if (footCenter > g.x && footCenter < g.x + g.w) return true;
    }
    return false;
  }

  // Highest solid top crossed while descending. All obstacle tops are one-way platforms.
  function findLanding(prevBottom, newBottom) {
    const p = player;
    let bestY = null;
    const l = p.x + 2, r = p.x + p.w - 2;
    const test = (x, w, top) => {
      if (r <= x + 1 || l >= x + w - 1) return;
      if (prevBottom <= top + 3 && newBottom >= top) {
        if (bestY === null || top < bestY) bestY = top;
      }
    };
    if (!overGapAt(p.x) && prevBottom <= GROUND + 3 && newBottom >= GROUND) bestY = GROUND;
    for (const pl of world.platforms) test(pl.x, pl.w, pl.y);
    for (const c of world.crates) test(c.x, c.w, c.top);
    for (const b of world.bars) test(b.x, b.w, b.top);
    for (const w of world.walls) test(w.x, w.w, w.top);
    return bestY;
  }

  function startWallRun(wall) {
    const p = player;
    if (p.h < PLAYER_H) setPlayerHeight(PLAYER_H);
    p.wall = wall;
    p.wallTime = WALL_TIME;
    p.x = wall.x - p.w + 2;
    p.slide = 0;
    p.jumpBuffer = 0;
    p.vy = WALL_CLIMB;
    p.onGround = false;
    p.coyote = 0;
    p.flip = 0; p.rot = 0; p.flipsDone = 0; p.trickStarted = false; p.trickQueued = false;
    combo = 0; comboTimer = 0;
    wallSparkTimer = 0;
    shake = Math.max(shake, 2.5);
    audio.wallStart();
    addPopup(wall.x - 8, wall.top + wall.h * 0.42, 'WALL-RUN', world.theme.wall, 12, 0.55);
    spawnParticles(wall.x, wall.top + 40, 8, {
      colors: [world.theme.wall, '#ffffff'], speed: [80, 240], angle: [-2.5, -1.1],
      life: [0.2, 0.45], size: [2, 4], gravity: 500, shape: 'spark'
    });
  }

  function finishWallRun(wall, forced = false) {
    const p = player;
    p.wall = null;
    p.wallTime = 0;
    p.vy = forced ? -260 : -190;
    p.onGround = false;
    p.jumpBuffer = 0;
    if (!p.finished) {
      score += WALL_BONUS;
      wallRunsLevel++;
      wallRunsTotal++;
      pulseScore();
      audio.wallDone();
      addPopup(p.x + p.w / 2, p.y - 8, `WALL-RUN +${WALL_BONUS}`, world.theme.wall, 14);
      spawnParticles(wall.x + wall.w, wall.top + 16, 12, {
        colors: [world.theme.wall, world.theme.accent, '#ffffff'], speed: [100, 280], angle: [-2.8, -0.6],
        life: [0.25, 0.55], size: [2, 4.5], gravity: 650, shape: 'spark'
      });
      flashScreen(world.theme.wall, 0.14);
    }
  }

  function updateWallRun(dt) {
    const p = player, wall = p.wall;
    p.x = wall.x - p.w + 2;
    p.y += WALL_CLIMB * dt;
    p.vy = WALL_CLIMB;
    p.wallTime -= dt;
    p.onGround = false;
    p.coyote = 0;
    runPhase += dt * 23;

    wallSparkTimer -= dt;
    if (wallSparkTimer <= 0) {
      wallSparkTimer = 0.032;
      const sy = p.y + p.h * (0.25 + Math.random() * 0.65);
      spawnParticles(wall.x + 1, sy, 2, {
        colors: [world.theme.wall, '#ffffff', world.theme.accent], speed: [60, 210], angle: [Math.PI * 0.72, Math.PI * 1.28],
        life: [0.18, 0.4], size: [1.6, 3.6], gravity: 420, shape: 'spark'
      });
    }

    if (p.y + p.h <= wall.top + 3) {
      p.y = wall.top + 3 - p.h;
      finishWallRun(wall);
    } else if (p.wallTime <= 0) {
      // Safety net: always clear the wall at the end of the climb.
      p.y = wall.top - p.h - 1;
      finishWallRun(wall, true);
    }
  }

  function bankTricks(n) {
    const p = player;
    if (n <= 0) return;
    let total = 0;
    for (let i = 0; i < n; i++) {
      combo = comboTimer > 0 ? Math.min(9, combo + 1) : 1;
      comboTimer = COMBO_WINDOW;
      bestCombo = Math.max(bestCombo, combo);
      total += TRICK_POINTS * combo;
      tricks++;
    }
    score += total;
    pulseScore();
    audio.trick(combo);
    const cx = p.x + p.w / 2, cy = p.y - 6;
    addPopup(cx, cy, n > 1 ? `${n} FIGURES +${total}` : `FIGURE +${total}`, world.theme.orb, n > 1 ? 18 : 16);
    if (combo >= 2) addPopup(cx, cy - 23, `COMBO ×${combo}`, world.theme.accent, 13, 1.05);
    spawnParticles(cx, p.y + p.h / 2, 14, {
      colors: [world.theme.orb, world.theme.accent, '#ffffff'], speed: [90, 300], angle: [-Math.PI, 0],
      life: [0.28, 0.62], size: [2, 5], gravity: 280, shape: 'mix'
    });
    flashScreen(world.theme.orb, combo >= 3 ? 0.22 : 0.14);
  }

  function onPlayerLand(impact, landY) {
    const p = player;
    const hard = impact > 760;
    // resolve tricks
    if (p.trickStarted) {
      if (p.flipsDone > 0) {
        bankTricks(p.flipsDone);
        if (p.flip > 0) addPopup(p.x + p.w / 2, p.y - 28, 'FIGURE INCOMPLÈTE', world.theme.hazard, 11, 0.8);
      } else if (p.flip > 0) {
        combo = 0; comboTimer = 0;
        addPopup(p.x + p.w / 2, p.y - 8, 'FIGURE RATÉE', world.theme.hazard, 13, 0.9);
        audio.fail();
      }
      p.flip = 0; p.rot = 0; p.trickQueued = false;
      p.trickStarted = false; p.flipsDone = 0;
    }
    p.rot = 0;
    shake = Math.max(shake, hard ? 6.5 : 3.2);
    audio.land(hard);
    spawnLandDust(p);
    if (p.slide <= 0) p.slideBoost *= 0.55;
  }

  function collectOrb(orb) {
    const p = player;
    if (orb.collected) return;
    orb.collected = true;
    orbsLevel++;
    orbsCollected++;
    score += ORB_POINTS;
    pulseScore();
    audio.orb(orbsLevel);
    addPopup(orb.x, orb.y - 12, `+${ORB_POINTS}`, world.theme.orb, 12, 0.7);
    spawnOrbBurst(orb);
  }

  function reachFinishLine() {
    const p = player;
    if (p.finished) return;
    p.finished = true;
    finishingTimer = 0.78;
    p.flip = 0; p.rot = 0; p.trickStarted = false; p.flipsDone = 0; p.trickQueued = false;
    if (p.slide > 0) { p.slide = 0; if (p.h < PLAYER_H) setPlayerHeight(PLAYER_H); }
    p.jumpBuffer = 0;
    flashScreen(world.theme.accent, 0.55);
    shake = Math.max(shake, 7);
    audio.finish();
    addPopup(world.length + 26, GROUND - 150, 'ARRIVÉE !', world.theme.accent, 22, 1.3);
    spawnFinishConfetti();
  }

  function completeLevel() {
    if (state !== 'playing') return;
    const p = player;
    const wasLast = levelIndex >= LEVELS.length - 1;
    lastOrbPerfect = orbsLevel === world.orbs.length;
    lastBonus = 500 + Math.max(0, Math.round((14 - levelTime) * 60));
    if (lastOrbPerfect) lastBonus += 200;
    score += lastBonus;
    runTotalTime += levelTime;
    clearInputs();
    el.comboBadge.classList.remove('show');
    combo = 0; comboTimer = 0;
    if (wasLast) {
      state = 'complete';
      document.body.dataset.state = 'complete';
      const isNewBest = evaluateBest();
      renderRunCompleteModal(isNewBest);
    } else {
      state = 'levelComplete';
      document.body.dataset.state = 'levelComplete';
      renderLevelCompleteModal();
    }
    syncHud(true);
  }

  function crash(reason) {
    if (state !== 'playing' || !player || player.dead) return;
    const p = player;
    p.dead = true;
    p.wall = null;
    p.wallTime = 0;
    p.deadReason = reason;
    if (p.h < PLAYER_H) setPlayerHeight(PLAYER_H);
    p.slide = 0;
    p.flip = 0; p.rot = 0; p.trickStarted = false; p.flipsDone = 0; p.trickQueued = false;
    p.jumpBuffer = 0;
    combo = 0; comboTimer = 0;
    clearInputs();
    el.comboBadge.classList.remove('show');

    if (reason === 'gap') {
      p.vx *= 0.35;
      p.vy = Math.min(p.vy, 260);
      p.rotSpeed = 3.2;
    } else {
      p.vx = -150;
      p.vy = -440;
      p.rotSpeed = -6.5;
    }
    shake = Math.max(shake, 15);
    flashScreen('#ff5d6c', 0.3);
    audio.crash();
    spawnCrashBurst(p, reason);
    addPopup(p.x + p.w / 2, p.y - 14, reason === 'gap' ? 'CHUTE !' : 'IMPACT !', '#ff6b6b', 17, 1.0);

    state = 'crashed';
    document.body.dataset.state = 'crashed';
    clearTimeout(modalTimer);
    modalTimer = setTimeout(() => {
      if (state === 'crashed') renderCrashModal(reason);
    }, 430);
  }

  // ============================================================
  //  Per-frame update
  // ============================================================
  function updateCamera(dt, snap = false) {
    if (!player) return;
    const target = Math.max(0, player.x - viewW * 0.27);
    if (snap) camera = target;
    else camera += (target - camera) * (1 - Math.exp(-dt * 7.5));
    if (camera < 0) camera = 0;
  }

  function updateEffects(dt) {
    // particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { particles[i] = particles[particles.length - 1]; particles.pop(); continue; }
      pt.vy += (pt.gravity || 0) * dt;
      const drag = Math.exp(-(pt.drag || 0) * dt);
      pt.vx *= drag; pt.vy *= drag;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.vr) pt.rot += pt.vr * dt;
    }
    // floating text
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.life -= dt;
      if (pp.life <= 0) { popups.splice(i, 1); continue; }
      pp.y -= 42 * dt;
    }
    // ghost trail
    for (let i = ghosts.length - 1; i >= 0; i--) {
      ghosts[i].life -= dt;
      if (ghosts[i].life <= 0) ghosts.splice(i, 1);
    }
    // global fx
    if (shake > 0) shake = shake > 0.08 ? shake * Math.exp(-dt * 7.2) : 0;
    if (flash > 0) flash = Math.max(0, flash - dt * 2.4);
  }

  function updateCrashed(dt) {
    updateEffects(dt);
    if (!player) return;
    const p = player;
    p.vy += GRAVITY * 0.8 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += (p.rotSpeed || 4) * dt;
  }

  function updatePlaying(dt) {
    const p = player, w = world;

    if (!p.finished) levelTime += dt;

    // combo expiry
    if (combo > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) { combo = 0; comboTimer = 0; }
    }

    // slide timer
    if (p.slide > 0) {
      p.slide = Math.max(0, p.slide - dt);
      if (p.slide === 0) {
        if (canStandAt(p)) setPlayerHeight(PLAYER_H);
        else p.slide = 0.02; // wait until the overhead bar is cleared
      }
    }
    // flip timer (a buffered follow-up flip starts as soon as the current one completes)
    if (p.flip > 0) {
      p.flip = Math.max(0, p.flip - dt);
      p.rot = TAU * (1 - p.flip / TRICK_TIME);
      if (p.flip === 0) {
        p.rot = 0;
        p.flipsDone += 1;
        spawnTrickBurst(p, 4, 70);
        if (p.trickQueued && !p.onGround && !p.wall && !p.finished) {
          p.trickQueued = false;
          p.flip = TRICK_TIME;
          p.rot = 0;
          audio.flip();
          spawnTrickBurst(p, 5, 95);
        }
      }
    }
    p.slideBoost = Math.max(0, p.slideBoost - dt * 220);

    // speed
    if (!p.finished) {
      p.baseSpeed = Math.min(p.maxSpeed, p.baseSpeed + p.accel * dt);
      let mod = 1;
      if (keys.ArrowRight || keys.KeyD) mod = 1.12;
      else if (keys.ArrowLeft || keys.KeyA) mod = 0.82;
      p.vx = Math.min(475, (p.baseSpeed + p.slideBoost) * mod);
    } else {
      p.vx = Math.max(190, p.vx - dt * 40);
    }

    // camera-relative animation phase
    if (p.onGround && p.slide <= 0) runPhase += dt * (4 + p.vx * 0.039);
    else if (p.wall) runPhase += dt * 23;
    p.scroll += p.vx * dt;

    // jump buffering / coyote time
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    if (p.onGround) p.coyote = 0.1;
    else p.coyote = Math.max(0, p.coyote - dt);
    if (!p.finished && p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)) {
      doJump();
    }

    // wall-run takes over normal physics
    if (p.wall) {
      updateWallRun(dt);
      collectOrbsNearPlayer();
      if (p.x + p.w / 2 >= w.length) reachFinishLine();
      if (p.finished) finishingTimer -= dt;
      updateEffects(dt);
      updateCamera(dt);
      if (p.finished && finishingTimer <= 0) completeLevel();
      return;
    }

    const wasGround = p.onGround;
    p.onGround = false;
    p.vy += GRAVITY * dt;
    if (p.vy > 1500) p.vy = 1500;
    const prevBottom = p.y + p.h;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const newBottom = p.y + p.h;

    // landing on ground, platforms and obstacle tops
    if (p.vy >= 0) {
      const landY = findLanding(prevBottom, newBottom);
      if (landY !== null) {
        const impact = p.vy;
        p.y = landY - p.h;
        p.vy = 0;
        p.onGround = true;
        p.coyote = 0.1;
        if (!wasGround) onPlayerLand(impact, landY);
      }
    }

    // solid side collisions: crates, bars, walls
    if (!p.finished) {
      const pl = p.x + 2.5, pr = p.x + p.w - 2.5, pt = p.y + 3, pb = p.y + p.h - 1.5;
      let startedWall = false;
      for (const c of w.crates) {
        if (pr > c.x && pl < c.x + c.w && pb > c.top + 4 && pt < GROUND) { crash('crate'); break; }
      }
      if (state === 'playing') {
        for (const b of w.bars) {
          if (pr > b.x && pl < b.x + b.w && pb > b.top + 4 && pt < b.bottom) { crash('bar'); break; }
        }
      }
      if (state === 'playing') {
        for (const wall of w.walls) {
          if (pr > wall.x && pl < wall.x + wall.w && pb > wall.top + 5 && pt < GROUND) {
            if (isJumpHeld() || p.jumpBuffer > 0) {
              startWallRun(wall);
              startedWall = true;
            } else {
              crash('wall');
            }
            break;
          }
        }
      }
      if (startedWall) {
        collectOrbsNearPlayer();
        updateEffects(dt);
        updateCamera(dt);
        return;
      }
    }

    if (state !== 'playing') {
      updateEffects(dt);
      updateCamera(dt);
      return;
    }

    // orbs
    collectOrbsNearPlayer();

    // finish line
    if (p.x + p.w / 2 >= w.length) reachFinishLine();

    // fall into a gap
    if (!p.finished && p.y > GROUND + 220) crash('gap');

    // finish sequence
    if (p.finished) {
      finishingTimer -= dt;
      if (finishingTimer <= 0) { completeLevel(); }
    }

    // ambient running effects
    if (p.onGround && !p.finished) {
      dustTimer -= dt;
      if (dustTimer <= 0) {
        dustTimer = 0.085;
        spawnRunDust(p);
      }
      if (p.slide > 0) {
        slideSparkTimer -= dt;
        if (slideSparkTimer <= 0) {
          slideSparkTimer = 0.035;
          spawnSlideSparks(p, 2);
        }
      }
    }
    if (p.flip > 0) spawnTrickBurst(p, 1, 25, true);

    // ghost trail
    ghostTimer -= dt;
    if (ghostTimer <= 0 && (Math.abs(p.vx) > 230 || p.flip > 0)) {
      ghostTimer = 0.035;
      ghosts.push({
        x: p.x, y: p.y, h: p.h, rot: p.rot, slide: p.slide, wall: !!p.wall,
        onGround: p.onGround, flip: p.flip, phase: runPhase, life: 0.2, maxLife: 0.2
      });
    }

    updateEffects(dt);
    updateCamera(dt);
  }

  function collectOrbsNearPlayer() {
    const p = player;
    const cx = p.x + p.w * 0.5, cy = p.y + p.h * 0.5;
    const R = 43;
    for (const orb of world.orbs) {
      if (orb.collected) continue;
      const dx = orb.x - cx, dy = orb.y - cy;
      if (dx * dx + dy * dy <= R * R) collectOrb(orb);
    }
  }

  function update(dt) {
    if (state === 'playing') {
      updatePlaying(dt);
    } else if (state === 'crashed') {
      updateCrashed(dt);
    } else if (state === 'levelComplete' || state === 'complete' || state === 'menu') {
      updateEffects(dt);
    }
    // paused: everything stays frozen
  }

  // ============================================================
  //  Particles, popups, bursts
  // ============================================================
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function hexA(hex, a) { return `rgba(${hexToRgb(hex)}, ${a})`; }

  function addPopup(x, y, text, color, size = 14, life = 0.95) {
    popups.push({ x, y, text, color, size, life, maxLife: life });
    if (popups.length > 24) popups.shift();
  }

  function addParticle(o) {
    const life = o.life !== undefined ? o.life : rand(0.3, 0.6);
    particles.push({
      x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0,
      life, maxLife: life,
      size: o.size !== undefined ? o.size : rand(2, 4),
      color: o.color || '#ffffff',
      gravity: o.gravity || 0, drag: o.drag !== undefined ? o.drag : 0.6,
      shape: o.shape === 'mix' ? pick(['circle', 'rect', 'diamond']) : (o.shape || 'rect'),
      rot: o.rot || 0, vr: o.vr || 0,
      back: !!o.back
    });
    if (particles.length > 420) particles.shift();
  }

  function spawnParticles(x, y, n, opts) {
    const colors = opts.colors || ['#ffffff'];
    const sp = opts.speed || [80, 220];
    const ang = opts.angle || [0, TAU];
    const life = opts.life || [0.25, 0.55];
    const size = opts.size || [2, 4];
    for (let i = 0; i < n; i++) {
      const a = rand(ang[0], ang[1]);
      const v = rand(sp[0], sp[1]);
      addParticle({
        x: x + (opts.jitter ? rand(-opts.jitter, opts.jitter) : 0),
        y: y + (opts.jitterY ? rand(-opts.jitterY, opts.jitterY) : 0),
        vx: Math.cos(a) * v + (opts.vx || 0),
        vy: Math.sin(a) * v + (opts.vy || 0),
        life: rand(life[0], life[1]),
        size: rand(size[0], size[1]),
        color: pick(colors),
        gravity: opts.gravity !== undefined ? opts.gravity : 420,
        drag: opts.drag !== undefined ? opts.drag : 0.7,
        shape: opts.shape || 'rect',
        rot: rand(0, TAU), vr: opts.spin !== undefined ? rand(-opts.spin, opts.spin) : rand(-6, 6),
        back: !!opts.back
      });
    }
  }

  function spawnGroundBurst(p, n, colors, power, back = true) {
    const x = p.x + p.w / 2, y = p.y + p.h - 1;
    for (let i = 0; i < n; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const vx = dir * rand(power * 0.25, power) - (back ? p.vx * 0.12 : 0);
      addParticle({
        x: x + dir * rand(2, 8), y: y - rand(0, 3),
        vx, vy: -rand(10, power * 0.55),
        life: rand(0.24, 0.5), size: rand(2, 4.6),
        color: pick(colors), gravity: 260, drag: 1.4, shape: 'circle', back
      });
    }
  }

  function spawnRunDust(p) {
    const th = world.theme;
    addParticle({
      x: p.x + rand(2, 8), y: p.y + p.h - 1,
      vx: -rand(20, 80), vy: -rand(6, 28),
      life: rand(0.22, 0.4), size: rand(1.8, 3.6),
      color: hexA(th.accent, 0.28), gravity: -12, drag: 2, shape: 'circle', back: true
    });
  }

  function spawnJumpDust(p, small = false) {
    spawnGroundBurst(p, small ? 3 : 7, [world.theme.accent, world.theme.accent2, '#ffffff'], small ? 80 : 135, true);
  }

  function spawnLandDust(p) {
    spawnGroundBurst(p, 10, [world.theme.accent, world.theme.accent2, '#ffffff'], 165, true);
  }

  function spawnSlideSparks(p, n) {
    const th = world.theme;
    const y = p.y + p.h - 1;
    spawnParticles(p.x + 8, y, n, {
      colors: [th.hazard, th.orb, '#ffffff'], speed: [90, 260], angle: [-Math.PI * 0.94, -Math.PI * 0.6],
      life: [0.22, 0.46], size: [1.5, 3.2], gravity: 520, shape: 'spark', drag: 0.6
    });
  }

  function spawnTrickBurst(p, n, speed, tiny = false) {
    const th = world.theme;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    spawnParticles(cx, cy, n, {
      colors: [th.orb, th.accent, '#ffffff'], speed: [30, speed], angle: [0, TAU],
      life: tiny ? [0.2, 0.38] : [0.26, 0.5], size: tiny ? [1.4, 2.8] : [2, 4],
      gravity: 90, shape: 'diamond', drag: 1.5
    });
  }

  function spawnOrbBurst(orb) {
    const th = world.theme;
    addParticle({ x: orb.x, y: orb.y, vx: 0, vy: 0, life: 0.32, size: 38, color: th.orb, shape: 'ring', drag: 0, gravity: 0 });
    spawnParticles(orb.x, orb.y, 13, {
      colors: [th.orb, '#ffffff', th.accent], speed: [70, 235], angle: [0, TAU],
      life: [0.28, 0.55], size: [1.8, 4.4], gravity: 170, shape: 'mix', drag: 1.3
    });
  }

  function spawnFinishConfetti() {
    const th = world.theme;
    const colors = [th.accent, th.accent2, th.orb, th.wall, '#ffffff'];
    const fx = world.length;
    for (let i = 0; i < 70; i++) {
      addParticle({
        x: fx + rand(-28, 42), y: rand(GROUND - 210, GROUND - 10),
        vx: rand(60, 430), vy: rand(-430, -60),
        life: rand(0.8, 1.7), size: rand(3, 6.5),
        color: pick(colors), gravity: 430, drag: 0.55, shape: 'rect', spin: 14
      });
    }
  }

  function spawnCrashBurst(p, reason) {
    const th = world.theme;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    spawnParticles(cx, cy, 28, {
      colors: ['#ff6b6b', th.hazard, th.runner, th.accent], speed: [110, 430], angle: [0, TAU],
      life: [0.35, 0.85], size: [2.2, 5.5], gravity: 780, shape: 'mix', drag: 0.5, spin: 12
    });
    addParticle({ x: cx, y: cy, vx: 0, vy: 0, life: 0.36, size: 52, color: '#ff6b6b', shape: 'ring', drag: 0, gravity: 0 });
  }

  // ============================================================
  //  Drawing helpers
  // ============================================================
  function rr(c, x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function inView(x, w = 0, margin = 130) {
    return x + w > camera - margin && x < camera + viewW + margin;
  }

  // ============================================================
  //  World rendering: deck, rails, platforms
  // ============================================================
  function worldBottomY() {
    return GROUND + belowH + 80;
  }

  function drawWorldGround(t) {
    const th = world.theme;
    const bottomY = worldBottomY();
    const left = camera - 60, right = camera + viewW + 60;

    // abyss shading inside gaps
    for (const g of world.gaps) {
      if (!inView(g.x, g.w, 160)) continue;
      const ag = ctx.createLinearGradient(0, GROUND, 0, GROUND + belowH * 0.85);
      ag.addColorStop(0, 'rgba(3,7,14,0.05)');
      ag.addColorStop(0.55, 'rgba(3,7,14,0.42)');
      ag.addColorStop(1, 'rgba(3,7,14,0.82)');
      ctx.fillStyle = ag;
      ctx.fillRect(g.x, GROUND, g.w, belowH + 30);
    }

    for (const seg of world.segments) {
      if (seg.x2 < left || seg.x1 > right) continue;
      const x1 = Math.max(seg.x1, left - 40), x2 = Math.min(seg.x2, right + 40);
      if (x2 <= x1) continue;

      ctx.save();
      ctx.beginPath();
      ctx.rect(x1, GROUND, x2 - x1, bottomY - GROUND);
      ctx.clip();

      // main deck gradient
      const dg = ctx.createLinearGradient(0, GROUND, 0, GROUND + Math.min(belowH, 260));
      dg.addColorStop(0, th.ground);
      dg.addColorStop(0.42, th.ground);
      dg.addColorStop(1, th.groundDeep);
      ctx.fillStyle = dg;
      ctx.fillRect(x1, GROUND, x2 - x1, bottomY - GROUND);

      // top walkway band
      ctx.fillStyle = th.groundPanel;
      ctx.fillRect(x1, GROUND, x2 - x1, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x1, GROUND + 8, x2 - x1, 2);

      // vertical panel seams
      const seamStart = Math.floor(x1 / 88) * 88;
      ctx.strokeStyle = th.groundSeam;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let sx = seamStart; sx <= x2 + 88; sx += 88) {
        ctx.moveTo(sx, GROUND + 10);
        ctx.lineTo(sx, bottomY);
      }
      // horizontal girders
      const girder1 = GROUND + 46, girder2 = GROUND + 112;
      for (let sx = seamStart - 88; sx <= x2 + 88; sx += 88) {
        // truss diagonals between seams
        ctx.moveTo(sx, girder1);
        ctx.lineTo(sx + 44, GROUND + 14);
        ctx.lineTo(sx + 88, girder1);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, girder1); ctx.lineTo(x2, girder1);
      ctx.moveTo(x1, girder2); ctx.lineTo(x2, girder2);
      ctx.stroke();

      // dark depth gradient at the bottom
      const dk = ctx.createLinearGradient(0, GROUND + 110, 0, bottomY);
      dk.addColorStop(0, 'rgba(0,0,0,0)');
      dk.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = dk;
      ctx.fillRect(x1, GROUND + 110, x2 - x1, bottomY - GROUND - 110);

      // small running lane ticks near the top
      ctx.fillStyle = hexA(th.accent, 0.2);
      const tickStart = Math.floor(x1 / 176) * 176;
      for (let tx = tickStart; tx <= x2 + 176; tx += 176) {
        ctx.fillRect(tx, GROUND + 16, 26, 2);
      }

      ctx.restore();

      // glowing lip
      ctx.save();
      ctx.beginPath();
      ctx.rect(x1, GROUND - 24, x2 - x1, 30);
      ctx.clip();
      ctx.shadowColor = th.groundTop;
      ctx.shadowBlur = 14;
      ctx.fillStyle = th.groundTop;
      ctx.fillRect(x1, GROUND, x2 - x1, 3.6);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x1, GROUND, x2 - x1, 1);
      ctx.restore();
    }

    // gap edges, hazard caps and depth glow
    for (const g of world.gaps) {
      if (!inView(g.x, g.w, 160)) continue;
      const leftX = g.x, rightX = g.x + g.w;

      // striped hazard edge plates
      drawHazardEdge(leftX, -1);
      drawHazardEdge(rightX, 1);

      // warning pylons on both edges
      drawPylon(leftX - 11, t, 0);
      drawPylon(rightX + 11, t, 1.7);

      // downward danger chevrons in the pit mouth
      ctx.save();
      ctx.strokeStyle = hexA(th.danger, 0.42 + 0.18 * Math.sin(t * 4 + g.x));
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const cxm = g.x + g.w / 2;
      for (let k = 0; k < 3; k++) {
        const yy = GROUND + 18 + k * 11 + ((t * 18 + k * 5) % 9);
        const ww = 10 - k * 2.4;
        ctx.globalAlpha = 0.75 - k * 0.2;
        ctx.beginPath();
        ctx.moveTo(cxm - ww, yy);
        ctx.lineTo(cxm, yy + 6);
        ctx.lineTo(cxm + ww, yy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawHazardEdge(x, dir) {
    const th = world.theme;
    const w = 9, h = 34;
    const px = dir < 0 ? x - w : x;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, GROUND, w, h + 60);
    ctx.clip();
    ctx.fillStyle = th.danger;
    ctx.fillRect(px, GROUND, w, h);
    ctx.fillStyle = 'rgba(10,12,20,0.72)';
    for (let k = -10; k < 12; k++) {
      ctx.beginPath();
      ctx.moveTo(px - 4, GROUND + k * 9);
      ctx.lineTo(px + w + 4, GROUND + k * 9 - 11);
      ctx.lineTo(px + w + 4, GROUND + k * 9 - 5);
      ctx.lineTo(px - 4, GROUND + k * 9 + 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // warning glow leaking into the gap
    const gx = dir < 0 ? x : x;
    const gg = ctx.createLinearGradient(0, GROUND, 0, GROUND + 130);
    gg.addColorStop(0, hexA(th.danger, 0.55));
    gg.addColorStop(1, hexA(th.danger, 0));
    ctx.fillStyle = gg;
    ctx.fillRect(dir < 0 ? x - 2 : x, GROUND, 2, 130);
  }

  function drawPylon(x, t, offset) {
    const th = world.theme;
    ctx.save();
    ctx.fillStyle = 'rgba(8,14,24,0.9)';
    ctx.fillRect(x - 1.5, GROUND - 23, 3, 23);
    ctx.fillStyle = th.hazard;
    ctx.fillRect(x - 4, GROUND - 27, 8, 6);
    const pulse = 0.55 + 0.45 * Math.sin(t * 5 + offset);
    ctx.globalAlpha = pulse;
    ctx.shadowColor = th.hazard;
    ctx.shadowBlur = 11;
    ctx.fillStyle = th.hazard;
    ctx.beginPath();
    ctx.arc(x, GROUND - 31, 2.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawPlatforms(t) {
    const th = world.theme;
    for (const pl of world.platforms) {
      if (!inView(pl.x, pl.w, 160)) continue;
      const bottom = pl.y + pl.h;

      // slim support struts
      ctx.save();
      ctx.strokeStyle = hexA(th.accent, 0.16);
      ctx.lineWidth = 2.2;
      const midY = (bottom + GROUND) / 2;
      ctx.beginPath();
      ctx.moveTo(pl.x + 18, bottom); ctx.lineTo(pl.x + 32, GROUND);
      ctx.moveTo(pl.x + pl.w - 18, bottom); ctx.lineTo(pl.x + pl.w - 32, GROUND);
      ctx.moveTo(pl.x + 26, midY); ctx.lineTo(pl.x + pl.w - 26, midY);
      ctx.stroke();
      ctx.strokeStyle = hexA(th.accent, 0.09);
      ctx.beginPath();
      ctx.moveTo(pl.x + 26, midY); ctx.lineTo(pl.x + pl.w - 32, GROUND);
      ctx.moveTo(pl.x + pl.w - 26, midY); ctx.lineTo(pl.x + 32, GROUND);
      ctx.stroke();
      ctx.restore();

      // under-glow
      const gl = ctx.createLinearGradient(0, bottom + 2, 0, bottom + 48);
      gl.addColorStop(0, hexA(th.platformTop, 0.14));
      gl.addColorStop(1, hexA(th.platformTop, 0));
      ctx.fillStyle = gl;
      ctx.fillRect(pl.x + 8, bottom + 2, pl.w - 16, 46);

      // slab body
      const g = ctx.createLinearGradient(0, pl.y, 0, bottom);
      g.addColorStop(0, th.platform);
      g.addColorStop(1, th.platformUnder);
      ctx.fillStyle = g;
      rr(ctx, pl.x, pl.y, pl.w, pl.h, 4);
      ctx.fill();

      // side notch details
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(pl.x + 5, pl.y + pl.h - 6, pl.w - 10, 2);

      // neon top edge
      ctx.save();
      ctx.shadowColor = th.platformTop;
      ctx.shadowBlur = 13;
      ctx.fillStyle = th.platformTop;
      ctx.fillRect(pl.x + 2, pl.y, pl.w - 4, 3.2);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(pl.x + 4, pl.y, pl.w - 8, 1);
      ctx.restore();

      // little landing lights
      for (let k = 0; k < 3; k++) {
        const lx = pl.x + pl.w * (k + 1) / 4;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.9 + pl.x * 0.01);
        ctx.globalAlpha = 0.35 + 0.5 * pulse;
        ctx.fillStyle = th.accent2;
        ctx.beginPath();
        ctx.arc(lx, bottom + 6, 2.2, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawFinishGate(t) {
    const th = world.theme;
    const x = world.length;
    if (!inView(x, 0, 320)) return;
    const topBanner = GROUND - 206, bannerH = 34, halfW = 68;
    const active = player && player.finished;

    // energy curtain
    const beam = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
    beam.addColorStop(0, hexA(th.accent, 0));
    beam.addColorStop(0.42, hexA(th.accent, active ? 0.36 : 0.17));
    beam.addColorStop(0.5, hexA(th.accent, active ? 0.7 : 0.38));
    beam.addColorStop(0.58, hexA(th.accent, active ? 0.36 : 0.17));
    beam.addColorStop(1, hexA(th.accent, 0));
    ctx.fillStyle = beam;
    ctx.fillRect(x - 46, GROUND - 250, 92, 250);

    // vertical light shaft line
    ctx.save();
    ctx.strokeStyle = th.accent;
    ctx.shadowColor = th.accent;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, GROUND);
    ctx.lineTo(x, GROUND - 256);
    ctx.stroke();
    // travelling pulse
    const py = GROUND - 250 + ((t * 90) % 240);
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x, py + 22);
    ctx.stroke();
    ctx.restore();

    // chequered strip across the deck
    const cols = 3, cell = 7;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(245,250,255,0.92)' : 'rgba(7,13,23,0.9)';
        ctx.fillRect(x - 9 + c * cell, GROUND + 4 + r * cell, cell, cell);
      }
    }

    // posts
    for (const dir of [-1, 1]) {
      const px = x + dir * (halfW + 2);
      ctx.save();
      ctx.fillStyle = th.platformUnder;
      rr(ctx, px - 3.5, GROUND - 172, 7, 172, 3);
      ctx.fill();
      ctx.fillStyle = th.accent;
      ctx.shadowColor = th.accent;
      ctx.shadowBlur = 10;
      ctx.fillRect(px - 3.5, GROUND - 172, 7, 4);
      ctx.restore();
    }

    // banner
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    const bg = ctx.createLinearGradient(x - halfW, 0, x + halfW, 0);
    bg.addColorStop(0, th.accent);
    bg.addColorStop(1, th.accent2);
    ctx.fillStyle = bg;
    rr(ctx, x - halfW, topBanner, halfW * 2, bannerH, 8);
    ctx.fill();
    ctx.restore();

    // checker ends
    for (const side of [-1, 1]) {
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(6,15,26,0.85)' : 'rgba(255,255,255,0.85)';
        ctx.fillRect(x + side * halfW - (side > 0 ? 16 : 0) + c * 8 - (side < 0 ? 0 : 0), topBanner + bannerH - 18 + r * 8, 8, 8);
      }
    }

    // banner text
    ctx.save();
    ctx.fillStyle = 'rgba(5,16,24,0.92)';
    ctx.font = '900 15px Inter, "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARRIVÉE', x, topBanner + bannerH / 2 + 0.5);
    ctx.restore();
  }

  // ============================================================
  //  Obstacles & orbs
  // ============================================================
  function drawObstacles(t) {
    const th = world.theme;
    const labFont = '800 10px Inter, "Segoe UI", Arial, sans-serif';

    // ---- crates (jump over)
    for (const c of world.crates) {
      if (!inView(c.x, c.w, 120)) continue;
      const top = c.top, h = c.h, x = c.x, w = c.w;
      const g = ctx.createLinearGradient(0, top, 0, GROUND);
      g.addColorStop(0, th.platform);
      g.addColorStop(0.55, th.groundPanel);
      g.addColorStop(1, th.groundDeep);
      ctx.fillStyle = g;
      rr(ctx, x, top, w, h, 4);
      ctx.fill();

      // hazard stripes band on top
      ctx.save();
      rr(ctx, x, top, w, h, 4);
      ctx.clip();
      ctx.fillStyle = hexA(th.hazard, 0.9);
      ctx.fillRect(x, top, w, 12);
      ctx.fillStyle = 'rgba(10,14,22,0.72)';
      for (let k = -12; k < w + 12; k += 11) {
        ctx.beginPath();
        ctx.moveTo(x + k, top + 13);
        ctx.lineTo(x + k + 6, top);
        ctx.lineTo(x + k + 11, top);
        ctx.lineTo(x + k + 5, top + 13);
        ctx.closePath();
        ctx.fill();
      }
      // inner side highlight
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(x + 3, top + 16, 2.2, h - 22);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + w - 5.5, top + 14, 3, h - 18);
      ctx.restore();

      // top edge glow
      ctx.save();
      ctx.fillStyle = th.hazard;
      ctx.shadowColor = th.hazard;
      ctx.shadowBlur = 12;
      ctx.fillRect(x + 2, top, w - 4, 3);
      ctx.restore();

      // tiny up-chevron stencil
      ctx.save();
      ctx.strokeStyle = hexA(th.hazard, 0.75);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const mx = x + w / 2, my = top + Math.min(h - 12, 30);
      ctx.beginPath();
      ctx.moveTo(mx - 5, my + 4); ctx.lineTo(mx, my - 1); ctx.lineTo(mx + 5, my + 4);
      ctx.stroke();
      ctx.restore();
    }

    // ---- bars (slide under)
    for (const b of world.bars) {
      if (!inView(b.x, b.w, 140)) continue;
      const x = b.x, w = b.w, top = b.top, bottom = b.bottom, h = b.h;

      // suspension cables
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 16, top); ctx.lineTo(x + 13, top - 86);
      ctx.moveTo(x + w - 16, top); ctx.lineTo(x + w - 13, top - 86);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (const ax of [x + 13, x + w - 13]) {
        ctx.beginPath(); ctx.arc(ax, top - 86, 2.6, 0, TAU); ctx.fill();
      }
      ctx.restore();

      // beam body
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, th.platform);
      g.addColorStop(1, th.groundDeep);
      ctx.fillStyle = g;
      rr(ctx, x, top, w, h, 4);
      ctx.fill();

      // hazard stripes
      ctx.save();
      rr(ctx, x, top, w, h, 4);
      ctx.clip();
      ctx.fillStyle = hexA(th.hazard, 0.88);
      ctx.fillRect(x, top, w, h);
      ctx.fillStyle = 'rgba(12,14,22,0.74)';
      const period = 18;
      for (let k = -h - period; k < w + period; k += period) {
        ctx.beginPath();
        ctx.moveTo(x + k, bottom);
        ctx.lineTo(x + k + h, top);
        ctx.lineTo(x + k + h + period * 0.46, top);
        ctx.lineTo(x + k + period * 0.46, bottom);
        ctx.closePath();
        ctx.fill();
      }
      // darken edges for volume
      const sideShade = ctx.createLinearGradient(x, 0, x + w, 0);
      sideShade.addColorStop(0, 'rgba(0,0,0,0.35)');
      sideShade.addColorStop(0.18, 'rgba(0,0,0,0)');
      sideShade.addColorStop(0.82, 'rgba(0,0,0,0)');
      sideShade.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = sideShade;
      ctx.fillRect(x, top, w, h);
      ctx.restore();

      // glowing lower edge
      ctx.save();
      ctx.shadowColor = th.hazard;
      ctx.shadowBlur = 13;
      ctx.fillStyle = th.hazard;
      ctx.fillRect(x + 2, bottom - 3, w - 4, 3);
      ctx.restore();

      // downward arrows below the beam
      ctx.save();
      ctx.strokeStyle = hexA(th.hazard, 0.72);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const cx = x + w / 2;
      for (let k = 0; k < 3; k++) {
        const yy = bottom + 9 + k * 8 + ((t * 20 + k * 4) % 8);
        ctx.globalAlpha = 0.8 - k * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx - 7, yy); ctx.lineTo(cx, yy + 5); ctx.lineTo(cx + 7, yy);
        ctx.stroke();
      }
      ctx.restore();

      // label
      ctx.save();
      ctx.font = labFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(6,12,20,0.72)';
      ctx.strokeText('GLISSE', cx, top - 10);
      ctx.fillStyle = hexA(th.hazard, 0.92);
      ctx.fillText('GLISSE', cx, top - 10);
      ctx.restore();
    }

    // ---- walls (wall-run)
    for (const wall of world.walls) {
      if (!inView(wall.x, wall.w, 160)) continue;
      const x = wall.x, w = wall.w, top = wall.top, h = wall.h;

      // body
      const g = ctx.createLinearGradient(x, top, x + w, GROUND);
      g.addColorStop(0, th.platform);
      g.addColorStop(0.5, th.groundPanel);
      g.addColorStop(1, th.groundDeep);
      ctx.fillStyle = g;
      rr(ctx, x, top, w, h, [4, 4, 0, 0]);
      ctx.fill();

      // horizontal grooves
      ctx.save();
      rr(ctx, x, top, w, h, [4, 4, 0, 0]);
      ctx.clip();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let yy = top + 42; yy < GROUND - 8; yy += 38) {
        ctx.moveTo(x, yy); ctx.lineTo(x + w, yy);
      }
      ctx.stroke();
      // bright run-strip on the approach face
      ctx.fillStyle = hexA(th.wall, 0.24);
      ctx.fillRect(x, top + 4, 4, h - 6);
      ctx.restore();

      // climbing chevrons on the left face
      ctx.save();
      ctx.strokeStyle = th.wall;
      ctx.shadowColor = th.wall;
      ctx.shadowBlur = 9;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const cx = x + w * 0.56;
      const count = 4;
      for (let k = 0; k < count; k++) {
        const bob = ((t * 28 + k * 14) % 22);
        const yy = GROUND - 48 - k * 28 - bob;
        if (yy < top + 26) continue;
        ctx.globalAlpha = 0.85 - k * 0.12;
        ctx.beginPath();
        ctx.moveTo(cx - 7, yy + 5);
        ctx.lineTo(cx, yy - 1);
        ctx.lineTo(cx + 7, yy + 5);
        ctx.stroke();
      }
      ctx.restore();

      // top cap glow
      ctx.save();
      ctx.fillStyle = th.wall;
      ctx.shadowColor = th.wall;
      ctx.shadowBlur = 15;
      ctx.fillRect(x + 1.5, top, w - 3, 4);
      ctx.restore();

      // label
      ctx.save();
      ctx.font = '900 10.5px Inter, "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(6,12,20,0.74)';
      ctx.strokeText('WALL-RUN', x + w / 2, top - 12);
      ctx.fillStyle = th.wall;
      ctx.fillText('WALL-RUN', x + w / 2, top - 12);
      // small up triangle
      ctx.beginPath();
      ctx.moveTo(x + w / 2, top - 32);
      ctx.lineTo(x + w / 2 - 5, top - 24);
      ctx.lineTo(x + w / 2 + 5, top - 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOrbs(t) {
    const th = world.theme;
    for (const orb of world.orbs) {
      if (orb.collected || !inView(orb.x, 0, 70)) continue;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + orb.phase);
      const y = orb.y + Math.sin(t * 2.1 + orb.phase) * 4;

      // soft halo
      const halo = ctx.createRadialGradient(orb.x, y, 2, orb.x, y, 24 + pulse * 4);
      halo.addColorStop(0, hexA(th.orb, 0.32));
      halo.addColorStop(0.45, hexA(th.orb, 0.12));
      halo.addColorStop(1, hexA(th.orb, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(orb.x - 30, y - 30, 60, 60);

      ctx.save();
      ctx.translate(orb.x, y);
      ctx.rotate(t * 1.5 + orb.phase);
      const s = 1 + pulse * 0.08;

      ctx.shadowColor = th.orb;
      ctx.shadowBlur = 11;
      ctx.fillStyle = th.orb;
      ctx.beginPath();
      ctx.moveTo(0, -9 * s); ctx.lineTo(6.4 * s, 0); ctx.lineTo(0, 9 * s); ctx.lineTo(-6.4 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.beginPath();
      ctx.moveTo(0, -4.2 * s); ctx.lineTo(3 * s, 0); ctx.lineTo(0, 4.2 * s); ctx.lineTo(-3 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // sparkle cross
      ctx.save();
      ctx.strokeStyle = hexA('#ffffff', 0.35 + pulse * 0.35);
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(orb.x - 13, y); ctx.lineTo(orb.x - 9, y);
      ctx.moveTo(orb.x + 9, y); ctx.lineTo(orb.x + 13, y);
      ctx.moveTo(orb.x, y - 13); ctx.lineTo(orb.x, y - 9);
      ctx.moveTo(orb.x, y + 9); ctx.lineTo(orb.x, y + 13);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ============================================================
  //  Runner rendering
  // ============================================================
  function solveJoint(ox, oy, tx, ty, l1, l2, bend) {
    let dx = tx - ox, dy = ty - oy;
    let d = Math.hypot(dx, dy);
    const max = l1 + l2 - 0.02;
    if (d > max) { const s = max / d; dx *= s; dy *= s; d = max; }
    if (d < 0.001) return [ox, oy + l1, ox, oy + l1 + l2];
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const mx = ox + dx * a / d, my = oy + dy * a / d;
    return [mx + (dy / d) * h * bend, my - (dx / d) * h * bend, ox + dx, oy + dy];
  }

  function findShadowSurface(p) {
    const bottom = p.y + p.h;
    const l = p.x + 4, r = p.x + p.w - 4;
    let sy = null;
    if (!overGapAt(p.x)) sy = GROUND;
    const test = (x, w, top) => {
      if (r > x && l < x + w && top >= bottom - 2 && (sy === null || top < sy)) sy = top;
    };
    for (const pl of world.platforms) test(pl.x, pl.w, pl.y);
    for (const c of world.crates) test(c.x, c.w, c.top);
    for (const b of world.bars) test(b.x, b.w, b.top);
    for (const w of world.walls) test(w.x, w.w, w.top);
    if (sy !== null && sy - bottom > 300) sy = null;
    return sy;
  }

  function drawRunnerShadow(t) {
    const p = player;
    if (!p) return;
    const sy = findShadowSurface(p);
    if (sy === null) return;
    const h = Math.max(0, sy - (p.y + p.h));
    const k = 1 - clamp(h / 300, 0, 0.78);
    ctx.save();
    ctx.globalAlpha = (p.dead ? 0.2 : 0.42) * k;
    ctx.fillStyle = '#02060c';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, sy + 3.2, 17.5 * k + 4, 3.8 * (0.55 + 0.45 * k), 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawLimb(origin, target, l1, l2, bend, color, width) {
    const j = solveJoint(origin[0], origin[1], target[0], target[1], l1, l2, bend);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(origin[0], origin[1]);
    ctx.lineTo(j[0], j[1]);
    ctx.lineTo(j[2], j[3]);
    ctx.stroke();
    return j;
  }

  function drawFigure(t) {
    const p = player, th = world.theme;
    if (!p) return;
    const sliding = p.slide > 0 && !p.dead;
    const wall = !!p.wall;
    const flipping = p.flip > 0 && !p.dead;
    const airborne = !p.onGround && !wall && !p.dead;
    const mode = p.dead ? 'dead' : sliding ? 'slide' : wall ? 'wall' : flipping ? 'flip' : airborne ? 'air' : 'run';
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    const phase = runPhase;

    ctx.save();
    ctx.translate(cx, cy);
    if (flipping || p.dead) ctx.rotate(p.rot);
    else if (mode === 'slide') ctx.rotate(-1.06);
    else if (mode === 'wall') ctx.rotate(-0.18);
    else if (mode === 'run') ctx.rotate(0.07);
    else if (mode === 'air') ctx.rotate(0.09);

    // soft halo behind the runner
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
    halo.addColorStop(0, hexA(th.accent, 0.15));
    halo.addColorStop(0.5, hexA(th.accent, 0.055));
    halo.addColorStop(1, hexA(th.accent, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(-52, -52, 104, 104);

    const hip = [0, 6], shoulder = [0, -7];
    let footA, footB, handA, handB;

    if (mode === 'run' || mode === 'wall') {
      const s1 = Math.sin(phase), c1 = Math.cos(phase);
      const s2 = -s1, c2 = -c1;
      footA = [2 + s1 * 10, 28 - Math.max(0, c1) * 7];
      footB = [2 + s2 * 10, 28 - Math.max(0, c2) * 7];
      handA = [1 - s1 * 9, 8.5 - Math.max(0, c1) * 2.5];
      handB = [1 - s2 * 9, 8.5 - Math.max(0, c2) * 2.5];
      if (mode === 'wall') {
        handB = [14 + Math.sin(phase) * 1.6, -1 + Math.sin(phase * 1.4) * 3.2];
        footB = [3 + s2 * 9, 27.5 - Math.max(0, c2) * 6];
      }
    } else if (mode === 'slide') {
      footA = [1, 28.5]; footB = [6.5, 26.5];
      handA = [-8, 6.5]; handB = [7, 5.5];
    } else if (mode === 'air') {
      const up = clamp(-(p.vy || 0) / 650, -1, 1);
      footA = [-8, 24 + up * 2];
      footB = [10.5, 19 - up * 4];
      handA = [-11.5, 0 - up * 2];
      handB = [11.5, -2 - up * 3];
    } else if (mode === 'flip') {
      footA = [8.5, 19]; footB = [-2, 21.5];
      handA = [8, 3.5]; handB = [10, -2.5];
    } else {
      footA = [-9, 26]; footB = [9, 21.5];
      handA = [-12, 0]; handB = [12, -2];
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // --- back arm
    drawLimb(shoulder, handA, 8, 8, -1, hexA(th.runnerBack, 0.92), 5.4);

    // --- back leg
    const legA = drawLimb(hip, footA, 12.8, 12.8, 1, hexA(th.runnerBack, 0.94), 6.1);
    ctx.strokeStyle = hexA(th.scarf, 0.7);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(legA[2] - 1.5, legA[3] + 1.2);
    ctx.lineTo(legA[2] + 4.2, legA[3] + 1.8);
    ctx.stroke();

    // --- torso
    ctx.save();
    ctx.shadowColor = th.scarf;
    ctx.shadowBlur = 9;
    ctx.strokeStyle = th.runner;
    ctx.lineWidth = 9.2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.restore();
    // chest accent slash
    ctx.strokeStyle = hexA(th.scarf, 0.9);
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-3.2, -6.2);
    ctx.lineTo(3.2, -0.6);
    ctx.stroke();
    // hip belt
    ctx.strokeStyle = hexA(th.accent2, 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 5.5);
    ctx.lineTo(4, 5.5);
    ctx.stroke();

    // --- scarf
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = th.scarf;
    ctx.shadowColor = th.scarf;
    ctx.shadowBlur = 10;
    const flow = mode === 'run' || mode === 'slide' ? 1 : 1.35;
    const w1 = Math.sin(t * 11 + phase * 0.6) * 3.6 * flow;
    const w2 = Math.sin(t * 8.6 + 1.4 + phase * 0.45) * 3.1 * flow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-1, -10);
    ctx.bezierCurveTo(-9, -15 + w1 * 0.3, -18, -11 + w1, -28, -14 + w1);
    ctx.stroke();
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-1, -8.5);
    ctx.bezierCurveTo(-8, -6.5 - w2 * 0.3, -17, -3.5 - w2, -25, -2 - w2);
    ctx.stroke();
    ctx.restore();

    // --- front leg
    const legB = drawLimb(hip, footB, 12.8, 12.8, 1, th.runner, 6.4);
    ctx.strokeStyle = th.scarf;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(legB[2] - 1.5, legB[3] + 1.2);
    ctx.lineTo(legB[2] + 4.6, legB[3] + 1.8);
    ctx.stroke();

    // --- front arm
    drawLimb(shoulder, handB, 8, 8, -1, th.runner, 5.8);

    // --- head
    ctx.save();
    ctx.fillStyle = th.runner;
    ctx.beginPath();
    ctx.arc(1, -20, 8.3, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1, -20, 8.3, 0, TAU);
    ctx.clip();
    // visor band
    ctx.fillStyle = th.scarf;
    rr(ctx, 2.4, -24.4, 9.5, 5.2, 2.6);
    ctx.fill();
    // subtle rear helmet panel
    ctx.fillStyle = hexA(th.runnerBack, 0.5);
    rr(ctx, -9.5, -23.5, 4.8, 7, 2);
    ctx.fill();
    // visor glint
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    rr(ctx, 4.4, -23.5, 3.3, 1.5, 0.8);
    ctx.fill();
    ctx.restore();
    // neck joint
    ctx.fillStyle = hexA(th.scarf, 0.9);
    ctx.beginPath();
    ctx.arc(0, -11.2, 2.3, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawGhosts(t) {
    const th = world.theme;
    for (const g of ghosts) {
      const a = clamp(g.life / g.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.28;
      ctx.translate(g.x + PLAYER_W / 2, g.y + g.h / 2);
      if (g.flip > 0) ctx.rotate(g.rot);
      else if (g.slide > 0) ctx.rotate(-1.06);
      else if (g.wall) ctx.rotate(-0.18);
      else if (!g.onGround) ctx.rotate(0.09);
      else ctx.rotate(0.07);

      ctx.fillStyle = th.accent;
      ctx.strokeStyle = th.accent;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // torso
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 8);
      ctx.stroke();
      // head
      ctx.beginPath();
      ctx.arc(1, -20, 8, 0, TAU);
      ctx.fill();

      // legs frozen in the sampled running phase
      const s1 = Math.sin(g.phase), c1 = Math.cos(g.phase);
      const fA = [2 + s1 * 10, 28 - Math.max(0, c1) * 7];
      const fB = [2 - s1 * 10, 28 - Math.max(0, -c1) * 7];
      ctx.lineWidth = 5.4;
      for (const f of [fA, fB]) {
        const j = solveJoint(0, 6, f[0], f[1], 12.8, 12.8, 1);
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(j[0], j[1]);
        ctx.lineTo(j[2], j[3]);
        ctx.stroke();
      }
      // arm suggestion
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(-5 - s1 * 5, 7);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ============================================================
  //  Particles, popups, speed lines, screen FX
  // ============================================================
  function drawParticles(back) {
    for (const pt of particles) {
      if (!!pt.back !== back) continue;
      const k = clamp(pt.life / pt.maxLife, 0, 1);
      const alpha = Math.min(1, k * 2.2);
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = pt.color;
      const x = pt.x, y = pt.y, s = pt.size;

      if (pt.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(x, y, s, 0, TAU);
        ctx.fill();
      } else if (pt.shape === 'spark') {
        const sp = Math.hypot(pt.vx, pt.vy);
        const len = clamp(sp * 0.045, s * 2, s * 7);
        ctx.lineWidth = Math.max(1, s * 0.62);
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (sp > 20) {
          ctx.moveTo(x, y);
          ctx.lineTo(x - (pt.vx / sp) * len, y - (pt.vy / sp) * len);
        } else {
          ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
        }
        ctx.stroke();
      } else if (pt.shape === 'ring') {
        const rad = s * (0.22 + 0.78 * (1 - k));
        ctx.lineWidth = Math.max(1.2, 4 * k);
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, TAU);
        ctx.stroke();
      } else if (pt.shape === 'diamond') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(pt.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.25); ctx.lineTo(s * 0.85, 0); ctx.lineTo(0, s * 1.25); ctx.lineTo(-s * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(pt.rot);
        ctx.fillRect(-s * 0.5, -s * 0.82, s, s * 1.64);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const pp of popups) {
      const k = clamp(pp.life / pp.maxLife, 0, 1);
      const age = 1 - k;
      const alpha = Math.min(1, k * 2.6);
      const sc = 0.82 + 0.24 * Math.min(1, age * 8) - 0.06 * Math.max(0, age - 0.65);
      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${pp.size}px Inter, "Arial Black", Arial, sans-serif`;
      ctx.lineWidth = 4.4;
      ctx.strokeStyle = 'rgba(5,11,20,0.82)';
      ctx.strokeText(pp.text, 0, 0);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSpeedLines(t) {
    if (state !== 'playing' || !player || reducedMotion) return;
    const p = player;
    const intensity = clamp((p.vx - 315) / 100, 0, 1) + (p.wall ? 0.45 : 0) + (p.flip > 0 ? 0.14 : 0);
    if (intensity < 0.2) return;
    const psx = (p.x - camera) * scale;
    const th = world.theme;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 15; i++) {
      const yy = i % 2 === 0
        ? groundY - 10 - hash(i, 2.2) * Math.min(groundY * 0.48, H * 0.3)
        : groundY + 8 + hash(i, 8.8) * Math.min(belowH * scale * 0.75, H * 0.22);
      const cycle = 1100 + hash(i, 4.1) * 500;
      const x = psx - 55 - ((t * (620 + hash(i, 6.3) * 520) * (0.5 + intensity * 0.5) + hash(i, 7.3) * cycle) % cycle);
      if (x < -230 || x > W + 40) continue;
      const len = (26 + hash(i, 9.2) * 86) * (0.55 + intensity * 0.7);
      ctx.strokeStyle = i % 3 === 0 ? hexA(th.accent, 0.2 * intensity) : `rgba(255,255,255,${(0.11 * intensity).toFixed(3)})`;
      ctx.lineWidth = 1 + hash(i, 11.1) * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + len, yy + (hash(i, 3.3) - 0.5) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ============================================================
  //  Render entry point
  // ============================================================
  function render(t) {
    if (!world || !player) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    drawBackdrop(t);

    let sx = 0, sy = 0;
    if (shake > 0.05 && !reducedMotion) {
      sx = (Math.random() * 2 - 1) * shake;
      sy = (Math.random() * 2 - 1) * shake;
    }

    ctx.save();
    ctx.translate(sx, groundY + sy);
    ctx.scale(scale, scale);
    ctx.translate(-camera, -GROUND);

    drawWorldGround(t);
    drawPlatforms(t);
    drawFinishGate(t);
    drawObstacles(t);
    drawOrbs(t);
    drawParticles(true);
    drawRunnerShadow(t);
    drawGhosts(t);
    drawFigure(t);
    drawParticles(false);
    drawPopups();
    ctx.restore();

    drawSpeedLines(t);

    if (flash > 0.002) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = `rgba(${hexToRgb(flashColor)}, ${Math.min(0.5, flash * 0.36)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ============================================================
  //  Input wiring
  // ============================================================
  const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
  const SLIDE_KEYS = ['ArrowDown', 'KeyS'];

  function syncMuteUi() {
    const muted = audio.isMuted();
    document.body.classList.toggle('muted', muted);
    el.muteBtn.setAttribute('aria-label', muted ? 'Activer le son' : 'Couper le son');
    el.muteBtn.title = muted ? 'Son coupé (M)' : 'Couper le son (M)';
    el.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  function toggleMute() {
    audio.wake();
    audio.setMuted(!audio.isMuted());
    syncMuteUi();
    if (!audio.isMuted()) audio.click();
  }

  function bindTouchButton(btn, action) {
    if (!btn) return;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      audio.wake();
      btn.classList.add('is-down');
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (state !== 'playing') return;
      if (action === 'jump') {
        touchHeld.jump = true;
        handleJumpPress();
      } else if (action === 'slide') {
        handleSlidePress();
      } else if (action === 'trick') {
        handleTrickPress();
      }
    });
    const release = e => {
      btn.classList.remove('is-down');
      if (action === 'jump') touchHeld.jump = false;
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }

  bindTouchButton(el.touchJump, 'jump');
  bindTouchButton(el.touchSlide, 'slide');
  bindTouchButton(el.touchTrick, 'trick');

  el.start.addEventListener('click', () => {
    audio.wake();
    if (overlayMode === 'title') startRun();
    else if (overlayMode === 'pause') resumeGame();
    else if (overlayMode === 'levelComplete') nextLevel();
    else if (overlayMode === 'complete') startRun();
    else if (overlayMode === 'crash') retryLevel();
  });

  el.secondary.addEventListener('click', () => {
    audio.wake();
    if (secondaryAction === 'restart') retryLevel();
    else if (secondaryAction === 'menu') goMenu();
  });

  el.muteBtn.addEventListener('click', () => {
    toggleMute();
    try { el.muteBtn.blur(); } catch (e) { /* ignore */ }
  });

  el.pauseBtn.addEventListener('click', () => {
    audio.wake();
    togglePause();
    try { el.pauseBtn.blur(); } catch (e) { /* ignore */ }
  });

  window.addEventListener('keydown', e => {
    const code = e.code;
    const isActivate = code === 'Space' || code === 'Enter';
    const onButton = e.target && e.target.closest && e.target.closest('button');
    // Visible overlay + focused button: let the browser's native button activation work.
    if (!el.overlay.hidden && onButton && isActivate) return;
    if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') {
      e.preventDefault();
    }
    if (e.repeat) return;
    audio.wake();
    if (code === 'KeyM') { keys[code] = true; toggleMute(); return; }
    if (code === 'KeyP' || code === 'Escape') { togglePause(); return; }

    keys[code] = true;

    switch (state) {
      case 'menu':
        if (code === 'Enter' || code === 'Space') startRun();
        break;
      case 'levelComplete':
        if (code === 'Enter' || code === 'Space') nextLevel();
        break;
      case 'complete':
        if (code === 'Enter' || code === 'Space' || code === 'KeyR') startRun();
        break;
      case 'crashed':
        if (code === 'Enter' || code === 'Space' || code === 'KeyR') retryLevel();
        break;
      case 'paused':
        if (code === 'Enter' || code === 'Space') resumeGame();
        else if (code === 'KeyR') retryLevel();
        break;
      case 'playing':
        if (JUMP_KEYS.includes(code)) handleJumpPress();
        else if (SLIDE_KEYS.includes(code)) handleSlidePress();
        else if (code === 'KeyX') handleTrickPress();
        else if (code === 'KeyR') retryLevel();
        break;
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    keys = Object.create(null);
    touchHeld.jump = false;
    for (const b of [el.touchJump, el.touchSlide, el.touchTrick]) b.classList.remove('is-down');
    if (state === 'playing') pauseGame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') pauseGame();
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // ============================================================
  //  Main loop & boot
  // ============================================================
  let lastFrame = performance.now();

  function frame(now) {
    const dt = Math.min(Math.max((now - lastFrame) / 1000, 0), 1 / 30);
    lastFrame = now;
    clock = now / 1000;
    update(dt);
    syncHud();
    updateHint();
    render(clock);
    requestAnimationFrame(frame);
  }

  function init() {
    resize();
    syncMuteUi();
    resetRunData();
    loadLevel(0);
    state = 'menu';
    document.body.dataset.state = 'menu';
    renderTitleModal();
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  // Small debug / automation hook. Not required for normal play.
  window.__vectorRun = {
    startRun, retryLevel, nextLevel, goMenu, pauseGame, resumeGame,
    startAt(index) {
      const i = clamp(Number(index) | 0, 0, LEVELS.length - 1);
      hideOverlay(); clearInputs(); resetRunData();
      loadLevel(i); snapshotLevelStart();
      state = 'playing'; document.body.dataset.state = 'playing';
      return state;
    },
    snapshot() {
      return {
        state, levelIndex, overlayMode, modalVisible: !el.overlay.hidden,
        score, tricks, orbsCollected, orbsLevel, levelTime, runTotalTime,
        combo, comboTimer, wallRunsTotal, bestCombo,
        player: player ? {
          x: player.x, y: player.y, w: player.w, h: player.h, vx: player.vx, vy: player.vy,
          baseSpeed: player.baseSpeed, onGround: player.onGround, slide: player.slide,
          flip: player.flip, flipsDone: player.flipsDone, wall: !!player.wall,
          dead: player.dead, finished: player.finished, rot: player.rot, jumpBuffer: player.jumpBuffer,
          trickStarted: player.trickStarted
        } : null,
        world: world ? {
          length: world.length, gaps: world.gaps, crates: world.crates, bars: world.bars,
          walls: world.walls, platforms: world.platforms,
          orbsLeft: world.orbs.filter(o => !o.collected).length
        } : null,
        best
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();

// ============================================================
// Bus Pintar - logika permainan & antarmuka
// ============================================================
import '@fontsource-variable/fredoka/index.css';
import './style.css';
import { World, LANES, BUS_PRESETS, roadSlope } from './world.js';
import { generateTrip, mulberry32, MODES, NUMBER_WORDS } from './content.js';
import { UI } from './i18n.js';
import { Sfx } from './sfx.js';
import * as TTS from './tts.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- simpan progres ----------
const SAVE_KEY = 'buspintar_save_v1';
const DEFAULT_SAVE = { stars: 0, best: 0, bus: 0, mode: 'campur', diff: 'santai', sound: true, trips: 0, correctTotal: 0, lang: 'en' };
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const s = { ...DEFAULT_SAVE, ...raw };
    if (!MODES[s.mode]) s.mode = 'campur';
    if (!BUS_PRESETS[s.bus]) s.bus = 0;
    if (s.lang !== 'en' && s.lang !== 'id') s.lang = 'en';
    if (s.diff !== 'santai' && s.diff !== 'tantangan') s.diff = 'santai';
    s.stars = Number(s.stars) || 0;
    return s;
  } catch (_) {
    return { ...DEFAULT_SAVE };
  }
}
let save = loadSave();
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) { /* penyimpanan penuh / private mode */ }
}

// ---------- konstanta permainan ----------
// Pengaturan mengemudi per tingkat: Easy = banyak bantuan, Challenge = manual penuh
const DRIVE = {
  santai: {
    autoGas: true,    // bus jalan sendiri; GAS menambah kecepatan
    autoSpeed: 8.0,   // m/s kecepatan santai otomatis
    maxSpeed: 11.0,   // m/s batas saat menahan GAS
    gasAccel: 4.5, brakeDecel: 9.5, coastDecel: 1.8,
    autoBrake: 4.0,   // m/s^2 rem otomatis mendekati halte
    steerSpeed: 3.1,  // m/s kecepatan setir ke samping
    dockAt: 30,       // mulai parkir otomatis ke bahu kiri (m)
  },
  tantangan: {
    autoGas: false,   // manual: tahan GAS baru jalan
    autoSpeed: 0,
    maxSpeed: 15.0,
    gasAccel: 7.0, brakeDecel: 10.5, coastDecel: 1.7,
    autoBrake: 6.5,
    steerSpeed: 4.3,
    dockAt: 12,
  },
};
const PERFECT_BONUS = 5;     // ⭐ bonus bila semua soal tantangan benar sekali jawab
// Ukuran bus (dari model Sculta) & jalan untuk menjaga seluruh badan bus tetap di aspal
const ROAD_HALF = 4.4;       // setengah lebar jalan (m)
const BUS_HALF_W = 1.26;     // setengah lebar bus
const BUS_HALF_L = 2.32;     // setengah panjang bus
const EDGE_MARGIN = 0.06;
const roadYawAt = (p) => -Math.atan(roadSlope(p));
// Batas posisi samping bus (relatif tengah jalan) agar sudut bus tidak keluar aspal,
// memperhitungkan bus yang miring mengikuti tikungan / saat menikung.
function lateralLimit(p, steerYaw = 0) {
  const yaw = roadYawAt(p) + steerYaw;
  const ext = BUS_HALF_W * Math.abs(Math.cos(yaw)) + BUS_HALF_L * Math.abs(Math.sin(yaw));
  return Math.max(1.5, ROAD_HALF - ext - EDGE_MARGIN);
}
const FIRST_STOP = 96;       // posisi halte pertama (m)
const STOP_SPACING = 92;     // jarak antar halte (m)
const TOTAL_STOPS = 5;
const BUS_HUE = { kuning: '0deg', merah: '-36deg', biru: '172deg' };

const world = new World($('stage'));
const sfx = new Sfx();
let ready = false;

const game = {
  state: 'loading', // loading | menu | driving | quiz | finish
  paused: false,
  mode: save.mode,
  diff: 'santai',
  traveled: 0, speed: 0, accel: 0,
  busX: 0, steerInput: 0, steerSmooth: 0,
  input: { left: false, right: false, gas: false, brake: false }, // tombol layar
  keys: { left: false, right: false, gas: false, brake: false },  // keyboard
  stops: [], stopIndex: 0, questions: [], questionIndex: 0, stars: [],
  tripStars: 0, correctCount: 0, firstTryCount: 0, review: [],
  stopHadWrong: false, perfectStops: 0, perfectBonus: 0,
  docking: false, dockCap: 0, bannerStopShown: false, steeredOnce: false, idleT: 0,
  currentQ: null, quizLocked: false, wrongCount: 0, firstTry: true, countAnimId: 0,
  _lastPct: '',
};
const driveCfg = () => DRIVE[game.diff] || DRIVE.santai;
const inputHeld = (k) => !!(game.input[k] || game.keys[k]);
function steerInput() {
  return (inputHeld('right') ? 1 : 0) - (inputHeld('left') ? 1 : 0);
}
function clearInputs() {
  Object.keys(game.input).forEach((k) => { game.input[k] = false; game.keys[k] = false; });
  game.steerInput = 0;
  game.steerSmooth = 0;
  const g = $('btn-gas');
  if (g) g.classList.remove('pulse');
  if (game.state === 'driving') updateSteerButtons();
}

// ---------- timer yang bisa dibersihkan ----------
let timers = [];
function after(ms, fn) {
  const t = setTimeout(() => {
    timers = timers.filter((x) => x !== t);
    fn();
  }, ms);
  timers.push(t);
  return t;
}
function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
  if (game._bannerTimer) { clearTimeout(game._bannerTimer); game._bannerTimer = null; }
  $('hud-banner').classList.remove('show');
}

// ============================================================
// Efek partikel (confetti & bintang) di canvas #fx
// ============================================================
const fxCanvas = $('fx');
const fxCtx = fxCanvas.getContext('2d');
let particles = [];
let fxDirty = false;
const FX_COLORS = ['#ffb61a', '#ff6b5e', '#38c172', '#3d8bfd', '#ff5fa2', '#8b5cf6', '#ffd23f'];
function fxResize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
  fxCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fxResize);
fxResize();

function spawnBurst(x, y, count = 24, opts = {}) {
  const spread = opts.spread ?? 1;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
    const sp = (170 + Math.random() * 330) * spread;
    const isStar = Math.random() < (opts.emojiChance ?? 0.25);
    particles.push({
      x, y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 12,
      size: isStar ? 15 + Math.random() * 12 : 6 + Math.random() * 7,
      color: FX_COLORS[(Math.random() * FX_COLORS.length) | 0],
      shape: isStar ? 'star' : Math.random() < 0.55 ? 'rect' : 'circle',
      life: 0,
      maxLife: 0.75 + Math.random() * 0.65,
    });
  }
  if (particles.length > 420) particles.splice(0, particles.length - 420);
}
function burstAt(el, count = 24, opts = {}) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, count, opts);
}
function fxTick(dt) {
  if (!particles.length) {
    if (fxDirty) { fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); fxDirty = false; }
    return;
  }
  fxDirty = true;
  fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const next = [];
  for (const p of particles) {
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    p.vy += 920 * dt;
    p.vx *= 1 - 0.7 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    const a = Math.min(1, (p.maxLife - p.life) / (p.maxLife * 0.35));
    fxCtx.save();
    fxCtx.globalAlpha = a;
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot);
    if (p.shape === 'star') {
      fxCtx.font = p.size + 'px serif';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      fxCtx.fillText('⭐', 0, 0);
    } else if (p.shape === 'rect') {
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(0, 0, p.size / 2.2, 0, 6.283);
      fxCtx.fill();
    }
    fxCtx.restore();
    next.push(p);
  }
  particles = next;
}
function bigConfetti() {
  for (let k = 0; k < 6; k++) {
    after(k * 170, () => {
      if (game.state !== 'finish') return;
      spawnBurst(window.innerWidth * (0.1 + 0.16 * k), window.innerHeight * 0.3, 24, { emojiChance: 0.55, spread: 1.25 });
      if (k % 2 === 0) sfx.star();
    });
  }
}

// ============================================================
// Suara & TTS
// ============================================================
function updateSoundButtons() {
  const icon = save.sound ? '🔊' : '🔇';
  $('btn-sound-menu').textContent = icon;
  const ps = $('btn-pause-sound');
  if (ps) ps.textContent = save.sound ? T().soundOn : T().soundOff;
}
function applySound(enabled) {
  save.sound = !!enabled;
  sfx.setEnabled(save.sound);
  TTS.setTtsEnabled(save.sound);
  updateSoundButtons();
  writeSave();
}
function ringReplay() {
  const b = $('btn-replay');
  b.classList.remove('ringing');
  void b.offsetWidth;
  b.classList.add('ringing');
}

// ---------- bahasa (English default + Indonesia) ----------
const T = () => UI[save.lang] || UI.en;
const otherLang = (lang) => (lang === 'en' ? 'id' : 'en');
const speechLang = (lang) => (lang === 'id' ? 'id-ID' : 'en-US');
const passengerName = (p) => (p && p.name ? p.name[save.lang] || p.name.en : '');

function applyLang() {
  const t = T();
  document.documentElement.lang = t.htmlLang;
  document.title = t.title;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = t[el.dataset.i18n];
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const v = t[el.dataset.i18nAria];
    if (typeof v === 'string') el.setAttribute('aria-label', v);
  });
  document.querySelectorAll('.lang-btn').forEach((b) => {
    const on = b.dataset.lang === save.lang;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  TTS.setLang(save.lang);
}

function setLanguage(lang) {
  if (lang !== 'en' && lang !== 'id') return;
  if (save.lang === lang) return;
  save.lang = lang;
  writeSave();
  applyLang();
  renderMenu();
  updateHudStopLabel();
}

// ---------- suara pertanyaan & pujian ----------
let praiseIdx = 0;

function speakQ(q) {
  const lang = save.lang;
  TTS.stopSpeaking();
  if (!q || !save.sound) return;
  const fallback = () => {
    if (save.sound && game.state === 'quiz' && game.currentQ === q) {
      TTS.speak(q.prompt[lang], { lang: speechLang(lang), rate: 0.84 });
    }
  };
  const seq = q.audioSeq && q.audioSeq[lang];
  if (seq && seq.length) {
    TTS.playSequence(lang, seq).then((ok) => { if (!ok) fallback(); });
    return;
  }
  const key = q.audio && q.audio[lang];
  if (key) {
    TTS.playClip(lang, key).then((ok) => { if (!ok) fallback(); });
  } else {
    fallback();
  }
}

// Semua klip yang dipakai satu soal (klip tunggal + rangkaian) untuk di-preload
function questionClips(q, lang) {
  const keys = [];
  if (q.audio && q.audio[lang]) keys.push(q.audio[lang]);
  if (q.audioSeq && q.audioSeq[lang]) keys.push(...q.audioSeq[lang]);
  if (q.hint && q.hint.audio && q.hint.audio[lang]) keys.push(q.hint.audio[lang]);
  return keys;
}

function speakPraise(q) {
  const lang = save.lang;
  if (!save.sound) return;
  TTS.stopSpeaking();
  praiseIdx = (praiseIdx % 6) + 1;
  TTS.playClip(lang, 'praise_' + praiseIdx).then((ok) => {
    if (!ok && save.sound) {
      const text = (q && q.praise && q.praise[lang]) || (lang === 'id' ? 'Hebat!' : 'Great job!');
      TTS.speak(text, { lang: speechLang(lang), rate: 0.88 });
    }
  });
}

// ============================================================
// Layar & modal
// ============================================================
function showScreen(name) {
  $('screen-loading').classList.toggle('show', name === 'loading');
  $('screen-menu').classList.toggle('show', name === 'menu');
}
function openModal(html) {
  $('modal-card').innerHTML = html;
  $('modal').classList.remove('hidden');
}
function closeModal() {
  $('modal').classList.add('hidden');
  $('modal-card').innerHTML = '';
}
function modalOpen() {
  return !$('modal').classList.contains('hidden');
}

function renderMenu() {
  const ml = $('mode-list');
  ml.innerHTML = '';
  Object.values(MODES).forEach((m) => {
    const b = document.createElement('button');
    b.className = 'mode-btn' + (save.mode === m.id ? ' selected' : '');
    b.dataset.mode = m.id;
    const lang = save.lang;
    b.innerHTML = `<span class="m-ico">${m.icon}</span><span class="m-label">${m.label[lang]}</span><small>${m.sub[lang]}</small>`;
    b.title = m.desc[lang];
    b.setAttribute('aria-label', `${m.label[lang]} — ${m.desc[lang]}`);
    b.addEventListener('click', () => {
      sfx.unlock();
      sfx.click();
      save.mode = m.id;
      writeSave();
      renderMenu();
    });
    ml.appendChild(b);
  });
  $('menu-stars').textContent = save.stars;
  updateDiffUI();
  updateSoundButtons();
}

function updateDiffUI() {
  const t = T();
  document.querySelectorAll('.diff-btn').forEach((b) => {
    const on = b.dataset.diff === save.diff;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? '' : (save.diff === 'tantangan' ? t.diffHintEasy : t.diffHintHard);
  });
  const note = $('diff-note');
  if (note) note.textContent = save.diff === 'tantangan' ? t.diffHintHard : t.diffHintEasy;
}

function setDiff(diff) {
  if (diff !== 'santai' && diff !== 'tantangan') return;
  if (save.diff === diff) return;
  save.diff = diff;
  writeSave();
  sfx.click();
  renderMenu();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => clamp(c + Math.round((255 * amt) / 100), 0, 255);
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function openGarage() {
  const cards = BUS_PRESETS.map((p, i) => {
    const unlocked = save.stars >= p.unlock;
    const selected = save.bus === i;
    const hue = BUS_HUE[p.id] || '0deg';
    return `<button class="bus-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-bus="${i}" ${unlocked ? '' : 'disabled'}>
      <span class="bus-swatch" style="background: linear-gradient(145deg, ${p.body}, ${shade(p.body, -22)})"><i style="font-style:normal; display:block; line-height:1; filter: hue-rotate(${hue}) saturate(1.2)">🚌</i></span>
      <span class="bus-name">${p.name}</span>
      <span class="bus-lock">${unlocked ? (selected ? T().inUse : T().select) : `🔒 ${p.unlock} ⭐`}</span>
    </button>`;
  }).join('');
  openModal(`
    <h2 class="modal-title">${T().garageTitle}</h2>
    <p class="modal-sub">${T().garageSub(save.stars)}</p>
    <div class="bus-grid">${cards}</div>
    <div class="modal-actions"><button class="btn btn-ghost" id="btn-garage-close">${T().close}</button></div>
  `);
  $('modal-card').querySelectorAll('.bus-card:not(.locked)').forEach((b) => {
    b.onclick = () => {
      const idx = Number(b.dataset.bus);
      save.bus = idx;
      writeSave();
      world.setBusColor(BUS_PRESETS[idx]);
      sfx.unlock();
      sfx.click();
      sfx.star();
      openGarage();
    };
  });
  $('btn-garage-close').onclick = () => {
    sfx.click();
    closeModal();
    renderMenu();
  };
}

function openPause() {
  if (game.state !== 'driving' || game.paused) return;
  game.paused = true;
  clearInputs();
  TTS.stopSpeaking();
  sfx.setEngine(0, false);
  updateSteerButtons();
  openModal(`
    <h2 class="modal-title">${T().pausedTitle}</h2>
    <p class="modal-sub">${T().pausedSub}</p>
    <div class="modal-actions" style="flex-direction:column">
      <button class="btn btn-primary" id="btn-resume">${T().resume}</button>
      <button class="btn btn-ghost" id="btn-pause-sound">${save.sound ? T().soundOn : T().soundOff}</button>
      <button class="btn btn-ghost" id="btn-pause-exit">${T().backToMenu}</button>
    </div>
  `);
  $('btn-resume').onclick = () => {
    closeModal();
    game.paused = false;
    sfx.unlock();
    sfx.click();
    updateSteerButtons();
  };
  $('btn-pause-sound').onclick = () => {
    sfx.unlock();
    applySound(!save.sound);
    sfx.click();
  };
  $('btn-pause-exit').onclick = () => {
    sfx.click();
    goMenu();
  };
}

function openFinishModal() {
  const total = game.questions.length;
  const t = T();
  // 1 bintang untuk tiap halte yang semua soalnya dijawab benar sejak percobaan pertama
  const starsHtml = Array.from({ length: TOTAL_STOPS }, (_, i) =>
    `<span class="${i < game.perfectStops ? '' : 'dim-star'}">⭐</span>`).join('');
  const reviewHtml = game.review.map((r) =>
    `<div class="review-chip"><span>${r.emoji}</span>${escapeHtml(r.main)}</div>`).join('');
  const challengePill = game.diff === 'tantangan' ? `<div class="pill pill-mode">${t.finishChallenge}</div>` : '';
  const perfectPill = game.perfectBonus > 0 ? `<div class="pill pill-perfect">${t.perfectBonus(game.perfectBonus)}</div>` : '';
  openModal(`
    <h2 class="modal-title">${t.finishTitle}</h2>
    <p class="modal-sub">${t.finishSub(TOTAL_STOPS, TOTAL_STOPS)}</p>
    <div class="finish-stars">${starsHtml}</div>
    <div class="finish-stats">
      <div class="pill">${t.statStars(game.tripStars)}</div>
      <div class="pill">${t.statCorrect(game.correctCount, total)}</div>
      <div class="pill">${t.statFirstTry(game.firstTryCount)}</div>
      ${perfectPill}
      ${challengePill}
    </div>
    <div class="review-list">${reviewHtml}</div>
    <div class="modal-actions">
      <button class="btn btn-green" id="btn-again">${t.playAgain}</button>
      <button class="btn btn-ghost" id="btn-finish-menu">${t.menu}</button>
    </div>
  `);
  $('btn-again').onclick = () => {
    sfx.unlock();
    startTrip(game.mode);
  };
  $('btn-finish-menu').onclick = () => {
    sfx.click();
    goMenu();
  };
}

// ============================================================
// HUD
// ============================================================
function showBanner(text, ms = 2200) {
  const el = $('hud-banner');
  if (game._bannerTimer) { clearTimeout(game._bannerTimer); game._bannerTimer = null; }
  if (!text) { el.classList.remove('show'); return; }
  el.textContent = text;
  el.classList.add('show');
  game._bannerTimer = setTimeout(() => {
    el.classList.remove('show');
    game._bannerTimer = null;
  }, ms);
}
function setHint(text) {
  const el = $('hud-hint');
  if (text) el.textContent = text;
  el.classList.toggle('fade', !text);
}
function updateHudStopLabel() {
  $('hud-stop-label').textContent = T().stopLabel(Math.min(game.stopIndex + 1, TOTAL_STOPS), TOTAL_STOPS);
}
function updateHudProgress(dist) {
  const stopP = game.stops[game.stopIndex];
  const prevP = game.stopIndex === 0 ? 0 : game.stops[game.stopIndex - 1];
  const done = clamp(1 - dist / (stopP - prevP), 0, 1);
  const pct = (done * 100).toFixed(1) + '%';
  if (pct !== game._lastPct) {
    game._lastPct = pct;
    $('hud-progress-fill').style.width = pct;
    $('hud-progress-bus').style.left = pct;
  }
}
function updateSteerButtons() {
  const driving = game.state === 'driving' && !game.paused && !modalOpen();
  const canSteer = driving && !game.docking;
  const lim = lateralLimit(game.traveled, game.steerSmooth * 0.09 * clamp(game.speed / driveCfg().maxSpeed, 0, 1));
  $('btn-left').classList.toggle('dim', !canSteer || game.busX <= -lim + 0.03);
  $('btn-right').classList.toggle('dim', !canSteer || game.busX >= lim - 0.03);
  $('btn-left').classList.toggle('pressed', canSteer && inputHeld('left'));
  $('btn-right').classList.toggle('pressed', canSteer && inputHeld('right'));
  $('btn-gas').classList.toggle('dim', !driving || game.docking);
  $('btn-brake').classList.toggle('dim', !driving || game.docking);
  $('btn-gas').classList.toggle('pressed', driving && !game.docking && inputHeld('gas'));
  $('btn-brake').classList.toggle('pressed', driving && !game.docking && inputHeld('brake'));
}
function bumpTripStars() {
  $('hud-stars').textContent = game.tripStars;
  const pill = $('hud-stars-pill');
  pill.classList.remove('bump');
  void pill.offsetWidth;
  pill.classList.add('bump');
}

// ============================================================
// Alur permainan
// ============================================================
function generateStars(rng, stops, challenge = false) {
  const stars = [];
  let prev = 10;
  let prevLane = -1;
  for (const stopP of stops) {
    let p = prev + 8;
    const end = stopP - 28;
    while (p < end) {
      let lane = Math.floor(rng() * 3);
      if (challenge && lane === prevLane) lane = (lane + 1 + Math.floor(rng() * 2)) % 3;
      prevLane = lane;
      // tingkat tantangan: barisan bintang lebih panjang & pindah lajur terus
      const count = (challenge ? 4 : 3) + Math.floor(rng() * 3);
      for (let k = 0; k < count && p + k * 2.3 < end; k++) {
        stars.push({ p: p + k * 2.3, lane, collected: false, popT: 0, phase: rng() * 6.283 });
      }
      p += count * 2.3 + 4 + rng() * 6;
      if (stars.length > 84) break;
    }
    prev = stopP;
  }
  return stars.slice(0, 92);
}

function collectStar(st) {
  st.collected = true;
  st.popT = 0;
  game.tripStars++;
  save.stars++;
  writeSave();
  bumpTripStars();
  sfx.star();
  burstAt($('hud-stars-pill'), 9, { spread: 0.9, emojiChance: 0.55 });
}

function startTrip(mode) {
  clearTimers();
  particles = [];
  sfx.unlock();
  sfx.startMusic();
  applySound(save.sound);
  const rng = mulberry32(((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
  game.mode = mode;
  save.mode = mode;
  writeSave();
  game.diff = save.diff === 'tantangan' ? 'tantangan' : 'santai';
  const challenge = game.diff === 'tantangan';
  game.questions = generateTrip(rng, mode, TOTAL_STOPS, { diff: game.diff });
  game.stops = Array.from({ length: TOTAL_STOPS }, (_, i) => FIRST_STOP + i * STOP_SPACING);
  game.stars = generateStars(rng, game.stops, challenge);
  world.setStars(game.stars);
  game.stopIndex = 0;
  game.questionIndex = 0;
  game.stopHadWrong = false;
  game.perfectStops = 0;
  game.perfectBonus = 0;
  game.traveled = 0;
  game.speed = 0;
  game.accel = 0;
  game.busX = 0;
  game.steerInput = 0;
  game.steerSmooth = 0;
  game.dockCap = 0;
  clearInputs();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  game.idleT = 0;
  game.tripStars = 0;
  game.correctCount = 0;
  game.firstTryCount = 0;
  game.review = [];
  game.currentQ = null;
  game.quizLocked = false;
  game.wrongCount = 0;
  game.firstTry = true;
  game.docking = false;
  game.bannerStopShown = false;
  game.steeredOnce = false;
  game.paused = false;
  game._lastPct = '';
  closeModal();
  showScreen('none');
  $('quiz').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('hud-stars').textContent = '0';
  updateHudStopLabel();
  updateHudProgress(FIRST_STOP);
  world.setCameraMode('drive');
  game.state = 'driving';
  updateSteerButtons();
  sfx.click();
  sfx.whoosh();
  sfx.startEngine();
  setHint(game.diff === 'tantangan' ? T().hintDrive : T().hintDriveEasy);
  showBanner(T().bannerStart, 2600);
}

function goMenu() {
  clearTimers();
  TTS.stopSpeaking();
  game.state = 'menu';
  game.paused = false;
  game.currentQ = null;
  game.traveled = 0;
  game.speed = 0;
  game.accel = 0;
  game.busX = 0;
  game.steerInput = 0;
  game.docking = false;
  clearInputs();
  closeModal();
  sfx.setEngine(0, false);
  world.setStars([]);
  world.setCameraMode('menu');
  $('hud').classList.add('hidden');
  $('quiz').classList.add('hidden');
  setHint('');
  renderMenu();
  showScreen('menu');
  updateSteerButtons();
}

function step(dt) {
  if (game.state !== 'driving') return;
  const cfg = driveCfg();
  const stopP = game.stops[game.stopIndex];
  let dist = stopP - game.traveled;
  const prevSpeed = game.speed;

  // Parkir otomatis ke bahu kiri saat mendekati halte
  if (dist <= cfg.dockAt && !game.docking) {
    game.docking = true;
    game.dockCap = Math.max(game.speed, 5.5); // sampai 5,5 m/s saja bila masuk zona parkir terlalu pelan
    sfx.brake();
    updateSteerButtons();
  }

  // ----- setir (posisi relatif terhadap tengah jalan, dihaluskan) -----
  const rawSteer = steerInput();
  const ks = 1 - Math.exp(-11 * dt);
  game.steerSmooth += (rawSteer - game.steerSmooth) * ks;
  if (rawSteer === 0 && Math.abs(game.steerSmooth) < 0.01) game.steerSmooth = 0;
  if (rawSteer !== 0 && !game.steeredOnce) {
    game.steeredOnce = true;
    setHint(T().hintCollect);
  }
  let steer = 0;
  if (game.docking) {
    // bus ditarik halus ke bahu kiri halte (target mengikuti kemiringan jalan)
    const target = -lateralLimit(game.stops[game.stopIndex], 0);
    const k = game.diff === 'tantangan' ? 5.8 : 7.5;
    game.busX += (target - game.busX) * (1 - Math.exp(-k * dt));
    if (Math.abs(target - game.busX) < 0.003) game.busX = target;
    game.steerSmooth += (0 - game.steerSmooth) * (1 - Math.exp(-14 * dt));
    if (Math.abs(game.steerSmooth) < 0.01) game.steerSmooth = 0;
  } else {
    steer = game.steerSmooth;
    const sf = clamp(game.speed / 3.5, 0, 1); // belum bisa berbelok saat berhenti
    const yawSteer = steer * 0.09 * clamp(game.speed / cfg.maxSpeed, 0, 1);
    const lim = lateralLimit(game.traveled, yawSteer);
    game.busX = clamp(game.busX + steer * cfg.steerSpeed * sf * dt, -lim, lim);
  }
  game.steerInput = game.steerSmooth;

  // ----- gas & rem -----
  const gas = inputHeld('gas');
  const brake = inputHeld('brake');
  // batas kecepatan agar bus selalu berhenti tepat di halte (profil deselerasi konstan)
  const vAllowed = Math.sqrt(2 * cfg.autoBrake * Math.max(0, dist));
  let accel;
  if (game.docking) {
    // auto-pilot halte: tidak menambah kecepatan di atas kecepatan masuk zona parkir;
    // hanya merayap pelan bila terlalu lambat/berhenti, lalu berhenti tepat di halte
    // (jadi tidak bisa macet walau anak menekan REM/melepas GAS di zona parkir)
    const vGoal = Math.min(vAllowed, game.dockCap || 5.5);
    accel = game.speed < vGoal - 0.05 ? 3.0 : 0;
  } else if (brake) {
    accel = -cfg.brakeDecel;
  } else if (gas) {
    accel = cfg.gasAccel;
  } else if (cfg.autoGas) {
    // Easy: jalan sendiri; lepas GAS kembali ke kecepatan santai
    accel = game.speed < cfg.autoSpeed ? 4.2 : -cfg.coastDecel;
  } else {
    // Challenge: lepas GAS melambat pelan
    accel = -cfg.coastDecel;
  }
  let speed = game.speed + accel * dt;
  if (speed < 0) speed = 0;
  if (speed > cfg.maxSpeed) speed = cfg.maxSpeed;
  // pengaman: bus selalu berhenti tepat di halte (tidak pernah melewati halte)
  // sekaligus jadi "rem otomatis" lembut saat mendekati halte
  if (speed > vAllowed) speed = vAllowed;

  game.speed = speed;
  game.accel = (speed - prevSpeed) / Math.max(dt, 0.001);
  game.traveled += speed * dt;

  if (game.traveled >= stopP) {
    game.traveled = stopP;
    game.speed = 0;
    game.accel = 0;
    arriveAtStop();
    return;
  }

  // ambil bintang di jalan
  for (const st of game.stars) {
    if (st.collected) continue;
    const z = game.traveled - st.p;
    if (z > -1.0 && z < 1.7 && Math.abs(LANES[st.lane] - game.busX) < 1.3) collectStar(st);
  }

  sfx.setEngine(clamp(game.speed / cfg.maxSpeed, 0, 1), true);
  updateHudProgress(dist);
  updateSteerButtons();

  if (dist < 66 && !game.bannerStopShown) {
    game.bannerStopShown = true;
    showBanner(T().bannerStopSoon, 2400);
    setHint(T().hintStopSoon);
  }
  if (game.docking) {
    setHint(T().hintDocking);
  }

  // Challenge: diam lama tanpa menekan GAS -> tombol GAS berdenyut & petunjuk muncul
  const gasBtn = $('btn-gas');
  if (game.speed < 0.05 && !game.docking && game.diff === 'tantangan') {
    game.idleT += dt;
    if (game.idleT > 1.2) {
      gasBtn.classList.add('pulse');
      setHint(T().hintDrive);
    }
  } else if (game.idleT > 0) {
    game.idleT = 0;
    gasBtn.classList.remove('pulse');
  }
}

function arriveAtStop() {
  game.state = 'quiz';
  game.busX = -lateralLimit(game.stops[game.stopIndex], 0);
  game.steerInput = 0;
  game.steerSmooth = 0;
  game.idleT = 0;
  $('btn-gas').classList.remove('pulse');
  sfx.setEngine(0, false);
  updateSteerButtons();
  setHint('');
  world.setCameraMode('quiz');
  startQuiz();
}

// ============================================================
// Kuis di halte
// ============================================================
function startQuiz() {
  const q = game.questions[game.questionIndex];
  game.stopIndex = q.stopIndex;
  game.currentQ = q;
  game.quizLocked = false;
  game.wrongCount = 0;
  game.firstTry = true;
  game.countAnimId++;
  if (q.partIndex === 0) game.stopHadWrong = false;

  $('hud').classList.add('hidden');
  $('quiz').classList.remove('hidden');
  const lang = save.lang;
  $('quiz-avatar').textContent = q.passenger.emoji;
  $('quiz-name').textContent = passengerName(q.passenger);
  $('quiz-who-text').textContent = T().whoRides;
  const partEl = $('quiz-part');
  if (q.partTotal > 1) {
    partEl.textContent = T().partLabel(q.partIndex + 1, q.partTotal);
    partEl.classList.remove('hidden');
  } else {
    partEl.textContent = '';
    partEl.classList.add('hidden');
  }
  // baris utama memakai bahasa yang dipilih, baris bantuan memakai bahasa lainnya
  $('quiz-q-en').textContent = q.prompt[lang];
  $('quiz-q-id').textContent = q.prompt[otherLang(lang)];
  TTS.preload(lang, [...questionClips(q, lang), 'praise_1', 'praise_2', 'praise_3', 'praise_4', 'finish']);

  const hintEl = $('quiz-hint');
  hintEl.classList.add('hidden');
  hintEl.textContent = '';
  const ex = $('quiz-explain');
  ex.classList.add('hidden');
  ex.innerHTML = '';

  const vis = $('quiz-visual');
  vis.innerHTML = '';
  vis.className = 'quiz-visual';
  if (q.visual.type === 'count') {
    vis.classList.add('counting');
    if (q.visual.split && q.visual.groups) {
      // dua kelompok gambar: "3 apel + 2 apel"
      let n = 0;
      q.visual.groups.forEach((size, gi) => {
        if (gi > 0) {
          const plus = document.createElement('span');
          plus.className = 'count-plus';
          plus.textContent = '+';
          vis.appendChild(plus);
        }
        const group = document.createElement('span');
        group.className = 'count-group';
        for (let i = 0; i < size; i++) {
          n++;
          const s = document.createElement('span');
          s.className = 'count-item';
          s.innerHTML = `${q.visual.emoji}<i class="count-num">${n}</i>`;
          group.appendChild(s);
        }
        vis.appendChild(group);
      });
    } else {
      for (let i = 0; i < q.visual.count; i++) {
        const s = document.createElement('span');
        s.className = 'count-item';
        s.innerHTML = `${q.visual.emoji}<i class="count-num">${i + 1}</i>`;
        vis.appendChild(s);
      }
    }
  } else if (q.visual.type === 'word') {
    vis.innerHTML = `<div class="word-visual"><span class="word-emoji">${q.visual.emoji}</span><span class="word-text">${escapeHtml(q.visual.word)}</span></div>`;
  } else if (q.visual.type === 'missing') {
    const parts = q.visual.display.split('').map((ch) =>
      ch === '_' ? '<i class="word-blank">?</i>' : escapeHtml(ch)).join('');
    vis.innerHTML = `<div class="word-visual missing"><span class="word-emoji">${q.visual.emoji}</span><span class="word-text">${parts}</span></div>`;
  } else if (q.visual.type === 'seq') {
    const isNum = q.visual.num !== undefined;
    const val = isNum ? escapeHtml(String(q.visual.num)) : escapeHtml(q.visual.letter);
    const box = (txt, mystery) => `<span class="seq-item${mystery ? ' mystery' : ''}">${txt}</span>`;
    const arrow = q.visual.dir === 'after' ? '→' : '←';
    const html = q.visual.dir === 'after'
      ? box(val, false) + `<span class="seq-arrow">${arrow}</span>` + box('?', true)
      : box('?', true) + `<span class="seq-arrow">${arrow}</span>` + box(val, false);
    vis.innerHTML = `<div class="seq-visual">${html}</div>`;
  } else {
    vis.innerHTML = `<div class="listen-visual"><span class="listen-emoji">👂</span><span>${escapeHtml(T().listenTip)}</span></div>`;
  }

  const wrap = $('quiz-options');
  wrap.innerHTML = '';
  wrap.classList.toggle('four', q.options.length > 3);
  q.options.forEach((opt) => {
    const b = document.createElement('button');
    b.className = 'opt-card';
    b.dataset.key = opt.key;
    b.innerHTML = `<span class="opt-big">${escapeHtml(opt.big)}</span><span class="opt-small">${escapeHtml(opt.small || '')}</span>`;
    b.addEventListener('click', () => onAnswer(opt.key, b));
    wrap.appendChild(b);
  });

  after(600, () => {
    if (game.state === 'quiz' && !game.quizLocked) {
      speakQ(q);
      ringReplay();
    }
  });
}

function onAnswer(key, btn) {
  const q = game.currentQ;
  if (!q || game.state !== 'quiz' || game.quizLocked || btn.classList.contains('dim')) return;
  if (key === q.answerKey) {
    game.quizLocked = true;
    game.countAnimId++;
    document.querySelectorAll('.count-item').forEach((it) => it.classList.remove('lit'));
    $('quiz-hint').classList.add('hidden');
    Array.from($('quiz-options').children).forEach((c) => {
      c.classList.remove('pulse-hint');
      if (c !== btn) c.classList.add('dim');
    });
    btn.classList.add('correct');

    sfx.correct();
    burstAt(btn, 34, { emojiChance: 0.45 });
    speakPraise(q);

    const ex = $('quiz-explain');
    ex.innerHTML = `✅ ${escapeHtml(q.explain.title)}<small id="explain-sub">${escapeHtml(q.explain.sub)}</small>`;
    ex.classList.remove('hidden');

    if (game.firstTry) game.firstTryCount++;
    game.correctCount++;
    game.review.push(q.review);

    after(850, () => {
      if (game.state !== 'quiz' || game.currentQ !== q) return;
      sfx.board();
      const sub = $('explain-sub');
      const lastPart = q.partIndex >= q.partTotal - 1;
      if (sub) sub.textContent = lastPart ? T().onboard(passengerName(q.passenger)) : T().almostOnboard(passengerName(q.passenger));
    });
    after(1000, () => {
      if (game.state !== 'quiz' || game.currentQ !== q) return;
      game.tripStars++;
      save.stars++;
      writeSave();
      $('hud-stars').textContent = game.tripStars;
      burstAt(ex, 14, { spread: 1.0, emojiChance: 0.7 });
      sfx.star();
    });
    after(2900, () => {
      if (game.state === 'quiz' && game.currentQ === q) finishQuestion();
    });
  } else {
    game.wrongCount++;
    game.firstTry = false;
    game.stopHadWrong = true;
    btn.classList.add('wrong');
    sfx.wrong();
    after(460, () => btn.classList.remove('wrong'));
    if (game.wrongCount >= 2) btn.classList.add('dim');
    // santai: petunjuk muncul di kesalahan pertama; tantangan: baru di kesalahan kedua
    const hintAt = game.diff === 'tantangan' ? 2 : 1;
    if (game.wrongCount >= hintAt) showHintFor(q);
  }
}

function showHintFor(q) {
  const lang = save.lang;
  const hintEl = $('quiz-hint');
  hintEl.textContent = q.hint.text[lang];
  hintEl.classList.remove('hidden');

  if (q.visual.type === 'count') {
    const items = Array.from(document.querySelectorAll('.count-item'));
    items.forEach((it) => it.classList.remove('lit'));
    const myId = ++game.countAnimId;
    TTS.stopSpeaking();
    const light = (i) => {
      if (myId !== game.countAnimId || game.state !== 'quiz' || game.quizLocked) return;
      items.forEach((x) => x.classList.remove('lit'));
      items[i].classList.add('lit');
      sfx.tick();
    };
    const clearLit = () => {
      if (myId === game.countAnimId) items.forEach((x) => x.classList.remove('lit'));
    };
    // Klip angka "one..n" / "satu..n" diputar berurutan sambil item menyala.
    const keys = Array.from({ length: items.length }, (_, i) => 'number_' + NUMBER_WORDS[i + 1]);
    after(320, async () => {
      if (myId !== game.countAnimId || game.state !== 'quiz' || game.quizLocked) return;
      const started = await TTS.playSequence(lang, keys, { onStep: light });
      if (myId !== game.countAnimId) return;
      if (started) {
        clearLit();
      } else {
        // tanpa audio (mis. suara mati / klip belum siap): animasi hitung bertimer
        items.forEach((it, i) => {
          after(320 + i * 320, () => {
            if (myId !== game.countAnimId || game.state !== 'quiz' || game.quizLocked) return;
            light(i);
            if (i === items.length - 1) after(750, clearLit);
          });
        });
      }
    });
  } else if (q.hint.mode === 'say') {
    const hintKey = q.hint.audio && q.hint.audio[lang];
    after(380, () => {
      if (game.state !== 'quiz' || game.quizLocked || game.currentQ !== q) return;
      const fallback = () => {
        if (game.state === 'quiz' && !game.quizLocked && game.currentQ === q) {
          TTS.speak(q.hint.say[lang], { lang: speechLang(lang), rate: 0.74, pitch: 1.04 });
        }
      };
      if (hintKey) TTS.playClip(lang, hintKey).then((ok) => { if (!ok) fallback(); });
      else fallback();
    });
  }

  if (game.wrongCount >= 2) {
    const correctBtn = Array.from($('quiz-options').children).find((c) => c.dataset.key === q.answerKey);
    if (correctBtn) correctBtn.classList.add('pulse-hint');
  }
}

function finishQuestion() {
  TTS.stopSpeaking();
  const cur = game.currentQ;
  const next = game.questions[game.questionIndex + 1];
  // tingkat tantangan: masih ada soal lain di halte yang sama (penumpang bertanya 2x)
  if (next && cur && next.stopIndex === cur.stopIndex) {
    game.questionIndex++;
    startQuiz();
    return;
  }
  // halte selesai
  if (!game.stopHadWrong) game.perfectStops++;
  game.stopIndex++;
  if (game.stopIndex >= TOTAL_STOPS || !next) {
    finishTrip();
    return;
  }
  game.questionIndex++;
  game.countAnimId++;
  $('quiz').classList.add('hidden');
  $('hud').classList.remove('hidden');
  world.setCameraMode('drive');
  game.state = 'driving';
  game.currentQ = null;
  game.docking = false;
  game.bannerStopShown = false;
  game.stopHadWrong = false;
  game.steeredOnce = false;
  game.idleT = 0;
  game.dockCap = 0;
  game.steerInput = 0;
  game.steerSmooth = 0;
  $('btn-gas').classList.remove('pulse');
  sfx.whoosh();
  updateHudStopLabel();
  updateSteerButtons();
  setHint(game.diff === 'tantangan' ? T().hintDriveNext : T().hintDriveNextEasy);
  showBanner(T().bannerNextStop, 2200);
}

function finishTrip() {
  clearTimers();
  game.state = 'finish';
  game.currentQ = null;
  game.steerInput = 0;
  game.idleT = 0;
  clearInputs();
  TTS.stopSpeaking();
  sfx.setEngine(0, false);
  sfx.fanfare();
  world.setCameraMode('finish');
  $('quiz').classList.add('hidden');
  $('hud').classList.add('hidden');
  // tingkat tantangan: semua soal benar sejak percobaan pertama → bonus bintang
  const totalQ = game.questions.length;
  if (game.diff === 'tantangan' && game.correctCount === totalQ && game.firstTryCount === totalQ) {
    game.perfectBonus = PERFECT_BONUS;
    game.tripStars += PERFECT_BONUS;
    save.stars += PERFECT_BONUS;
  }
  save.trips = (save.trips || 0) + 1;
  save.best = Math.max(save.best || 0, game.tripStars);
  save.correctTotal = (save.correctTotal || 0) + game.correctCount;
  writeSave();
  after(500, () => {
    if (game.state === 'finish') openFinishModal();
  });
  after(1100, () => {
    if (game.state !== 'finish') return;
    const lang = save.lang;
    TTS.playClip(lang, 'finish').then((ok) => {
      if (!ok && game.state === 'finish') TTS.speak(T().finishSpeech(game.tripStars), { lang: speechLang(lang) });
    });
  });
  bigConfetti();
}

// ============================================================
// Loop utama
// ============================================================
function viewState() {
  const onRoad = game.state === 'driving' || game.state === 'quiz';
  return {
    traveled: game.traveled,
    busX: game.busX,
    steer: game.steerInput,
    speedRatio: clamp(game.speed / driveCfg().maxSpeed, 0, 1),
    accel: game.accel,
    stopP: onRoad ? game.stops[game.stopIndex] : null,
  };
}

let lastT = 0;
let timeSec = 0;
let loopStarted = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (!ready) return;
  const dt = Math.min(0.05, Math.max(0.0005, (now - lastT) / 1000));
  lastT = now;
  if (!game.paused) {
    timeSec += dt;
    step(dt);
  }
  world.update(game.paused ? 0 : dt, timeSec, viewState());
  fxTick(dt);
}

// ============================================================
// Input
// ============================================================
function bindInputs() {
  $('btn-start').addEventListener('click', () => {
    sfx.unlock();
    startTrip(save.mode);
  });
  $('btn-garage').addEventListener('click', () => {
    sfx.unlock();
    sfx.click();
    openGarage();
  });
  $('btn-sound-menu').addEventListener('click', () => {
    sfx.unlock();
    applySound(!save.sound);
    sfx.click();
    sfx.startMusic();
  });
  $('btn-pause').addEventListener('click', () => {
    sfx.unlock();
    openPause();
  });
  $('btn-replay').addEventListener('click', () => {
    if (game.currentQ && game.state === 'quiz' && !game.quizLocked) {
      sfx.click();
      speakQ(game.currentQ);
      ringReplay();
    }
  });
  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.addEventListener('click', () => {
      sfx.unlock();
      sfx.click();
      setLanguage(b.dataset.lang);
    });
  });
  document.querySelectorAll('.diff-btn').forEach((b) => {
    b.addEventListener('click', () => {
      sfx.unlock();
      setDiff(b.dataset.diff);
    });
  });
  // ----- tombol kemudi ◀ ▶ & pedal GAS / REM (tahan untuk menekan) -----
  const holdBtn = (el, name) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.unlock();
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      if (!game.input[name]) {
        game.input[name] = true;
        if (name === 'gas' || name === 'brake') sfx.click();
        updateSteerButtons();
      }
    });
    const release = () => {
      if (!game.input[name]) return;
      game.input[name] = false;
      if (name === 'gas') $('btn-gas').classList.remove('pulse');
      updateSteerButtons();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  holdBtn($('btn-left'), 'left');
  holdBtn($('btn-right'), 'right');
  holdBtn($('btn-gas'), 'gas');
  holdBtn($('btn-brake'), 'brake');

  const KEYMAP = {
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'gas', w: 'gas', W: 'gas', ' ': 'gas',
    ArrowDown: 'brake', s: 'brake', S: 'brake',
  };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (e.repeat) return;
      if (game.state === 'driving') {
        if (game.paused) { const b = $('btn-resume'); if (b) b.click(); } else openPause();
      }
      return;
    }
    const k = KEYMAP[e.key];
    if (!k) return;
    if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault();
    if (e.repeat) return;
    sfx.unlock();
    if (!game.keys[k]) {
      game.keys[k] = true;
      updateSteerButtons();
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.key];
    if (!k || !game.keys[k]) return;
    game.keys[k] = false;
    updateSteerButtons();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'driving' && !game.paused) openPause();
  });
  window.addEventListener('blur', () => {
    clearInputs();
    if (game.state === 'driving' && !game.paused) openPause();
  });
  // cegah menu konteks / zoom bawaan WebView saat anak menekan lama
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
}

// ============================================================
// Mulai
// ============================================================
async function boot() {
  applyLang();
  bindInputs();
  applySound(save.sound);
  world.setBusColor(BUS_PRESETS[save.bus] || BUS_PRESETS[0]);
  try {
    await world.load((p) => {
      $('loader-fill').style.width = Math.round(8 + p * 92) + '%';
    });
  } catch (err) {
    console.error('[boot] gagal memuat aset 3D', err);
    $('loader-text').textContent = T().loadError;
    return;
  }
  $('loader-fill').style.width = '100%';
  ready = true;
  renderMenu();
  world.setCameraMode('menu');
  showScreen('menu');
  lastT = performance.now();
  if (!loopStarted) {
    loopStarted = true;
    requestAnimationFrame(frame);
  }
}

// penghubung untuk pengujian / debugging (tidak dipakai saat bermain)
window.__busPintar = { game, save, world, sfx, tts: TTS, ui: UI, drive: DRIVE, lateralLimit, content: { generateTrip, mulberry32 } };

boot();

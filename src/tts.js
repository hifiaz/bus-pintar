// ============================================================
// Suara: klip audio bawaan (direkam dengan Gemini Live) + plugin TTS native
// di Android + Web Speech API di browser sebagai cadangan.
// ============================================================
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const isNative = Capacitor.isNativePlatform();
let enabled = true;
let seq = 0;
let voiceLang = 'en';
const nativeLang = { en: null, id: null };
let currentAudio = null;
let currentStop = null;

const NATIVE_LANGS = {
  en: ['en-US', 'en-GB', 'en'],
  id: ['id-ID', 'id'],
};

const AUDIO_BASE = (import.meta.env.BASE_URL || './') + 'audio/';
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Catatan ringkas untuk pengujian / debugging
export const stats = { played: [], ttsCalls: [] };

export function setTtsEnabled(v) {
  enabled = !!v;
  if (!enabled) stopSpeaking();
}

export function setLang(lang) {
  voiceLang = lang === 'id' ? 'id' : 'en';
}

export function getLang() {
  return voiceLang;
}

function stopCurrentAudio() {
  const a = currentAudio;
  const stop = currentStop;
  currentAudio = null;
  currentStop = null;
  if (a) {
    try { a.pause(); } catch (_) { /* ignore */ }
  }
  if (stop) {
    try { stop(); } catch (_) { /* ignore */ }
  }
}

function cancelNative() {
  if (!isNative) return;
  try { Promise.resolve(TextToSpeech.stop()).catch(() => {}); } catch (_) { /* ignore */ }
}

function cancelWebSpeech() {
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
  } catch (_) { /* ignore */ }
}

export async function stopSpeaking() {
  seq++;
  stopCurrentAudio();
  cancelWebSpeech();
  if (isNative) {
    try { await TextToSpeech.stop(); } catch (_) { /* ignore */ }
  }
}

// ---------- klip audio bawaan (public/audio/<lang>/<key>.mp3) ----------
const clipCache = new Map(); // "lang/key" -> { audio, state: 'loading' | 'ok' | 'missing', waiters: [] }

function clipUrl(lang, key) {
  return AUDIO_BASE + lang + '/' + key + '.mp3';
}

function getClip(lang, key) {
  const id = lang + '/' + key;
  let c = clipCache.get(id);
  if (!c) {
    const audio = new Audio();
    audio.preload = 'auto';
    c = { audio, state: 'loading', waiters: [] };
    clipCache.set(id, c);
    const settle = (state) => {
      if (c.state !== 'loading') return;
      c.state = state;
      const ws = c.waiters.splice(0);
      ws.forEach((w) => w(state === 'ok'));
    };
    const readyOk = () => {
      if (c.state === 'loading' && audio.readyState >= 2) settle('ok');
    };
    audio.addEventListener('loadeddata', readyOk);
    audio.addEventListener('canplaythrough', readyOk);
    audio.addEventListener('error', () => settle('missing'));
    audio.src = clipUrl(lang, key);
    try { audio.load(); } catch (_) { /* ignore */ }
  }
  return c;
}

function waitClip(lang, key, timeoutMs = 1600) {
  const c = getClip(lang, key);
  if (c.state !== 'loading') return Promise.resolve(c.state === 'ok');
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(ok);
    };
    c.waiters.push(finish);
    const timer = setTimeout(() => {
      if (c.state === 'loading') {
        if (c.audio.readyState >= 2) {
          c.state = 'ok';
          finish(true);
        } else {
          // belum siap karena jaringan lambat: jangan tandai hilang, cukup lanjut tanpa klip
          finish(false);
        }
      } else finish(c.state === 'ok');
    }, timeoutMs);
  });
}

export function preload(lang, keys) {
  if (!enabled) return;
  (keys || []).forEach((k) => { if (k) getClip(lang, k); });
}

function playAndWait(audio, my) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    try {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (my !== seq) { try { audio.pause(); } catch (_) { /* ignore */ } }
          done(true);
        }, () => done(false));
      } else done(true);
    } catch (_) { done(false); }
  });
}

function waitEnded(audio, my) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      audio.removeEventListener('ended', finish);
      audio.removeEventListener('pause', finish);
      audio.removeEventListener('error', finish);
      resolve();
    };
    audio.addEventListener('ended', finish);
    audio.addEventListener('pause', finish);
    audio.addEventListener('error', finish);
    const dur = (isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 1.2) * 1000 + 1800;
    setTimeout(finish, dur);
    if (my !== seq) finish();
  });
}

// Mainkan satu klip. resolve true bila klip mulai diputar (atau sudah digantikan
// permintaan lain yang lebih baru), false bila klip tidak tersedia / diblokir.
export async function playClip(lang, key) {
  if (!enabled || !key) return false;
  const my = ++seq;
  stopCurrentAudio();
  cancelWebSpeech();
  cancelNative();
  const ok = await waitClip(lang, key);
  if (my !== seq) return true;
  if (!ok) return false;
  const c = getClip(lang, key);
  currentAudio = c.audio;
  currentStop = () => { try { c.audio.pause(); } catch (_) { /* ignore */ } };
  const started = await playAndWait(c.audio, my);
  if (!started) {
    if (currentAudio === c.audio) { currentAudio = null; currentStop = null; }
    return false;
  }
  stats.played.push(lang + '/' + key);
  if (stats.played.length > 80) stats.played.shift();
  return true;
}

// Mainkan beberapa klip berurutan (mis. menghitung 1..n). onStep(i) dipanggil
// saat klip ke-i mulai. resolve true bila urutan sempat mulai, false bila klip
// pertama tidak tersedia sehingga pemanggil bisa memakai animasi tanpa suara.
export async function playSequence(lang, keys, opts = {}) {
  if (!enabled || !keys || !keys.length) return false;
  const my = ++seq;
  stopCurrentAudio();
  cancelWebSpeech();
  cancelNative();
  const firstOk = await waitClip(lang, keys[0], 1400);
  if (my !== seq) return false;
  if (!firstOk) return false;
  for (let i = 0; i < keys.length; i++) {
    if (my !== seq) return true;
    const ok = await waitClip(lang, keys[i], 900);
    if (my !== seq) return true;
    if (opts.onStep) opts.onStep(i);
    if (ok) {
      const c = getClip(lang, keys[i]);
      const ended = waitEnded(c.audio, my);
      currentAudio = c.audio;
      currentStop = () => { try { c.audio.pause(); } catch (_) { /* ignore */ } };
      const played = await playAndWait(c.audio, my);
      if (!played) await delay(520);
      else {
        stats.played.push(lang + '/' + keys[i]);
        if (stats.played.length > 80) stats.played.shift();
      }
      await ended;
      if (currentAudio === c.audio) { currentAudio = null; currentStop = null; }
      if (my !== seq) return true;
      await delay(110);
    } else {
      await delay(620);
    }
  }
  return true;
}

// ---------- TTS native / Web Speech (cadangan) ----------
export async function speak(text, opts = {}) {
  if (!enabled || !text) return;
  const my = ++seq;
  const lang = /^id/i.test(opts.lang || '') ? 'id' : 'en';
  stopCurrentAudio();
  cancelWebSpeech();
  const rate = opts.rate ?? 0.82;
  const pitch = opts.pitch ?? 1.08;
  stats.ttsCalls.push(lang + ':' + String(text).slice(0, 48));
  if (stats.ttsCalls.length > 40) stats.ttsCalls.shift();
  if (isNative) {
    // Coba bahasa utama dulu; kalau mesin suara belum punya datanya, coba varian lain
    const first = nativeLang[lang];
    const all = NATIVE_LANGS[lang];
    const order = first ? [first, ...all.filter((l) => l !== first)] : all;
    let lastErr = null;
    for (const l of order) {
      try {
        await TextToSpeech.stop();
        if (my !== seq || !enabled) return;
        await TextToSpeech.speak({ text, lang: l, rate, pitch, volume: 1.0, category: 'playback' });
        nativeLang[lang] = l;
        return;
      } catch (err) {
        lastErr = err;
        if (my !== seq || !enabled) return;
      }
    }
    console.warn('[tts] native gagal, coba web fallback', lastErr);
  }
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'id' ? 'id-ID' : 'en-US';
    u.rate = rate;
    u.pitch = pitch;
    u.volume = 1;
    const voices = synth.getVoices();
    const exact = lang === 'id' ? /^id[-_]ID/i : /^en[-_]US/i;
    const any = lang === 'id' ? /^id/i : /^en/i;
    const preferred =
      voices.find((v) => exact.test(v.lang) && /google|samantha|jenny|aria|female/i.test(v.name)) ||
      voices.find((v) => exact.test(v.lang)) ||
      voices.find((v) => any.test(v.lang));
    if (preferred) u.voice = preferred;
    synth.speak(u);
  } catch (_) { /* ignore */ }
}

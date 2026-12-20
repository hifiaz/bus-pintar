// ============================================================
// Suara: klip audio bawaan (direkam dengan Gemini Live) + plugin TTS native
// di Android + Web Speech API di browser sebagai cadangan.
// Klip diputar lewat Web Audio (fetch + decodeAudioData) supaya stabil,
// bisa dihentikan seketika, dan tidak terkena batas elemen <audio>.
// ============================================================
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const isNative = Capacitor.isNativePlatform();
let enabled = true;
let seq = 0;
let voiceLang = 'en';
const nativeLang = { en: null, id: null };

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

// ---------- AudioContext & sumber yang sedang berbunyi ----------
let actx = null;
let currentSource = null;

function getActx() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (_) { return null; }
  }
  if (actx.state === 'suspended') {
    try { actx.resume().catch(() => {}); } catch (_) { /* ignore */ }
  }
  return actx;
}

function stopCurrentSource() {
  const s = currentSource;
  currentSource = null;
  if (s) {
    try { s.onended = null; } catch (_) { /* ignore */ }
    try { s.stop(); } catch (_) { /* ignore */ }
    try { s.disconnect(); } catch (_) { /* ignore */ }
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
  stopCurrentSource();
  cancelWebSpeech();
  cancelNative();
  if (isNative) {
    try { await TextToSpeech.stop(); } catch (_) { /* ignore */ }
  }
}

// ---------- klip audio bawaan (public/audio/<lang>/<key>.mp3) ----------
const clipCache = new Map(); // "lang/key" -> { promise, buffer, state: 'loading' | 'ok' | 'missing' }

function clipUrl(lang, key) {
  return AUDIO_BASE + lang + '/' + key + '.mp3';
}

function decodeAudio(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    let done = false;
    const ok = (b) => { if (!done) { done = true; resolve(b); } };
    const bad = (e) => { if (!done) { done = true; reject(e); } };
    try {
      const p = ctx.decodeAudioData(arrayBuffer, ok, bad);
      if (p && typeof p.then === 'function') p.then(ok, bad);
    } catch (e) { bad(e); }
  });
}

function loadClip(lang, key) {
  const id = lang + '/' + key;
  let c = clipCache.get(id);
  if (!c) {
    c = { buffer: null, state: 'loading', promise: null };
    clipCache.set(id, c);
    c.promise = (async () => {
      try {
        const ctx = getActx();
        if (!ctx) { c.state = 'missing'; return null; }
        const res = await fetch(clipUrl(lang, key));
        if (!res.ok) { c.state = 'missing'; return null; }
        const ab = await res.arrayBuffer();
        const buf = await decodeAudio(ctx, ab);
        if (!buf || !buf.duration) { c.state = 'missing'; return null; }
        c.buffer = buf;
        c.state = 'ok';
        return buf;
      } catch (_) {
        c.state = 'missing';
        return null;
      }
    })();
  }
  return c;
}

function withTimeout(promise, ms) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (done) return; done = true; clearTimeout(t); resolve(v || null); };
    const t = setTimeout(() => finish(null), ms);
    promise.then((v) => finish(v), () => finish(null));
  });
}

function startSource(ctx, buf) {
  try {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    const ended = new Promise((resolve) => {
      src.onended = () => resolve(true);
      // jaring pengaman bila onended tidak terpanggil (mis. tab di latar)
      setTimeout(() => resolve(false), Math.ceil(buf.duration * 1000) + 1500);
    });
    src.start(0);
    return { src, ended };
  } catch (_) {
    return null;
  }
}

export function preload(lang, keys) {
  if (!enabled) return;
  (keys || []).forEach((k) => { if (k) loadClip(lang, k); });
}

function notePlayed(lang, key) {
  stats.played.push(lang + '/' + key);
  if (stats.played.length > 80) stats.played.shift();
}

// Mainkan satu klip. resolve true bila klip mulai diputar (atau sudah digantikan
// permintaan lain yang lebih baru), false bila klip tidak tersedia / gagal.
export async function playClip(lang, key) {
  if (!enabled || !key) return false;
  const my = ++seq;
  stopCurrentSource();
  cancelWebSpeech();
  cancelNative();
  const ctx = getActx();
  if (!ctx) return false;
  const c = loadClip(lang, key);
  const buf = c.state === 'ok' ? c.buffer : await withTimeout(c.promise, 3200);
  if (my !== seq) return true;
  if (!buf) return false;
  const started = startSource(ctx, buf);
  if (!started) return false;
  currentSource = started.src;
  started.ended.then(() => { if (currentSource === started.src) currentSource = null; });
  notePlayed(lang, key);
  return true;
}

// Mainkan beberapa klip berurutan (mis. menghitung 1..n). onStep(i) dipanggil
// saat klip ke-i mulai. resolve true bila urutan selesai/berjalan (sempat mulai),
// false bila klip pertama tidak tersedia sehingga pemanggil bisa memakai animasi
// hitung tanpa suara.
export async function playSequence(lang, keys, opts = {}) {
  if (!enabled || !keys || !keys.length) return false;
  const my = ++seq;
  stopCurrentSource();
  cancelWebSpeech();
  cancelNative();
  const ctx = getActx();
  if (!ctx) return false;
  const first = await withTimeout(loadClip(lang, keys[0]).promise, 2600);
  if (my !== seq) return false;
  if (!first) return false;
  for (let i = 0; i < keys.length; i++) {
    if (my !== seq) return true;
    const c = loadClip(lang, keys[i]);
    const buf = c.state === 'ok' ? c.buffer : await withTimeout(c.promise, 2400);
    if (my !== seq) return true;
    if (opts.onStep) { try { opts.onStep(i); } catch (_) { /* ignore */ } }
    if (buf) {
      const started = startSource(ctx, buf);
      if (started) {
        currentSource = started.src;
        notePlayed(lang, keys[i]);
        await started.ended;
        if (currentSource === started.src) currentSource = null;
        if (my !== seq) return true;
        await delay(110);
        continue;
      }
    }
    await delay(620);
  }
  return true;
}

// ---------- TTS native / Web Speech (cadangan bila klip tidak tersedia) ----------
export async function speak(text, opts = {}) {
  if (!enabled || !text) return;
  const my = ++seq;
  const lang = /^id/i.test(opts.lang || '') ? 'id' : 'en';
  stopCurrentSource();
  cancelWebSpeech();
  const rate = opts.rate ?? 0.82;
  const pitch = opts.pitch ?? 1.08;
  stats.ttsCalls.push(lang + ':' + String(text).slice(0, 48));
  if (stats.ttsCalls.length > 40) stats.ttsCalls.shift();
  if (isNative) {
    // Coba bahasa utama dulu; kalau mesin suara belum punya datanya, coba varian lain
    const firstLang = nativeLang[lang];
    const all = NATIVE_LANGS[lang];
    const order = firstLang ? [firstLang, ...all.filter((l) => l !== firstLang)] : all;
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

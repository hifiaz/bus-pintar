// ============================================================
// Efek suara & musik latar - semuanya disintesis dengan Web Audio
// (tanpa file audio, hemat ukuran APK & tetap jalan offline)
// ============================================================

export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.sfxBus = null;
    this.musicBus = null;
    this.engineBus = null;
    this.engine = null;
    this.musicTimer = null;
    this.nextNoteTime = 0;
    this.stepIndex = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch (_) { return; }
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = this.enabled ? 0.9 : 0;
      this.master.connect(c.destination);
      this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.5; this.sfxBus.connect(this.master);
      this.musicBus = c.createGain(); this.musicBus.gain.value = 0; this.musicBus.connect(this.master);
      this.engineBus = c.createGain(); this.engineBus.gain.value = 1; this.engineBus.connect(this.master);
      this._noiseBuf = this._makeNoise();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setEnabled(v) {
    this.enabled = !!v;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.9 : 0, this.ctx.currentTime, 0.04);
    }
  }

  _makeNoise() {
    const c = this.ctx;
    const len = Math.floor(c.sampleRate * 0.6);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  _tone({ freq, freqEnd, type = 'sine', dur = 0.15, vol = 0.3, delay = 0, attack = 0.006, bus }) {
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(bus || this.sfxBus);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  _noise({ dur = 0.3, vol = 0.15, freq = 1500, q = 0.8, delay = 0, type = 'bandpass', sweepTo = 0 }) {
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx;
    const t0 = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this._noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t0);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.sfxBus);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  // ---------- efek dasar ----------
  click() { this._tone({ freq: 720, freqEnd: 540, type: 'triangle', dur: 0.08, vol: 0.28 }); }
  tick() { this._tone({ freq: 880, type: 'sine', dur: 0.07, vol: 0.22 }); }
  laneSwitch() { this._tone({ freq: 420, freqEnd: 560, type: 'sine', dur: 0.12, vol: 0.16 }); }

  star() {
    [880, 1108.73, 1318.51].forEach((f, i) =>
      this._tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.26, delay: i * 0.055 }));
  }

  correct() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', dur: 0.24, vol: 0.32, delay: i * 0.085 });
      this._tone({ freq: f * 2, type: 'sine', dur: 0.18, vol: 0.1, delay: i * 0.085 });
    });
    this._tone({ freq: 1567.98, type: 'sine', dur: 0.5, vol: 0.16, delay: 0.36 });
    this._tone({ freq: 2093, type: 'sine', dur: 0.45, vol: 0.12, delay: 0.44 });
  }

  wrong() {
    // lembut, tidak menakutkan anak
    this._tone({ freq: 392, freqEnd: 330, type: 'sine', dur: 0.16, vol: 0.26 });
    this._tone({ freq: 330, freqEnd: 262, type: 'sine', dur: 0.22, vol: 0.24, delay: 0.14 });
  }

  board() {
    this._tone({ freq: 1318.51, type: 'sine', dur: 0.14, vol: 0.2 });
    this._tone({ freq: 1046.5, type: 'sine', dur: 0.22, vol: 0.18, delay: 0.12 });
  }

  brake() {
    this._noise({ dur: 0.55, vol: 0.12, freq: 2200, q: 0.7, sweepTo: 700 });
    this._tone({ freq: 300, freqEnd: 220, type: 'sine', dur: 0.35, vol: 0.08 });
  }

  whoosh() { this._noise({ dur: 0.35, vol: 0.1, freq: 500, q: 0.6, sweepTo: 2400 }); }

  fanfare() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    seq.forEach((f, i) => this._tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.3, delay: i * 0.12 }));
    this._tone({ freq: 1568, type: 'sine', dur: 0.9, vol: 0.16, delay: 0.84 });
  }

  // ---------- mesin bus ----------
  startEngine() {
    if (!this.ctx || this.engine) return;
    const c = this.ctx;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 46;
    const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 69; o2.detune.value = 6;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; f.Q.value = 1.1;
    const g = c.createGain(); g.gain.value = 0.0001;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.engineBus);
    o1.start(); o2.start();
    this.engine = { o1, o2, f, g };
  }

  setEngine(ratio, on = true) {
    if (!this.ctx || !this.engine) return;
    const t = this.ctx.currentTime;
    const r = Math.max(0, Math.min(1.2, ratio));
    const target = on ? 0.05 + 0.07 * r : 0.0001;
    this.engine.g.gain.setTargetAtTime(target, t, 0.15);
    this.engine.o1.frequency.setTargetAtTime(44 + 28 * r, t, 0.2);
    this.engine.o2.frequency.setTargetAtTime(66 + 42 * r, t, 0.2);
    this.engine.f.frequency.setTargetAtTime(220 + 160 * r, t, 0.2);
  }

  stopEngine() {
    if (!this.engine || !this.ctx) return;
    const e = this.engine; this.engine = null;
    const t = this.ctx.currentTime;
    e.g.gain.setTargetAtTime(0.0001, t, 0.1);
    setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (_) { /* */ } }, 600);
  }

  // ---------- musik latar ceria (music box) ----------
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    this.musicBus.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.5);
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.15;
    this.musicTimer = setInterval(() => this._scheduleMusic(), 110);
  }

  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    if (this.ctx) this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
  }

  _scheduleMusic() {
    if (!this.ctx || !this.enabled) return;
    const stepDur = 60 / 104 / 2; // not seperdelapan, 104 bpm
    const G4 = 392.0, A4 = 440.0, C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99;
    const bars = [
      { chord: [130.81, 261.63, 329.63, 392.0], melody: [E5, null, D5, C5, D5, null, E5, null] },
      { chord: [110.0, 261.63, 329.63, 440.0], melody: [G4, null, A4, C5, A4, null, G4, null] },
      { chord: [87.31, 261.63, 349.23, 440.0], melody: [A4, null, C5, D5, C5, null, A4, G4] },
      { chord: [98.0, 246.94, 293.66, 392.0], melody: [D5, null, C5, A4, G4, null, null, null] },
    ];
    while (this.nextNoteTime < this.ctx.currentTime + 0.4) {
      const step = this.stepIndex % 32;
      const barIdx = Math.floor(step / 8);
      const inBar = step % 8;
      const bar = bars[barIdx];
      if (inBar === 0) {
        // pad akor lembut
        bar.chord.forEach((f, i) => this._pad(f, this.nextNoteTime, stepDur * 8, 0.035 - i * 0.006));
        // bass
        this._musicNote(bar.chord[0], this.nextNoteTime, 0.42, 0.3, 'sine');
      }
      if (inBar === 4) this._musicNote(bar.chord[0], this.nextNoteTime, 0.36, 0.22, 'sine');
      const m = bar.melody[inBar];
      if (m) {
        this._musicNote(m, this.nextNoteTime, 0.24, 0.16, 'triangle');
        this._musicNote(m * 2, this.nextNoteTime, 0.12, 0.035, 'sine');
      }
      this.nextNoteTime += stepDur;
      this.stepIndex++;
    }
  }

  _musicNote(freq, t0, dur, vol, type) {
    const c = this.ctx;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.musicBus);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  _pad(freq, t0, dur, vol) {
    const c = this.ctx;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.25);
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur * 1.02);
    o.connect(g); g.connect(this.musicBus);
    o.start(t0); o.stop(t0 + dur * 1.05 + 0.05);
  }
}

'use strict';

// Sound effects are synthesised with Web Audio. Speech is played from recorded neural-voice files
// (docs/v/<id>.mp3); the device voice is only a fallback for a sentence that has no recording.

const Sound = {
  ctx: null,
  enabled: true,
  voiceEnabled: true,
  buffers: new Map(),
  voiceSource: null,
  speakSeq: 0,
  // A pentatonic scale: every correct letter plays the next note, so a word becomes a little melody.
  scale: [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760],

  unlock() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!this.ctx) this.ctx = new Ctx();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },

  tone(freq, { at = 0, dur = 0.35, type = 'sine', vol = 0.18, slide = 0 } = {}) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },

  key(step) {
    const f = this.scale[step % this.scale.length];
    this.tone(f, { dur: 0.32, type: 'triangle', vol: 0.16 });
    this.tone(f * 2, { dur: 0.18, vol: 0.04 });
  },
  oops() { this.tone(210, { dur: 0.22, vol: 0.14, slide: -60 }); },
  word() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, { at: i * 0.085, dur: 0.45, type: 'triangle', vol: 0.14 })); },
  fanfare() {
    [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, { at: i * 0.13, dur: 0.5, type: 'triangle', vol: 0.16 }));
    [261.63, 392].forEach((f) => this.tone(f, { at: 0.65, dur: 1.1, vol: 0.12 }));
  },
  pop() { this.tone(660, { dur: 0.14, vol: 0.2, slide: 520 }); },
  click() { this.tone(740, { dur: 0.12, vol: 0.08, type: 'triangle' }); },

  recorded(text) { return typeof VOICE_FILES !== 'undefined' && VOICE_FILES.has(voiceId(text)); },

  // Loads a recording once and keeps it decoded. Returns a promise of an AudioBuffer or null.
  load(text) {
    const id = voiceId(text);
    if (!this.recorded(text)) return Promise.resolve(null);
    if (!this.buffers.has(id)) {
      this.unlock();
      const job = fetch(`v/${id}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((data) => new Promise((ok, fail) => this.ctx.decodeAudioData(data, ok, fail)))
        .catch(() => { this.buffers.delete(id); return null; });
      this.buffers.set(id, job);
    }
    return this.buffers.get(id);
  },

  preload(texts) { if (this.ctx) texts.forEach((t) => this.load(t)); },

  // The same sentence is not repeated within a few seconds unless the child asks for it (force).
  speak(text, force = false) {
    if (!this.voiceEnabled || !text) return;
    const now = Date.now();
    if (!force && text === this.lastText && now - this.lastAt < 4000) return;
    this.lastText = text;
    this.lastAt = now;
    this.hush();
    const seq = ++this.speakSeq;
    if (!this.recorded(text) || !this.ctx) { this.deviceVoice(text); return; }
    this.load(text).then((buffer) => {
      if (seq !== this.speakSeq) return;
      if (!buffer) { this.deviceVoice(text); return; }
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = 1;
      source.buffer = buffer;
      source.connect(gain).connect(this.ctx.destination);
      source.start();
      this.voiceSource = source;
    });
  },

  germanVoices() {
    if (!('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices().filter((v) => /^de([-_]|$)/i.test(v.lang));
  },

  deviceVoice(text) {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = 0.85;
    const voices = this.germanVoices();
    if (voices[0]) u.voice = voices[0];
    window.speechSynthesis.speak(u);
  },

  recentCheers: [],
  cheer() {
    const fresh = CHEERS.filter((c) => !this.recentCheers.includes(c));
    const line = fresh[Math.floor(Math.random() * fresh.length)];
    this.recentCheers = [line, ...this.recentCheers].slice(0, 4);
    return line;
  },

  hush() {
    this.speakSeq++;
    if (this.voiceSource) { try { this.voiceSource.stop(); } catch (e) { /* already stopped */ } this.voiceSource = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
};

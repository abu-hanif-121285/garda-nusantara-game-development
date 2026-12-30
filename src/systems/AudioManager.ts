/** Seluruh audio dibuat secara prosedural dengan Web Audio API (aset orisinal, tanpa file eksternal). */
type Ambient = "hujan" | "petir" | "air" | "angin" | "alam";
export type Sfx = "klik" | "interaksi" | "ambil" | "benar" | "salah" | "sukses" | "radio" | "lompat" | "gempa" | "petir" | "sirene" | "pintu" | "splash";

class Audio_ {
  private ctx: AudioContext | null = null;
  private music!: GainNode;
  private fx!: GainNode;
  private amb!: GainNode;
  private noise!: AudioBuffer;
  private ambNodes: AudioNode[] = [];
  private timers: number[] = [];
  private musicTimer: number | null = null;
  private musicOn = false;
  private vol = { music: 0.5, sfx: 0.8, muted: false };
  private wanted: Ambient[] = [];

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.music = this.ctx.createGain();
      this.fx = this.ctx.createGain();
      this.amb = this.ctx.createGain();
      [this.music, this.fx, this.amb].forEach((g) => g.connect(this.ctx!.destination));
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.apply();
      this.startMusic();
      this.setAmbient(this.wanted);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  configure(music: number, sfx: number, muted: boolean) {
    this.vol = { music, sfx, muted };
    this.apply();
  }

  private apply() {
    if (!this.ctx) return;
    const m = this.vol.muted ? 0 : 1;
    this.music.gain.value = this.vol.music * 0.35 * m;
    this.fx.gain.value = this.vol.sfx * m;
    this.amb.gain.value = this.vol.sfx * 0.5 * m;
  }

  private tone(out: GainNode, freq: number, start: number, dur: number, type: OscillatorType = "sine", peak = 0.3, slide?: number) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(out);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  private burst(out: GainNode, start: number, dur: number, freq: number, peak: number, type: BiquadFilterType = "lowpass") {
    const c = this.ctx!;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.08, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    s.connect(f).connect(g).connect(out);
    s.start(start);
    s.stop(start + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = this.fx;
    switch (name) {
      case "klik": this.tone(f, 660, t, 0.08, "triangle", 0.2); break;
      case "interaksi": this.tone(f, 520, t, 0.1, "triangle"); this.tone(f, 780, t + 0.08, 0.12, "triangle"); break;
      case "ambil": this.tone(f, 500, t, 0.2, "square", 0.1, 1200); break;
      case "benar": [523, 659, 784].forEach((n, i) => this.tone(f, n, t + i * 0.09, 0.25, "triangle")); break;
      case "salah": this.tone(f, 260, t, 0.35, "sawtooth", 0.12, 150); break;
      case "sukses": [523, 659, 784, 1047, 784, 1047].forEach((n, i) => this.tone(f, n, t + i * 0.14, 0.4, "triangle", 0.35)); break;
      case "radio": this.burst(f, t, 0.18, 2200, 0.25, "bandpass"); this.tone(f, 1400, t + 0.2, 0.08, "square", 0.08); this.tone(f, 1000, t + 0.3, 0.08, "square", 0.08); break;
      case "lompat": this.tone(f, 250, t, 0.18, "sine", 0.2, 520); break;
      case "gempa": this.burst(f, t, 2.2, 120, 1); this.tone(f, 45, t, 2, "sawtooth", 0.25, 30); break;
      case "petir": this.burst(f, t, 0.2, 3000, 0.25, "highpass"); this.burst(f, t + 0.15, 1.8, 180, 0.7); break;
      case "sirene": for (let i = 0; i < 3; i++) { this.tone(f, 500, t + i * 1.2, 0.6, "sawtooth", 0.1, 900); this.tone(f, 900, t + i * 1.2 + 0.6, 0.6, "sawtooth", 0.1, 500); } break;
      case "pintu": this.burst(f, t, 0.3, 500, 0.3); this.tone(f, 140, t, 0.25, "square", 0.08, 90); break;
      case "splash": this.burst(f, t, 0.22, 1400, 0.12, "bandpass"); break;
    }
  }

  private startMusic() {
    if (this.musicOn || !this.ctx) return;
    this.musicOn = true;
    const chords = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
    const melody = [0, 1, 2, 1, 2, 0, 1, 2];
    let bar = 0;
    const loop = () => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.05;
      const ch = chords[bar % 4];
      ch.forEach((n) => this.tone(this.music, n / 2, t, 3.1, "sine", 0.18));
      melody.forEach((m, i) => {
        if ((bar + i) % 3 !== 2) this.tone(this.music, ch[m] * 2, t + i * 0.4, 0.35, "triangle", 0.12);
      });
      this.burst(this.music, t, 0.15, 150, 0.25);
      this.burst(this.music, t + 1.6, 0.15, 150, 0.25);
      bar++;
    };
    loop();
    this.musicTimer = window.setInterval(loop, 3200);
  }

  setAmbient(kinds: Ambient[]) {
    this.wanted = kinds;
    this.stopAmbient();
    if (!this.ctx) return;
    const c = this.ctx;
    const bed = (type: BiquadFilterType, freq: number, gain: number, lfoRate = 0, lfoDepth = 0) => {
      const s = c.createBufferSource();
      s.buffer = this.noise;
      s.loop = true;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      const g = c.createGain();
      g.gain.value = gain;
      s.connect(f).connect(g).connect(this.amb);
      s.start();
      this.ambNodes.push(s);
      if (lfoRate) {
        const l = c.createOscillator();
        const lg = c.createGain();
        l.frequency.value = lfoRate;
        lg.gain.value = lfoDepth;
        l.connect(lg).connect(f.frequency);
        l.start();
        this.ambNodes.push(l);
      }
    };
    if (kinds.includes("hujan")) bed("highpass", 2500, 0.12);
    if (kinds.includes("air")) bed("bandpass", 500, 0.2, 0.3, 250);
    if (kinds.includes("angin")) bed("lowpass", 350, 0.22, 0.12, 200);
    if (kinds.includes("petir")) this.timers.push(window.setInterval(() => { if (Math.random() < 0.5) this.play("petir"); }, 9000));
    if (kinds.includes("alam")) this.timers.push(window.setInterval(() => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const base = 2000 + Math.random() * 1200;
      for (let i = 0; i < 3; i++) this.tone(this.amb, base, t + i * 0.13, 0.1, "sine", 0.12, base * 1.3);
    }, 2600));
  }

  private stopAmbient() {
    this.ambNodes.forEach((n) => {
      try { (n as OscillatorNode).stop(); } catch { /* sudah berhenti */ }
      n.disconnect();
    });
    this.ambNodes = [];
    this.timers.forEach(clearInterval);
    this.timers = [];
  }

  dispose() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.stopAmbient();
  }
}

export const audio = new Audio_();

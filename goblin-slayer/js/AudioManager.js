export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.bgNodes = [];
    this._melodyTimeout = null;
  }

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;
      this.masterGain.connect(this.ctx.destination);
      this._startBgMusic();
    } catch (e) {
      console.warn('AudioContext unavailable:', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  _osc(freq, duration, type = 'sine', gain = 0.25, detune = 0) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    g.gain.setValueAtTime(gain, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }

  _noise(duration, gain = 0.1, bandFreq = 1000) {
    if (!this.ctx || !this.enabled) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, Math.ceil(sr * duration), sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = bandFreq;
    filter.Q.value = 2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start();
    src.stop(this.ctx.currentTime + duration);
  }

  playSwordSwing() {
    this._noise(0.18, 0.25, 2000);
    this._osc(180, 0.12, 'sawtooth', 0.04);
  }

  playHeavySwing() {
    this._noise(0.25, 0.35, 800);
    this._osc(110, 0.18, 'sawtooth', 0.07);
  }

  playHit() {
    this._noise(0.09, 0.45, 200);
    this._osc(75, 0.09, 'square', 0.18);
    this._osc(95, 0.07, 'square', 0.12, 200);
  }

  playCoin() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    [880, 1100, 1320].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.12, 'sine', 0.18), i * 80);
    });
  }

  playGoblinHurt() {
    this._osc(130, 0.18, 'sawtooth', 0.22);
    this._osc(100, 0.14, 'square', 0.12, -300);
  }

  playGoblinDeath() {
    [110, 90, 70, 55].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.3, 'sawtooth', 0.2), i * 80);
    });
    this._noise(0.4, 0.2, 150);
  }

  playFootstep() {
    this._noise(0.06, 0.12, 120);
  }

  playDodge() {
    this._noise(0.12, 0.15, 800);
    this._osc(250, 0.1, 'sine', 0.08);
  }

  playJump() {
    this._osc(300, 0.15, 'sine', 0.1);
    this._osc(380, 0.1, 'sine', 0.07);
  }

  playPlayerHurt() {
    this._osc(220, 0.15, 'square', 0.15);
    this._osc(180, 0.2, 'sawtooth', 0.1);
  }

  playPlayerDeath() {
    [300, 250, 200, 150, 110].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.4, 'sine', 0.2), i * 120);
    });
  }

  playWaveStart() {
    [440, 550, 660, 880].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.25, 'square', 0.12), i * 90);
    });
  }

  playBossAppear() {
    [80, 75, 65, 55, 45].forEach((f, i) => {
      setTimeout(() => {
        this._osc(f, 0.5, 'sawtooth', 0.28);
        this._noise(0.5, 0.15, 100);
      }, i * 180);
    });
  }

  playWaveClear() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.3, 'triangle', 0.15), i * 120);
    });
  }

  playCoinShop() {
    [440, 523, 659, 880, 1047].forEach((f, i) => {
      setTimeout(() => this._osc(f, 0.2, 'triangle', 0.12), i * 60);
    });
  }

  _startBgMusic() {
    if (!this.ctx) return;
    // Ambient drone chords
    const drones = [55, 82, 110, 164];
    drones.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.value = 0.025;
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start();
      this.bgNodes.push(osc);
    });
    // Slow eerie oscillation
    const modOsc = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    modOsc.type = 'sine';
    modOsc.frequency.value = 0.15;
    modGain.gain.value = 8;
    modOsc.connect(modGain);
    modGain.connect(this.bgNodes[0].frequency);
    modOsc.start();
    this.bgNodes.push(modOsc);

    this._scheduleMelody();
  }

  _scheduleMelody() {
    if (!this.ctx || !this.enabled) return;
    const pentatonic = [196, 220, 247, 294, 330, 370, 440, 494];
    const melody = [0, 2, 4, 2, 1, 0, 5, 4, 2, 0, 3, 4, 2];
    let delay = 2000;
    melody.forEach((idx) => {
      setTimeout(() => {
        if (!this.ctx) return;
        this._osc(pentatonic[idx], 0.6, 'triangle', 0.06);
        if (Math.random() > 0.5) this._osc(pentatonic[idx] / 2, 0.4, 'sine', 0.03);
      }, delay);
      delay += 550 + Math.random() * 350;
    });
    this._melodyTimeout = setTimeout(() => this._scheduleMelody(), delay + 3000);
  }

  setEnabled(val) { this.enabled = val; }
}

// Synthesized sound: every effect and the little banjo-pluck tune is made with
// WebAudio oscillators, so the game ships no audio files at all.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') this.context.resume();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopMusic();
  }

  tone(freq, duration, type, volume, slideTo) {
    if (this.muted || !this.ensure()) return;
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  gobble() {
    // Tom's nervous gobble: three quick descending clucks.
    [520, 430, 340].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.09, 'square', 0.10, freq * 0.7), i * 90);
    });
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.14, 620);
  }

  slide() {
    this.tone(320, 0.12, 'triangle', 0.08, 140);
  }

  pickup() {
    this.tone(660, 0.08, 'sine', 0.12);
    setTimeout(() => this.tone(880, 0.12, 'sine', 0.12), 70);
  }

  feather() {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.12, 'triangle', 0.10), i * 70);
    });
  }

  stumble() {
    this.tone(160, 0.22, 'sawtooth', 0.16, 60);
  }

  alarm() {
    this.tone(740, 0.12, 'square', 0.07, 740);
    setTimeout(() => this.tone(740, 0.12, 'square', 0.07, 740), 160);
  }

  hide() {
    this.tone(500, 0.18, 'sine', 0.08, 900);
  }

  caught() {
    [392, 370, 349, 311].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.28, 'sawtooth', 0.12), i * 220);
    });
  }

  escaped() {
    [523, 659, 784, 1046, 1318].forEach((freq, i) => {
      setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.12), i * 130);
    });
  }

  click() {
    this.tone(900, 0.05, 'square', 0.06);
  }

  startMusic() {
    if (this.musicTimer || this.muted || !this.ensure()) return;
    // A lazy autumn pluck: C major pentatonic, one note per step.
    const notes = [262, 294, 330, 392, 440, 392, 330, 294];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const freq = notes[this.musicStep % notes.length];
      this.tone(freq, 0.22, 'triangle', 0.045);
      this.musicStep += 1;
    }, 260);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

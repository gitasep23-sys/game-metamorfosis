// Procedural Web Audio API sound engine (no external audio files needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicActive = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    } else if (this.musicActive) {
      this.startMusic();
    }
    return this.muted;
  }

  playTone(freq, duration = 0.12, type = "sine", volume = 0.12, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    this.playTone(280, 0.14, "triangle", 0.13, 560);
  }

  flap() {
    this.playTone(340, 0.09, "sine", 0.1, 470);
  }

  shield() {
    this.playTone(520, 0.15, "sine", 0.11, 860);
    this.playTone(760, 0.18, "triangle", 0.08, 1080, 0.04);
  }

  collect() {
    this.playTone(587.33, 0.09, "triangle", 0.13);
    this.playTone(880, 0.16, "sine", 0.12, null, 0.055);
  }

  hurt() {
    this.playTone(220, 0.18, "sawtooth", 0.09, 110);
    this.playTone(165, 0.16, "triangle", 0.09, 95, 0.08);
  }

  evolve() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, "triangle", 0.14, null, i * 0.09);
    });
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5, 1318.5];
    const times = [0, 0.1, 0.2, 0.3, 0.4, 0.56];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.45 : 0.16, "triangle", 0.14, null, times[i]);
    });
  }

  correct() {
    this.playTone(587.33, 0.12, "triangle", 0.13);
    this.playTone(880, 0.2, "triangle", 0.13, null, 0.09);
    this.playTone(1174.66, 0.24, "sine", 0.11, null, 0.18);
  }

  wrong() {
    this.playTone(260, 0.16, "sine", 0.11, 210);
    this.playTone(200, 0.22, "sine", 0.1, 175, 0.11);
  }

  click() {
    this.playTone(620, 0.06, "sine", 0.08, 720);
  }

  startMusic() {
    this.musicActive = true;
    if (this.muted || this.musicTimer) return;
    // Cheerful gentle marimba-style loop (C major pentatonic)
    const melody = [
      523.25, 0, 659.25, 0, 783.99, 659.25, 587.33, 0,
      523.25, 0, 587.33, 659.25, 783.99, 0, 880, 0,
      783.99, 659.25, 587.33, 0, 523.25, 0, 392, 0,
      440, 523.25, 587.33, 0, 523.25, 0, 0, 0
    ];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.musicActive) return;
      const note = melody[this.musicStep % melody.length];
      if (note > 0) {
        this.playTone(note, 0.16, "sine", 0.028);
      }
      this.musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.sound = new SoundEngine();

// Procedural Web Audio API sound effects tuned for tactile papercraft & trading card combat.

class PapercraftAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.12,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, filterFreq: number, volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
    filter.Q.setValueAtTime(1.1, ctx.currentTime + delay);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration + delay);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime + delay);
  }

  cardClick() {
    this.playNoise(0.055, 1900, 0.07);
    this.playTone(420, 560, 0.06, 'triangle', 0.06);
  }

  nodeSelect() {
    this.playNoise(0.08, 1200, 0.09);
    this.playTone(340, 510, 0.1, 'triangle', 0.08);
    this.playTone(510, 680, 0.11, 'sine', 0.06, 0.05);
  }

  attack(element: 'FIRE' | 'SLASH' | 'PIERCE' | 'ICE' | 'LIGHTNING' | 'WIND') {
    if (element === 'FIRE') {
      this.playNoise(0.24, 650, 0.15);
      this.playTone(210, 95, 0.22, 'sawtooth', 0.09);
    } else if (element === 'SLASH') {
      this.playNoise(0.14, 2400, 0.14);
      this.playTone(620, 180, 0.12, 'sawtooth', 0.08);
    } else if (element === 'ICE') {
      this.playNoise(0.12, 3600, 0.1);
      this.playTone(1046.5, 620, 0.15, 'sine', 0.11);
      this.playTone(1396.9, 987.77, 0.12, 'triangle', 0.07, 0.03);
    } else if (element === 'LIGHTNING') {
      this.playNoise(0.15, 2900, 0.15);
      this.playTone(920, 220, 0.09, 'square', 0.09);
      this.playTone(1280, 420, 0.11, 'sawtooth', 0.07, 0.04);
    } else if (element === 'WIND') {
      this.playNoise(0.22, 1350, 0.13);
      this.playTone(460, 740, 0.16, 'sine', 0.08);
    } else {
      this.playNoise(0.09, 3200, 0.11);
      this.playTone(880, 260, 0.11, 'triangle', 0.12);
    }
  }

  guard() {
    this.playNoise(0.09, 420, 0.12);
    this.playTone(190, 280, 0.14, 'triangle', 0.11);
    this.playTone(380, 420, 0.12, 'sine', 0.07, 0.05);
  }

  heroHit() {
    this.playNoise(0.16, 360, 0.15);
    this.playTone(150, 68, 0.2, 'sawtooth', 0.1);
  }

  blocked() {
    this.playNoise(0.07, 900, 0.1);
    this.playTone(300, 180, 0.09, 'square', 0.06);
  }

  weakDown() {
    // Crisp cardboard slam + punchy downward thump
    this.playNoise(0.2, 520, 0.18);
    this.playTone(240, 75, 0.24, 'square', 0.11);
    // Bright Persona-inspired ONE MORE chime
    this.playTone(587.33, 587.33, 0.14, 'triangle', 0.11, 0.1); // D5
    this.playTone(880, 880, 0.26, 'triangle', 0.12, 0.19); // A5
    this.playTone(1174.66, 1174.66, 0.34, 'sine', 0.09, 0.28); // D6
  }

  allOut() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.22, 'sawtooth', 0.075, idx * 0.055);
    });
    this.playNoise(0.32, 950, 0.18, 0.15);
    this.playTone(140, 55, 0.35, 'square', 0.14, 0.26);
  }

  enemyDefeat() {
    this.playNoise(0.22, 1100, 0.13);
    this.playTone(320, 110, 0.28, 'triangle', 0.1);
  }

  coin() {
    this.playTone(987.77, 987.77, 0.08, 'sine', 0.08);
    this.playTone(1318.5, 1318.5, 0.18, 'sine', 0.09, 0.07);
  }

  victory() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, i) => {
      this.playTone(n, n, 0.36, 'triangle', 0.1, i * 0.09);
    });
  }

  defeat() {
    const notes = [329.63, 293.66, 246.94, 196];
    notes.forEach((n, i) => {
      this.playTone(n, n * 0.96, 0.34, 'triangle', 0.1, i * 0.14);
    });
  }
}

export const sfx = new PapercraftAudio();

import { MysteryLayer } from './types';

export class AtmosphereAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private melodyTimer = 0;
  private noteIndex = 0;
  private silenceCooldown = 0;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  // Sweet magical-girl lullaby notes (Hz) — C5, E5, G5, B5, A5, G5, E5, D5
  private readonly lullaby = [523.25, 659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33];

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val && this.humGain && this.ctx) {
      try {
        this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      } catch {
        // ignore audio teardown errors
      }
    }
  }

  public update(dtMs: number, layer: MysteryLayer, isPlaying: boolean, hasFluorescent: boolean, silenceActive: boolean) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;

    this.updateFluorescentHum(isPlaying && hasFluorescent && !silenceActive, layer);

    if (!isPlaying) return;

    if (silenceActive) {
      this.silenceCooldown = Math.max(this.silenceCooldown, 1200);
      return;
    }

    if (this.silenceCooldown > 0) {
      this.silenceCooldown -= dtMs;
      return;
    }

    this.melodyTimer -= dtMs;
    if (this.melodyTimer <= 0) {
      // Occasional eerie silence window on higher layers
      if (layer >= 2 && Math.random() < 0.14 + layer * 0.025) {
        this.silenceCooldown = 2600 + Math.random() * 2800;
        this.melodyTimer = 1100;
        return;
      }

      const baseNote = this.lullaby[this.noteIndex % this.lullaby.length];
      this.noteIndex++;

      // Subtle detuning grows with mystery layer
      const detuneChance = layer === 1 ? 0.04 : layer === 2 ? 0.22 : layer === 3 ? 0.36 : 0.48;
      let freq = baseNote;
      if (Math.random() < detuneChance) {
        const driftCents = (Math.random() < 0.5 ? -1 : 1) * (14 + layer * 18);
        freq = baseNote * Math.pow(2, driftCents / 1200);
      }

      // Music-box soft chime
      this.playMusicBoxNote(freq, 0.024 + (layer === 1 ? 0.008 : 0), layer >= 3);

      const tempoBase = layer >= 4 ? 1450 : 1200;
      this.melodyTimer = tempoBase + Math.random() * 650;
    }
  }

  private updateFluorescentHum(active: boolean, layer: MysteryLayer) {
    if (!this.ctx) return;
    if (active) {
      if (!this.humOsc) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.value = 60;
        filter.type = 'lowpass';
        filter.frequency.value = 180;
        gain.gain.value = 0.0001;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.humOsc = osc;
        this.humGain = gain;
      }
      const targetVol = 0.008 + layer * 0.0025;
      this.humGain?.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.35);
    } else if (this.humGain) {
      this.humGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  private playMusicBoxNote(freq: number, vol: number, eerieEcho: boolean) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.45);

    if (eerieEcho && Math.random() < 0.45) {
      const ghost = this.ctx.createOscillator();
      const gGain = this.ctx.createGain();
      ghost.type = 'triangle';
      ghost.frequency.setValueAtTime(freq * 0.992, now + 0.42);
      gGain.gain.setValueAtTime(0.0001, now + 0.42);
      gGain.gain.linearRampToValueAtTime(vol * 0.35, now + 0.46);
      gGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      ghost.connect(gGain);
      gGain.connect(this.ctx.destination);
      ghost.start(now + 0.42);
      ghost.stop(now + 1.75);
    }
  }

  public playKnocks() {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const offsets = [0, 0.38, 0.78];

    for (const off of offsets) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now + off);
      osc.frequency.exponentialRampToValueAtTime(42, now + off + 0.09);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.linearRampToValueAtTime(0.18, now + off + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    }
  }

  public playStaticGlitch(intensity = 0.5) {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const duration = 0.16 + intensity * 0.2;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.15 ? 1 : 0.45);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.random() * 900;
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.04 + intensity * 0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }

  public playMemoryChime(unsettling = false) {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const freqs = unsettling ? [440, 415.3, 622.25] : [659.25, 880, 1046.5];

    freqs.forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public playEntityPulse() {
    this.init();
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 1.8);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 2.05);
  }

  public playShutter() {
    this.init();
    if (!this.ctx || !this.enabled) return;
    this.playStaticGlitch(0.25);
  }
}

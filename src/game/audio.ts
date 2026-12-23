export type SurfaceKind = 'dirt' | 'grass' | 'wood' | 'cover';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private riverGain: GainNode | null = null;
  private riverStarted = false;
  private muted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private lastHeartbeatAt = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.5);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.riverStarted && this.ctx && this.masterGain && this.noiseBuffer) {
      this.startRiverAmbience();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.08);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setRiverProximity(proximity01: number): void {
    if (!this.riverGain || !this.ctx) return;
    const clamped = Math.max(0.18, Math.min(1, proximity01));
    const targetGain = 0.045 + clamped * 0.09;
    this.riverGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.4;
    }
    return buffer;
  }

  private startRiverAmbience(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.65;

    // Gentle slow wave LFO for river lapping rhythm
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const riverGain = ctx.createGain();
    riverGain.gain.value = 0.055;

    source.connect(filter);
    filter.connect(riverGain);
    riverGain.connect(this.masterGain);

    source.start();
    lfo.start();
    this.riverGain = riverGain;
    this.riverStarted = true;
  }

  public playFootstep(surface: SurfaceKind, isSneaking: boolean): void {
    if (this.muted || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (surface === 'wood') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.065);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(isSneaking ? 0.05 : 0.12, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(oGain);
      oGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (surface === 'cover') {
      filter.type = 'bandpass';
      filter.frequency.value = 1400 + Math.random() * 350;
      filter.Q.value = 1.6;
      gain.gain.setValueAtTime(isSneaking ? 0.045 : 0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else if (surface === 'grass') {
      filter.type = 'bandpass';
      filter.frequency.value = 780 + Math.random() * 180;
      filter.Q.value = 1.2;
      gain.gain.setValueAtTime(isSneaking ? 0.032 : 0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 390 + Math.random() * 110;
      gain.gain.setValueAtTime(isSneaking ? 0.04 : 0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.2, 0.1);
  }

  public playCameraShutter(): void {
    if (this.muted || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Two crisp mechanical shutter clicks
    const click = (offset: number, freq: number, amp: number) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(amp, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      src.start(now + offset, Math.random() * 0.6, 0.06);
    };

    click(0, 1800, 0.34);
    click(0.065, 2400, 0.24);

    // Subtle confirmation chime
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.24);
    g.gain.setValueAtTime(0.09, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now + 0.12);
    osc.stop(now + 0.36);
  }

  public playCluePickup(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      g.gain.setValueAtTime(0.001, now + i * 0.075);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.075 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.32);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.35);
    });
  }

  public playDialogueBlip(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.05);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public tickSuspicionPulse(suspicion: number): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (suspicion < 48) return;
    const nowMs = performance.now();
    const interval = suspicion > 78 ? 380 : 620;
    if (nowMs - this.lastHeartbeatAt < interval) return;
    this.lastHeartbeatAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const intensity = Math.min(1, (suspicion - 45) / 55);
    osc.frequency.setValueAtTime(84, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    g.gain.setValueAtTime(0.05 + intensity * 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playCaught(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freqs = [293.66, 220, 174.61];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      osc.frequency.setValueAtTime(f, now + i * 0.09);
      g.gain.setValueAtTime(0.09, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.38);
    });
  }

  public playVictory(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.11;
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.11, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, start + 1.15);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }
}

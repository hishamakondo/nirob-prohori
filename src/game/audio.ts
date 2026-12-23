export type SurfaceKind = 'dirt' | 'grass' | 'wood' | 'cover';

// Rural Bengal Bhatiali-inspired pentatonic dusk scale (Hz): D4, E4, G4, A4, B4, D5
const FLUTE_NOTES = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33];
const FLUTE_PHRASES: number[][] = [
  [0, 1, 2, 3, 2, 1],
  [2, 3, 4, 5, 4, 3],
  [3, 2, 1, 0, 1, 2],
  [4, 3, 2, 3, 1, 0],
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private riverGain: GainNode | null = null;
  private cricketGain: GainNode | null = null;
  private fluteBusGain: GainNode | null = null;
  private ambienceStarted = false;
  private muted = false;
  private volume = 0.78;
  private noiseBuffer: AudioBuffer | null = null;
  private lastHeartbeatAt = 0;
  private currentSuspicion = 0;
  private fluteTimer: number | null = null;
  private birdTimer: number | null = null;
  private cricketTimer: number | null = null;
  private phraseIndex = 0;
  private lastTickAt = 0;

  constructor(initialMuted = false, initialVolume = 0.78) {
    this.muted = initialMuted;
    this.volume = Math.max(0, Math.min(1, initialVolume));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.8);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.ambienceStarted && this.ctx && this.masterGain && this.noiseBuffer) {
      this.startRuralSoundscape();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMasterGain();
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    this.applyMasterGain();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private applyMasterGain(): void {
    if (!this.masterGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.08);
  }

  public setRiverProximity(proximity01: number): void {
    if (!this.riverGain || !this.ctx) return;
    const clamped = Math.max(0.14, Math.min(1, proximity01));
    const targetGain = 0.04 + clamped * 0.14;
    this.riverGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);
  }

  public setSuspicionLevel(suspicion: number): void {
    this.currentSuspicion = suspicion;
    if (this.fluteBusGain && this.ctx) {
      // Softly fade the peaceful bamboo flute when tension climbs above 50%
      const duck = suspicion > 50 ? Math.max(0.18, 1 - (suspicion - 50) / 48) : 1;
      this.fluteBusGain.gain.setTargetAtTime(0.13 * duck, this.ctx.currentTime, 0.35);
    }
    this.tickSuspicionPulse(suspicion);
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.6;
    }
    return buffer;
  }

  private startRuralSoundscape(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    // 1. Dynamic Meghna River flow loop
    const riverSrc = ctx.createBufferSource();
    riverSrc.buffer = this.noiseBuffer;
    riverSrc.loop = true;

    const riverFilter = ctx.createBiquadFilter();
    riverFilter.type = 'bandpass';
    riverFilter.frequency.value = 340;
    riverFilter.Q.value = 0.65;

    const riverLfo = ctx.createOscillator();
    const riverLfoGain = ctx.createGain();
    riverLfo.type = 'sine';
    riverLfo.frequency.value = 0.2;
    riverLfoGain.gain.value = 135;
    riverLfo.connect(riverLfoGain);
    riverLfoGain.connect(riverFilter.frequency);

    const riverGain = ctx.createGain();
    riverGain.gain.value = 0.06;

    riverSrc.connect(riverFilter);
    riverFilter.connect(riverGain);
    riverGain.connect(this.masterGain);
    riverSrc.start();
    riverLfo.start();
    this.riverGain = riverGain;

    // 2. Flute master bus
    const fluteBus = ctx.createGain();
    fluteBus.gain.value = 0.13;
    fluteBus.connect(this.masterGain);
    this.fluteBusGain = fluteBus;

    // 3. Cricket bed gain bus
    const cricketGain = ctx.createGain();
    cricketGain.gain.value = 0.035;
    cricketGain.connect(this.masterGain);
    this.cricketGain = cricketGain;

    this.ambienceStarted = true;
    this.scheduleCricketPulse();
    this.scheduleBirdChirp();
    this.scheduleFlutePhrase();
  }

  private scheduleCricketPulse(): void {
    if (typeof window === 'undefined') return;
    const loop = () => {
      if (this.ctx && this.cricketGain && !this.muted && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 4150 + Math.random() * 520;
        osc.frequency.setValueAtTime(baseFreq, now);
        // Quick 3-chirp evening cricket trill
        for (let i = 0; i < 3; i++) {
          const t = now + i * 0.07;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(0.32, t + 0.015);
          env.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        }
        osc.connect(env);
        env.connect(this.cricketGain);
        osc.start(now);
        osc.stop(now + 0.25);
      }
      this.cricketTimer = window.setTimeout(loop, 1800 + Math.random() * 2400);
    };
    this.cricketTimer = window.setTimeout(loop, 900);
  }

  private scheduleBirdChirp(): void {
    if (typeof window === 'undefined') return;
    const loop = () => {
      if (this.ctx && this.masterGain && !this.muted && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        // Gentle two-note rural dusk bird call
        const calls = Math.random() > 0.45 ? 2 : 1;
        for (let c = 0; c < calls; c++) {
          const t = now + c * 0.36;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const startF = c === 0 ? 1180 + Math.random() * 140 : 1420 + Math.random() * 160;
          osc.frequency.setValueAtTime(startF, t);
          osc.frequency.exponentialRampToValueAtTime(startF * 1.18, t + 0.12);
          osc.frequency.exponentialRampToValueAtTime(startF * 0.92, t + 0.26);

          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.028, t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 0.27);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 0.29);
        }
      }
      this.birdTimer = window.setTimeout(loop, 6500 + Math.random() * 7500);
    };
    this.birdTimer = window.setTimeout(loop, 2800);
  }

  private scheduleFlutePhrase(): void {
    if (typeof window === 'undefined') return;
    const playPhrase = () => {
      if (
        this.ctx &&
        this.fluteBusGain &&
        this.noiseBuffer &&
        !this.muted &&
        this.ctx.state === 'running' &&
        this.currentSuspicion < 72
      ) {
        const phrase = FLUTE_PHRASES[this.phraseIndex % FLUTE_PHRASES.length];
        this.phraseIndex += 1;
        const baseTime = this.ctx.currentTime + 0.1;

        phrase.forEach((noteIdx, i) => {
          const freq = FLUTE_NOTES[noteIdx];
          const start = baseTime + i * 0.72;
          const dur = i === phrase.length - 1 ? 1.4 : 0.68;

          const osc = this.ctx!.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);

          // Gentle vibrato for authentic banshi bamboo flute feel
          const vib = this.ctx!.createOscillator();
          const vibGain = this.ctx!.createGain();
          vib.type = 'sine';
          vib.frequency.value = 4.6;
          vibGain.gain.value = 3.2;
          vib.connect(vibGain);
          vibGain.connect(osc.frequency);

          const env = this.ctx!.createGain();
          env.gain.setValueAtTime(0.0001, start);
          env.gain.linearRampToValueAtTime(0.24, start + 0.14);
          env.gain.exponentialRampToValueAtTime(0.001, start + dur);

          // Soft breathy air hiss
          const breath = this.ctx!.createBufferSource();
          breath.buffer = this.noiseBuffer!;
          const bFilter = this.ctx!.createBiquadFilter();
          bFilter.type = 'bandpass';
          bFilter.frequency.value = freq * 1.45;
          bFilter.Q.value = 4;
          const bGain = this.ctx!.createGain();
          bGain.gain.setValueAtTime(0.0001, start);
          bGain.gain.linearRampToValueAtTime(0.04, start + 0.12);
          bGain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.85);

          osc.connect(env);
          env.connect(this.fluteBusGain!);
          breath.connect(bFilter);
          bFilter.connect(bGain);
          bGain.connect(this.fluteBusGain!);

          osc.start(start);
          vib.start(start);
          breath.start(start, Math.random() * 0.6, dur);
          osc.stop(start + dur + 0.05);
          vib.stop(start + dur + 0.05);
        });
      }
      this.fluteTimer = window.setTimeout(playPhrase, 9200 + Math.random() * 3200);
    };
    this.fluteTimer = window.setTimeout(playPhrase, 1400);
  }

  public playFootstep(surface: SurfaceKind, isSneaking: boolean): void {
    if (this.muted || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (surface === 'wood') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.065);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(isSneaking ? 0.045 : 0.12, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(oGain);
      oGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (surface === 'cover') {
      filter.type = 'bandpass';
      filter.frequency.value = 1400 + Math.random() * 350;
      filter.Q.value = 1.6;
      gain.gain.setValueAtTime(isSneaking ? 0.038 : 0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else if (surface === 'grass') {
      filter.type = 'bandpass';
      filter.frequency.value = 780 + Math.random() * 180;
      filter.Q.value = 1.2;
      gain.gain.setValueAtTime(isSneaking ? 0.028 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 390 + Math.random() * 110;
      gain.gain.setValueAtTime(isSneaking ? 0.035 : 0.11, now);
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

    click(0, 1800, 0.36);
    click(0.068, 2500, 0.26);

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
    if (this.muted || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Soft paper rustle sound when logging clues
    const paper = ctx.createBufferSource();
    paper.buffer = this.noiseBuffer;
    const pFilter = ctx.createBiquadFilter();
    pFilter.type = 'bandpass';
    pFilter.frequency.setValueAtTime(1850, now);
    pFilter.frequency.exponentialRampToValueAtTime(980, now + 0.18);
    pFilter.Q.value = 1.1;
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.001, now);
    pGain.gain.linearRampToValueAtTime(0.16, now + 0.03);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    paper.connect(pFilter);
    pFilter.connect(pGain);
    pGain.connect(this.masterGain);
    paper.start(now, Math.random() * 0.6, 0.22);

    // Warm pentatonic discovery chime
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.08 + i * 0.075);
      g.gain.setValueAtTime(0.001, now + 0.08 + i * 0.075);
      g.gain.linearRampToValueAtTime(0.1, now + 0.1 + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4 + i * 0.075);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + 0.08 + i * 0.075);
      osc.stop(now + 0.42 + i * 0.075);
    });
  }

  public playTypewriterTick(pitch = 460): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 48) return;
    this.lastTickAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch + (Math.random() - 0.5) * 40, now);
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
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
    if (suspicion <= 50) return;
    const nowMs = performance.now();
    const interval = suspicion > 78 ? 420 : 680;
    if (nowMs - this.lastHeartbeatAt < interval) return;
    this.lastHeartbeatAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const intensity = Math.min(1, (suspicion - 50) / 50);

    // Double lub-dub heartbeat
    const beat = (offset: number, fStart: number, amp: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, now + offset);
      osc.frequency.exponentialRampToValueAtTime(38, now + offset + 0.14);
      g.gain.setValueAtTime(amp, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    };

    beat(0, 82, 0.07 + intensity * 0.12);
    beat(0.16, 66, 0.045 + intensity * 0.08);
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
      g.gain.linearRampToValueAtTime(0.12, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, start + 1.25);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 1.3);
    });
  }

  public destroy(): void {
    if (this.fluteTimer !== null) window.clearTimeout(this.fluteTimer);
    if (this.birdTimer !== null) window.clearTimeout(this.birdTimer);
    if (this.cricketTimer !== null) window.clearTimeout(this.cricketTimer);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

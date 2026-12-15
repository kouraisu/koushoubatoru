class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.055, 'triangle', 0.045);
  }

  playGavelStart() {
    this.playTone(170, 0.12, 'triangle', 0.11, 0);
    this.playTone(130, 0.16, 'sine', 0.12, 0.06);
  }

  playPositiveHit() {
    this.playTone(523.25, 0.12, 'triangle', 0.07, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.07, 0.07);
  }

  playCriticalHit() {
    this.playTone(587.33, 0.11, 'triangle', 0.09, 0);
    this.playTone(783.99, 0.13, 'triangle', 0.09, 0.07);
    this.playTone(1046.5, 0.24, 'sine', 0.1, 0.14);
  }

  playPenaltyBuzz() {
    this.playTone(195, 0.16, 'sawtooth', 0.055, 0);
    this.playTone(155, 0.22, 'sawtooth', 0.055, 0.09);
  }

  playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.09, idx * 0.09);
    });
  }

  playDefeatSting() {
    this.playTone(311.13, 0.2, 'sawtooth', 0.05, 0);
    this.playTone(261.63, 0.24, 'sawtooth', 0.05, 0.16);
    this.playTone(196.0, 0.4, 'triangle', 0.07, 0.34);
  }
}

export const soundFX = new SoundEngine();

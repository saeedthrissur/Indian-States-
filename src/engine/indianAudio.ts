import { MusicTheme } from '../types/game';

/**
 * Lightweight, zero-download Web Audio API synthesizer for Indian traditional
 * music (Sitar / Veena ragas, Tanpura drone, Tabla / Dholak rhythm) & crisp SFX.
 * Designed to work seamlessly offline and on low-bandwidth rural connections.
 */
class IndianAudioEngine {
  private ctx: AudioContext | null = null;
  private musicEnabled = true;
  private sfxEnabled = true;
  private theme: MusicTheme = 'CLASSICAL_SITAR';
  private loopTimer: number | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private beatIndex = 0;
  private isPlayingMusic = false;

  private ensureContext(): AudioContext | null {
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

  public configure(musicEnabled: boolean, sfxEnabled: boolean, theme: MusicTheme) {
    const themeChanged = this.theme !== theme;
    this.musicEnabled = musicEnabled;
    this.sfxEnabled = sfxEnabled;
    this.theme = theme;

    if (!musicEnabled) {
      this.stopMusic();
    } else if (this.isPlayingMusic && themeChanged) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public unlockAndStartMusic() {
    this.ensureContext();
    if (this.musicEnabled && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  public startMusic() {
    if (!this.musicEnabled || this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingMusic = true;
    this.beatIndex = 0;

    // Gentle Tanpura drone (Sa = 130.81Hz C3, Pa = 196.00Hz G3)
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
    droneGain.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 1.2);

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 420;
    droneFilter.connect(droneGain);
    droneGain.connect(ctx.destination);

    const freqs = this.theme === 'CARNATIC_VEENA' ? [146.83, 220.0] : [130.81, 196.0];
    this.droneOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      osc.connect(droneFilter);
      osc.start();
      return osc;
    });
    this.droneGain = droneGain;

    // Rhythmic loop (Tabla / Dhol + Sitar / Veena Raga phrases)
    const stepMs = this.theme === 'FESTIVE_DHOL' ? 270 : 340;
    this.loopTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep(this.beatIndex);
      this.beatIndex = (this.beatIndex + 1) % 16;
    }, stepMs);
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    for (const osc of this.droneOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.droneOscs = [];
    if (this.droneGain) {
      try {
        this.droneGain.disconnect();
      } catch {
        // Ignore
      }
      this.droneGain = null;
    }
  }

  private playMusicStep(step: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Percussion: Tabla Keherwa (8-beat) or Festive Dhol
    if (this.theme === 'FESTIVE_DHOL') {
      if (step % 4 === 0 || step % 8 === 6) this.playTablaBass(now, 0.09);
      if (step % 4 === 2 || step % 8 === 3 || step % 8 === 7) this.playTablaTreble(now, 0.055);
    } else {
      if (step % 8 === 0 || step % 8 === 3) this.playTablaBass(now, 0.06);
      if (step % 8 === 2 || step % 8 === 6) this.playTablaTreble(now, 0.035);
    }

    // 2. Melodic Raga Pluck (Raga Bhupali / Mohanam pentatonic: Sa Re Ga Pa Dha Sa')
    const ragaBhupali = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const ragaMohanam = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];
    const scale = this.theme === 'CARNATIC_VEENA' ? ragaMohanam : ragaBhupali;

    const melodyPattern: Record<number, number> =
      this.theme === 'FESTIVE_DHOL'
        ? { 0: 0, 2: 2, 4: 3, 6: 4, 8: 5, 10: 4, 12: 3, 14: 2 }
        : { 0: 0, 3: 2, 5: 3, 8: 5, 11: 4, 13: 3, 15: 1 };

    if (step in melodyPattern) {
      const noteFreq = scale[melodyPattern[step] % scale.length];
      this.playSitarPluck(now, noteFreq, 0.045);
    }
  }

  private playSitarPluck(time: number, freq: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    // Subtle meend (microtonal slide) authentic to Sitar/Veena
    osc.frequency.exponentialRampToValueAtTime(freq * 1.012, time + 0.09);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.22);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 2.4, time);
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.58);
  }

  private playTablaBass(time: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(68, time + 0.14);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playTablaTreble(time: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(410, time);
    osc.frequency.exponentialRampToValueAtTime(295, time + 0.06);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.09);
  }

  // --- Gameplay SFX ---

  public playSelectNode() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTablaTreble(now, 0.09);
  }

  public playDispatch() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playCapture(isPlayerCapture: boolean) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (isPlayerCapture) {
      this.playTablaBass(now, 0.13);
      this.playSitarPluck(now, 523.25, 0.09);
      this.playSitarPluck(now + 0.07, 659.25, 0.09);
    } else {
      this.playTablaBass(now, 0.09);
    }
  }

  public playTurretShot() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.055);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playAbility() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((freq, i) => {
      this.playSitarPluck(now + i * 0.055, freq, 0.085);
    });
  }

  public playVictory() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Festive celebratory ascending Bhupali fanfare
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
    notes.forEach((f, idx) => {
      this.playSitarPluck(now + idx * 0.09, f, 0.11);
    });
    this.playTablaBass(now, 0.15);
    this.playTablaBass(now + 0.18, 0.15);
  }

  public playDefeat() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 293.66, 261.63, 196.0].forEach((f, idx) => {
      this.playSitarPluck(now + idx * 0.12, f, 0.085);
    });
  }

  public playWheelTick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  public playJackpot() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, idx) => {
      this.playSitarPluck(now + idx * 0.065, f, 0.11);
    });
  }
}

export const indianAudio = new IndianAudioEngine();

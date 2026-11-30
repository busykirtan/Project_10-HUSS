/**
 * HUSS Auditory Notification & Sound Engine
 * Provides vocal motivators ("Huss! Huss! Huss! Hydrate!"), rest timer audio beeps,
 * and PR celebration fanfares.
 */

import { HydrationEngine } from '../hydration/hydrationEngine.ts';
import type { ToneMode } from '../types/index.ts';

const isWeb = typeof window !== 'undefined';

export class AudioEngine {
  private static isMuted: boolean = false;

  public static readonly ASSET_FILES = {
    hussHydrateShoutout: './assets/sounds/huss_hydrate_shoutout.wav',
    restTimerBeep: './assets/sounds/rest_timer_beep.wav',
    prFanfare: './assets/sounds/pr_fanfare.wav'
  };

  public static setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  /**
   * Plays the signature high-energy vocal reminder: "Huss! Huss! Huss! Hydrate!"
   */
  public static playVocalShoutout(athleteName: string = 'Athlete', tone: ToneMode = 'coach'): string {
    const phrase = HydrationEngine.getVocalReminderPhrase(athleteName, tone);

    if (this.isMuted) return phrase;

    if (isWeb && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(phrase);
        utterance.rate = tone === 'drill_sergeant' ? 1.25 : tone === 'minimalist' ? 0.95 : 1.1;
        utterance.pitch = tone === 'drill_sergeant' ? 1.3 : 1.05;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('[AudioEngine] Web SpeechSynthesis error:', err);
      }
    } else {
      console.log(`[AudioEngine] 🔊 Playing Native Audio at Phone Volume: "${phrase}"`);
    }

    return phrase;
  }

  /**
   * Rest timer countdown sound (3, 2, 1, GO)
   */
  public static playRestCountdownBeep(secondsRemaining: number): void {
    if (this.isMuted) return;

    if (isWeb) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          if (secondsRemaining === 0) {
            // High GO tone (880 Hz A5)
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.4);
          } else {
            // Warning tick (440 Hz A4)
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.15);
          }
        }
      } catch (e) {
        // Fallback silent
      }
    } else {
      console.log(`[AudioEngine] ⏱️ Countdown Beep: ${secondsRemaining}s`);
    }
  }

  /**
   * PR Fanfare chime
   */
  public static playPrFanfare(): void {
    if (this.isMuted) return;

    if (isWeb) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
            gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
            osc.start(ctx.currentTime + i * 0.1);
            osc.stop(ctx.currentTime + i * 0.1 + 0.3);
          });
        }
      } catch (e) {
        // Fallback silent
      }
    } else {
      console.log('[AudioEngine] 🏆 Playing PR Fanfare sound');
    }
  }
}

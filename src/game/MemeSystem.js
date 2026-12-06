import { MEME_CARDS } from './constants.js';

/**
 * Manages face-based meme reactions with cooldowns so overlays remain funny
 * without spamming or obscuring gameplay.
 */
export class MemeSystem {
  constructor(onMemeChange) {
    this.onMemeChange = onMemeChange;
    this.activeMeme = null;
    this.exiting = false;
    this.hideTimer = null;
    this.exitTimer = null;
    this.lastTriggerAt = -Infinity;
    this.cooldownMs = 4200;
    this.seenThisRun = new Set();
  }

  reset() {
    this._clearTimers();
    this.activeMeme = null;
    this.exiting = false;
    this.lastTriggerAt = -Infinity;
    this.seenThisRun.clear();
    this.onMemeChange?.(null);
  }

  trigger(memeId, { force = false, durationMs = 2300 } = {}) {
    const now = performance.now();
    if (!force && now - this.lastTriggerAt < this.cooldownMs) {
      return null;
    }

    const meme = MEME_CARDS.find((m) => m.id === memeId);
    if (!meme) return null;

    this._clearTimers();
    this.lastTriggerAt = now;
    this.seenThisRun.add(meme.id);
    this.activeMeme = { ...meme, triggerKey: now };
    this.exiting = false;
    this.onMemeChange?.({ meme: this.activeMeme, exiting: false });

    this.hideTimer = setTimeout(() => {
      this.exiting = true;
      this.onMemeChange?.({ meme: this.activeMeme, exiting: true });
      this.exitTimer = setTimeout(() => {
        this.activeMeme = null;
        this.exiting = false;
        this.onMemeChange?.(null);
      }, 220);
    }, durationMs);

    return meme;
  }

  getSeenIds() {
    return Array.from(this.seenThisRun);
  }

  _clearTimers() {
    if (this.hideTimer) clearTimeout(this.hideTimer);
    if (this.exitTimer) clearTimeout(this.exitTimer);
    this.hideTimer = null;
    this.exitTimer = null;
  }

  dispose() {
    this._clearTimers();
  }
}

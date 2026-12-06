import { POWER_UPS } from './constants.js';

/**
 * Tracks active power-up timers, balance rules, and gameplay modifiers.
 */
export class PowerUpSystem {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.active = new Map(); // id -> { def, remaining, duration }
  }

  reset() {
    this.active.clear();
    this._emit();
  }

  activate(id) {
    const def = POWER_UPS.find((p) => p.id === id);
    if (!def) return null;

    // Refresh duration if already active
    this.active.set(id, {
      def,
      remaining: def.duration,
      duration: def.duration
    });
    this._emit();
    return def;
  }

  consumeShield() {
    if (!this.active.has('meme_shield')) return false;
    this.active.delete('meme_shield');
    this._emit();
    return true;
  }

  has(id) {
    return this.active.has(id);
  }

  isInvincible() {
    return this.active.has('single_pasanga') || this.active.has('auto_escape');
  }

  isProtectedFromObstacles() {
    return this.isInvincible() || this.active.has('amma_call');
  }

  getSpeedMultiplier() {
    let mult = 1;
    if (this.active.has('amma_call')) mult *= 1.38;
    if (this.active.has('auto_escape')) mult *= 1.25;
    return mult;
  }

  getScoreMultiplier() {
    let mult = 1;
    if (this.active.has('amma_call')) mult *= 2;
    if (this.active.has('single_pasanga')) mult *= 2;
    return mult;
  }

  hasCoinMagnet() {
    return this.active.has('auto_escape') || this.active.has('single_pasanga');
  }

  areChasersDistracted() {
    return this.active.has('best_friend') || this.active.has('fake_wedding');
  }

  update(dt) {
    if (this.active.size === 0) return;
    let changed = false;
    for (const [id, entry] of this.active.entries()) {
      entry.remaining -= dt;
      if (entry.remaining <= 0) {
        this.active.delete(id);
      }
      changed = true;
    }
    if (changed) this._emit();
  }

  getActiveList() {
    return Array.from(this.active.values()).map((entry) => ({
      id: entry.def.id,
      name: entry.def.shortLabel,
      emoji: entry.def.emoji,
      color: entry.def.color,
      remaining: Math.max(0, entry.remaining),
      duration: entry.duration,
      progress: Math.max(0, Math.min(1, entry.remaining / entry.duration))
    }));
  }

  _emit() {
    this.onUpdate?.(this.getActiveList());
  }
}

import { POWER_UPS } from './constants.js';

/**
 * Tracks active power-up timers, balance rules, and gameplay modifiers.
 */
export class PowerUpSystem {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.active = new Map(); // id -> { def, remaining, duration }
    this.graceTimer = 0; // Post-shield break invulnerability window
    this.weddingCoinAccum = 0;
  }

  reset() {
    this.active.clear();
    this.graceTimer = 0;
    this.weddingCoinAccum = 0;
    this._emit();
  }

  activate(id) {
    const def = POWER_UPS.find((p) => p.id === id);
    if (!def) return null;

    // Only one superpower active at a time so powers don't stack or clutter HUD
    this.active.clear();
    this.active.set(id, {
      def,
      remaining: def.duration,
      duration: def.duration
    });
    if (id === 'fake_wedding') {
      this.weddingCoinAccum = 0;
    }
    this._emit();
    return def;
  }

  consumeShield() {
    if (!this.active.has('meme_shield')) return false;
    this.active.delete('meme_shield');
    this.graceTimer = 1.25; // 1.25s post-shield grace so stacked obstacles don't chain-kill
    this._emit();
    return true;
  }

  has(id) {
    return this.active.has(id);
  }

  isInvincible() {
    return this.active.has('single_pasanga') || this.active.has('auto_escape') || this.graceTimer > 0;
  }

  isProtectedFromObstacles() {
    return this.isInvincible() || this.active.has('amma_call');
  }

  getSpeedMultiplier() {
    let mult = 1;
    if (this.active.has('amma_call')) mult *= 1.4;
    if (this.active.has('auto_escape')) mult *= 1.26;
    if (this.active.has('best_friend') && !this.active.has('amma_call')) mult *= 0.82; // Focus slow-mo!
    return mult;
  }

  getScoreMultiplier() {
    let mult = 1;
    if (this.active.has('amma_call')) mult *= 2;
    if (this.active.has('single_pasanga')) mult *= 2;
    return mult;
  }

  getJumpBoost() {
    return this.active.has('fake_wedding') ? 1.12 : 1;
  }

  hasCoinMagnet() {
    return this.active.has('auto_escape') || this.active.has('single_pasanga');
  }

  getMagnetRange() {
    if (this.active.has('auto_escape')) return 12; // 3-lane full magnet!
    if (this.active.has('single_pasanga')) return 6.5;
    return 0;
  }

  areChasersDistracted() {
    return this.active.has('best_friend') || this.active.has('fake_wedding');
  }

  update(dt) {
    if (this.graceTimer > 0) {
      this.graceTimer = Math.max(0, this.graceTimer - dt);
    }

    let weddingCoinsEarned = 0;
    if (this.active.has('fake_wedding')) {
      this.weddingCoinAccum += dt;
      while (this.weddingCoinAccum >= 0.65) {
        this.weddingCoinAccum -= 0.65;
        weddingCoinsEarned += 1;
      }
    }

    if (this.active.size > 0) {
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

    return { weddingCoinsEarned };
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

export class ScoreManager {
  constructor() {
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.lastZoneName = 'Metro City';
    this.nextEscapeMilestone = 115;
  }

  reset() {
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.lastZoneName = 'Metro City';
    this.nextEscapeMilestone = 115;
  }

  update(dt, speed, multiplier = 1) {
    const meters = speed * 0.55 * dt;
    this.distance += meters;
    this.score += meters * 10 * multiplier;
  }

  addCoin(multiplier = 1) {
    this.coins += 1;
    this.score += 15 * multiplier;
  }

  checkZoneMilestone(zoneName) {
    if (zoneName !== this.lastZoneName) {
      this.lastZoneName = zoneName;
      return true;
    }
    return false;
  }

  getSnapshot() {
    return {
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      coins: this.coins,
      zone: this.lastZoneName
    };
  }
}

const STORAGE_KEY = 'love_failure_escape_save_v1';

const DEFAULT_SAVE = {
  bestScore: 0,
  bestDistance: 0,
  totalCoins: 0,
  seenMemes: [],
  settings: {
    volume: 0.7,
    muted: false,
    quality: 'auto', // 'auto' | 'low' | 'high'
    selectedSkin: 'navy_classic'
  }
};

export class StorageManager {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SAVE,
        ...parsed,
        seenMemes: Array.isArray(parsed.seenMemes) ? parsed.seenMemes : [],
        settings: {
          ...DEFAULT_SAVE.settings,
          ...(parsed.settings || {})
        }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  static save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in private browsing modes
    }
  }

  static updateRunResult({ score, distance, coins, seenMemes }) {
    const data = this.load();
    if (score > data.bestScore) data.bestScore = Math.floor(score);
    if (distance > data.bestDistance) data.bestDistance = Math.floor(distance);
    data.totalCoins += Math.floor(coins);

    const memeSet = new Set(data.seenMemes);
    for (const m of seenMemes || []) memeSet.add(m);
    data.seenMemes = Array.from(memeSet);

    this.save(data);
    return data;
  }

  static updateSettings(partialSettings) {
    const data = this.load();
    data.settings = { ...data.settings, ...partialSettings };
    this.save(data);
    return data;
  }

  static reset() {
    const fresh = structuredClone(DEFAULT_SAVE);
    this.save(fresh);
    return fresh;
  }
}

/**
 * Procedural Web Audio API sound synthesizer + cooldown manager.
 * Zero external audio files required; unlocks cleanly on first user interaction.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.7;
    this.muted = false;
    this.lastPlayed = new Map();
    this.cachedFemaleVoice = null;
    this.rizwanAudioBytes = null;
    this.rizwanBuffer = null;
    this.activeVoiceSource = null;
    this.activeFallbackAudio = null;
    this._preloadVoices();
    this._preloadRizwanAudio();
  }

  async _preloadRizwanAudio() {
    try {
      const res = await fetch('/assets/audio/rizwan-reply.mp3');
      if (!res.ok) return;
      this.rizwanAudioBytes = await res.arrayBuffer();
      if (this.ctx && !this.rizwanBuffer) {
        this.rizwanBuffer = await this.ctx.decodeAudioData(this.rizwanAudioBytes.slice(0));
      }
    } catch {
      // Ignore fetch errors in non-browser/test environments
    }
  }

  _preloadVoices() {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const pickFemale = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        if (!voices.length) return;

        // Score voices: prefer Natural/Neural/Google female voices (especially en-IN) for realistic human tone
        const isMale = (v) => /\b(david|mark|ravi|prabhat|george|daniel|ryan|guy|alex|andrew|brian|christopher|eric|male)\b/i.test(v.name);
        const isFemale = (v) => /\b(neerja|heera|priya|aditi|kavya|aria|jenny|ava|emma|samantha|victoria|zira|hazel|susan|karen|veena|raveena|tessa|female)\b/i.test(v.name);
        const isNatural = (v) => /natural|online|neural|google/i.test(v.name);

        const scored = voices
          .filter((v) => /^en/i.test(v.lang))
          .map((v) => {
            let score = 0;
            if (isFemale(v)) score += 50;
            if (!isMale(v)) score += 20;
            if (isNatural(v)) score += 35;
            if (/en-IN/i.test(v.lang)) score += 25;
            if (isMale(v)) score -= 80;
            return { v, score };
          })
          .sort((a, b) => b.score - a.score);

        this.cachedFemaleVoice = scored[0]?.v || voices[0];
      };
      pickFemale();
      window.speechSynthesis.addEventListener?.('voiceschanged', pickFemale);
    } catch {
      // Ignore if speechSynthesis events are unsupported
    }
  }

  configure({ volume, muted }) {
    if (typeof volume === 'number') this.volume = Math.max(0, Math.min(1, volume));
    if (typeof muted === 'boolean') this.muted = muted;
    this._syncGain();
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this._syncGain();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && this.rizwanAudioBytes && !this.rizwanBuffer) {
      this.ctx
        .decodeAudioData(this.rizwanAudioBytes.slice(0))
        .then((buf) => {
          this.rizwanBuffer = buf;
        })
        .catch(() => {});
    }
  }

  _syncGain() {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime);
    }
    if (this.muted) {
      this.stopSpeech();
    }
  }

  stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {}
      this.activeVoiceSource = null;
    }
    if (this.activeFallbackAudio) {
      try {
        this.activeFallbackAudio.pause();
        this.activeFallbackAudio.currentTime = 0;
      } catch {}
      this.activeFallbackAudio = null;
    }
  }

  speak(text, { pitch = 1.15, rate = 1.02, interrupt = false, onEnd = null } = {}) {
    if (this.muted) {
      onEnd?.();
      return;
    }
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onEnd?.();
        return;
      }
      const synth = window.speechSynthesis;
      if (interrupt) synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.volume = Math.max(0, Math.min(1, this.volume));
      utter.pitch = pitch;
      utter.rate = rate;

      if (!this.cachedFemaleVoice) {
        this._preloadVoices();
      }
      if (this.cachedFemaleVoice) {
        utter.voice = this.cachedFemaleVoice;
        utter.lang = this.cachedFemaleVoice.lang || 'en-IN';
        const isKnownMale = /\b(david|mark|ravi|prabhat|george|daniel|ryan|guy|alex|male)\b/i.test(
          this.cachedFemaleVoice.name
        );
        // Keep female voices at natural human inflection (1.12-1.22); gently lift only if fallback is male
        if (isKnownMale) utter.pitch = 1.48;
      }

      if (onEnd) {
        let fired = false;
        const done = () => {
          if (fired) return;
          fired = true;
          onEnd();
        };
        utter.onend = done;
        utter.onerror = done;
      }

      synth.speak(utter);
    } catch {
      onEnd?.();
    }
  }

  /**
   * Plays Rizwan's uploaded audio clip with an amplified GainNode + broadcast limiter
   * so it comes through extra loud and clear right after the girls' callout.
   */
  async playRizwanReply(gainBoost = 3.2) {
    if (this.muted) return;
    this.unlock();

    try {
      if (this.ctx) {
        if (!this.rizwanBuffer) {
          if (!this.rizwanAudioBytes) {
            const res = await fetch('/assets/audio/rizwan-reply.mp3');
            if (res.ok) this.rizwanAudioBytes = await res.arrayBuffer();
          }
          if (this.rizwanAudioBytes) {
            this.rizwanBuffer = await this.ctx.decodeAudioData(this.rizwanAudioBytes.slice(0));
          }
        }

        if (this.rizwanBuffer) {
          if (this.activeVoiceSource) {
            try {
              this.activeVoiceSource.stop();
            } catch {}
          }
          const src = this.ctx.createBufferSource();
          src.buffer = this.rizwanBuffer;

          // Boost volume aggressively (gainBoost = 3.2x) through a soft compressor limiter to prevent harsh clipping
          const boostGain = this.ctx.createGain();
          boostGain.gain.setValueAtTime(Math.max(0.1, this.volume) * gainBoost, this.ctx.currentTime);

          const limiter = this.ctx.createDynamicsCompressor();
          limiter.threshold.setValueAtTime(-6, this.ctx.currentTime);
          limiter.knee.setValueAtTime(12, this.ctx.currentTime);
          limiter.ratio.setValueAtTime(12, this.ctx.currentTime);
          limiter.attack.setValueAtTime(0.003, this.ctx.currentTime);
          limiter.release.setValueAtTime(0.15, this.ctx.currentTime);

          src.connect(boostGain);
          boostGain.connect(limiter);
          limiter.connect(this.ctx.destination);
          src.onended = () => {
            if (this.activeVoiceSource === src) this.activeVoiceSource = null;
          };
          this.activeVoiceSource = src;
          src.start(0);
          return;
        }
      }
    } catch {
      // Fall back to HTML5 Audio element below
    }

    try {
      const audioEl = new Audio('/assets/audio/rizwan-reply.mp3');
      audioEl.volume = 1.0;
      this.activeFallbackAudio = audioEl;
      audioEl.play().catch(() => {});
    } catch {}
  }

  playIntroCallout(phrase = 'Rizwan! Hey Rizwan!', pitch = 1.15, onEnd = null) {
    this.unlock();
    this.speak(phrase, { pitch, rate: 1.02, interrupt: true, onEnd });
  }

  _canPlay(key, cooldownMs = 60) {
    const now = performance.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  _tone({ freq, endFreq, duration = 0.14, type = 'sine', gain = 0.2, delay = 0 }) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') return;

    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playClick() {
    this.unlock();
    if (!this._canPlay('click', 50)) return;
    this._tone({ freq: 540, endFreq: 720, duration: 0.07, type: 'triangle', gain: 0.14 });
  }

  playLane() {
    if (!this._canPlay('lane', 60)) return;
    this._tone({ freq: 300, endFreq: 430, duration: 0.08, type: 'sine', gain: 0.1 });
  }

  playJump() {
    if (!this._canPlay('jump', 90)) return;
    this._tone({ freq: 240, endFreq: 560, duration: 0.16, type: 'triangle', gain: 0.18 });
  }

  playSlide() {
    if (!this._canPlay('slide', 90)) return;
    this._tone({ freq: 380, endFreq: 130, duration: 0.16, type: 'sawtooth', gain: 0.1 });
  }

  playCoin() {
    if (!this._canPlay('coin', 45)) return;
    this._tone({ freq: 980, endFreq: 1318, duration: 0.09, type: 'sine', gain: 0.12 });
    this._tone({ freq: 1318, endFreq: 1568, duration: 0.1, type: 'sine', gain: 0.1, delay: 0.05 });
  }

  playPowerUp() {
    if (!this._canPlay('powerup', 250)) return;
    [523, 659, 784, 1046].forEach((f, idx) => {
      this._tone({ freq: f, duration: 0.12, type: 'triangle', gain: 0.16, delay: idx * 0.055 });
    });
  }

  playMemePop() {
    if (!this._canPlay('meme', 1200)) return;
    this._tone({ freq: 420, endFreq: 860, duration: 0.11, type: 'square', gain: 0.08 });
    this._tone({ freq: 720, endFreq: 960, duration: 0.12, type: 'triangle', gain: 0.11, delay: 0.08 });
  }

  playShieldBreak() {
    if (!this._canPlay('shield', 250)) return;
    this._tone({ freq: 620, endFreq: 180, duration: 0.25, type: 'sawtooth', gain: 0.2 });
    this._tone({ freq: 440, endFreq: 880, duration: 0.18, type: 'triangle', gain: 0.16, delay: 0.08 });
  }

  playHorn() {
    if (!this._canPlay('horn', 700)) return;
    this._tone({ freq: 370, endFreq: 350, duration: 0.15, type: 'sawtooth', gain: 0.09 });
    this._tone({ freq: 465, endFreq: 455, duration: 0.16, type: 'sawtooth', gain: 0.08, delay: 0.17 });
  }

  playCrash() {
    if (!this._canPlay('crash', 300)) return;
    this._tone({ freq: 180, endFreq: 45, duration: 0.38, type: 'sawtooth', gain: 0.26 });
    this._tone({ freq: 110, endFreq: 38, duration: 0.42, type: 'square', gain: 0.18, delay: 0.04 });
  }

  dispose() {
    this.stopSpeech();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
  }
}

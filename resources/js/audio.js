/**
 * Manajer Audio Dento: Backsound musik ceria (Web Audio API) + efek suara tombol & interaksi.
 * 100% lokal tanpa dependensi file MP3 eksternal, ramah kebijakan autoplay browser.
 */
class SoundManager {
  constructor() {
    this.muted = localStorage.getItem('dento_muted') === '1';
    this.bgmEnabled = localStorage.getItem('dento_bgm') !== '0';
    this.hasUserInteracted = false;
    this.ctx = null;
    this.bgmTimer = null;
    this.bgmPlaying = false;
    this.bgmDucked = false;
    this.bgmStep = 0;

    // Melodi marimba/music-box ceria bernada C Mayor (ramah anak, tempo ~112 BPM)
    this.melody = [
      523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 0,
      587.33, 659.25, 783.99, 587.33, 659.25, 523.25, 523.25, 0,
      523.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 587.33,
      659.25, 783.99, 659.25, 587.33, 523.25, 0, 523.25, 0,
    ];
    this.bass = [
      261.63, 0, 329.63, 0, 349.23, 0, 329.63, 0,
      293.66, 0, 392.00, 0, 261.63, 0, 261.63, 0,
      261.63, 0, 329.63, 0, 349.23, 0, 329.63, 0,
      293.66, 0, 392.00, 0, 261.63, 0, 0, 0,
    ];

    const unlock = () => {
      this.hasUserInteracted = true;
      this.ensureContext();
      if (!this.muted && this.bgmEnabled && !this.bgmDucked) {
        this.startBgm();
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    // Efek suara tombol global otomatis untuk semua tombol yang bisa diklik
    document.addEventListener('pointerdown', (ev) => {
      const btn = ev.target?.closest?.('button, [role="button"], .dock-btn');
      if (!btn || btn.disabled || btn.dataset.noSfx === 'true') return;
      this.hasUserInteracted = true;
      this.ensureContext();
      if (btn.id === 'btn-toggle-sound' || btn.id === 'btn-toggle-bgm') return;
      this.playEffect('click');
    }, { passive: true });

    // Pause BGM otomatis saat tab disembunyikan
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseBgmInternal();
      } else if (this.hasUserInteracted && !this.muted && this.bgmEnabled && !this.bgmDucked) {
        this.startBgm();
      }
    });
  }

  ensureContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (e) {
      return null;
    }
  }

  isMuted() {
    return this.muted;
  }

  isBgmEnabled() {
    return this.bgmEnabled && !this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('dento_muted', this.muted ? '1' : '0');
    if (this.muted) {
      this.pauseBgmInternal();
    } else {
      this.hasUserInteracted = true;
      this.ensureContext();
      this.playEffect('pop');
      if (this.bgmEnabled && !this.bgmDucked) {
        this.startBgm();
      }
    }
    return this.muted;
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    localStorage.setItem('dento_bgm', this.bgmEnabled ? '1' : '0');
    if (this.bgmEnabled) {
      if (this.muted) {
        this.muted = false;
        localStorage.setItem('dento_muted', '0');
      }
      this.hasUserInteracted = true;
      this.ensureContext();
      this.playEffect('pop');
      if (!this.bgmDucked) {
        this.startBgm();
      }
    } else {
      this.pauseBgmInternal();
      this.playEffect('click');
    }
    return this.isBgmEnabled();
  }

  setBgmDucked(ducked) {
    this.bgmDucked = !!ducked;
    if (this.bgmDucked) {
      this.pauseBgmInternal();
    } else if (this.hasUserInteracted && !this.muted && this.bgmEnabled) {
      this.startBgm();
    }
  }

  startBgm() {
    if (this.bgmPlaying || this.muted || !this.bgmEnabled || this.bgmDucked || document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.bgmPlaying = true;
    const stepMs = 268; // ~112 BPM eighth-note groove

    const playNote = (freq, duration, volume, type = 'triangle') => {
      if (!freq || !this.ctx || this.muted || !this.bgmEnabled) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {}
    };

    const tick = () => {
      if (!this.bgmPlaying || this.muted || !this.bgmEnabled || this.bgmDucked || document.hidden) {
        this.pauseBgmInternal();
        return;
      }
      const idx = this.bgmStep % this.melody.length;
      const mFreq = this.melody[idx];
      const bFreq = this.bass[idx];
      if (mFreq) playNote(mFreq, 0.24, 0.036, 'sine');
      if (bFreq) playNote(bFreq, 0.34, 0.022, 'triangle');
      this.bgmStep++;
    };

    tick();
    this.bgmTimer = setInterval(tick, stepMs);
  }

  pauseBgmInternal() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  play(name) {
    this.playEffect(name);
  }

  playEffect(name) {
    if (this.muted || !this.hasUserInteracted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      const tone = (freqStart, freqEnd, dur, vol = 0.09, type = 'sine', delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now + delay);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + delay + dur);
        }
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      if (name === 'click') {
        // Suara klik tombol taktil lembut & renyah
        tone(560, 740, 0.055, 0.075, 'sine');
      } else if (name === 'pop') {
        // Suara gelembung meletus / jawaban
        tone(440, 920, 0.095, 0.11, 'sine');
      } else if (name === 'coin') {
        // Denting koin dua nada
        tone(987.77, 987.77, 0.09, 0.09, 'triangle', 0);
        tone(1318.51, 1318.51, 0.18, 0.1, 'triangle', 0.07);
      } else if (name === 'jump') {
        // Pantulan ceria
        tone(330, 680, 0.14, 0.09, 'sine', 0);
      } else if (name === 'sparkle') {
        // Gemerlap lucu saat maskot diklik
        tone(783.99, 1046.5, 0.08, 0.07, 'sine', 0);
        tone(1046.5, 1318.5, 0.11, 0.07, 'sine', 0.06);
      } else if (name === 'levelUp') {
        // Fanfare naik level / selesai jurnal
        tone(523.25, 523.25, 0.1, 0.09, 'triangle', 0);
        tone(659.25, 659.25, 0.1, 0.09, 'triangle', 0.08);
        tone(783.99, 783.99, 0.1, 0.09, 'triangle', 0.16);
        tone(1046.5, 1046.5, 0.24, 0.11, 'triangle', 0.24);
      }
    } catch (e) {
      // Abaikan jika Web Audio diblokir
    }
  }
}

export const sound = new SoundManager();

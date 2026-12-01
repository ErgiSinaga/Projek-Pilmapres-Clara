/**
 * Manajer Audio Toothy Tooth Buddy:
 * - Backsound MP3 terlampir (/audio/bgm.mp3) yang diputar halus & looping otomatis
 * - Efek suara tombol & interaksi (Web Audio API 1 shared context, instan & ringan)
 */
class SoundManager {
  constructor() {
    this.muted = localStorage.getItem('dento_muted') === '1';
    this.bgmEnabled = localStorage.getItem('dento_bgm') !== '0';
    this.hasUserInteracted = false;
    this.ctx = null;
    this.bgmAudio = null;
    this.bgmDucked = false;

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

    // Jeda BGM otomatis saat tab browser disembunyikan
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

  ensureBgmAudio() {
    if (!this.bgmAudio) {
      const audio = new Audio('/audio/bgm.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.28;
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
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
    if (this.muted || !this.bgmEnabled || this.bgmDucked || document.hidden) return;
    try {
      const audio = this.ensureBgmAudio();
      if (audio.paused) {
        audio.play().catch(() => {});
      }
    } catch (e) {}
  }

  pauseBgmInternal() {
    try {
      if (this.bgmAudio && !this.bgmAudio.paused) {
        this.bgmAudio.pause();
      }
    } catch (e) {}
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
        tone(560, 740, 0.055, 0.075, 'sine');
      } else if (name === 'pop') {
        tone(440, 920, 0.095, 0.11, 'sine');
      } else if (name === 'scrub') {
        tone(680, 960, 0.05, 0.055, 'triangle');
      } else if (name === 'splash') {
        tone(380, 820, 0.09, 0.08, 'sine', 0);
        tone(620, 1180, 0.11, 0.07, 'sine', 0.05);
      } else if (name === 'coin') {
        tone(987.77, 987.77, 0.09, 0.09, 'triangle', 0);
        tone(1318.51, 1318.51, 0.18, 0.1, 'triangle', 0.07);
      } else if (name === 'jump') {
        tone(330, 680, 0.14, 0.09, 'sine', 0);
      } else if (name === 'sparkle') {
        tone(783.99, 1046.5, 0.08, 0.07, 'sine', 0);
        tone(1046.5, 1318.5, 0.11, 0.07, 'sine', 0.06);
      } else if (name === 'buddyGiggle') {
        // Suara tawa kecil lucu "hi-hi-hii!" saat Toothy disentuh
        tone(680, 920, 0.08, 0.11, 'sine', 0);
        tone(760, 1040, 0.08, 0.11, 'sine', 0.09);
        tone(840, 1240, 0.14, 0.12, 'sine', 0.18);
        tone(1240, 1480, 0.12, 0.06, 'triangle', 0.2);
      } else if (name === 'buddyHello') {
        // Suara sapaan ceria "Ha-lo!" dua nada hangat
        tone(523.25, 659.25, 0.11, 0.11, 'sine', 0);
        tone(783.99, 1046.5, 0.18, 0.12, 'sine', 0.11);
        tone(1046.5, 1318.5, 0.14, 0.06, 'triangle', 0.13);
      } else if (name === 'buddyCheer') {
        // Suara sorak gembira "Yeay!"
        tone(587.33, 880, 0.09, 0.1, 'triangle', 0);
        tone(880, 1174.66, 0.14, 0.12, 'sine', 0.08);
        tone(1174.66, 1567.98, 0.18, 0.1, 'sine', 0.17);
      } else if (name === 'buddyTickle') {
        // Suara geli gelembung ceria
        tone(620, 880, 0.06, 0.1, 'sine', 0);
        tone(900, 680, 0.06, 0.09, 'sine', 0.065);
        tone(740, 1180, 0.12, 0.11, 'sine', 0.13);
      } else if (name === 'levelUp') {
        tone(523.25, 523.25, 0.1, 0.09, 'triangle', 0);
        tone(659.25, 659.25, 0.1, 0.09, 'triangle', 0.08);
        tone(783.99, 783.99, 0.1, 0.09, 'triangle', 0.16);
        tone(1046.5, 1046.5, 0.24, 0.11, 'triangle', 0.24);
      }
    } catch (e) {}
  }

  /**
   * Memainkan suara interaksi karakter Toothy Tooth Buddy secara acak (plus suara TTS Indonesia jika tersedia di OS).
   */
  playBuddyInteract(spokenPhrase = '') {
    this.hasUserInteracted = true;
    if (this.muted) return;
    const sounds = ['buddyGiggle', 'buddyHello', 'buddyCheer', 'buddyTickle'];
    const pick = sounds[Math.floor(Math.random() * sounds.length)];
    this.playEffect(pick);

    // Jika OS memiliki suara native bahasa Indonesia (id-ID), bacakan kalimat sapaan dengan nada ceria
    if (spokenPhrase && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const voices = window.speechSynthesis.getVoices() || [];
        const idVoice = voices.find(v => (v.lang || '').toLowerCase().startsWith('id'));
        if (idVoice) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(spokenPhrase);
          utter.voice = idVoice;
          utter.lang = idVoice.lang;
          utter.pitch = 1.45;
          utter.rate = 1.08;
          utter.volume = 0.85;
          window.speechSynthesis.speak(utter);
        }
      } catch (e) {}
    }
  }
}

export const sound = new SoundManager();

import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { sound } from '../audio.js';

const DEFAULT_VIDEO = {
  id: 'video-1',
  urutan: 1,
  tipe: 'inti',
  judul: 'Super Denis: Superhero SIAGA Lawan Karies!',
  deskripsi: 'Video animasi seru kesehatan gigi: kenali cara kuman dan asam menyebabkan gigi berlubang (karies), serta jurus jitu merawat gigi tetap kuat dan sehat!',
  tp: 'TP1–TP5',
  durasi_detik: 238,
  file_exists: true,
  file_url: '/stream/videos/edukasi_gigi.mp4',
  poster_url: '/media/videos/edukasi_gigi.png',
  unlocked: true,
  is_completed: false,
  has_reward: false,
  detik_ditonton: 0,
  tantangan: [],
};

function formatTime(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export async function createVideosScreen(container, router, params = new URLSearchParams()) {
  const getParam = (key, fallback = null) => {
    if (params && typeof params.get === 'function') {
      return params.get(key) || fallback;
    }
    return (params && params[key]) || fallback;
  };

  const sumber = getParam('src', 'kelas');
  const backRoute = getParam('back', 'home');
  const isFromGame = backRoute && backRoute.startsWith('game/');
  const backLabel = isFromGame
    ? '&larr; Kembali ke Permainan'
    : (sumber === 'pasca_pretest' ? '&larr; Masuk Rumah Toothy' : '&larr; Rumah Toothy Tooth Buddy');

  // Pastikan BGM langsung diredam sebelum video mulai berputar
  sound.setBgmDucked(true);

  let video = { ...DEFAULT_VIDEO };
  let mascotInstance = null;
  let lastSavedSecond = 0;
  let maxWatchedSeconds = 0;
  let completing = false;
  let destroyed = false;
  let rafId = null;

  // Inject gaya animasi player satu kali
  if (!document.getElementById('video-cinema-style')) {
    const st = document.createElement('style');
    st.id = 'video-cinema-style';
    st.textContent = `
      @keyframes vspin { to { transform: rotate(360deg); } }
      @keyframes vpulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
      .video-cinema-card {
        max-width: 920px;
        width: 100%;
        background: #ffffff;
        padding: 24px 24px 28px;
        border-radius: 28px;
        box-shadow: 0 14px 36px rgba(37, 67, 92, 0.11);
        border: 2.5px solid #CBE8F7;
        border-bottom: 6px solid #9BD2ED;
        box-sizing: border-box;
      }
      .video-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: #0B192C;
        overflow: hidden;
        cursor: pointer;
      }
      .video-stage video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        background: #0B192C;
      }
      .video-ctrl-btn {
        border: none;
        color: #ffffff;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease, background 0.14s ease;
        font-family: inherit;
      }
      .video-ctrl-btn:hover { transform: scale(1.06); }
      .video-ctrl-btn:active { transform: scale(0.95); }
      .unmute-pill {
        animation: vpulse 1.6s ease-in-out infinite;
      }
      @media (max-width: 640px) {
        .video-cinema-card { padding: 16px 14px 20px; border-radius: 20px; }
      }
    `;
    document.head.appendChild(st);
  }

  // Render player SECARA SINKRON agar user-gesture browser terjaga -> Auto-Play langsung dengan suara & 0 delay!
  container.innerHTML = `
    <div style="min-height: 100vh; background: linear-gradient(150deg, #E6F5FC 0%, #D9F0FB 50%, #E7F9F0 100%); padding: 20px 16px 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box;">
      <div class="video-cinema-card">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; border-bottom: 2px solid #F1F5F9; padding-bottom: 14px; margin-bottom: 18px;">
          <button id="btn-back-home" style="background: #F1F5F9; border: 1.5px solid #E2E8F0; border-radius: 12px; padding: 9px 16px; font-weight: 800; color: #334155; cursor: pointer; font-size: 14px;">
            ${backLabel}
          </button>

          <div style="text-align: center; flex: 1; min-width: 200px;">
            <div style="display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800; color: #0F766E; background: #CCFBF1; padding: 3px 10px; border-radius: 999px; margin-bottom: 4px;">
              🎬 VIDEO ANIMASI KESEHATAN GIGI
            </div>
            <h1 id="video-title" style="font-size: 20px; font-weight: 900; color: var(--color-title); margin: 0; line-height: 1.25;">
              ${video.judul}
            </h1>
          </div>

          <div id="video-mascot-box" style="width: 68px; height: 68px; flex-shrink: 0;"></div>
        </div>

        <!-- Bingkai Video Cinema -->
        <div id="player-shell" style="position: relative; background: #0B192C; border-radius: 20px; overflow: hidden; margin-bottom: 18px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.22);">
          <div class="video-stage" id="video-stage">
            <video
              id="player-video"
              autoplay
              playsinline
              preload="auto"
              poster="${video.poster_url}"
              controlslist="nodownload noplaybackrate"
              disablepictureinpicture
            >
              <source src="${video.file_url}" type="video/mp4">
            </video>

            <!-- Indikator Buffering Halus (Hanya muncul saat benar-benar buffering) -->
            <div id="video-buffering" style="display: none; position: absolute; inset: 0; background: rgba(11, 25, 44, 0.35); align-items: center; justify-content: center; pointer-events: none;">
              <div style="width: 48px; height: 48px; border: 4px solid rgba(255,255,255,0.3); border-top-color: #38BDF8; border-radius: 50%; animation: vspin 0.75s linear infinite;"></div>
            </div>

            <!-- Overlay Tombol Nyalakan Suara (Hanya jika browser memblokir autoplay bersuara saat reload langsung) -->
            <button id="btn-unmute-overlay" class="unmute-pill" style="display: none; position: absolute; top: 16px; right: 16px; z-index: 5; background: linear-gradient(135deg, #2563EB, #0284C7); color: #fff; border: 2px solid rgba(255,255,255,0.9); border-radius: 999px; padding: 10px 18px; font-size: 14px; font-weight: 800; cursor: pointer; box-shadow: 0 8px 20px rgba(2, 132, 199, 0.45);">
              🔊 Ketuk untuk Nyalakan Suara
            </button>

            <!-- Overlay Tombol Play Tengah (Hanya muncul saat dijeda manual) -->
            <div id="center-play-overlay" style="display: none; position: absolute; inset: 0; background: rgba(11, 25, 44, 0.28); align-items: center; justify-content: center; pointer-events: none;">
              <div style="width: 76px; height: 76px; border-radius: 50%; background: rgba(37, 99, 235, 0.92); border: 3px solid #ffffff; display: flex; align-items: center; justify-content: center; font-size: 32px; color: #ffffff; box-shadow: 0 10px 28px rgba(0,0,0,0.35); padding-left: 4px;">
                ▶
              </div>
            </div>
          </div>

          <!-- Bilah Kontrol Ramah Anak -->
          <div style="background: rgba(15, 23, 42, 0.96); padding: 12px 16px; display: flex; align-items: center; gap: 12px; color: #fff; flex-wrap: nowrap;">
            <button id="btn-play-pause" class="video-ctrl-btn" title="Putar / Jeda" style="width: 42px; height: 42px; border-radius: 50%; background: #2563EB; font-size: 17px; flex-shrink: 0;">
              ⏸️
            </button>

            <button id="btn-rewind" class="video-ctrl-btn" title="Mundur 10 detik" style="background: #334155; padding: 7px 11px; border-radius: 10px; font-size: 12px; font-weight: 800; flex-shrink: 0;">
              ⏪ -10d
            </button>

            <!-- Progress bar: bisa mundur ke bagian yang sudah ditonton, tidak bisa lompat maju melewati batas -->
            <div id="progress-track" title="Progres menonton" style="flex: 1; height: 12px; background: #334155; border-radius: 999px; overflow: hidden; position: relative; cursor: pointer;">
              <div id="progress-watched" style="position: absolute; inset: 0 auto 0 0; width: 0%; background: rgba(56, 189, 248, 0.28); pointer-events: none;"></div>
              <div id="progress-bar-fill" style="position: relative; width: 0%; height: 100%; background: linear-gradient(90deg, #38BDF8, #22D3EE); border-radius: 999px;"></div>
            </div>

            <div id="time-display" style="font-size: 12px; font-weight: 700; font-family: monospace; color: #E2E8F0; white-space: nowrap; flex-shrink: 0;">
              0:00 / ${formatTime(video.durasi_detik)}
            </div>

            <button id="btn-mute" class="video-ctrl-btn" title="Suara / Bisu" style="width: 38px; height: 38px; border-radius: 10px; background: #334155; font-size: 16px; flex-shrink: 0;">
              🔊
            </button>

            <button id="btn-fullscreen" class="video-ctrl-btn" title="Layar Penuh" style="width: 38px; height: 38px; border-radius: 10px; background: #334155; font-size: 16px; flex-shrink: 0;">
              ⛶
            </button>
          </div>
        </div>

        <!-- Deskripsi & Status Hadiah -->
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; background: #F8FCFF; border: 1.5px solid #D8EEF9; border-radius: 18px; padding: 14px 18px; margin-bottom: 16px;">
          <p id="video-desc" style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5; flex: 1; min-width: 240px;">
            ${video.deskripsi}
          </p>
          <div id="video-status-badge" style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; color: #92400E; background: #FEF3C7; border: 1.5px solid #FCD34D; padding: 6px 12px; border-radius: 12px; white-space: nowrap;">
            🎁 Tonton tuntas untuk buka Kuis (+15 Koin & +20 XP)
          </div>
        </div>

        <!-- Fallback jika file video gagal dimuat -->
        <div id="video-fallback-box" style="display: none; background: #EFF6FF; border: 2px solid #93C5FD; border-radius: 18px; padding: 18px; margin-bottom: 16px; text-align: center;">
          <p style="margin: 0 0 12px 0; font-size: 14px; font-weight: 700; color: #1E3A8A;">
            Video belum bisa diputar di perangkat ini? Kamu bisa menandai sudah menonton bersama guru.
          </p>
          <button id="btn-teacher-assisted" style="min-height: 46px; padding: 10px 22px; background: #10B981; color: #fff; border: none; border-radius: 12px; font-size: 15px; font-weight: 800; cursor: pointer;">
            ✅ Tandai Sudah Tonton Bersama Guru
          </button>
        </div>

        <!-- Kotak Selesai & Kuis Tantangan -->
        <div id="challenge-prompt-box" style="display: none; background: linear-gradient(180deg, #ECFDF5, #D1FAE5); border: 2.5px solid #10B981; border-radius: 20px; padding: 20px; text-align: center;">
          <h3 id="challenge-prompt-title" style="font-size: 20px; font-weight: 900; color: #065F46; margin: 0 0 6px 0;">
            🎉 Video Selesai Ditonton!
          </h3>
          <p id="challenge-prompt-desc" style="font-size: 15px; color: #047857; margin: 0 0 16px 0;">
            Ayo selesaikan kuis tantangan singkat untuk mendapatkan <strong>+15 Koin & +20 XP</strong>!
          </p>
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            <button id="btn-start-challenge" class="dento-btn-3d" style="min-height: 50px; padding: 12px 28px; background: linear-gradient(180deg, #10B981, #059669); --btn-lip: #047857; color: #fff; border-radius: 14px; font-size: 16px;">
              Buka Kuis Tantangan &rarr;
            </button>
            <button id="btn-go-next" style="min-height: 50px; padding: 12px 24px; background: #FFFFFF; color: #065F46; border: 2px solid #6EE7B7; border-radius: 14px; font-size: 15px; font-weight: 800; cursor: pointer;">
              ${isFromGame ? 'Kembali ke Permainan' : 'Masuk Rumah Toothy'} &rarr;
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Kuis Tantangan -->
      <div id="challenge-modal" style="display: none; position: fixed; inset: 0; z-index: 120; background: rgba(15,23,42,0.6); align-items: center; justify-content: center; padding: 16px;">
        <div style="background: #fff; border-radius: 24px; padding: 28px; max-width: 560px; width: 100%; max-height: 90vh; overflow-y: auto; text-align: left; box-shadow: 0 20px 48px rgba(0,0,0,0.28); border: 2px solid #CBE8F7;">
          <h2 id="challenge-modal-title" style="font-size: 21px; font-weight: 900; color: var(--color-title); margin: 0 0 6px 0;">
            Kuis Tantangan: ${video.judul}
          </h2>
          <p style="font-size: 14px; color: #64748B; margin: 0 0 16px 0;">
            Jawab pertanyaan singkat dari video Super Denis di bawah ini ya!
          </p>
          <div id="challenge-questions-list"></div>
          <div style="display: flex; gap: 12px; justify-content: flex-end; margin-top: 20px;">
            <button id="btn-close-modal" style="padding: 10px 18px; border-radius: 12px; background: #F1F5F9; border: none; font-weight: 700; color: #475569; cursor: pointer;">
              Tutup
            </button>
            <button id="btn-submit-challenge" style="padding: 12px 24px; border-radius: 12px; background: #2563EB; color: #fff; border: none; font-weight: 800; cursor: pointer;">
              Kirim Jawaban &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Render mini mascot
  const mascotBox = container.querySelector('#video-mascot-box');
  if (mascotBox) {
    mascotInstance = createMascot(mascotBox, { expression: 'senang', pose: 'sikat', kebersihan: 95 }, { size: 68, track: false });
  }

  const playerShell = container.querySelector('#player-shell');
  const videoStage = container.querySelector('#video-stage');
  const videoEl = container.querySelector('#player-video');
  const bufferingEl = container.querySelector('#video-buffering');
  const unmuteOverlay = container.querySelector('#btn-unmute-overlay');
  const centerPlayOverlay = container.querySelector('#center-play-overlay');
  const playPauseBtn = container.querySelector('#btn-play-pause');
  const rewindBtn = container.querySelector('#btn-rewind');
  const muteBtn = container.querySelector('#btn-mute');
  const fullscreenBtn = container.querySelector('#btn-fullscreen');
  const progressTrack = container.querySelector('#progress-track');
  const progressFill = container.querySelector('#progress-bar-fill');
  const progressWatched = container.querySelector('#progress-watched');
  const timeDisplay = container.querySelector('#time-display');
  const statusBadge = container.querySelector('#video-status-badge');
  const challengeBox = container.querySelector('#challenge-prompt-box');
  const challengeTitle = container.querySelector('#challenge-prompt-title');
  const challengeDesc = container.querySelector('#challenge-prompt-desc');
  const openChallengeBtn = container.querySelector('#btn-start-challenge');
  const fallbackBox = container.querySelector('#video-fallback-box');

  function getEffectiveDuration() {
    if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      return videoEl.duration;
    }
    return video.durasi_detik || 238;
  }

  function syncUiState() {
    if (!videoEl) return;
    const isPlaying = !videoEl.paused && !videoEl.ended;
    playPauseBtn.textContent = isPlaying ? '⏸️' : '▶️';
    muteBtn.textContent = videoEl.muted ? '🔇' : '🔊';
    centerPlayOverlay.style.display = videoEl.paused && !videoEl.ended ? 'flex' : 'none';
  }

  function updateProgressVisual() {
    if (destroyed || !videoEl) return;
    const cur = videoEl.currentTime || 0;
    const dur = getEffectiveDuration();
    if (cur > maxWatchedSeconds) {
      maxWatchedSeconds = cur;
    }

    const pct = Math.min(100, (cur / dur) * 100);
    const watchedPct = video.is_completed ? 100 : Math.min(100, (maxWatchedSeconds / dur) * 100);

    if (progressFill) progressFill.style.width = `${pct.toFixed(2)}%`;
    if (progressWatched) progressWatched.style.width = `${watchedPct.toFixed(2)}%`;
    if (timeDisplay) timeDisplay.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;

    if (!videoEl.paused && !videoEl.ended) {
      rafId = requestAnimationFrame(updateProgressVisual);
    }
  }

  function refreshCompletionBanner() {
    if (video.is_completed) {
      statusBadge.style.color = '#166534';
      statusBadge.style.background = '#DCFCE7';
      statusBadge.style.borderColor = '#86EFAC';
      statusBadge.textContent = video.has_reward
        ? '✅ Video & Kuis Tantangan Selesai!'
        : '✅ Video Selesai • Kuis Tantangan Terbuka!';

      challengeBox.style.display = 'block';
      if (video.has_reward) {
        challengeTitle.textContent = '🌟 Keren! Kamu Sudah Menyelesaikan Video & Kuis!';
        challengeDesc.innerHTML = 'Kamu tetap bisa menonton ulang animasi Super Denis kapan saja untuk mengingat cara merawat gigi.';
        openChallengeBtn.textContent = 'Ulangi Kuis Tantangan →';
      } else {
        challengeTitle.textContent = '🎉 Video Selesai Ditonton!';
        challengeDesc.innerHTML = 'Ayo selesaikan kuis tantangan singkat untuk mendapatkan <strong>+15 Koin & +20 XP</strong>!';
        openChallengeBtn.textContent = 'Buka Kuis Tantangan →';
      }
    }
  }

  async function markVideoComplete(extra = {}) {
    if (video.is_completed || completing) return;
    completing = true;
    try {
      const watchedSec = Math.ceil(Math.max(maxWatchedSeconds, videoEl?.currentTime || 0, lastSavedSecond));
      await api.post(`/api/videos/${video.id}/complete`, {
        sumber,
        detik: watchedSec,
        ...extra,
      });
      video.is_completed = true;
      refreshCompletionBanner();
      sound.playEffect('jump');
    } catch (e) {
      // Abaikan error sementara jika detik belum cukup
    } finally {
      completing = false;
    }
  }

  // Mulai Auto-Play SEGERA (tanpa menunggu fetch API!)
  async function startAutoPlay() {
    if (!videoEl || destroyed) return;
    videoEl.muted = false;
    videoEl.volume = 1.0;

    try {
      await videoEl.play();
      unmuteOverlay.style.display = 'none';
      syncUiState();
      rafId = requestAnimationFrame(updateProgressVisual);
    } catch (err) {
      // Jika browser memblokir autoplay bersuara (misal karena reload langsung tanpa klik),
      // langsung putar otomatis dalam mode muted + tampilkan tombol unmute 1-ketuk!
      try {
        videoEl.muted = true;
        await videoEl.play();
        unmuteOverlay.style.display = 'inline-flex';
        syncUiState();
        rafId = requestAnimationFrame(updateProgressVisual);
      } catch (e2) {
        syncUiState();
      }
    }
  }

  // Jalankan autoplay langsung pada frame ini!
  startAutoPlay();

  // Event lifecycle video
  videoEl.addEventListener('waiting', () => {
    if (!destroyed) bufferingEl.style.display = 'flex';
  });

  videoEl.addEventListener('playing', () => {
    if (destroyed) return;
    bufferingEl.style.display = 'none';
    syncUiState();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(updateProgressVisual);
  });

  videoEl.addEventListener('canplay', () => {
    if (!destroyed) bufferingEl.style.display = 'none';
  });

  videoEl.addEventListener('pause', () => {
    if (destroyed) return;
    bufferingEl.style.display = 'none';
    cancelAnimationFrame(rafId);
    syncUiState();
  });

  videoEl.addEventListener('loadedmetadata', () => {
    if (destroyed) return;
    updateProgressVisual();
  });

  videoEl.addEventListener('error', () => {
    if (destroyed) return;
    bufferingEl.style.display = 'none';
    fallbackBox.style.display = 'block';
  });

  // Cegah skip maju melewati bagian yang belum ditonton (kecuali sudah pernah selesai)
  videoEl.addEventListener('seeking', () => {
    if (!video.is_completed && videoEl.currentTime > maxWatchedSeconds + 1.5) {
      videoEl.currentTime = maxWatchedSeconds;
    }
  });

  videoEl.addEventListener('timeupdate', () => {
    if (destroyed) return;
    const cur = Math.floor(videoEl.currentTime || 0);
    const dur = Math.floor(getEffectiveDuration());
    const minRequired = Math.round((video.durasi_detik || dur) * 0.9);

    if (cur > maxWatchedSeconds) {
      maxWatchedSeconds = cur;
    }

    // Simpan progres setiap 5 detik ke server
    if (cur > 0 && cur >= lastSavedSecond + 5) {
      lastSavedSecond = cur;
      api.post(`/api/videos/${video.id}/progress`, { detik: cur, sumber }).catch(() => {});
    }

    if (cur >= minRequired && !video.is_completed) {
      markVideoComplete();
    }
  });

  videoEl.addEventListener('ended', () => {
    if (destroyed) return;
    cancelAnimationFrame(rafId);
    maxWatchedSeconds = getEffectiveDuration();
    updateProgressVisual();
    syncUiState();
    markVideoComplete({ detik: Math.ceil(video.durasi_detik || getEffectiveDuration()) });
  });

  // Klik tombol unmute overlay
  unmuteOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
    videoEl.muted = false;
    videoEl.volume = 1.0;
    unmuteOverlay.style.display = 'none';
    if (videoEl.paused) videoEl.play().catch(() => {});
    syncUiState();
  });

  // Klik area video untuk play/pause (atau unmute jika sedang muted-autoplay)
  videoStage.addEventListener('click', () => {
    if (unmuteOverlay.style.display !== 'none') {
      videoEl.muted = false;
      videoEl.volume = 1.0;
      unmuteOverlay.style.display = 'none';
      if (videoEl.paused) videoEl.play().catch(() => {});
      syncUiState();
      return;
    }
    if (videoEl.paused || videoEl.ended) {
      if (videoEl.ended) videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  });

  playPauseBtn.addEventListener('click', () => {
    if (videoEl.paused || videoEl.ended) {
      if (videoEl.ended) videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  });

  rewindBtn.addEventListener('click', () => {
    videoEl.currentTime = Math.max(0, (videoEl.currentTime || 0) - 10);
    updateProgressVisual();
  });

  muteBtn.addEventListener('click', () => {
    videoEl.muted = !videoEl.muted;
    if (!videoEl.muted) {
      unmuteOverlay.style.display = 'none';
    }
    syncUiState();
  });

  fullscreenBtn.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else if (playerShell.requestFullscreen) {
      playerShell.requestFullscreen().catch(() => {});
    } else if (videoEl.webkitEnterFullscreen) {
      videoEl.webkitEnterFullscreen();
    }
  });

  // Scrub mundur di progress bar (hanya boleh sampai batas yang sudah ditonton)
  progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const dur = getEffectiveDuration();
    const targetSec = ratio * dur;
    if (video.is_completed || targetSec <= maxWatchedSeconds) {
      videoEl.currentTime = targetSec;
      updateProgressVisual();
    }
  });

  container.querySelector('#btn-teacher-assisted')?.addEventListener('click', async () => {
    await markVideoComplete({ teacher_assisted: true });
    fallbackBox.style.display = 'none';
  });

  // Navigasi kembali
  const navigateBack = () => {
    router.navigate(backRoute || 'home');
  };
  container.querySelector('#btn-back-home')?.addEventListener('click', navigateBack);
  container.querySelector('#btn-go-next')?.addEventListener('click', navigateBack);

  // Modal Kuis Tantangan
  const challengeModal = container.querySelector('#challenge-modal');
  const closeChallengeBtn = container.querySelector('#btn-close-modal');
  const submitChallengeBtn = container.querySelector('#btn-submit-challenge');
  const challengeList = container.querySelector('#challenge-questions-list');
  let chosenAnswers = {};

  function renderChallengeQuestions() {
    chosenAnswers = {};
    const qs = video.tantangan || [];
    challengeList.innerHTML = qs.map((q, idx) => `
      <div style="background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 16px; padding: 16px; margin-bottom: 14px;">
        <div style="font-size: 15px; font-weight: 800; color: var(--color-navy); margin-bottom: 10px;">
          ${idx + 1}. ${q.pertanyaan}
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${q.opsi.map((opt, optIdx) => `
            <label style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; background: #fff; border: 1.5px solid #CBD5E1; cursor: pointer; font-size: 14px; font-weight: 600; color: #334155;">
              <input type="radio" name="q_${idx}" value="${optIdx}" style="accent-color: #2563EB; width: 18px; height: 18px; flex-shrink: 0;">
              <span>${opt}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');

    challengeList.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const qIdx = parseInt(e.target.name.replace('q_', ''), 10);
        chosenAnswers[qIdx] = parseInt(e.target.value, 10);
      });
    });
  }

  openChallengeBtn?.addEventListener('click', () => {
    videoEl.pause();
    challengeModal.style.display = 'flex';
    renderChallengeQuestions();
  });

  closeChallengeBtn?.addEventListener('click', () => {
    challengeModal.style.display = 'none';
  });

  submitChallengeBtn?.addEventListener('click', async () => {
    const qs = video.tantangan || [];
    if (Object.keys(chosenAnswers).length < qs.length) {
      alert('Jawab semua pertanyaan tantangan terlebih dahulu ya!');
      return;
    }

    submitChallengeBtn.disabled = true;
    try {
      const resp = await api.post(`/api/videos/${video.id}/challenge`, { answers: chosenAnswers });
      challengeModal.style.display = 'none';
      video.is_completed = true;
      video.has_reward = true;
      refreshCompletionBanner();
      sound.playEffect('levelUp');

      if (resp.reward_awarded) {
        alert(`🎉 Luar biasa! Tantangan selesai dengan skor ${resp.skor} dari ${resp.total}.\nHadiah: +${resp.koin_didapat} Koin, +${resp.xp_didapat} XP, +${resp.kebersihan_tambah}% Kebersihan!`);
      } else {
        alert(`🌟 Hebat! Skor latihanmu ${resp.skor} dari ${resp.total}. Kamu sudah pernah menerima hadiah koin untuk video ini.`);
      }
    } catch (err) {
      alert('Gagal mengirim jawaban: ' + (err.message || 'Error'));
    } finally {
      submitChallengeBtn.disabled = false;
    }
  });

  // Muat metadata terbaru & progres murid secara paralel di background (tidak menghalangi autoplay!)
  api.get('/api/videos').then((resp) => {
    if (destroyed) return;
    const list = resp.videos || [];
    if (list.length > 0) {
      const fetched = list[0];
      video = { ...video, ...fetched };
      lastSavedSecond = Math.max(lastSavedSecond, video.detik_ditonton || 0);
      maxWatchedSeconds = Math.max(maxWatchedSeconds, video.detik_ditonton || 0);

      const titleEl = container.querySelector('#video-title');
      const descEl = container.querySelector('#video-desc');
      const modalTitleEl = container.querySelector('#challenge-modal-title');
      if (titleEl && video.judul) titleEl.textContent = video.judul;
      if (descEl && video.deskripsi) descEl.textContent = video.deskripsi;
      if (modalTitleEl && video.judul) modalTitleEl.textContent = `Kuis Tantangan: ${video.judul}`;

      if (!video.file_exists) {
        fallbackBox.style.display = 'block';
      }

      refreshCompletionBanner();
      updateProgressVisual();
    }
  }).catch(() => {});

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      if (mascotInstance) mascotInstance.destroy();
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
    },
  };
}

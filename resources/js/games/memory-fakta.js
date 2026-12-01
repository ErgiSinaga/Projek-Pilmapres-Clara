import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { sound } from '../audio.js';
import { coinSvg, memoryCardSvg } from '../icons.js';

export async function createMemoryFaktaGame(container, router) {
  let sessionData = null;
  let mascotInstance = null;
  let cards = [];
  let flippedIndices = [];
  let matchedPairIds = new Set();
  let steps = 0;
  let isLocked = false;
  let totalPairs = 10;

  // Inject CSS 3D Card Flip (muter halus tanpa blink!)
  let style = document.getElementById('memory-fakta-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'memory-fakta-style';
    document.head.appendChild(style);
  }
  style.textContent = `
    .mc-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
      margin-bottom: 12px;
    }
    @media (max-width: 760px) {
      .mc-grid { grid-template-columns: repeat(4, 1fr); gap: 10px; }
    }
    @media (max-width: 520px) {
      .mc-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
    }
    .mc-card {
      position: relative;
      height: 112px;
      padding: 0;
      border: none;
      background: transparent;
      cursor: pointer;
      perspective: 900px;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }
    .mc-card:hover:not(.is-flipped):not(.is-matched) .mc-inner {
      transform: translateY(-3px) rotateY(8deg);
    }
    .mc-inner {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      transition: transform 0.48s cubic-bezier(0.34, 1.32, 0.64, 1);
      will-change: transform;
    }
    .mc-card.is-flipped .mc-inner,
    .mc-card.is-matched .mc-inner {
      transform: rotateY(180deg);
    }
    @keyframes mc-match-pop {
      0%   { transform: rotateY(180deg) scale(1); }
      45%  { transform: rotateY(180deg) scale(1.08); }
      100% { transform: rotateY(180deg) scale(1); }
    }
    .mc-card.just-matched .mc-inner {
      animation: mc-match-pop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .mc-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 6px;
      box-sizing: border-box;
    }
    .mc-front {
      background: linear-gradient(180deg, #E8F6FB 0%, #CBE8F7 100%);
      border: 2.5px solid #8CCEEB;
      border-bottom: 5px solid #59B1DC;
      box-shadow: 0 5px 12px rgba(37, 67, 92, 0.08);
    }
    .mc-back {
      background: #FFFFFF;
      border: 2.5px solid var(--color-sky);
      border-bottom: 5px solid #2F7FAE;
      box-shadow: 0 6px 14px rgba(37, 67, 92, 0.1);
      transform: rotateY(180deg);
      transition: background 0.25s ease, border-color 0.25s ease;
    }
    .mc-card.is-matched .mc-back {
      background: linear-gradient(180deg, #ECFDF5 0%, #D1FAE5 100%);
      border-color: #10B981;
      border-bottom-color: #059669;
    }
    .mc-card.is-matched {
      cursor: default;
    }
    .mc-card.is-matched .mc-label {
      color: #065F46 !important;
    }
  `;

  container.innerHTML = `
    <div class="dento-scene-bg" style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 16px; box-sizing: border-box;">
      <div class="dento-card-3d" style="max-width: 820px; width: 100%; padding: 26px 22px; text-align: center;">
        <p style="color:#64748B; font-size:18px; font-weight:700;">Menyiapkan kartu fakta seru...</p>
      </div>
    </div>
  `;

  try {
    sessionData = await api.post('/api/games/memory-fakta/start', {});
    cards = sessionData.cards || [];
    totalPairs = Math.max(1, Math.floor(cards.length / 2));
  } catch (e) {
    container.innerHTML = `<p style="text-align:center; padding:40px;">Gagal memuat permainan kartu.</p>`;
    return {};
  }

  function initBoardOnce() {
    const wrapper = container.firstElementChild.firstElementChild;

    wrapper.innerHTML = `
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #EAF4FA; padding-bottom: 12px; margin-bottom: 14px;">
        <button id="btn-quit" style="background: #F1F5F9; border: 2px solid #E2E8F0; border-bottom: 3.5px solid #CBD5E1; border-radius: 12px; padding: 8px 14px; font-weight: 800; color: #475569; cursor: pointer;">
          &larr; Rumah
        </button>
        <div style="font-size: 20px; font-weight: 800; color: var(--color-title);">
          Kartu Memory Fakta Gigi
        </div>
        <div id="game-mascot-box" style="width: 78px; height: 82px;"></div>
      </div>

      <!-- Baris Status Langkah & Sisa Pasangan -->
      <div style="display: flex; justify-content: space-between; align-items: center; background: #FDF2F8; border: 2px solid #FBCFE8; border-radius: 16px; padding: 10px 18px; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
        <div style="font-size: 14px; font-weight: 700; color: #9D174D;">
          Langkah: <span id="mc-steps" style="font-size: 17px; font-weight: 900;">0</span>
        </div>
        <div id="feedback-text" style="font-size: 14px; font-weight: 800; color: #BE185D;">
          Temukan ${totalPairs} pasangan kartu yang cocok!
        </div>
        <div style="font-size: 14px; font-weight: 700; color: #9D174D;">
          Sisa: <span id="mc-remaining" style="font-size: 17px; font-weight: 900;">${totalPairs}</span> pasang
        </div>
      </div>

      <!-- Grid Kartu 3D Flip (Render sekali, animasi muter halus!) -->
      <div class="mc-grid">
        ${cards.map((c, idx) => `
          <button class="mc-card" data-index="${idx}" data-no-sfx="true" aria-label="Buka kartu ${idx + 1}">
            <div class="mc-inner">
              <!-- Sisi Depan (Tertutup) -->
              <div class="mc-face mc-front">
                ${memoryCardSvg('back', 40)}
                <span style="font-size: 11px; font-weight: 800; color: #0369A1;">Buka Kartu</span>
              </div>
              <!-- Sisi Belakang (Terbuka saat diputar 180deg) -->
              <div class="mc-face mc-back">
                ${memoryCardSvg(c.pair_id, 44)}
                <span class="mc-label" style="font-size: 12px; font-weight: 800; color: var(--color-navy); line-height: 1.2; text-align: center;">${c.text}</span>
              </div>
            </div>
          </button>
        `).join('')}
      </div>
    `;

    // Pasang maskot mini Toothy Tooth Buddy (cukup sekali — tidak pernah berkedip!)
    const mascotBox = wrapper.querySelector('#game-mascot-box');
    mascotInstance = createMascot(mascotBox, {
      expression: 'senang',
      pose: 'tunjuk',
      kebersihan: 95,
      equipped: {},
    }, { size: 74, animated: true, track: false, enableClick: false });

    wrapper.querySelector('#btn-quit')?.addEventListener('click', () => {
      router.navigate('home');
    });

    const cardEls = wrapper.querySelectorAll('.mc-card');
    const stepsEl = wrapper.querySelector('#mc-steps');
    const remainingEl = wrapper.querySelector('#mc-remaining');
    const feedbackEl = wrapper.querySelector('#feedback-text');

    cardEls.forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        if (isLocked) return;
        const idx = parseInt(cardEl.dataset.index, 10);
        const card = cards[idx];

        if (matchedPairIds.has(card.pair_id) || flippedIndices.includes(idx)) {
          return;
        }

        // Putar kartu 180 derajat secara 3D!
        sound.playEffect('pop');
        cardEl.classList.add('is-flipped');
        flippedIndices.push(idx);

        if (flippedIndices.length === 2) {
          steps++;
          if (stepsEl) stepsEl.textContent = String(steps);
          isLocked = true;

          const [idx1, idx2] = flippedIndices;
          const card1 = cards[idx1];
          const card2 = cards[idx2];
          const el1 = cardEls[idx1];
          const el2 = cardEls[idx2];

          if (card1.pair_id === card2.pair_id) {
            matchedPairIds.add(card1.pair_id);
            const remaining = totalPairs - matchedPairIds.size;
            if (remainingEl) remainingEl.textContent = String(remaining);

            setTimeout(() => {
              el1.classList.add('is-matched', 'just-matched');
              el2.classList.add('is-matched', 'just-matched');
              sound.playEffect('coin');
              if (mascotInstance) {
                mascotInstance.set({ expression: 'semangat' });
                mascotInstance.react('jump');
              }
              if (feedbackEl) {
                feedbackEl.style.color = '#059669';
                feedbackEl.textContent = `Cocok! "${card1.text}" & "${card2.text}"!`;
              }
            }, 240);

            setTimeout(() => {
              el1.classList.remove('just-matched');
              el2.classList.remove('just-matched');
              flippedIndices = [];
              isLocked = false;
              if (matchedPairIds.size === totalPairs) {
                finishGame();
              }
            }, 720);
          } else {
            if (mascotInstance) {
              mascotInstance.set({ expression: 'bingung' });
              mascotInstance.react('wobble');
            }
            if (feedbackEl) {
              feedbackEl.style.color = '#BE185D';
              feedbackEl.textContent = 'Belum cocok, ingat posisinya ya!';
            }

            setTimeout(() => {
              // Putar balik tertutup secara halus 3D
              el1.classList.remove('is-flipped');
              el2.classList.remove('is-flipped');
              flippedIndices = [];
              isLocked = false;
              if (mascotInstance) mascotInstance.set({ expression: 'senang' });
            }, 900);
          }
        }
      });
    });
  }

  async function finishGame() {
    // Skor optimal untuk 10 pasang: <= 14 langkah = 12, makin banyak langkah makin berkurang (min 6)
    let score = 12;
    if (steps > totalPairs + 4) {
      score = Math.max(6, 12 - Math.floor((steps - (totalPairs + 4)) / 2));
    }

    sound.playEffect('levelUp');

    const wrapper = container.firstElementChild.firstElementChild;
    wrapper.innerHTML = `<p style="font-size:18px; color:#64748B; padding: 32px;">Menyimpan skor kartu memory...</p>`;

    try {
      const resp = await api.post('/api/games/memory-fakta/finish', {
        game_session_id: sessionData.session_id,
        skor: score,
        detail: { steps, total_pairs: totalPairs },
      });

      wrapper.innerHTML = `
        <div id="finish-mascot-box" style="width: 150px; height: 150px; margin: 0 auto 12px auto;"></div>
        <h2 style="color: var(--color-title); font-size: 28px; font-weight: 800; margin: 0 0 8px 0;">
          Ingatanmu Luar Biasa!
        </h2>
        <p style="color: #475569; font-size: 16px; margin: 0 0 22px 0;">
          Kamu menyelesaikan semua <strong>${totalPairs} pasangan kartu</strong> dalam <strong>${steps} langkah</strong>!
        </p>

        <div style="background: #FDF2F8; border: 2px solid #FBCFE8; border-bottom: 5px solid #F472B6; border-radius: 20px; padding: 18px; margin-bottom: 24px; display: inline-flex; gap: 28px; justify-content: center; flex-wrap: wrap;">
          <div>
            <div style="font-size: 13px; color: #64748B; font-weight: 700;">Kebahagiaan</div>
            <div style="font-size: 26px; font-weight: 800; color: #DB2777;">+${resp.kebahagiaan_tambah}%</div>
          </div>
          <div>
            <div style="font-size: 13px; color: #64748B; font-weight: 700;">Koin Didapat</div>
            <div style="font-size: 26px; font-weight: 800; color: #B45309; display: inline-flex; align-items: center; gap: 5px;">+${resp.koin_didapat} ${coinSvg(24)}</div>
          </div>
          <div>
            <div style="font-size: 13px; color: #64748B; font-weight: 700;">XP Naik</div>
            <div style="font-size: 26px; font-weight: 800; color: #7C3AED;">+${resp.xp_didapat}</div>
          </div>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <button id="btn-play-again" class="dento-btn-3d" style="min-height: 50px; padding: 12px 26px; background: linear-gradient(180deg, #EC4899, #DB2777); --btn-lip: #BE185D; color: #fff; font-size: 16px;">
            Main Lagi ↻
          </button>
          <button id="btn-back-home" class="dento-btn-3d" style="min-height: 50px; padding: 12px 28px; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff; font-size: 16px;">
            Kembali ke Rumah Toothy Tooth Buddy &rarr;
          </button>
        </div>
      `;

      const fmBox = wrapper.querySelector('#finish-mascot-box');
      if (mascotInstance) mascotInstance.destroy();
      mascotInstance = createMascot(fmBox, {
        expression: 'semangat',
        pose: 'atas',
        kebersihan: 100,
      }, { size: 145, animated: true });
      mascotInstance.react('dance');

      wrapper.querySelector('#btn-play-again')?.addEventListener('click', () => {
        createMemoryFaktaGame(container, router);
      });
      wrapper.querySelector('#btn-back-home')?.addEventListener('click', () => {
        router.navigate('home');
      });
    } catch (e) {
      alert('Gagal menyimpan skor.');
      router.navigate('home');
    }
  }

  initBoardOnce();

  return {
    destroy() {
      if (mascotInstance) mascotInstance.destroy();
    },
  };
}

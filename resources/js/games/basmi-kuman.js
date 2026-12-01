import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { sound } from '../audio.js';

/**
 * Mini Game 6: Basmi Kuman Plak (Aksi Tangkas Pahlawan Gigi)
 * Ketuk kuman plak & perisai fluorida yang muncul di 9 gigi sehat dalam 30 detik,
 * dan biarkan sahabat gigi (apel, air putih, sikat) tetap aman!
 */

let svgUid = 0;

function getGermSvg(kind) {
  const id = ++svgUid;
  if (kind === 'plak') {
    return `
      <svg viewBox="0 0 80 80" width="66" height="66" aria-hidden="true">
        <defs>
          <radialGradient id="gPlak${id}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#C084FC"/>
            <stop offset="100%" stop-color="#7E22CE"/>
          </radialGradient>
        </defs>
        <path d="M40 12 C52 8, 66 18, 64 32 C72 42, 66 58, 54 62 C46 70, 32 70, 26 62 C12 58, 8 42, 16 32 C14 18, 28 8, 40 12 Z" fill="url(#gPlak${id})" stroke="#581C87" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="30" cy="37" r="6" fill="#FFFFFF"/>
        <circle cx="50" cy="37" r="6" fill="#FFFFFF"/>
        <circle cx="31" cy="38" r="3" fill="#3B0764"/>
        <circle cx="49" cy="38" r="3" fill="#3B0764"/>
        <path d="M24 28 L36 32 M56 28 L44 32" stroke="#3B0764" stroke-width="3" stroke-linecap="round"/>
        <path d="M30 51 Q40 44 50 51" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <circle cx="20" cy="20" r="4" fill="#A855F7"/>
        <circle cx="62" cy="18" r="3.5" fill="#A855F7"/>
      </svg>
    `;
  }
  if (kind === 'gula') {
    return `
      <svg viewBox="0 0 80 80" width="66" height="66" aria-hidden="true">
        <defs>
          <radialGradient id="gGula${id}" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FBBF24"/>
            <stop offset="100%" stop-color="#B45309"/>
          </radialGradient>
        </defs>
        <circle cx="40" cy="42" r="24" fill="url(#gGula${id})" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="22" cy="24" r="7" fill="#D97706" stroke="#78350F" stroke-width="3"/>
        <circle cx="58" cy="24" r="7" fill="#D97706" stroke="#78350F" stroke-width="3"/>
        <circle cx="31" cy="40" r="5.5" fill="#FFFFFF"/>
        <circle cx="49" cy="40" r="5.5" fill="#FFFFFF"/>
        <circle cx="32" cy="41" r="2.8" fill="#451A03"/>
        <circle cx="48" cy="41" r="2.8" fill="#451A03"/>
        <path d="M32 54 Q40 48 48 54" fill="none" stroke="#451A03" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 80 80" width="66" height="66" aria-hidden="true">
      <defs>
        <radialGradient id="gAsam${id}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#A3E635"/>
          <stop offset="100%" stop-color="#4D7C0F"/>
        </radialGradient>
      </defs>
      <path d="M40 12 Q62 34 62 50 A22 22 0 0 1 18 50 Q18 34 40 12 Z" fill="url(#gAsam${id})" stroke="#365314" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="31" cy="46" r="5.5" fill="#FFFFFF"/>
      <circle cx="49" cy="46" r="5.5" fill="#FFFFFF"/>
      <circle cx="32" cy="46" r="2.8" fill="#1A2E05"/>
      <circle cx="48" cy="46" r="2.8" fill="#1A2E05"/>
      <path d="M26 38 L36 41 M54 38 L44 41" stroke="#1A2E05" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M33 58 Q40 53 47 58" fill="none" stroke="#1A2E05" stroke-width="2.8" stroke-linecap="round"/>
    </svg>
  `;
}

function getBonusSvg() {
  const id = ++svgUid;
  return `
    <svg viewBox="0 0 80 80" width="66" height="66" aria-hidden="true">
      <defs>
        <linearGradient id="gShield${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="100%" stop-color="#F59E0B"/>
        </linearGradient>
      </defs>
      <path d="M40 10 L64 20 V40 C64 56 52 66 40 72 C28 66 16 56 16 40 V20 Z" fill="url(#gShield${id})" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="40,22 44,33 56,34 47,41 50,53 40,46 30,53 33,41 24,34 36,33" fill="#FFFFFF" stroke="#D97706" stroke-width="2" stroke-linejoin="round"/>
    </svg>
  `;
}

const FRIEND_SVGS = [
  {
    name: 'Apel Segar',
    svg: `
      <svg viewBox="0 0 80 80" width="62" height="62" aria-hidden="true">
        <path d="M40 24 C24 18, 16 32, 18 46 C20 62, 32 70, 40 66 C48 70, 60 62, 62 46 C64 32, 56 18, 40 24 Z" fill="#EF4444" stroke="#991B1B" stroke-width="3.5"/>
        <path d="M40 24 Q42 14 48 12" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M42 18 Q54 12 56 22 Q46 24 42 18 Z" fill="#22C55E" stroke="#15803D" stroke-width="2"/>
        <ellipse cx="30" cy="36" rx="4" ry="8" fill="#FFFFFF" opacity="0.4" transform="rotate(-18 30 36)"/>
      </svg>
    `,
  },
  {
    name: 'Air Putih',
    svg: `
      <svg viewBox="0 0 80 80" width="62" height="62" aria-hidden="true">
        <path d="M40 12 Q60 36 60 50 A20 20 0 0 1 20 50 Q20 36 40 12 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M31 46 Q32 56 40 58" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
        <circle cx="32" cy="38" r="3.5" fill="#FFFFFF" opacity="0.85"/>
      </svg>
    `,
  },
];

function getToothHoleSvg(idx) {
  return `
    <svg viewBox="0 0 120 110" width="100%" height="100%" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;">
      <defs>
        <linearGradient id="bkTooth${idx}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="72%" stop-color="#F1F9FE"/>
          <stop offset="100%" stop-color="#D7ECF8"/>
        </linearGradient>
      </defs>
      <path d="M60 12 C40 4, 16 12, 14 40 C12 60, 22 72, 26 90 C30 104, 44 104, 50 92 C54 84, 66 84, 70 92 C76 104, 90 104, 94 90 C98 72, 108 60, 106 40 C104 12, 80 4, 60 12 Z" fill="url(#bkTooth${idx})" stroke="#7CC5E8" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M28 34 Q30 22 44 18" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    </svg>
  `;
}

export async function createBasmiKumanGame(container, router) {
  let sessionData = null;
  let mascotInstance = null;
  let durationSec = 30;
  let score = 0;
  let germsCleared = 0;
  let shieldsCollected = 0;
  let friendTaps = 0;
  let combo = 0;
  let bestCombo = 0;
  let running = false;
  let startTime = 0;
  let rafId = 0;
  let spawnTimer = null;
  let activeSlots = new Map(); // slotIdx -> { type, kind, timeoutId }
  let destroyed = false;

  // Inject CSS animasi smooth khusus Basmi Kuman Plak
  let style = document.getElementById('basmi-kuman-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'basmi-kuman-style';
    document.head.appendChild(style);
  }
  style.textContent = `
    @keyframes bk-pop-in {
      0%   { opacity: 0; transform: translateY(24px) scale(0.45); }
      65%  { opacity: 1; transform: translateY(-5px) scale(1.08); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes bk-hit-burst {
      0%   { opacity: 1; transform: scale(0.4); }
      100% { opacity: 0; transform: scale(1.85); }
    }
    @keyframes bk-float-score {
      0%   { opacity: 1; transform: translate(-50%, 0) scale(0.8); }
      40%  { opacity: 1; transform: translate(-50%, -22px) scale(1.15); }
      100% { opacity: 0; transform: translate(-50%, -44px) scale(0.95); }
    }
    @keyframes bk-wiggle {
      0%,100% { transform: translateY(0) rotate(0deg); }
      30%     { transform: translateY(-3px) rotate(-5deg); }
      70%     { transform: translateY(-2px) rotate(5deg); }
    }
    @keyframes bk-slot-shake {
      0%,100% { transform: translateX(0); }
      25%     { transform: translateX(-5px); }
      75%     { transform: translateX(5px); }
    }
    .bk-slot {
      position: relative;
      aspect-ratio: 1.08 / 1;
      border: none;
      background: transparent;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.16s cubic-bezier(.34,1.56,.64,1);
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    .bk-slot:hover { transform: scale(1.03); }
    .bk-slot:active { transform: scale(0.94); }
    .bk-slot.shake { animation: bk-slot-shake 0.35s ease-in-out; }
    .bk-entity {
      position: relative;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      animation: bk-pop-in 0.28s cubic-bezier(.34,1.56,.64,1) forwards, bk-wiggle 1.6s ease-in-out 0.28s infinite;
      filter: drop-shadow(0 6px 10px rgba(37,67,92,0.22));
      will-change: transform, opacity;
      pointer-events: none;
    }
    .bk-ring {
      position: absolute;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      border: 4px solid var(--ring-color, #38BDF8);
      z-index: 4;
      pointer-events: none;
      animation: bk-hit-burst 0.38s cubic-bezier(.16,1,.3,1) forwards;
    }
    .bk-float-txt {
      position: absolute;
      top: 12%;
      left: 50%;
      z-index: 6;
      font-size: 20px;
      font-weight: 900;
      pointer-events: none;
      text-shadow: 0 2px 0 #FFFFFF, 0 4px 8px rgba(0,0,0,0.14);
      animation: bk-float-score 0.65s ease-out forwards;
    }
  `;

  container.innerHTML = `
    <div class="dento-scene-bg" style="display: flex; align-items: center; justify-content: center; padding: 20px 16px; box-sizing: border-box;">
      <div id="bk-card" class="dento-card-3d" style="max-width: 720px; width: 100%; padding: 28px 24px; text-align: center;">
        <p style="font-size: 18px; font-weight: 700; color: #64748B;">Menyiapkan arena Basmi Kuman Plak...</p>
      </div>
    </div>
  `;

  try {
    sessionData = await api.post('/api/games/basmi-kuman/start', {});
    durationSec = sessionData.duration_seconds || 30;
  } catch (err) {
    container.innerHTML = `
      <div class="dento-scene-bg" style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center;">
        <div class="dento-card-3d" style="padding: 32px; max-width: 440px;">
          <h2 style="color: var(--color-navy); margin: 0 0 10px 0;">Gagal Memuat Permainan</h2>
          <p style="color: #64748B; margin: 0 0 20px 0;">${err.message || 'Coba muat ulang halaman ya.'}</p>
          <button id="btn-err-home" class="dento-btn-3d" style="padding: 12px 24px; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff;">Kembali ke Rumah</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-err-home')?.addEventListener('click', () => router.navigate('home'));
    return {};
  }

  const card = container.querySelector('#bk-card');

  function clearAllTimers() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (spawnTimer) clearTimeout(spawnTimer);
    activeSlots.forEach(item => clearTimeout(item.timeoutId));
    activeSlots.clear();
  }

  function renderIntro() {
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
        <button id="btn-quit-intro" style="padding: 8px 16px; background: #F1F5F9; border: 2px solid #E2E8F0; border-bottom: 3.5px solid #CBD5E1; border-radius: 12px; font-weight: 800; color: #475569; cursor: pointer;">
          &larr; Rumah Dento
        </button>
        <span style="font-size: 12px; font-weight: 800; color: #7C3AED; background: #EDE9FE; border: 1.5px solid #C4B5FD; padding: 5px 12px; border-radius: 16px;">
          Permainan Tangkas • 30 Detik
        </span>
      </div>

      <div id="bk-intro-mascot" style="display: flex; justify-content: center; height: 150px; margin-bottom: 4px;"></div>

      <h1 style="color: var(--color-title); font-size: 28px; font-weight: 800; margin: 0 0 6px 0;">
        Basmi Kuman Plak!
      </h1>
      <p style="color: #475569; font-size: 15px; font-weight: 600; margin: 0 auto 20px; max-width: 480px; line-height: 1.5;">
        Bantu Dento melindungi 9 gigi sehat dari serangan kuman plak dalam ${durationSec} detik!
      </p>

      <!-- Panduan Visual 3 Kartu -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 24px;">
        <div style="background: #FAF5FF; border: 2px solid #E9D5FF; border-bottom: 4px solid #C084FC; border-radius: 18px; padding: 14px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <div style="height: 60px; display: flex; align-items: center;">${getGermSvg('plak')}</div>
          <div style="font-size: 14px; font-weight: 800; color: #6B21A8;">Ketuk Kuman Plak</div>
          <div style="font-size: 12px; font-weight: 700; color: #7E22CE; background: #F3E8FF; padding: 2px 10px; border-radius: 10px;">+1 Poin</div>
        </div>

        <div style="background: #FFFBEB; border: 2px solid #FDE68A; border-bottom: 4px solid #F59E0B; border-radius: 18px; padding: 14px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <div style="height: 60px; display: flex; align-items: center;">${getBonusSvg()}</div>
          <div style="font-size: 14px; font-weight: 800; color: #92400E;">Perisai Fluorida</div>
          <div style="font-size: 12px; font-weight: 700; color: #B45309; background: #FEF3C7; padding: 2px 10px; border-radius: 10px;">Bonus +2 Poin!</div>
        </div>

        <div style="background: #F0FDF4; border: 2px solid #BBF7D0; border-bottom: 4px solid #4ADE80; border-radius: 18px; padding: 14px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <div style="height: 60px; display: flex; align-items: center;">${FRIEND_SVGS[0].svg}</div>
          <div style="font-size: 14px; font-weight: 800; color: #166534;">Sahabat Gigi</div>
          <div style="font-size: 12px; font-weight: 700; color: #15803D; background: #DCFCE7; padding: 2px 10px; border-radius: 10px;">Jangan Diketuk!</div>
        </div>
      </div>

      <button id="btn-start-bk" class="dento-btn-3d"
        style="min-height: 58px; padding: 14px 40px; background: linear-gradient(180deg, #14B8A6, #0D9488); --btn-lip: #0F766E; color: #fff; font-size: 20px;">
        Mulai Basmi Kuman! &rarr;
      </button>
    `;

    const introHost = card.querySelector('#bk-intro-mascot');
    mascotInstance = createMascot(introHost, {
      expression: 'semangat',
      pose: 'sikat',
      kebersihan: 100,
    }, { size: 145, animated: true, track: true });

    card.querySelector('#btn-quit-intro')?.addEventListener('click', () => router.navigate('home'));
    card.querySelector('#btn-start-bk')?.addEventListener('click', () => {
      sound.playEffect('jump');
      startGameplay();
    });
  }

  function startGameplay() {
    if (mascotInstance) {
      mascotInstance.destroy();
      mascotInstance = null;
    }

    score = 0;
    germsCleared = 0;
    shieldsCollected = 0;
    friendTaps = 0;
    combo = 0;
    bestCombo = 0;
    running = true;

    card.innerHTML = `
      <!-- Top HUD -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 12px;">
        <button id="btn-quit-game" style="padding: 8px 14px; background: #F1F5F9; border: 2px solid #E2E8F0; border-bottom: 3.5px solid #CBD5E1; border-radius: 12px; font-weight: 800; color: #475569; cursor: pointer; font-size: 13px;">
          &larr; Keluar
        </button>

        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="background: #FEF9C3; border: 2px solid #FCD34D; border-bottom: 4px solid #F59E0B; border-radius: 16px; padding: 6px 14px; font-size: 15px; font-weight: 900; color: #92400E;">
            Skor: <span id="bk-score">0</span>
          </div>
          <div id="bk-combo-pill" style="opacity: 0; transform: scale(0.85); transition: all 0.2s cubic-bezier(.34,1.56,.64,1); background: linear-gradient(180deg, #CCFBF1, #99F6E4); border: 2px solid #14B8A6; border-radius: 16px; padding: 6px 12px; font-size: 13px; font-weight: 900; color: #0F766E;">
            Kombo x<span id="bk-combo">0</span>!
          </div>
          <div style="background: #E0F2FE; border: 2px solid #7DD3FC; border-bottom: 4px solid #0284C7; border-radius: 16px; padding: 6px 14px; font-size: 15px; font-weight: 900; color: #0369A1; min-width: 78px;">
            <span id="bk-time">${durationSec}</span> dtk
          </div>
        </div>

        <div id="bk-play-mascot" style="width: 72px; height: 78px;"></div>
      </div>

      <!-- Smooth 60fps Timer Bar -->
      <div style="width: 100%; height: 12px; background: #E2E8F0; border-radius: 12px; overflow: hidden; margin-bottom: 12px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.08);">
        <div id="bk-time-bar" style="width: 100%; height: 100%; background: linear-gradient(90deg, #14B8A6, #38BDF8); border-radius: 12px; transform-origin: left; will-change: transform;"></div>
      </div>

      <!-- Banner Pesan Cepat -->
      <div id="bk-status-banner" style="min-height: 28px; margin-bottom: 12px; font-size: 14px; font-weight: 800; color: #0F766E; transition: color 0.2s;">
        Ayo ketuk kuman plak yang muncul di gigi!
      </div>

      <!-- Papan 9 Gigi Sehat (Grid 3x3) -->
      <div id="bk-board" style="display: grid; grid-template-columns: repeat(3, minmax(84px, 146px)); justify-content: center; gap: 14px; background: linear-gradient(180deg, #E8F6FB 0%, #D4EEF9 100%); border: 3px solid #9BD2ED; border-bottom: 6px solid #67B7E1; border-radius: 28px; padding: 20px 16px; box-shadow: inset 0 4px 12px rgba(37,67,92,0.06);">
        ${Array.from({ length: 9 }).map((_, idx) => `
          <button class="bk-slot" data-slot="${idx}" data-no-sfx="true" aria-label="Gigi ${idx + 1}">
            ${getToothHoleSvg(idx)}
            <div class="bk-slot-content" style="position: relative; z-index: 3; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;"></div>
          </button>
        `).join('')}
      </div>
    `;

    const playMascotHost = card.querySelector('#bk-play-mascot');
    mascotInstance = createMascot(playMascotHost, {
      expression: 'senang',
      pose: 'sikat',
      kebersihan: 100,
    }, { size: 70, animated: true, track: false, enableClick: false });

    card.querySelector('#btn-quit-game')?.addEventListener('click', () => {
      clearAllTimers();
      router.navigate('home');
    });

    const scoreEl = card.querySelector('#bk-score');
    const comboEl = card.querySelector('#bk-combo');
    const comboPill = card.querySelector('#bk-combo-pill');
    const timeEl = card.querySelector('#bk-time');
    const timeBar = card.querySelector('#bk-time-bar');
    const bannerEl = card.querySelector('#bk-status-banner');
    const slotBtns = card.querySelectorAll('.bk-slot');

    function updateHud() {
      if (scoreEl) scoreEl.textContent = String(score);
      if (combo >= 2 && comboPill && comboEl) {
        comboEl.textContent = String(combo);
        comboPill.style.opacity = '1';
        comboPill.style.transform = 'scale(1)';
      } else if (comboPill) {
        comboPill.style.opacity = '0';
        comboPill.style.transform = 'scale(0.85)';
      }
    }

    function showSlotEffect(slotBtn, text, color) {
      const ring = document.createElement('div');
      ring.className = 'bk-ring';
      ring.style.setProperty('--ring-color', color);
      slotBtn.appendChild(ring);

      const txt = document.createElement('div');
      txt.className = 'bk-float-txt';
      txt.style.color = color;
      txt.textContent = text;
      slotBtn.appendChild(txt);

      setTimeout(() => {
        ring.remove();
        txt.remove();
      }, 650);
    }

    function clearSlot(idx) {
      const entry = activeSlots.get(idx);
      if (entry) {
        clearTimeout(entry.timeoutId);
        activeSlots.delete(idx);
      }
      const btn = slotBtns[idx];
      const content = btn?.querySelector('.bk-slot-content');
      if (content) content.innerHTML = '';
    }

    slotBtns.forEach((btn, idx) => {
      btn.addEventListener('pointerdown', () => {
        if (!running) return;
        const active = activeSlots.get(idx);
        if (!active) return;

        clearSlot(idx);

        if (active.type === 'germ') {
          score += 1;
          germsCleared += 1;
          combo += 1;
          if (combo > bestCombo) bestCombo = combo;

          sound.playEffect('pop');
          showSlotEffect(btn, combo >= 3 ? '+1 ✨' : '+1', '#0D9488');
          if (bannerEl) {
            bannerEl.style.color = '#0F766E';
            bannerEl.textContent = combo >= 3
              ? `Keren! Kombo ${combo}x beruntun, kuman plak kabur!`
              : 'Hebat! Kuman plak berhasil dibersihkan!';
          }
          if (mascotInstance) {
            mascotInstance.set({ expression: 'semangat' });
            mascotInstance.react('pop');
          }
        } else if (active.type === 'shield') {
          score += 2;
          shieldsCollected += 1;
          combo += 1;
          if (combo > bestCombo) bestCombo = combo;

          sound.playEffect('coin');
          showSlotEffect(btn, '+2 ⭐', '#D97706');
          if (bannerEl) {
            bannerEl.style.color = '#B45309';
            bannerEl.textContent = 'Mantap! Perisai Fluorida melindungi gigi (+2 poin)!';
          }
          if (mascotInstance) {
            mascotInstance.set({ expression: 'bersih' });
            mascotInstance.react('jump');
          }
        } else if (active.type === 'friend') {
          friendTaps += 1;
          combo = 0;

          sound.playEffect('click');
          btn.classList.remove('shake');
          void btn.offsetWidth;
          btn.classList.add('shake');
          showSlotEffect(btn, 'Sahabat!', '#2563EB');
          if (bannerEl) {
            bannerEl.style.color = '#1D4ED8';
            bannerEl.textContent = `Ups! ${active.name} adalah sahabat gigi sehat, biarkan saja ya!`;
          }
          if (mascotInstance) {
            mascotInstance.set({ expression: 'bingung' });
            mascotInstance.react('wobble');
          }
        }

        updateHud();
      });
    });

    function spawnEntity() {
      if (!running || destroyed) return;

      const elapsed = (performance.now() - startTime) / 1000;
      const progress = Math.min(1, elapsed / durationSec);

      // Pilih slot yang kosong
      const freeSlots = [];
      for (let i = 0; i < 9; i++) {
        if (!activeSlots.has(i)) freeSlots.push(i);
      }

      if (freeSlots.length > 0 && activeSlots.size < 3) {
        const idx = freeSlots[Math.floor(Math.random() * freeSlots.length)];
        const roll = Math.random();
        let entry;

        if (roll < 0.68) {
          const germKeys = ['plak', 'gula', 'asam'];
          const gKey = germKeys[Math.floor(Math.random() * germKeys.length)];
          entry = { type: 'germ', svg: getGermSvg(gKey), name: 'Kuman Plak' };
        } else if (roll < 0.84) {
          entry = { type: 'shield', svg: getBonusSvg(), name: 'Perisai Fluorida' };
        } else {
          const fr = FRIEND_SVGS[Math.floor(Math.random() * FRIEND_SVGS.length)];
          entry = { type: 'friend', svg: fr.svg, name: fr.name };
        }

        const content = slotBtns[idx]?.querySelector('.bk-slot-content');
        if (content) {
          content.innerHTML = `<div class="bk-entity">${entry.svg}</div>`;
        }

        // Durasi tampil mulai dari 1550ms dan perlahan lebih lincah hingga 1050ms
        const stayMs = Math.round(1550 - progress * 480 + Math.random() * 220);
        const timeoutId = setTimeout(() => {
          clearSlot(idx);
        }, stayMs);

        activeSlots.set(idx, { ...entry, timeoutId });
      }

      // Interval spawn mulai dari 820ms menjadi lebih seru ~520ms
      const nextDelay = Math.round(820 - progress * 290 + Math.random() * 140);
      spawnTimer = setTimeout(spawnEntity, nextDelay);
    }

    startTime = performance.now();
    spawnEntity();

    let lastShownSec = durationSec;
    function tick(now) {
      if (!running || destroyed) return;
      const elapsedSec = (now - startTime) / 1000;
      const remaining = Math.max(0, durationSec - elapsedSec);
      const ratio = remaining / durationSec;

      if (timeBar) {
        timeBar.style.transform = `scaleX(${ratio})`;
        if (ratio < 0.25) {
          timeBar.style.background = 'linear-gradient(90deg, #F59E0B, #F97316)';
        }
      }

      const secInt = Math.ceil(remaining);
      if (secInt !== lastShownSec && timeEl) {
        lastShownSec = secInt;
        timeEl.textContent = String(secInt);
      }

      if (remaining <= 0) {
        finishGame();
        return;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  async function finishGame() {
    clearAllTimers();
    sound.playEffect('levelUp');

    card.innerHTML = `
      <div style="padding: 36px 16px;">
        <p style="font-size: 20px; font-weight: 800; color: var(--color-navy);">Menghitung hasil pahlawan gigi...</p>
      </div>
    `;

    let result = null;
    try {
      result = await api.post('/api/games/basmi-kuman/finish', {
        game_session_id: sessionData.session_id,
        skor: score,
        detail: {
          germs_cleared: germsCleared,
          shields_collected: shieldsCollected,
          friend_taps: friendTaps,
          best_combo: bestCombo,
        },
      });
    } catch (e) {
      result = {
        skor: score,
        koin_didapat: 0,
        xp_didapat: 0,
        kebersihan_tambah: 0,
        kebahagiaan_tambah: 0,
      };
    }

    card.innerHTML = `
      <div id="bk-finish-mascot" style="display: flex; justify-content: center; height: 155px; margin-bottom: 6px;"></div>

      <h2 style="color: var(--color-title); font-size: 28px; font-weight: 800; margin: 0 0 6px 0;">
        Hebat, Pahlawan Gigi!
      </h2>
      <p style="color: #475569; font-size: 15px; font-weight: 600; margin: 0 0 20px 0;">
        Kamu berhasil membasmi <strong>${germsCleared} kuman plak</strong>${shieldsCollected > 0 ? ` dan mengumpulkan <strong>${shieldsCollected} perisai fluorida</strong>` : ''}!
      </p>

      <!-- Statistik & Hadiah -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin-bottom: 18px;">
        <div style="background: #F8FCFF; border: 2px solid #CBE8F7; border-bottom: 4px solid #9BD2ED; border-radius: 16px; padding: 12px 8px;">
          <div style="font-size: 22px; font-weight: 900; color: var(--color-title);">${score}</div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B;">Total Skor</div>
        </div>
        <div style="background: #F0FDF4; border: 2px solid #BBF7D0; border-bottom: 4px solid #4ADE80; border-radius: 16px; padding: 12px 8px;">
          <div style="font-size: 22px; font-weight: 900; color: #059669;">${bestCombo}x</div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B;">Kombo Terbaik</div>
        </div>
        <div style="background: #FFFBEB; border: 2px solid #FDE68A; border-bottom: 4px solid #F59E0B; border-radius: 16px; padding: 12px 8px;">
          <div style="font-size: 22px; font-weight: 900; color: #D97706;">+${result.koin_didapat ?? 0}</div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B;">Koin Emas</div>
        </div>
        <div style="background: #EFF6FF; border: 2px solid #BFDBFE; border-bottom: 4px solid #60A5FA; border-radius: 16px; padding: 12px 8px;">
          <div style="font-size: 22px; font-weight: 900; color: #2563EB;">+${result.xp_didapat ?? 0}</div>
          <div style="font-size: 11px; font-weight: 700; color: #64748B;">XP Dento</div>
        </div>
      </div>

      <!-- Fakta Edukasi Gigi -->
      <div style="background: linear-gradient(180deg, #F0FDFA, #CCFBF1); border: 2px solid #5EEAD4; border-bottom: 4px solid #14B8A6; border-radius: 18px; padding: 14px 18px; margin-bottom: 22px; text-align: left;">
        <div style="font-size: 12px; font-weight: 800; color: #0F766E; margin-bottom: 4px;">Tahukah Kamu?</div>
        <p style="margin: 0; font-size: 14px; font-weight: 600; color: #134E4A; line-height: 1.45;">
          ${sessionData.fakta_edukasi || 'Kuman plak suka sisa makanan manis. Sikat gigi 2x sehari dengan pasta berfluorida agar gigi selalu kuat!'}
        </p>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <button id="btn-play-again" class="dento-btn-3d"
          style="min-height: 52px; padding: 12px 28px; background: linear-gradient(180deg, #14B8A6, #0D9488); --btn-lip: #0F766E; color: #fff; font-size: 16px;">
          Main Lagi ↻
        </button>
        <button id="btn-finish-home" class="dento-btn-3d"
          style="min-height: 52px; padding: 12px 28px; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff; font-size: 16px;">
          Kembali ke Rumah Dento
        </button>
      </div>
    `;

    const finishHost = card.querySelector('#bk-finish-mascot');
    mascotInstance = createMascot(finishHost, {
      expression: 'bersih',
      pose: 'atas',
      kebersihan: 100,
    }, { size: 150, animated: true, track: true });
    mascotInstance.react('dance');

    card.querySelector('#btn-play-again')?.addEventListener('click', () => {
      createBasmiKumanGame(container, router);
    });
    card.querySelector('#btn-finish-home')?.addEventListener('click', () => {
      router.navigate('home');
    });
  }

  renderIntro();

  return {
    destroy() {
      destroyed = true;
      clearAllTimers();
      if (mascotInstance) mascotInstance.destroy();
    },
  };
}

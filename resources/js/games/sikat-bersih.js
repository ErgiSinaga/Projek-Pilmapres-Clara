import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { sound } from '../audio.js';
import { coinSvg } from '../icons.js';

/**
 * Mini Game: Aksi Sikat Gigi Bersih (Interactive Dental Tool Simulation)
 * Terinspirasi dari permainan merawat gigi anak:
 * - Karakter anak membuka mulut lebar dengan 12 gigi (6 atas, 6 bawah) + 6 sisa makanan
 * - 3 Alat Interaktif yang mengikuti kursor/sentuhan:
 *   1. Benang Gigi (Floss Pick): mengangkat sisa makanan terselip
 *   2. Sikat Gigi Karakter + Pasta: menggosok plak kuning menjadi putih & berbusa
 *   3. Obat Kumur Segar: membilas busa hingga gigi berkilau 100%!
 */

const TOOL_SVGS = {
  floss: `
    <svg viewBox="0 0 64 110" width="46" height="78" aria-hidden="true">
      <path d="M32 10 C18 10, 14 24, 18 36 L26 42 V98 C26 104, 38 104, 38 98 V42 L44 36 C46 28, 42 18, 36 16" fill="none" stroke="#EC4899" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M29 52 V94" stroke="#38BDF8" stroke-width="5" stroke-dasharray="6 6" stroke-linecap="round"/>
      <line x1="20" y1="22" x2="38" y2="22" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `,
  brush: `
    <svg viewBox="0 0 68 120" width="50" height="86" aria-hidden="true">
      <!-- Gagang karakter hijau lucu -->
      <rect x="26" y="42" width="16" height="44" rx="8" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
      <circle cx="34" cy="96" r="17" fill="#4ADE80" stroke="#15803D" stroke-width="2.8"/>
      <circle cx="24" cy="83" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="2.5"/>
      <circle cx="44" cy="83" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="2.5"/>
      <circle cx="24" cy="83" r="2.8" fill="#1E293B"/>
      <circle cx="44" cy="83" r="2.8" fill="#1E293B"/>
      <path d="M27 98 Q34 104 41 98" fill="none" stroke="#14532D" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Kepala sikat + bulu + pasta biru putih -->
      <rect x="22" y="10" width="24" height="34" rx="10" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>
      <rect x="34" y="14" width="18" height="24" rx="4" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
      <path d="M37 18 H50 M37 23 H50 M37 28 H50 M37 33 H50" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      <!-- Pasta gigi gelombang -->
      <path d="M46 14 Q56 18 52 25 Q56 32 46 37 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.8"/>
    </svg>
  `,
  rinse: `
    <svg viewBox="0 0 74 110" width="52" height="78" aria-hidden="true">
      <rect x="25" y="10" width="24" height="15" rx="4" fill="#E2E8F0" stroke="#64748B" stroke-width="2.5"/>
      <path d="M26 25 H48 L56 40 V94 C56 100, 50 104, 44 104 H30 C24 104, 18 100, 18 94 V40 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="3" stroke-linejoin="round"/>
      <rect x="24" y="48" width="26" height="36" rx="8" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>
      <!-- Ikon gigi kecil pada botol -->
      <path d="M37 56 C33 54, 29 57, 29 63 C29 68, 31 70, 32 75 C33 78, 35 78, 36 76 C37 74, 37 74, 38 76 C39 78, 41 78, 42 75 C43 70, 45 68, 45 63 C45 57, 41 54, 37 56 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
      <circle cx="31" cy="36" r="3" fill="#BAE6FD" opacity="0.8"/>
      <circle cx="44" cy="40" r="2.2" fill="#BAE6FD" opacity="0.8"/>
    </svg>
  `,
};

export async function createSikatBersihGame(container, router) {
  let sessionData = null;
  let mascotInstance = null;
  let timerInterval = null;
  let elapsedSeconds = 0;
  const totalDuration = 120;
  let activeTool = 'floss'; // floss -> brush -> rinse
  let isPointerDown = false;
  let lastSfxAt = 0;
  let finished = false;
  let keydownHandler = null;

  // 12 gigi (6 atas, 6 bawah)
  const teeth = [
    // Gigi Atas
    { id: 'u1', x: 86,  y: 120, w: 42, h: 46, r: 10, rot: -14, plaque: 100, foam: 0 },
    { id: 'u2', x: 130, y: 108, w: 44, h: 52, r: 11, rot: -7,  plaque: 100, foam: 0 },
    { id: 'u3', x: 176, y: 102, w: 48, h: 56, r: 12, rot: -2,  plaque: 100, foam: 0 },
    { id: 'u4', x: 226, y: 102, w: 48, h: 56, r: 12, rot: 2,   plaque: 100, foam: 0 },
    { id: 'u5', x: 276, y: 108, w: 44, h: 52, r: 11, rot: 7,   plaque: 100, foam: 0 },
    { id: 'u6', x: 322, y: 120, w: 42, h: 46, r: 10, rot: 14,  plaque: 100, foam: 0 },
    // Gigi Bawah
    { id: 'd1', x: 92,  y: 238, w: 40, h: 44, r: 10, rot: 14,  plaque: 100, foam: 0 },
    { id: 'd2', x: 134, y: 248, w: 42, h: 48, r: 11, rot: 7,   plaque: 100, foam: 0 },
    { id: 'd3', x: 178, y: 252, w: 46, h: 50, r: 11, rot: 2,   plaque: 100, foam: 0 },
    { id: 'd4', x: 226, y: 252, w: 46, h: 50, r: 11, rot: -2,  plaque: 100, foam: 0 },
    { id: 'd5', x: 274, y: 248, w: 42, h: 48, r: 11, rot: -7,  plaque: 100, foam: 0 },
    { id: 'd6', x: 318, y: 238, w: 40, h: 44, r: 10, rot: -14, plaque: 100, foam: 0 },
  ];

  // 6 sisa makanan terselip di sela-sela gigi
  const debris = [
    { id: 'f1', cx: 128, cy: 138, color: '#22C55E', kind: 'leaf', removed: false },
    { id: 'f2', cx: 225, cy: 132, color: '#EF4444', kind: 'jam',  removed: false },
    { id: 'f3', cx: 320, cy: 142, color: '#22C55E', kind: 'leaf', removed: false },
    { id: 'f4', cx: 133, cy: 266, color: '#A855F7', kind: 'candy', removed: false },
    { id: 'f5', cx: 225, cy: 274, color: '#F97316', kind: 'crumb', removed: false },
    { id: 'f6', cx: 316, cy: 266, color: '#22C55E', kind: 'leaf', removed: false },
  ];

  let style = document.getElementById('sikat-bersih-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'sikat-bersih-style';
    document.head.appendChild(style);
  }
  style.textContent = `
    @keyframes sb-bubble-pop {
      0%   { opacity: 0.95; transform: translate3d(0,0,0) scale(0.5); }
      70%  { opacity: 0.85; transform: translate3d(var(--dx,0px), var(--dy,-24px), 0) scale(1.1); }
      100% { opacity: 0; transform: translate3d(var(--dx,0px), var(--dy,-40px), 0) scale(1.3); }
    }
    @keyframes sb-hint-bounce {
      0%,100% { transform: translateY(0); }
      50%     { transform: translateY(-6px); }
    }
    .sb-tool-btn {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 10px 16px 8px;
      border-radius: 20px;
      border: 2.5px solid #FDE68A;
      border-bottom: 5px solid #D97706;
      background: linear-gradient(180deg, #FFFDF5 0%, #FEF3C7 100%);
      cursor: pointer;
      transition: transform 0.16s cubic-bezier(.34,1.56,.64,1), border-color 0.16s, background 0.16s;
      min-width: 106px;
    }
    .sb-tool-btn:hover { transform: translateY(-4px); }
    .sb-tool-btn.active {
      border-color: #0284C7;
      border-bottom-color: #0369A1;
      background: linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%);
      transform: translateY(-6px) scale(1.04);
      box-shadow: 0 10px 22px rgba(2,132,199,0.22);
    }
    .sb-tool-hint {
      position: absolute;
      top: -14px;
      right: -6px;
      background: #0D9488;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 12px;
      border: 2px solid #FFFFFF;
      animation: sb-hint-bounce 1.2s ease-in-out infinite;
    }
    .sb-fx-dot {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      animation: sb-bubble-pop 0.55s ease-out forwards;
      will-change: transform, opacity;
    }
    .sb-cursor-tool {
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 30;
      opacity: 0;
      transform-origin: 20px 24px;
      transition: opacity 0.12s ease;
      will-change: transform;
    }
  `;

  container.innerHTML = `
    <div class="dento-scene-bg" style="display: flex; align-items: center; justify-content: center; padding: 20px 16px; box-sizing: border-box;">
      <div class="dento-card-3d" style="max-width: 780px; width: 100%; padding: 28px 24px; text-align: center;">
        <p style="color:#64748B; font-size:18px; font-weight:700;">Menyiapkan alat sikat gigi & pasta fluorida...</p>
      </div>
    </div>
  `;

  try {
    sessionData = await api.post('/api/games/sikat-bersih/start', {});
  } catch (e) {
    container.innerHTML = `<p style="text-align:center; padding:40px;">Gagal memuat permainan sikat gigi.</p>`;
    return {};
  }

  function getProgressMetrics() {
    const removedDebris = debris.filter(d => d.removed).length;
    const debrisRatio = removedDebris / debris.length; // 0..1 (bobot 25%)

    const avgScrubbed = teeth.reduce((s, t) => s + (100 - t.plaque), 0) / (teeth.length * 100); // 0..1 (bobot 55%)

    const scrubbedTeeth = teeth.filter(t => t.plaque <= 15);
    const avgRinsed = scrubbedTeeth.length === 0
      ? 0
      : scrubbedTeeth.reduce((s, t) => s + (100 - t.foam), 0) / (teeth.length * 100); // 0..1 (bobot 20%)

    const percent = Math.min(100, Math.round(debrisRatio * 25 + avgScrubbed * 55 + avgRinsed * 20));
    const allDebrisGone = removedDebris === debris.length;
    const allPlaqueGone = teeth.every(t => t.plaque <= 10);
    const allFoamGone = teeth.every(t => t.foam <= 10);

    return { percent, removedDebris, allDebrisGone, allPlaqueGone, allFoamGone };
  }

  function getRecommendedTool(m) {
    if (!m.allDebrisGone) return 'floss';
    if (!m.allPlaqueGone) return 'brush';
    return 'rinse';
  }

  function getStepInstruction(m) {
    if (!m.allDebrisGone) {
      return `Langkah 1/3: Gunakan Benang Gigi untuk mengangkat ${debris.length - m.removedDebris} sisa makanan di sela gigi!`;
    }
    if (!m.allPlaqueGone) {
      return 'Langkah 2/3: Pilih Sikat Gigi lalu gosok seluruh gigi kuning sampai putih & berbusa!';
    }
    if (!m.allFoamGone) {
      return 'Langkah 3/3: Pilih Obat Kumur untuk membilas semua busa sampai gigi berkilau!';
    }
    return 'Hore! Semua gigi sudah 100% bersih berkilau!';
  }

  function renderGame() {
    const wrapper = container.firstElementChild.firstElementChild;
    const metrics = getProgressMetrics();
    const recTool = getRecommendedTool(metrics);
    const remainingTime = Math.max(0, totalDuration - elapsedSeconds);
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    wrapper.innerHTML = `
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; border-bottom: 2px solid #EAF4FA; padding-bottom: 12px; margin-bottom: 14px;">
        <button id="btn-quit" style="background: #F1F5F9; border: 2px solid #E2E8F0; border-bottom: 3.5px solid #CBD5E1; border-radius: 12px; padding: 8px 14px; font-weight: 800; color: #475569; cursor: pointer;">
          &larr; Rumah
        </button>

        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 8px; background: #E0F4FD; border: 2px solid #7DD3FC; border-radius: 16px; padding: 5px 12px;">
            <span style="font-size: 12px; font-weight: 700; color: #0369A1;">Waktu</span>
            <span id="timer-text" style="font-size: 16px; font-weight: 900; color: var(--color-navy);">${timeFormatted}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; background: #CCFBF1; border: 2px solid #5EEAD4; border-radius: 16px; padding: 5px 14px;">
            <span style="font-size: 12px; font-weight: 700; color: #0F766E;">Bersih</span>
            <span id="clean-percent-text" style="font-size: 18px; font-weight: 900; color: #0F766E;">${metrics.percent}%</span>
          </div>
        </div>

        <div id="game-mascot-box" style="width: 72px; height: 78px;"></div>
      </div>

      <!-- Petunjuk Langkah Aktif -->
      <div id="sb-instruction" style="background: linear-gradient(180deg, #F0FDFA, #CCFBF1); border: 2px solid #5EEAD4; border-radius: 16px; padding: 10px 16px; margin-bottom: 14px; font-size: 14px; font-weight: 800; color: #0F766E;">
        ${getStepInstruction(metrics)}
      </div>

      <!-- Panggung Karakter Anak Membuka Mulut (Seperti Referensi) -->
      <div id="sb-stage" style="position: relative; width: 100%; max-width: 560px; margin: 0 auto 14px auto; border-radius: 28px; overflow: hidden; border: 3px solid #9BD2ED; border-bottom: 6px solid #67B7E1; background: linear-gradient(180deg, #D9F99D 0%, #BEF264 46%, #BAE6FD 46%, #7DD3FC 100%); box-shadow: inset 0 4px 12px rgba(0,0,0,0.05); user-select: none; touch-action: none; cursor: none;">

        <!-- Latar Jendela Kamar Mandi Mini -->
        <svg id="mouth-svg" viewBox="0 0 450 375" style="width: 100%; height: auto; display: block;">
          <!-- Jendela kamar mandi kiri-atas -->
          <rect x="336" y="18" width="84" height="72" rx="10" fill="#FFFFFF" stroke="#B45309" stroke-width="4" opacity="0.85"/>
          <rect x="342" y="24" width="72" height="60" rx="6" fill="#E0F4FD"/>
          <line x1="378" y1="24" x2="378" y2="84" stroke="#B45309" stroke-width="3"/>
          <line x1="342" y1="54" x2="414" y2="54" stroke="#B45309" stroke-width="3"/>

          <!-- Bahu & Kaos anak -->
          <path d="M90 375 Q110 318 225 318 Q340 318 360 375 Z" fill="#F97316" stroke="#C2410C" stroke-width="4"/>

          <!-- Rambut belakang & telinga -->
          <circle cx="72" cy="156" r="24" fill="#FDBA8C" stroke="#D97757" stroke-width="3"/>
          <circle cx="378" cy="156" r="24" fill="#FDBA8C" stroke="#D97757" stroke-width="3"/>
          <path d="M56 150 C42 40, 130 4, 225 6 C320 4, 408 40, 394 150 Z" fill="#9A3412"/>

          <!-- Wajah anak ceria -->
          <ellipse cx="225" cy="178" rx="154" ry="150" fill="#FFE0C2" stroke="#E5A97C" stroke-width="4"/>

          <!-- Poni rambut -->
          <path d="M74 114 C90 22, 165 8, 225 12 C285 8, 360 22, 376 114 C342 74, 286 58, 225 68 C164 58, 108 74, 74 114 Z" fill="#B45309" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"/>

          <!-- Alis & Mata ekspresif -->
          <path d="M126 62 Q152 50 176 62" fill="none" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
          <path d="M274 62 Q298 50 324 62" fill="none" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>

          <ellipse cx="152" cy="88" rx="22" ry="20" fill="#FFFFFF" stroke="#78350F" stroke-width="3"/>
          <ellipse cx="298" cy="88" rx="22" ry="20" fill="#FFFFFF" stroke="#78350F" stroke-width="3"/>
          <g id="sb-eyes-pupils">
            <circle cx="154" cy="92" r="11" fill="#1E293B"/>
            <circle cx="158" cy="88" r="3.8" fill="#FFFFFF"/>
            <circle cx="296" cy="92" r="11" fill="#1E293B"/>
            <circle cx="300" cy="88" r="3.8" fill="#FFFFFF"/>
          </g>

          <!-- Hidung mungil & pipi merona -->
          <path d="M214 96 Q225 104 236 96" fill="none" stroke="#D97757" stroke-width="3.5" stroke-linecap="round"/>
          <ellipse cx="96" cy="176" rx="18" ry="11" fill="#FDA4AF" opacity="0.55"/>
          <ellipse cx="354" cy="176" rx="18" ry="11" fill="#FDA4AF" opacity="0.55"/>

          <!-- Bingkai Mulut Terbuka Lebar (Bibir & Rongga Mulut) -->
          <ellipse cx="225" cy="204" rx="162" ry="108" fill="#F472B6" stroke="#BE185D" stroke-width="5"/>
          <ellipse cx="225" cy="204" rx="150" ry="96" fill="#6D1B2A"/>
          <!-- Anak tekak & tenggorokan -->
          <path d="M165 162 Q225 142 285 162 Q268 200 225 196 Q182 200 165 162 Z" fill="#4A0E1A"/>
          <path d="M213 158 Q225 186 237 158" fill="#9F2B43"/>
          <!-- Lidah merah muda -->
          <path d="M126 248 Q225 202 324 248 Q290 294 225 294 Q160 294 126 248 Z" fill="#FB7185" stroke="#E11D48" stroke-width="3"/>
          <path d="M225 224 V268" stroke="#E11D48" stroke-width="2.5" stroke-linecap="round" opacity="0.45"/>

          <!-- 12 Gigi Individual (6 Atas + 6 Bawah) -->
          <g id="sb-teeth-layer">
            ${teeth.map(t => `
              <g class="sb-tooth" data-tooth-id="${t.id}" transform="rotate(${t.rot} ${t.x + t.w / 2} ${t.y + t.h / 2})">
                <!-- Gigi putih bersih dasar -->
                <rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="${t.r}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>
                <!-- Lapisan plak kuning (menipis saat disikat) -->
                <rect class="tooth-plaque" x="${t.x + 2}" y="${t.y + 2}" width="${t.w - 4}" height="${t.h - 4}" rx="${Math.max(4, t.r - 2)}" fill="#FACC15" opacity="0.82"/>
                <circle class="tooth-spot" cx="${t.x + t.w * 0.35}" cy="${t.y + t.h * 0.45}" r="4.5" fill="#CA8A04" opacity="0.65"/>
                <circle class="tooth-spot" cx="${t.x + t.w * 0.68}" cy="${t.y + t.h * 0.62}" r="3.5" fill="#EAB308" opacity="0.65"/>
                <!-- Busa sabun (muncul saat disikat, hilang saat dibilas obat kumur) -->
                <g class="tooth-foam" opacity="0">
                  <circle cx="${t.x + t.w * 0.3}" cy="${t.y + t.h * 0.35}" r="9" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
                  <circle cx="${t.x + t.w * 0.68}" cy="${t.y + t.h * 0.5}" r="11" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>
                  <circle cx="${t.x + t.w * 0.46}" cy="${t.y + t.h * 0.72}" r="8" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
                </g>
                <!-- Bintang kilau saat bersih & bebas busa -->
                <path class="tooth-sparkle" opacity="0" d="M${t.x + t.w * 0.5} ${t.y + 6} L${t.x + t.w * 0.5 + 3} ${t.y + 13} L${t.x + t.w * 0.5 + 10} ${t.y + 16} L${t.x + t.w * 0.5 + 3} ${t.y + 19} L${t.x + t.w * 0.5} ${t.y + 26} L${t.x + t.w * 0.5 - 3} ${t.y + 19} L${t.x + t.w * 0.5 - 10} ${t.y + 16} L${t.x + t.w * 0.5 - 3} ${t.y + 13} Z" fill="#38BDF8"/>
              </g>
            `).join('')}
          </g>

          <!-- 6 Sisa Makanan Terselip (dibersihkan pakai Benang Gigi) -->
          <g id="sb-debris-layer">
            ${debris.map(d => `
              <g class="sb-debris" data-debris-id="${d.id}" style="transition: opacity 0.18s;">
                ${d.kind === 'leaf'
                  ? `<path d="M${d.cx} ${d.cy - 12} Q${d.cx + 10} ${d.cy - 2} ${d.cx + 2} ${d.cy + 12} Q${d.cx - 8} ${d.cy + 2} ${d.cx} ${d.cy - 12} Z" fill="#16A34A" stroke="#14532D" stroke-width="1.8"/>`
                  : `<ellipse cx="${d.cx}" cy="${d.cy}" rx="6.5" ry="9" fill="${d.color}" stroke="#78350F" stroke-width="1.8"/>`
                }
              </g>
            `).join('')}
          </g>
        </svg>

        <!-- Lapisan Efek Busa / Percikan Air -->
        <div id="sb-fx-layer" style="position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"></div>

        <!-- Alat Kursor Hidup (Benang / Sikat Gigi / Obat Kumur) -->
        <div id="sb-cursor-tool" class="sb-cursor-tool">${TOOL_SVGS[activeTool]}</div>
      </div>

      <!-- Meja Alat Perawatan Gigi (Seperti Referensi) -->
      <div style="background: linear-gradient(180deg, #FDE68A 0%, #F59E0B 100%); border: 3px solid #D97706; border-bottom: 6px solid #B45309; border-radius: 24px; padding: 14px 16px 12px; display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;">
        <button class="sb-tool-btn ${activeTool === 'floss' ? 'active' : ''}" data-tool="floss">
          <span class="sb-tool-hint" data-hint-for="floss" style="display: ${recTool === 'floss' ? 'block' : 'none'};">Pilih Ini!</span>
          <div style="height: 62px; display: flex; align-items: center; justify-content: center; transform: scale(0.76);">${TOOL_SVGS.floss}</div>
          <span style="font-size: 13px; font-weight: 900; color: var(--color-navy);">1. Benang Gigi</span>
        </button>

        <button class="sb-tool-btn ${activeTool === 'brush' ? 'active' : ''}" data-tool="brush">
          <span class="sb-tool-hint" data-hint-for="brush" style="display: ${recTool === 'brush' ? 'block' : 'none'};">Pilih Ini!</span>
          <div style="height: 62px; display: flex; align-items: center; justify-content: center; transform: scale(0.72);">${TOOL_SVGS.brush}</div>
          <span style="font-size: 13px; font-weight: 900; color: var(--color-navy);">2. Sikat Gigi</span>
        </button>

        <button class="sb-tool-btn ${activeTool === 'rinse' ? 'active' : ''}" data-tool="rinse">
          <span class="sb-tool-hint" data-hint-for="rinse" style="display: ${recTool === 'rinse' ? 'block' : 'none'};">Pilih Ini!</span>
          <div style="height: 62px; display: flex; align-items: center; justify-content: center; transform: scale(0.76);">${TOOL_SVGS.rinse}</div>
          <span style="font-size: 13px; font-weight: 900; color: var(--color-navy);">3. Obat Kumur</span>
        </button>
      </div>
    `;

    // Pasang maskot mini Toothy Tooth Buddy
    const mascotBox = wrapper.querySelector('#game-mascot-box');
    mascotInstance = createMascot(mascotBox, {
      expression: 'senang',
      pose: 'sikat',
      kebersihan: 90,
      equipped: {},
    }, { size: 70, animated: true, track: false, enableClick: false });

    const stage = wrapper.querySelector('#sb-stage');
    const mouthSvg = wrapper.querySelector('#mouth-svg');
    const fxLayer = wrapper.querySelector('#sb-fx-layer');
    const cursorEl = wrapper.querySelector('#sb-cursor-tool');
    const eyesGroup = wrapper.querySelector('#sb-eyes-pupils');
    const instructionEl = wrapper.querySelector('#sb-instruction');
    const percentEl = wrapper.querySelector('#clean-percent-text');
    const toolBtns = wrapper.querySelectorAll('.sb-tool-btn');

    function selectTool(toolKey) {
      activeTool = toolKey;
      toolBtns.forEach(b => b.classList.toggle('active', b.dataset.tool === toolKey));
      if (cursorEl) cursorEl.innerHTML = TOOL_SVGS[toolKey];
      sound.playEffect('click');
    }

    toolBtns.forEach(btn => {
      btn.addEventListener('click', () => selectTool(btn.dataset.tool));
    });

    function spawnFx(px, py, color, count = 2) {
      if (!fxLayer) return;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'sb-fx-dot';
        const sz = 10 + Math.random() * 12;
        dot.style.width = `${sz}px`;
        dot.style.height = `${sz}px`;
        dot.style.left = `${px - sz / 2 + (Math.random() * 18 - 9)}px`;
        dot.style.top = `${py - sz / 2 + (Math.random() * 18 - 9)}px`;
        dot.style.background = color;
        dot.style.border = '1.5px solid rgba(255,255,255,0.9)';
        dot.style.setProperty('--dx', `${Math.round(Math.random() * 30 - 15)}px`);
        dot.style.setProperty('--dy', `${-16 - Math.round(Math.random() * 24)}px`);
        fxLayer.appendChild(dot);
        setTimeout(() => dot.remove(), 550);
      }
    }

    function updateProgressUI() {
      const m = getProgressMetrics();
      const nextRec = getRecommendedTool(m);
      if (percentEl) percentEl.textContent = `${m.percent}%`;
      if (instructionEl) instructionEl.textContent = getStepInstruction(m);

      wrapper.querySelectorAll('.sb-tool-hint').forEach(h => {
        h.style.display = (h.dataset.hintFor === nextRec && m.percent < 100) ? 'block' : 'none';
      });

      if (m.percent >= 100 && !finished) {
        finished = true;
        setTimeout(() => finishGame(), 480);
      }
    }

    function applyToolAt(clientX, clientY) {
      if (finished) return;
      const rect = mouthSvg.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const sx = ((clientX - rect.left) / rect.width) * 450;
      const sy = ((clientY - rect.top) / rect.height) * 375;
      const localX = clientX - stageRect.left;
      const localY = clientY - stageRect.top;

      const now = performance.now();

      if (activeTool === 'floss') {
        debris.forEach(d => {
          if (d.removed) return;
          const dist = Math.hypot(sx - d.cx, sy - d.cy);
          if (dist < 28) {
            d.removed = true;
            const g = mouthSvg.querySelector(`.sb-debris[data-debris-id="${d.id}"]`);
            if (g) g.style.opacity = '0';
            sound.playEffect('pop');
            spawnFx(localX, localY, '#BBF7D0', 4);
            if (mascotInstance) mascotInstance.react('pop');
            updateProgressUI();
          }
        });
      } else if (activeTool === 'brush') {
        let scrubbedAny = false;
        teeth.forEach(t => {
          const cx = t.x + t.w / 2;
          const cy = t.y + t.h / 2;
          if (Math.hypot(sx - cx, sy - cy) < 34) {
            if (t.plaque > 0) {
              t.plaque = Math.max(0, t.plaque - 22);
              t.foam = Math.min(100, t.foam + 30);
              scrubbedAny = true;
              const g = mouthSvg.querySelector(`.sb-tooth[data-tooth-id="${t.id}"]`);
              if (g) {
                const pl = g.querySelector('.tooth-plaque');
                if (pl) pl.setAttribute('opacity', String((t.plaque / 100) * 0.82));
                g.querySelectorAll('.tooth-spot').forEach(sp => sp.setAttribute('opacity', String((t.plaque / 100) * 0.65)));
                const fm = g.querySelector('.tooth-foam');
                if (fm) fm.setAttribute('opacity', String((t.foam / 100) * 0.92));
              }
            }
          }
        });
        if (scrubbedAny) {
          spawnFx(localX, localY, 'rgba(255,255,255,0.92)', 2);
          if (now - lastSfxAt > 120) {
            lastSfxAt = now;
            sound.playEffect('scrub');
          }
          updateProgressUI();
        }
      } else if (activeTool === 'rinse') {
        let rinsedAny = false;
        teeth.forEach(t => {
          const cx = t.x + t.w / 2;
          const cy = t.y + t.h / 2;
          if (Math.hypot(sx - cx, sy - cy) < 42) {
            if (t.foam > 0) {
              t.foam = Math.max(0, t.foam - 38);
              rinsedAny = true;
              const g = mouthSvg.querySelector(`.sb-tooth[data-tooth-id="${t.id}"]`);
              if (g) {
                const fm = g.querySelector('.tooth-foam');
                if (fm) fm.setAttribute('opacity', String((t.foam / 100) * 0.92));
                const sp = g.querySelector('.tooth-sparkle');
                if (sp && t.plaque <= 10 && t.foam <= 10) {
                  sp.setAttribute('opacity', '1');
                }
              }
            }
          }
        });
        if (rinsedAny) {
          spawnFx(localX, localY, 'rgba(56,189,248,0.85)', 3);
          if (now - lastSfxAt > 140) {
            lastSfxAt = now;
            sound.playEffect('splash');
          }
          updateProgressUI();
        }
      }
    }

    function moveCursorTool(clientX, clientY) {
      const stageRect = stage.getBoundingClientRect();
      const x = clientX - stageRect.left;
      const y = clientY - stageRect.top;
      const tilt = isPointerDown ? -26 : -14;
      if (cursorEl) {
        cursorEl.style.opacity = '1';
        cursorEl.style.transform = `translate3d(${x - 24}px, ${y - 24}px, 0) rotate(${tilt}deg)`;
      }
      // Mata karakter anak ikut melirik ke alat
      if (eyesGroup) {
        const dx = Math.max(-5, Math.min(5, ((x / stageRect.width) - 0.5) * 10));
        const dy = Math.max(-2, Math.min(4, ((y / stageRect.height) - 0.35) * 6));
        eyesGroup.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      }
    }

    stage.addEventListener('pointerdown', (e) => {
      isPointerDown = true;
      moveCursorTool(e.clientX, e.clientY);
      applyToolAt(e.clientX, e.clientY);
    });
    stage.addEventListener('pointermove', (e) => {
      moveCursorTool(e.clientX, e.clientY);
      if (isPointerDown || e.buttons > 0 || e.pointerType === 'mouse') {
        // Agar mudah untuk anak SD: saat mouse bergerak sambil klik ATAU geser, langsung bekerja!
        if (isPointerDown || e.buttons > 0) {
          applyToolAt(e.clientX, e.clientY);
        }
      }
    });
    stage.addEventListener('pointerup', () => { isPointerDown = false; });
    stage.addEventListener('pointerleave', () => {
      isPointerDown = false;
      if (cursorEl) cursorEl.style.opacity = '0';
    });

    // Pintasan keyboard (1/2/3 pilih alat)
    keydownHandler = (e) => {
      if (e.key === '1') selectTool('floss');
      if (e.key === '2') selectTool('brush');
      if (e.key === '3') selectTool('rinse');
    };
    window.addEventListener('keydown', keydownHandler);

    // Timer positif 2 menit
    if (!timerInterval) {
      timerInterval = setInterval(() => {
        elapsedSeconds++;
        const rem = Math.max(0, totalDuration - elapsedSeconds);
        const m = Math.floor(rem / 60);
        const s = rem % 60;
        const timerEl = container.querySelector('#timer-text');
        if (timerEl) timerEl.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
        if (rem <= 0 && !finished) {
          finished = true;
          clearInterval(timerInterval);
          finishGame();
        }
      }, 1000);
    }

    wrapper.querySelector('#btn-quit')?.addEventListener('click', () => {
      cleanup();
      router.navigate('home');
    });
  }

  function cleanup() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (keydownHandler) {
      window.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  }

  async function finishGame() {
    cleanup();
    const finalScore = getProgressMetrics().percent;
    sound.playEffect('levelUp');

    const wrapper = container.firstElementChild.firstElementChild;
    wrapper.innerHTML = `<p style="font-size:18px; color:#64748B; padding: 32px;">Menyimpan hasil sikat gigi...</p>`;

    let resp;
    try {
      resp = await api.post('/api/games/sikat-bersih/finish', {
        game_session_id: sessionData.session_id,
        skor: finalScore,
        detail: {
          elapsed_seconds: elapsedSeconds,
          debris_removed: debris.filter(d => d.removed).length,
          teeth_cleaned: teeth.filter(t => t.plaque <= 10).length,
        },
      });
    } catch (e) {
      resp = { skor: finalScore, kebersihan_tambah: 30, koin_didapat: 20, xp_didapat: 10 };
    }

    wrapper.innerHTML = `
      <div id="finish-mascot-box" style="width: 150px; height: 150px; margin: 0 auto 10px auto;"></div>
      <h2 style="color: var(--color-title); font-size: 28px; font-weight: 800; margin: 0 0 8px 0;">
        Gigi Berkilau Bersih!
      </h2>
      <p style="color: #475569; font-size: 16px; margin: 0 0 22px 0;">
        Hebat sekali! Kamu sudah membersihkan sisa makanan, menggosok plak kuning, dan berkumur sampai gigi bersinar!
      </p>

      <div style="background: #E8F6FB; border: 2px solid var(--color-sky); border-bottom: 5px solid #67B7E1; border-radius: 20px; padding: 18px; margin-bottom: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 14px;">
        <div>
          <div style="font-size: 12px; color: #64748B; font-weight: 700;">Hasil Bersih</div>
          <div style="font-size: 24px; font-weight: 800; color: #0284C7;">${resp.skor}%</div>
        </div>
        <div>
          <div style="font-size: 12px; color: #64748B; font-weight: 700;">Kebersihan</div>
          <div style="font-size: 24px; font-weight: 800; color: #16A34A;">+${resp.kebersihan_tambah}%</div>
        </div>
        <div>
          <div style="font-size: 12px; color: #64748B; font-weight: 700;">Koin Didapat</div>
          <div style="font-size: 24px; font-weight: 800; color: #B45309; display: inline-flex; align-items: center; gap: 5px;">+${resp.koin_didapat} ${coinSvg(22)}</div>
        </div>
        <div>
          <div style="font-size: 12px; color: #64748B; font-weight: 700;">XP Naik</div>
          <div style="font-size: 24px; font-weight: 800; color: #7C3AED;">+${resp.xp_didapat}</div>
        </div>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
        <button id="btn-play-again" class="dento-btn-3d" style="min-height: 50px; padding: 12px 26px; background: linear-gradient(180deg, #14B8A6, #0D9488); --btn-lip: #0F766E; color: #fff; font-size: 16px;">
          Sikat Lagi ↻
        </button>
        <button id="btn-back-home" class="dento-btn-3d" style="min-height: 50px; padding: 12px 26px; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff; font-size: 16px;">
          Kembali ke Rumah &rarr;
        </button>
      </div>
    `;

    const fmBox = wrapper.querySelector('#finish-mascot-box');
    mascotInstance = createMascot(fmBox, {
      expression: 'bersih',
      pose: 'atas',
      kebersihan: 100,
    }, { size: 145, animated: true });
    mascotInstance.react('dance');

    wrapper.querySelector('#btn-play-again')?.addEventListener('click', () => {
      createSikatBersihGame(container, router);
    });
    wrapper.querySelector('#btn-back-home')?.addEventListener('click', () => {
      router.navigate('home');
    });
  }

  renderGame();

  return {
    destroy() {
      cleanup();
      if (mascotInstance) mascotInstance.destroy();
    },
  };
}

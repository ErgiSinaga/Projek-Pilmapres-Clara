import { C } from './parts.js';

export const ACCESSORIES = {
  topi: {
    // Topi dokter: topi perawat/dokter putih dengan pita biru langit dan tanda plus merah
    dokter: `
      <g id="acc-topi-dokter">
        <path d="M48 24C48 6 65 -4 100 -4C135 -4 152 6 152 24L155 36C155 40 152 44 146 44L54 44C48 44 45 40 45 36Z" fill="#FFFFFF" stroke="${C.navy}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M48 34H152" stroke="${C.sky}" stroke-width="6"/>
        <rect x="96" y="8" width="8" height="20" rx="2" fill="#E85D5D"/>
        <rect x="90" y="14" width="20" height="8" rx="2" fill="#E85D5D"/>
      </g>
    `,
    // Topi merah: topi pahlawan merah dengan bintang emas di depan
    merah: `
      <g id="acc-topi-merah">
        <path d="M48 24C48 6 65 -6 100 -6C135 -6 152 6 152 24L158 38C158 42 154 46 148 46L52 46C46 46 42 42 42 38Z" fill="#E85D5D" stroke="#B93A3A" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="100,14 102.5,21 110,21.5 104,26.5 106,34 100,30 94,34 96,26.5 90,21.5 97.5,21" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
    `,
  },
  kacamata: {
    // Kacamata bulat: lensa lingkaran r=15, pusat di (78, 76) dan (122, 76), jembatan y=76
    bulat: `
      <g id="acc-kacamata-bulat">
        <circle cx="78" cy="76" r="17" fill="rgba(255,255,255,0.25)" stroke="${C.navy}" stroke-width="4"/>
        <circle cx="122" cy="76" r="17" fill="rgba(255,255,255,0.25)" stroke="${C.navy}" stroke-width="4"/>
        <line x1="95" y1="76" x2="105" y2="76" stroke="${C.navy}" stroke-width="4" stroke-linecap="round"/>
        <line x1="61" y1="76" x2="48" y2="72" stroke="${C.navy}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="139" y1="76" x2="152" y2="72" stroke="${C.navy}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M72 68A10 10 0 0 1 84 68" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8"/>
        <path d="M116 68A10 10 0 0 1 128 68" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8"/>
      </g>
    `,
    // Kacamata bintang emas
    bintang: `
      <g id="acc-kacamata-bintang">
        <g transform="translate(78 76)">
          <polygon points="0,-17 5,-5 17,-5 8,3 11,15 0,8 -11,15 -8,3 -17,-5 -5,-5" fill="rgba(255,214,90,0.3)" stroke="${C.goldDark}" stroke-width="3" stroke-linejoin="round"/>
        </g>
        <g transform="translate(122 76)">
          <polygon points="0,-17 5,-5 17,-5 8,3 11,15 0,8 -11,15 -8,3 -17,-5 -5,-5" fill="rgba(255,214,90,0.3)" stroke="${C.goldDark}" stroke-width="3" stroke-linejoin="round"/>
        </g>
        <line x1="94" y1="76" x2="106" y2="76" stroke="${C.goldDark}" stroke-width="4" stroke-linecap="round"/>
      </g>
    `,
  },
  latar: {
    ruangan: `
      <svg viewBox="0 0 800 500" class="room-bg" style="width:100%;height:100%;" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EFF9FE"/>
            <stop offset="100%" stop-color="#CDEAF9"/>
          </linearGradient>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A8DCF2"/>
            <stop offset="100%" stop-color="#7BC5E6"/>
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="rugGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFDF7"/>
            <stop offset="100%" stop-color="#FFE599"/>
          </radialGradient>
        </defs>
        <!-- Dinding & Plint -->
        <rect x="0" y="0" width="800" height="356" fill="url(#wallGrad)"/>
        <!-- Pola garis dinding lembut -->
        <g opacity="0.18" stroke="#89C9E8" stroke-width="1.5">
          <line x1="60" y1="0" x2="60" y2="346"/><line x1="160" y1="0" x2="160" y2="346"/>
          <line x1="260" y1="0" x2="260" y2="346"/><line x1="360" y1="0" x2="360" y2="346"/>
          <line x1="460" y1="0" x2="460" y2="346"/><line x1="560" y1="0" x2="560" y2="346"/>
          <line x1="660" y1="0" x2="660" y2="346"/><line x1="760" y1="0" x2="760" y2="346"/>
        </g>
        <rect x="0" y="346" width="800" height="14" fill="#FFFFFF" opacity="0.72"/>
        <!-- Lantai berperspektif + karpet hangat -->
        <rect x="0" y="360" width="800" height="140" fill="url(#floorGrad)"/>
        <line x1="0" y1="360" x2="800" y2="360" stroke="#6BB6DB" stroke-width="4"/>
        <ellipse cx="400" cy="415" rx="230" ry="38" fill="url(#rugGrad)" stroke="#FFD65A" stroke-width="4" opacity="0.92"/>
        <!-- Jendela dengan sinar matahari hangat -->
        <polygon points="104,70 226,70 365,360 140,360" fill="url(#sunBeam)"/>
        <rect x="86" y="56" width="148" height="186" rx="20" fill="#B5DDF2" opacity="0.45"/>
        <rect x="90" y="60" width="140" height="178" rx="16" fill="#FFFFFF" stroke="#4AA8D8" stroke-width="6"/>
        <rect x="102" y="72" width="116" height="154" rx="10" fill="#C7EDFC"/>
        <circle cx="138" cy="110" r="18" fill="#FFE58F"/>
        <path d="M162 134 Q179 119 196 134 Q208 134 208 147 H152 Q152 134 162 134 Z" fill="#FFFFFF" opacity="0.92"/>
        <line x1="160" y1="72" x2="160" y2="226" stroke="#4AA8D8" stroke-width="4"/>
        <line x1="102" y1="149" x2="218" y2="149" stroke="#4AA8D8" stroke-width="4"/>
        <!-- Poster edukasi kecil di dinding kiri-tengah -->
        <rect x="268" y="96" width="66" height="82" rx="10" fill="#FFFFFF" stroke="#7AC2E6" stroke-width="3.5"/>
        <rect x="275" y="103" width="52" height="50" rx="6" fill="#E8F8F5"/>
        <path d="M301 112C295 110 289 114 289 122C289 128 292 131 293 139C294 143 297 144 299 141C300 139 302 139 303 141C305 144 308 143 309 139C310 131 313 128 313 122C313 114 307 110 301 112Z" fill="#FFFFFF" stroke="#4AA8D8" stroke-width="2.5"/>
        <rect x="282" y="160" width="38" height="6" rx="3" fill="#4AA8D8" opacity="0.65"/>
        <!-- Jam dinding ramah di kanan-tengah -->
        <circle cx="516" cy="120" r="28" fill="#FFFFFF" stroke="#4AA8D8" stroke-width="4"/>
        <circle cx="516" cy="120" r="22" fill="#F4FAFD"/>
        <line x1="516" y1="120" x2="516" y2="105" stroke="#25435C" stroke-width="3" stroke-linecap="round"/>
        <line x1="516" y1="120" x2="528" y2="124" stroke="#E85D5D" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="516" cy="120" r="3" fill="#25435C"/>
        <!-- Rak dinding berdimensi -->
        <rect x="580" y="84" width="134" height="106" rx="14" fill="#A6D5EE" opacity="0.5"/>
        <rect x="584" y="78" width="130" height="104" rx="14" fill="#FFFFFF" stroke="#4AA8D8" stroke-width="5"/>
        <line x1="584" y1="130" x2="714" y2="130" stroke="#4AA8D8" stroke-width="4"/>
        <!-- Botol & gelas kumur -->
        <rect x="600" y="96" width="18" height="30" rx="5" fill="#4AA8D8"/>
        <rect x="604" y="90" width="10" height="6" rx="2" fill="#2F7FAE"/>
        <rect x="626" y="92" width="22" height="34" rx="6" fill="#FFB3C1"/>
        <rect x="660" y="142" width="34" height="22" rx="6" fill="#FFD65A" stroke="#D9A400" stroke-width="2"/>
        <!-- Tanaman pot lucu di lantai kiri -->
        <ellipse cx="124" cy="368" rx="26" ry="6" fill="#6BB6DB" opacity="0.4"/>
        <path d="M106 334 H142 L136 366 H112 Z" fill="#F59E0B" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="102" y="326" width="44" height="10" rx="4" fill="#FBBF24" stroke="#D97706" stroke-width="2.5"/>
        <path d="M124 326 Q102 300 108 282 Q122 296 124 326 Z" fill="#4FBF8A"/>
        <path d="M124 326 Q146 298 142 280 Q128 296 124 326 Z" fill="#34D399"/>
        <path d="M124 326 Q124 290 124 274 Q134 294 124 326 Z" fill="#10B981"/>
        <!-- Meja kecil kanan dengan gelas air putih -->
        <rect x="668" y="324" width="66" height="10" rx="5" fill="#FFFDF7" stroke="#4AA8D8" stroke-width="2.5"/>
        <rect x="676" y="334" width="8" height="34" rx="3" fill="#9BD2ED"/>
        <rect x="718" y="334" width="8" height="34" rx="3" fill="#9BD2ED"/>
        <path d="M692 298 H710 L708 324 H694 Z" fill="#E0F4FD" stroke="#4AA8D8" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M694 308 H708 L707 322 H695 Z" fill="#7DD3FC" opacity="0.75"/>
      </svg>
    `,
    taman: `
      <svg viewBox="0 0 800 500" class="room-bg" style="width:100%;height:100%;" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#9BD8F8"/>
            <stop offset="65%" stop-color="#D7F0FD"/>
            <stop offset="100%" stop-color="#F2FAFF"/>
          </linearGradient>
          <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7AE091"/>
            <stop offset="100%" stop-color="#3DB35B"/>
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF099"/>
            <stop offset="70%" stop-color="#FFE58F" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#FFE58F" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="800" height="350" fill="url(#skyGrad)"/>
        <!-- Matahari bersinar lembut -->
        <circle cx="120" cy="90" r="78" fill="url(#sunGlow)"/>
        <circle cx="120" cy="90" r="38" fill="#FFE066"/>
        <!-- Awan berdimensi -->
        <path d="M235 106 Q255 74 290 88 Q322 60 355 88 Q385 94 385 120 Q365 138 248 134 Z" fill="#D5EEFA"/>
        <path d="M240 100 Q260 70 290 85 Q320 60 350 85 Q380 90 380 115 Q360 132 250 128 Z" fill="#FFFFFF"/>
        <path d="M520 80 Q540 55 570 70 Q600 50 625 75 Q650 80 650 105 Q630 120 530 115 Z" fill="#FFFFFF" opacity="0.95"/>
        <!-- Bukit berlapis -->
        <ellipse cx="620" cy="360" rx="340" ry="110" fill="#9DE8AE"/>
        <ellipse cx="220" cy="390" rx="400" ry="125" fill="#82DC97"/>
        <rect x="0" y="340" width="800" height="160" fill="url(#grassGrad)"/>
        <!-- Bunga kecil -->
        <circle cx="150" cy="384" r="10" fill="#FFFDF7"/>
        <circle cx="150" cy="384" r="4.5" fill="#FFD65A"/>
        <circle cx="680" cy="396" r="10" fill="#FFB3C1"/>
        <circle cx="680" cy="396" r="4.5" fill="#FFD65A"/>
        <circle cx="590" cy="422" r="8" fill="#FFFDF7"/>
        <circle cx="590" cy="422" r="4" fill="#4AA8D8"/>
      </svg>
    `,
    langit: `
      <svg viewBox="0 0 800 500" class="room-bg" style="width:100%;height:100%;" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="cosmicSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#142942"/>
            <stop offset="55%" stop-color="#27537E"/>
            <stop offset="100%" stop-color="#5BA3D4"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="800" height="500" fill="url(#cosmicSky)"/>
        <!-- Bintang-bintang -->
        <circle cx="80" cy="70" r="3" fill="#FFFDF7" opacity="0.9"/>
        <circle cx="160" cy="130" r="2.5" fill="#FFD65A" opacity="0.85"/>
        <circle cx="280" cy="50" r="3.5" fill="#FFFDF7" opacity="0.9"/>
        <circle cx="390" cy="110" r="2" fill="#FFFDF7" opacity="0.8"/>
        <circle cx="500" cy="45" r="3" fill="#FFD65A" opacity="0.9"/>
        <circle cx="650" cy="90" r="3.5" fill="#FFFDF7" opacity="0.95"/>
        <circle cx="720" cy="160" r="2.5" fill="#FFFDF7" opacity="0.75"/>
        <!-- Bulan sabit ramah dengan halo -->
        <circle cx="686" cy="72" r="44" fill="#FFE58F" opacity="0.16"/>
        <path d="M680 50 A26 26 0 1 0 710 86 A22 22 0 1 1 680 50 Z" fill="#FFE58F"/>
        <!-- Awan malam berlapis -->
        <path d="M-20 420 Q120 370 270 415 Q420 380 560 415 Q700 375 820 425 L820 500 L-20 500 Z" fill="rgba(255,255,255,0.14)"/>
        <path d="M-20 450 Q100 405 240 440 Q380 410 520 440 Q680 405 820 450 L820 500 L-20 500 Z" fill="rgba(255,255,255,0.24)"/>
      </svg>
    `,
  },
};

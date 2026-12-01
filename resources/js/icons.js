/**
 * Koleksi Ikon SVG Kustom Toothy Tooth Buddy
 * Memastikan semua elemen visual tampil tajam dan penuh warna di Windows 10/11, macOS, & Android
 * tanpa kotak kosong dari emoji yang belum didukung OS.
 */

export function coinSvg(size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="display:inline-block;vertical-align:middle;flex-shrink:0;">` +
    `<circle cx="12" cy="12" r="10" fill="#F59E0B" stroke="#B45309" stroke-width="1.8"/>` +
    `<circle cx="12" cy="12" r="7.5" fill="#FFD65A"/>` +
    `<path d="M8 7.5 A6.5 6.5 0 0 1 15.5 6.5" fill="none" stroke="#FEF9C3" stroke-width="1.6" stroke-linecap="round"/>` +
    `<polygon points="12,7.2 13.3,10.3 16.6,10.6 14.1,12.7 14.9,16 12,14.2 9.1,16 9.9,12.7 7.4,10.6 10.7,10.3" fill="#D97706"/>` +
  `</svg>`;
}

export function brushSvg(size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="display:inline-block;vertical-align:middle;flex-shrink:0;">` +
    `<path d="M4 20 L16 8" stroke="#0284C7" stroke-width="3.2" stroke-linecap="round"/>` +
    `<rect x="14.5" y="3.5" width="7" height="4.2" rx="1.6" transform="rotate(45 18 5.6)" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.8"/>` +
    `<path d="M19 3 L21 5" stroke="#FB7185" stroke-width="2" stroke-linecap="round"/>` +
  `</svg>`;
}

export function musicNoteSvg(on = true, size = 18) {
  if (!on) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
      `<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>` +
      `<line x1="3" y1="3" x2="21" y2="21" stroke="#EF4444" stroke-width="2.4"/>` +
    `</svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#0369A1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3" fill="#38BDF8"/><circle cx="18" cy="16" r="3" fill="#38BDF8"/>` +
  `</svg>`;
}

export function speakerSvg(muted = false, size = 18) {
  if (muted) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
      `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#CBD5E1"/>` +
      `<line x1="23" y1="9" x2="17" y2="15" stroke="#EF4444"/><line x1="17" y1="9" x2="23" y2="15" stroke="#EF4444"/>` +
    `</svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#25435C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#7DD3FC"/>` +
    `<path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>` +
  `</svg>`;
}

export function modalGameSvg(kind) {
  if (kind === 'urutan') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;"><rect x="3" y="3" width="18" height="18" rx="5" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/><path d="M8 9h8M8 13h6M8 17h4" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }
  if (kind === 'sikat') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;"><circle cx="12" cy="12" r="10" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/><path d="M7 17 L15 9" stroke="#0F766E" stroke-width="2.6" stroke-linecap="round"/><rect x="13.5" y="5" width="5.5" height="3.2" rx="1.2" transform="rotate(45 16 6.5)" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/></svg>`;
  }
  if (kind === 'memory') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;"><rect x="3" y="5" width="12" height="15" rx="3" fill="#FCE7F3" stroke="#DB2777" stroke-width="2"/><rect x="9" y="3" width="12" height="15" rx="3" fill="#FFFFFF" stroke="#DB2777" stroke-width="2"/><circle cx="15" cy="10.5" r="2.5" fill="#F472B6"/></svg>`;
  }
  if (kind === 'kuis') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;"><circle cx="12" cy="12" r="10" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/><polygon points="13 5 7 13 12 13 11 19 17 11 12 11 13 5" fill="#F59E0B" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  }
  // basmi-kuman
  return `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;"><path d="M12 2 L20 5.5 V11.5 C20 16.5 16.5 20 12 22 C7.5 20 4 16.5 4 11.5 V5.5 Z" fill="#EDE9FE" stroke="#7C3AED" stroke-width="2" stroke-linejoin="round"/><polygon points="12,6.5 13.4,10 17,10.3 14.3,12.6 15.1,16.2 12,14.3 8.9,16.2 9.7,12.6 7,10.3 10.6,10" fill="#8B5CF6"/></svg>`;
}

/**
 * Ikon SVG tajam untuk 6 pasang kartu Memory Fakta Gigi (menggantikan emoji yang kosong di Windows 10)
 */
export function memoryCardSvg(pairId, size = 46) {
  const wrap = (inner) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" style="display:block;flex-shrink:0;">${inner}</svg>`;

  if (pairId === 'sikat') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2.5"/>` +
      `<path d="M14 48 L42 20" stroke="#0284C7" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M16 46 L39 23" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>` +
      `<g transform="translate(44 18) rotate(45)"><rect x="-10" y="-7" width="20" height="12" rx="4" fill="#FFFFFF" stroke="#0369A1" stroke-width="2.5"/><path d="M-6 -7 V-12 M-2 -7 V-12 M2 -7 V-12 M6 -7 V-12" stroke="#F472B6" stroke-width="2.5" stroke-linecap="round"/></g>`
    );
  }
  if (pairId === 'pasta') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#CCFBF1" stroke="#5EEAD4" stroke-width="2.5"/>` +
      `<path d="M16 42 L38 20 L48 30 L26 52 Z" fill="#FFFFFF" stroke="#0F766E" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M22 36 L34 24 L42 32 L30 44 Z" fill="#14B8A6"/>` +
      `<rect x="43" y="16" width="8" height="8" rx="2" transform="rotate(45 47 20)" fill="#0284C7"/>` +
      `<circle cx="51" cy="14" r="4" fill="#38BDF8"/>`
    );
  }
  if (pairId === 'apel') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#FEF2F2" stroke="#FECACA" stroke-width="2.5"/>` +
      `<path d="M32 21 C20 16, 13 28, 15 40 C17 51, 26 55, 32 52 C38 55, 47 51, 49 40 C51 28, 44 16, 32 21 Z" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>` +
      `<path d="M32 21 Q34 13 39 11" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M34 16 Q44 11 45 19 Q38 21 34 16 Z" fill="#22C55E" stroke="#15803D" stroke-width="1.8"/>` +
      `<ellipse cx="24" cy="31" rx="3" ry="6" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 24 31)"/>`
    );
  }
  if (pairId === 'air') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#E0F4FD" stroke="#7DD3FC" stroke-width="2.5"/>` +
      `<path d="M32 12 Q49 32 49 42 A17 17 0 0 1 15 42 Q15 32 32 12 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M24 40 Q25 48 32 50" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>` +
      `<circle cx="25" cy="33" r="3" fill="#FFFFFF" opacity="0.85"/>`
    );
  }
  if (pairId === 'dokter') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#EDE9FE" stroke="#C4B5FD" stroke-width="2.5"/>` +
      `<path d="M18 18 V30 A12 12 0 0 0 42 30 V18" fill="none" stroke="#4C1D95" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M30 42 V48 A6 6 0 0 0 42 48 V40" fill="none" stroke="#4C1D95" stroke-width="3.5" stroke-linecap="round"/>` +
      `<circle cx="42" cy="36" r="6" fill="#A78BFA" stroke="#4C1D95" stroke-width="2.5"/>` +
      `<circle cx="18" cy="17" r="3.5" fill="#7C3AED"/><circle cx="42" cy="17" r="3.5" fill="#7C3AED"/>`
    );
  }
  if (pairId === 'keju') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#FFFBEB" stroke="#FDE68A" stroke-width="2.5"/>` +
      `<path d="M13 44 L13 28 L46 18 L51 28 V44 Z" fill="#FBBF24" stroke="#B45309" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<polygon points="13,28 46,18 51,28" fill="#FDE047" stroke="#B45309" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="24" cy="37" r="4" fill="#D97706" opacity="0.55"/>` +
      `<circle cx="37" cy="34" r="3" fill="#D97706" opacity="0.55"/>` +
      `<circle cx="43" cy="40" r="2.5" fill="#D97706" opacity="0.55"/>`
    );
  }
  if (pairId === 'benang') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#FDF2F8" stroke="#FBCFE8" stroke-width="2.5"/>` +
      `<path d="M32 13 C22 13, 18 22, 22 30 L28 34 V51 C28 54, 36 54, 36 51 V34 L42 30 C44 24, 41 16, 36 15" fill="none" stroke="#EC4899" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<line x1="23" y1="22" x2="39" y2="22" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M32 39 V49" stroke="#38BDF8" stroke-width="3" stroke-dasharray="3 3" stroke-linecap="round"/>`
    );
  }
  if (pairId === 'susu') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2.5"/>` +
      `<path d="M21 26 H43 V51 H21 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<polygon points="21,26 32,15 43,26" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<rect x="25" y="34" width="14" height="10" rx="3" fill="#38BDF8"/>`
    );
  }
  if (pairId === 'wortel') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#FFF7ED" stroke="#FED7AA" stroke-width="2.5"/>` +
      `<path d="M18 46 L42 20 C47 25 47 31 42 36 L22 50 C19 52 16 49 18 46 Z" fill="#F97316" stroke="#C2410C" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M42 20 Q49 12 52 17 M42 20 Q44 11 49 13 M42 20 Q52 19 50 24" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round"/>`
    );
  }
  if (pairId === 'waktu') {
    return wrap(
      `<circle cx="32" cy="32" r="28" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="2.5"/>` +
      `<circle cx="32" cy="34" r="16" fill="#FFFFFF" stroke="#0D9488" stroke-width="3"/>` +
      `<rect x="28" y="13" width="8" height="4" rx="2" fill="#0D9488"/>` +
      `<line x1="32" y1="34" x2="32" y2="24" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="32" y1="34" x2="40" y2="38" stroke="#14B8A6" stroke-width="2.5" stroke-linecap="round"/>` +
      `<circle cx="32" cy="34" r="2.5" fill="#0F766E"/>`
    );
  }
  // Kartu tertutup (bagian belakang)
  return wrap(
    `<circle cx="32" cy="32" r="24" fill="#FFFFFF" stroke="#7CC5E8" stroke-width="3"/>` +
    `<path d="M26 24 C26 19, 38 19, 38 25 C38 29, 32 30, 32 35" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>` +
    `<circle cx="32" cy="43" r="2.8" fill="#0284C7"/>`
  );
}

/**
 * Ikon SVG kustom untuk semua 22 makanan di Pilah Makanan (tidak pernah kosong / duplikat apel)
 */
export function foodSvg(svgKey, size = 76) {
  const wrap = (inner) => `<svg width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true" style="display:block;margin:0 auto;">${inner}</svg>`;
  switch (svgKey) {
    case 'apel':
      return wrap(`<path d="M40 24 C24 18, 15 32, 17 48 C19 63, 31 69, 40 65 C49 69, 61 63, 63 48 C65 32, 56 18, 40 24 Z" fill="#EF4444" stroke="#991B1B" stroke-width="3.5"/><path d="M40 24 Q43 13 50 11" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/><path d="M43 18 Q56 12 58 22 Q48 25 43 18 Z" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/><ellipse cx="29" cy="38" rx="4" ry="8" fill="#fff" opacity="0.45" transform="rotate(-18 29 38)"/>`);
    case 'wortel':
      return wrap(`<path d="M24 58 L54 22 C60 28 60 36 54 42 L28 64 C24 66 22 62 24 58 Z" fill="#F97316" stroke="#C2410C" stroke-width="3.5" stroke-linejoin="round"/><path d="M54 22 Q64 12 68 18 M54 22 Q56 10 62 12 M54 22 Q68 20 66 26" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/><path d="M36 44 L42 50 M44 34 L50 40" stroke="#FED7AA" stroke-width="2.5" stroke-linecap="round"/>`);
    case 'air_putih':
      return wrap(`<path d="M22 18 H58 L53 66 H27 Z" fill="#E0F4FD" stroke="#0284C7" stroke-width="3.5" stroke-linejoin="round"/><path d="M25 34 H55 L52 63 H28 Z" fill="#38BDF8" opacity="0.8"/><path d="M31 24 V56" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>`);
    case 'susu':
      return wrap(`<path d="M24 28 H56 V66 H24 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="3.5" stroke-linejoin="round"/><polygon points="24,28 40,14 56,28" fill="#BAE6FD" stroke="#0284C7" stroke-width="3.5" stroke-linejoin="round"/><rect x="28" y="42" width="24" height="14" rx="4" fill="#38BDF8"/>`);
    case 'keju':
      return wrap(`<path d="M14 56 V34 L56 20 L64 34 V56 Z" fill="#FBBF24" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/><polygon points="14,34 56,20 64,34" fill="#FDE047" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="46" r="5" fill="#D97706" opacity="0.5"/><circle cx="48" cy="42" r="4" fill="#D97706" opacity="0.5"/>`);
    case 'brokoli':
      return wrap(`<path d="M34 44 H46 L48 66 H32 Z" fill="#86EFAC" stroke="#15803D" stroke-width="3.5" stroke-linejoin="round"/><circle cx="28" cy="34" r="13" fill="#22C55E" stroke="#15803D" stroke-width="3"/><circle cx="52" cy="34" r="13" fill="#22C55E" stroke="#15803D" stroke-width="3"/><circle cx="40" cy="24" r="14" fill="#16A34A" stroke="#15803D" stroke-width="3"/>`);
    case 'bayam':
      return wrap(`<path d="M40 66 V28" stroke="#15803D" stroke-width="4" stroke-linecap="round"/><path d="M40 52 C18 48, 16 24, 34 18 C46 24, 46 42, 40 52 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/><path d="M40 46 C62 42, 64 20, 46 16 C36 22, 36 38, 40 46 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3"/>`);
    case 'stroberi':
      return wrap(`<path d="M40 66 C24 58, 18 38, 24 26 C30 20, 50 20, 56 26 C62 38, 56 58, 40 66 Z" fill="#F43F5E" stroke="#BE123C" stroke-width="3.5"/><path d="M26 24 L40 16 L54 24 L46 28 L40 22 L34 28 Z" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/><circle cx="33" cy="38" r="2" fill="#FEF08A"/><circle cx="46" cy="38" r="2" fill="#FEF08A"/><circle cx="40" cy="48" r="2" fill="#FEF08A"/><circle cx="34" cy="54" r="2" fill="#FEF08A"/><circle cx="46" cy="54" r="2" fill="#FEF08A"/>`);
    case 'mentimun':
      return wrap(`<rect x="16" y="30" width="48" height="22" rx="11" transform="rotate(-24 40 41)" fill="#4ADE80" stroke="#15803D" stroke-width="3.5"/><circle cx="48" cy="48" r="14" fill="#DCFCE7" stroke="#16A34A" stroke-width="3.5"/><circle cx="45" cy="46" r="2" fill="#16A34A"/><circle cx="51" cy="46" r="2" fill="#16A34A"/><circle cx="48" cy="52" r="2" fill="#16A34A"/>`);
    case 'kacang':
      return wrap(`<path d="M40 14 C56 26, 60 54, 40 66 C20 54, 24 26, 40 14 Z" fill="#D97706" stroke="#78350F" stroke-width="3.5"/><path d="M35 28 Q34 42 36 54 M45 28 Q46 42 44 54" stroke="#92400E" stroke-width="2.5" stroke-linecap="round"/>`);
    case 'pisang':
      return wrap(`<path d="M18 52 C28 66, 58 60, 64 26 C64 20, 56 18, 54 24 C48 44, 34 50, 22 46 C18 45, 15 48, 18 52 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="3.5" stroke-linejoin="round"/><path d="M57 20 L61 14" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>`);
    case 'permen':
      return wrap(`<polygon points="14,24 26,38 14,54" fill="#F472B6" stroke="#BE185D" stroke-width="3" stroke-linejoin="round"/><polygon points="66,24 54,38 66,54" fill="#F472B6" stroke="#BE185D" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="40" r="18" fill="#EC4899" stroke="#BE185D" stroke-width="3.5"/><path d="M26 34 Q40 24 54 34 M26 46 Q40 56 54 46" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>`);
    case 'soda':
      return wrap(`<rect x="24" y="20" width="32" height="46" rx="7" fill="#EF4444" stroke="#991B1B" stroke-width="3.5"/><rect x="27" y="15" width="26" height="6" rx="2" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/><path d="M24 38 Q40 30 56 38 V48 Q40 40 24 48 Z" fill="#FFFFFF"/><circle cx="58" cy="14" r="3" fill="#38BDF8"/><circle cx="64" cy="22" r="2.5" fill="#38BDF8"/>`);
    case 'cokelat':
      return wrap(`<rect x="20" y="14" width="40" height="52" rx="6" fill="#78350F" stroke="#451A03" stroke-width="3.5"/><path d="M20 31 H60 M20 48 H60 M40 14 V66" stroke="#451A03" stroke-width="3"/><rect x="20" y="42" width="40" height="24" rx="4" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>`);
    case 'eskrim':
      return wrap(`<polygon points="26,42 54,42 40,70" fill="#F59E0B" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="34" r="12" fill="#F9A8D4" stroke="#DB2777" stroke-width="3"/><circle cx="48" cy="34" r="12" fill="#A5F3FC" stroke="#0284C7" stroke-width="3"/><circle cx="40" cy="22" r="12" fill="#FEF08A" stroke="#CA8A04" stroke-width="3"/>`);
    case 'lolipop':
      return wrap(`<line x1="40" y1="46" x2="40" y2="70" stroke="#94A3B8" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="30" r="18" fill="#A855F7" stroke="#6B21A8" stroke-width="3.5"/><path d="M40 18 A12 12 0 1 1 28 30 A7 7 0 1 1 40 35" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>`);
    case 'boba':
      return wrap(`<line x1="46" y1="10" x2="42" y2="28" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/><path d="M24 26 H56 L51 66 H29 Z" fill="#FDE68A" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/><rect x="21" y="22" width="38" height="7" rx="3.5" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/><circle cx="34" cy="58" r="3.5" fill="#451A03"/><circle cx="42" cy="60" r="3.5" fill="#451A03"/><circle cx="47" cy="54" r="3.5" fill="#451A03"/><circle cx="37" cy="51" r="3.5" fill="#451A03"/>`);
    case 'donat':
      return wrap(`<circle cx="40" cy="40" r="24" fill="#F59E0B" stroke="#B45309" stroke-width="3.5"/><path d="M18 36 C20 20, 60 20, 62 36 C56 44, 48 38, 42 44 C36 38, 24 44, 18 36 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/><circle cx="40" cy="40" r="8" fill="#E8F6FB" stroke="#B45309" stroke-width="3"/><circle cx="30" cy="28" r="2.2" fill="#FEF08A"/><circle cx="50" cy="29" r="2.2" fill="#38BDF8"/><circle cx="40" cy="24" r="2.2" fill="#4ADE80"/>`);
    case 'keripik':
      return wrap(`<rect x="20" y="16" width="40" height="48" rx="8" fill="#F97316" stroke="#C2410C" stroke-width="3.5"/><circle cx="40" cy="40" r="12" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/><path d="M35 38 Q40 34 45 38" fill="none" stroke="#B45309" stroke-width="2.5" stroke-linecap="round"/>`);
    case 'kue':
      return wrap(`<rect x="18" y="34" width="44" height="30" rx="6" fill="#FDE68A" stroke="#B45309" stroke-width="3.5"/><path d="M18 42 Q28 50 40 42 Q52 50 62 42 V34 H18 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/><line x1="40" y1="20" x2="40" y2="34" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/><path d="M40 11 Q45 17 40 21 Q35 17 40 11 Z" fill="#F59E0B"/>`);
    case 'gulakapas':
      return wrap(`<line x1="40" y1="48" x2="40" y2="70" stroke="#94A3B8" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="34" r="14" fill="#FBCFE8" stroke="#EC4899" stroke-width="3"/><circle cx="50" cy="34" r="14" fill="#FBCFE8" stroke="#EC4899" stroke-width="3"/><circle cx="40" cy="24" r="15" fill="#F9A8D4" stroke="#EC4899" stroke-width="3"/>`);
    default: // sirup & lainnya
      return wrap(`<rect x="26" y="26" width="28" height="40" rx="7" fill="#FB7185" stroke="#BE123C" stroke-width="3.5"/><rect x="33" y="14" width="14" height="12" rx="3" fill="#FDA4AF" stroke="#BE123C" stroke-width="3"/><rect x="30" y="38" width="20" height="14" rx="4" fill="#FFFFFF"/>`);
  }
}

export function shopItemSvg(slot, svgKey = '') {
  if (slot === 'jubah') {
    const color = svgKey === 'biru' ? '#3B82F6' : (svgKey === 'hijau' ? '#10B981' : '#E85D5D');
    const dark = svgKey === 'biru' ? '#1D4ED8' : (svgKey === 'hijau' ? '#047857' : '#B91C1C');
    return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
      `<path d="M18 14 C10 28, 6 44, 12 56 Q22 51 32 58 Q42 51 52 56 C58 44, 54 28, 46 14 Z" fill="${color}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="20" cy="15" r="4.5" fill="#FFD65A" stroke="#B45309" stroke-width="1.8"/>` +
      `<circle cx="44" cy="15" r="4.5" fill="#FFD65A" stroke="#B45309" stroke-width="1.8"/>` +
      `<path d="M24 15 Q32 22 40 15" fill="none" stroke="#FFD65A" stroke-width="2.5" stroke-linecap="round"/>` +
    `</svg>`;
  }
  if (slot === 'kacamata') {
    if (svgKey === 'bintang') {
      return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
        `<polygon points="19,18 22,26 30,26 24,31 26,39 19,34 12,39 14,31 8,26 16,26" fill="#FEF08A" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<polygon points="45,18 48,26 56,26 50,31 52,39 45,34 38,39 40,31 34,26 42,26" fill="#FEF08A" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<line x1="29" y1="29" x2="35" y2="29" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>` +
      `</svg>`;
    }
    return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
      `<circle cx="19" cy="33" r="11" fill="#E0F2FE" stroke="#25435C" stroke-width="3.5"/>` +
      `<circle cx="45" cy="33" r="11" fill="#E0F2FE" stroke="#25435C" stroke-width="3.5"/>` +
      `<line x1="30" y1="33" x2="34" y2="33" stroke="#25435C" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M15 28 A6 6 0 0 1 22 28" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M41 28 A6 6 0 0 1 48 28" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>` +
    `</svg>`;
  }
  if (slot === 'topi') {
    const isRed = svgKey === 'merah';
    return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
      `<path d="M12 38 C12 20, 22 14, 32 14 C42 14, 52 20, 52 38 L55 46 C55 49, 52 51, 48 51 H16 C12 51, 9 49, 9 46 Z" fill="${isRed ? '#E85D5D' : '#FFFFFF'}" stroke="${isRed ? '#B91C1C' : '#25435C'}" stroke-width="3" stroke-linejoin="round"/>` +
      (isRed
        ? `<polygon points="32,22 34.5,29 42,29.5 36,34 38,41 32,37 26,41 28,34 22,29.5 29.5,29" fill="#FFD65A" stroke="#B45309" stroke-width="1.5"/>`
        : `<line x1="12" y1="42" x2="52" y2="42" stroke="#4AA8D8" stroke-width="4"/><rect x="29" y="21" width="6" height="14" rx="1.5" fill="#E85D5D"/><rect x="25" y="25" width="14" height="6" rx="1.5" fill="#E85D5D"/>`) +
    `</svg>`;
  }
  const isNight = svgKey === 'langit';
  return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
    `<rect x="8" y="12" width="48" height="40" rx="10" fill="${isNight ? '#1E3A5F' : '#BAE6FD'}" stroke="#4AA8D8" stroke-width="3"/>` +
    (isNight
      ? `<path d="M40 20 A8 8 0 1 0 48 30 A6.5 6.5 0 1 1 40 20 Z" fill="#FFE58F"/><circle cx="20" cy="24" r="2" fill="#FFFFFF"/><circle cx="28" cy="20" r="1.8" fill="#FFD65A"/><path d="M8 44 Q24 38 38 43 Q48 39 56 44 V52 H8 Z" fill="rgba(255,255,255,0.28)"/>`
      : `<circle cx="21" cy="24" r="6" fill="#FFD65A"/><path d="M8 42 Q26 32 42 40 Q50 36 56 42 V52 H8 Z" fill="#4ADE80"/>`) +
  `</svg>`;
}

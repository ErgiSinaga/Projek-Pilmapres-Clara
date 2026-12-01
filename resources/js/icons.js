/**
 * Ikon SVG kustom Dento agar tampil tajam di semua sistem operasi (termasuk Windows 10)
 * tanpa bergantung pada font emoji bawaan.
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
  // Latar (taman / langit)
  const isNight = svgKey === 'langit';
  return `<svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">` +
    `<rect x="8" y="12" width="48" height="40" rx="10" fill="${isNight ? '#1E3A5F' : '#BAE6FD'}" stroke="#4AA8D8" stroke-width="3"/>` +
    (isNight
      ? `<path d="M40 20 A8 8 0 1 0 48 30 A6.5 6.5 0 1 1 40 20 Z" fill="#FFE58F"/><circle cx="20" cy="24" r="2" fill="#FFFFFF"/><circle cx="28" cy="20" r="1.8" fill="#FFD65A"/><path d="M8 44 Q24 38 38 43 Q48 39 56 44 V52 H8 Z" fill="rgba(255,255,255,0.28)"/>`
      : `<circle cx="21" cy="24" r="6" fill="#FFD65A"/><path d="M8 42 Q26 32 42 40 Q50 36 56 42 V52 H8 Z" fill="#4ADE80"/>`) +
  `</svg>`;
}

import { C, CAPES, EXPR, POSES, MOUTH_CLOSED, SPARKLES_HERO, cape, SHOES, body, overlay, CLASPS, BADGE, HEADGEAR } from './parts.js';
import { ACCESSORIES } from './accessories.js';   // topi, kacamata (SVG buatan sendiri, lihat A.7)
import { sound } from '../audio.js';
import './mascot.css';

const LABEL = { senang: 'senang', semangat: 'bersemangat', bingung: 'bingung', sedih: 'sedih', makan: 'sedang makan', tidur: 'tidur', bersih: 'bersih berkilau' };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let uid = 0;

// Tipe reaksi yang tersedia
const REACT_TYPES = ['jump', 'wobble', 'pop', 'dance', 'nod'];

export function mascotSVG(state = {}, { animated = true, size = 400 } = {}) {
  const { expression = 'senang', pose = 'sikat', kebersihan = 100, equipped = {} } = state;
  const e = EXPR[expression] ?? EXPR.senang;
  const p = POSES[pose] ?? POSES.turun;
  const id = ++uid;
  const hat = equipped.topi ? (ACCESSORIES.topi[equipped.topi] ?? HEADGEAR) : HEADGEAR;
  const glasses = equipped.kacamata ? (ACCESSORIES.kacamata[equipped.kacamata] ?? '') : '';
  return `<svg class="mascot${animated ? '' : ' is-static'}" viewBox="-30 -28 260 300" width="${size}" height="${Math.round(size * 300 / 260)}" role="img" aria-label="Toothy Tooth Buddy, pahlawan gigi sehat, ${LABEL[expression] ?? 'senang'}">` +
    `<g class="m-shadow"><ellipse cx="100" cy="236" rx="62" ry="8" fill="${C.navy}"/></g>` +
    `<g class="m-react">` +
      SHOES +
      `<g class="m-bob">` +
        cape(equipped.jubah ?? 'merah') + body(id) + overlay(kebersihan) + CLASPS + BADGE + hat +
        `<g class="m-brows">${e.brows ?? ''}</g>` +
        `<g class="m-look"><g class="m-a m-blink"><g class="m-eyes">${e.eyes}</g></g></g>` + glasses +
        `<g class="m-cheeks">${e.cheeks}</g><g class="m-mouth">${e.mouth}</g><g class="m-extra">${e.extra ?? ''}</g>` +
        p.l + p.r +
      `</g>` +
    `</g>` +
    `<g class="m-burst-layer"></g>` +
    (animated && expression !== 'bersih' ? SPARKLES_HERO : '') +
    `</svg>`;
}

// Komponen hidup. host = elemen kontainer. Hanya SATU instance beranimasi per layar; instance kecil pakai animated:false.
export function createMascot(host, initial = {}, { animated = true, size = 400, track = true, sleepAfter = 0, enableClick = true, onInteract = null } = {}) {
  let state = { expression: 'senang', pose: 'sikat', kebersihan: 100, equipped: {}, ...initial };
  let lastStructural = '', lastExpr = '';
  let speakTimer = null, idleTimer = null, idleExprTimer = null, glanceTimer = null, lastMouseMove = 0, raf = 0;

  // Render penuh hanya saat pose, kebersihan, atau aksesori berubah agar animasi tubuh tidak putus
  const patchExpressionDOM = (exprName) => {
    const e = EXPR[exprName] ?? EXPR.senang;
    const brows = host.querySelector('.m-brows');
    const eyes = host.querySelector('.m-eyes');
    const cheeks = host.querySelector('.m-cheeks');
    const mouth = host.querySelector('.m-mouth');
    const extra = host.querySelector('.m-extra');
    if (!brows || !eyes || !mouth) return false;
    brows.innerHTML = e.brows ?? '';
    eyes.innerHTML = e.eyes;
    if (cheeks) cheeks.innerHTML = e.cheeks;
    mouth.innerHTML = e.mouth;
    if (extra) extra.innerHTML = e.extra ?? '';
    return true;
  };

  const render = () => {
    const structKey = JSON.stringify({
      pose: state.pose,
      kebersihan: state.kebersihan,
      equipped: state.equipped,
    });
    if (structKey !== lastStructural || !host.querySelector('svg.mascot')) {
      lastStructural = structKey;
      lastExpr = state.expression;
      host.innerHTML = mascotSVG(state, { animated, size });
      return;
    }
    if (state.expression !== lastExpr) {
      lastExpr = state.expression;
      if (!patchExpressionDOM(state.expression)) {
        host.innerHTML = mascotSVG(state, { animated, size });
      }
    }
  };

  const set = (patch) => { state = { ...state, ...patch }; render(); };

  // Reaksi sesaat: 'jump', 'wobble', 'pop', 'dance', 'nod'
  const react = (type) => {
    const g = host.querySelector('.m-react'); if (!g || reduced()) return;
    REACT_TYPES.forEach(t => g.classList.remove(`react-${t}`));
    void g.getBoundingClientRect();
    g.classList.add(`react-${type}`);
    g.addEventListener('animationend', () => REACT_TYPES.forEach(t => g.classList.remove(`react-${t}`)), { once: true });
  };

  // Munculkan ledakan bintang kecil saat Dento diklik
  const burstSparkles = () => {
    const layer = host.querySelector('.m-burst-layer');
    if (!layer || reduced()) return;
    const pts = [
      { x: 40, y: 36, tx: '-26px', ty: '-28px', c: C.gold },
      { x: 160, y: 36, tx: '28px', ty: '-26px', c: '#FF8FA3' },
      { x: 100, y: 10, tx: '0px', ty: '-32px', c: C.sky },
      { x: 30, y: 110, tx: '-30px', ty: '-10px', c: '#4FBF8A' },
      { x: 170, y: 110, tx: '30px', ty: '-10px', c: C.gold },
    ];
    layer.innerHTML = pts.map(p =>
      `<g transform="translate(${p.x} ${p.y})"><path class="m-burst" style="--tx:${p.tx};--ty:${p.ty}" d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill="${p.c}"/></g>`
    ).join('');
    setTimeout(() => { if (layer) layer.innerHTML = ''; }, 800);
  };

  // Berbicara: mulut membuka-menutup selama teks diketik atau audio diputar
  const speak = (on) => {
    clearInterval(speakTimer);
    const mouth = () => host.querySelector('.m-mouth');
    if (!on) { if (mouth()) mouth().innerHTML = EXPR[state.expression]?.mouth || ''; return; }
    let open = true;
    speakTimer = setInterval(() => {
      if (mouth()) mouth().innerHTML = open ? EXPR.senang.mouth : MOUTH_CLOSED;
      open = !open;
    }, 150);
  };

  // Mata mengikuti kursor (maks 4 unit)
  const onMove = (ev) => {
    lastMouseMove = Date.now();
    if (raf || reduced()) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const look = host.querySelector('.m-look'); if (!look) return;
      const r = host.getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * 0.3);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(4, d / 50);
      look.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
    });
  };

  // Mata sesekali melirik ingin tahu jika mouse diam > 2.5 detik
  const startEyeGlance = () => {
    if (!animated || reduced()) return;
    const offsets = [[0, 0], [3, -1], [-3, -1], [2, 1.5], [-2, 1.5], [0, -2]];
    const scheduleGlance = () => {
      glanceTimer = setTimeout(() => {
        if (Date.now() - lastMouseMove > 2500 && state.expression !== 'tidur') {
          const look = host.querySelector('.m-look');
          if (look) {
            const [gx, gy] = offsets[Math.floor(Math.random() * offsets.length)];
            look.style.transform = `translate(${gx}px, ${gy}px)`;
          }
        }
        scheduleGlance();
      }, 2200 + Math.random() * 2200);
    };
    scheduleGlance();
  };

  // Idle expression halus tanpa me-reset animasi tubuh
  const startIdleExpressions = () => {
    if (!animated || reduced()) return;
    const idleExprs = [
      { expression: 'semangat', react: 'nod', duration: 1200 },
      { expression: 'bersih', react: 'pop', duration: 1300 },
      { expression: 'bingung', react: 'nod', duration: 1100 },
    ];
    const scheduleNext = () => {
      const delay = 5500 + Math.random() * 5500;
      idleExprTimer = setTimeout(() => {
        if (state._autoSleep || state.expression === 'tidur' || state.expression === 'sedih') {
          scheduleNext();
          return;
        }
        const baseExpr = state.expression;
        const pick = idleExprs[Math.floor(Math.random() * idleExprs.length)];
        set({ expression: pick.expression });
        react(pick.react);
        setTimeout(() => {
          if (state.expression === pick.expression) set({ expression: baseExpr });
        }, pick.duration);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
  };

  // Tidur otomatis jika lama tidak ada interaksi (hanya di hub), bangun saat disentuh
  const resetIdle = () => {
    if (!sleepAfter) return;
    clearTimeout(idleTimer);
    if (state._autoSleep) set({ expression: 'senang', pose: 'sikat', _autoSleep: false });
    idleTimer = setTimeout(() => set({ expression: 'tidur', pose: 'turun', _autoSleep: true }), sleepAfter);
  };

  // Klik pada maskot: reaksi acak yang ceria + bintang melayang
  const clickReactions = [
    { expression: 'semangat', react: 'jump', duration: 850 },
    { expression: 'semangat', react: 'dance', duration: 1000 },
    { expression: 'bersih', react: 'pop', duration: 750 },
    { expression: 'semangat', react: 'nod', duration: 650 },
  ];
  const onClick = () => {
    if (!enableClick) return;
    const prevExpr = state.expression;
    const pick = clickReactions[Math.floor(Math.random() * clickReactions.length)];
    set({ expression: pick.expression });
    react(pick.react);
    speak(true);
    burstSparkles();
    const spoken = typeof onInteract === 'function' ? onInteract(pick) : '';
    try { sound.playBuddyInteract(typeof spoken === 'string' ? spoken : ''); } catch (e) {}
    setTimeout(() => {
      speak(false);
      if (state.expression === pick.expression) set({ expression: prevExpr });
    }, pick.duration);
  };

  render();
  if (animated && track) addEventListener('pointermove', onMove, { passive: true });
  if (sleepAfter) { ['pointerdown', 'keydown'].forEach((t) => addEventListener(t, resetIdle)); resetIdle(); }
  if (enableClick) host.addEventListener('click', onClick);
  if (animated) {
    startIdleExpressions();
    startEyeGlance();
  }

  return {
    set, update: set, react, speak,
    destroy() {
      clearInterval(speakTimer); clearTimeout(idleTimer); clearTimeout(idleExprTimer); clearTimeout(glanceTimer); cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
      ['pointerdown', 'keydown'].forEach((t) => removeEventListener(t, resetIdle));
      host.removeEventListener('click', onClick); host.innerHTML = '';
    },
  };
}

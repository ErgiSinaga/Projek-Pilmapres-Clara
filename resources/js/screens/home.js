import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { ACCESSORIES } from '../mascot/accessories.js';
import { sound } from '../audio.js';
import { coinSvg, musicNoteSvg, speakerSvg, modalGameSvg } from '../icons.js';

export async function createHomeScreen(container, router) {
  let homeData = null;
  let mascotInstance = null;

  container.innerHTML = `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #E8F6FB;">
      <p style="font-size: 20px; color: var(--color-navy); font-weight: 700;">Memasuki Rumah Toothy Tooth Buddy...</p>
    </div>
  `;

  try {
    homeData = await api.get('/api/home');
  } catch (err) {
    if (err.status === 401) {
      router.navigate('login');
    } else {
      container.innerHTML = `
        <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #E8F6FB; padding: 20px; text-align: center;">
          <h2 style="color: #EF4444; font-size: 24px; margin-bottom: 12px;">Terjadi Kendala</h2>
          <p style="color: #475569; font-size: 16px; margin-bottom: 20px;">${err.message || 'Gagal memuat Rumah Toothy Tooth Buddy.'}</p>
          <button id="btn-retry-home" style="padding: 12px 24px; background: var(--color-sky-dark); color: #fff; border: none; border-radius: 12px; font-weight: 700; cursor: pointer;">Coba Lagi</button>
        </div>
      `;
      container.querySelector('#btn-retry-home')?.addEventListener('click', () => createHomeScreen(container, router));
    }
    return {};
  }

  // Pre-test wajib sebelum akses Rumah Dento (SPEC A5)
  if (!homeData.pre_test || !homeData.pre_test.finished) {
    if (!homeData.student.pet_name) {
      router.navigate('onboarding');
    } else {
      router.navigate('test?jenis=pre');
    }
    return {};
  }

  const pet = homeData.pet || { kebersihan: 100, kebahagiaan: 100, koin: 0, level: 1 };
  const equipped = homeData.equipped || {};
  const bgSvg = ACCESSORIES.latar[equipped.latar] || ACCESSORIES.latar.ruangan;

  // Tentukan ekspresi dan pose Dento berdasarkan kebersihan (SPEC Lampiran B)
  let mascotExpr = 'senang';
  let mascotPose = 'sikat';
  let bubbleText = `Halo sahabatku! Gigi yang bersih membuat senyum kita bersinar. Mau beraktivitas apa hari ini?`;

  if (pet.kebersihan < 40) {
    mascotExpr = 'sedih';
    mascotPose = 'turun';
    bubbleText = `Gigiku ada bercak nih... Yuk sikat gigiku sekarang agar kembali bersih dan berkilau!`;
  } else if (pet.kebersihan < 70) {
    mascotExpr = 'senang';
    mascotPose = 'turun';
    bubbleText = `Plak gigi mulai menempel tipis. Jangan lupa sikat gigi dua kali sehari ya!`;
  }

  if (homeData.post_test && homeData.post_test.unlocked && !homeData.post_test.finished) {
    bubbleText = `🎉 Hebat sekali! Undangan Post-Test sudah terbuka untukmu. Yuk selesaikan sekarang!`;
  }

  // Inject / update CSS animasi hover dock, widget, dan gelembung
  let style = document.getElementById('home-anim-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'home-anim-style';
    document.head.appendChild(style);
  }
  style.textContent = `
      .home-wrapper {
        background: linear-gradient(150deg, #E6F5FC 0%, #D9F0FB 50%, #E7F9F0 100%);
      }

      /* === Header Transparan Melayang === */
      .home-header {
        background: transparent;
        border-bottom: none;
        box-shadow: none;
        flex-wrap: wrap;
        gap: 12px;
      }
      .header-pill-group {
        display: flex;
        align-items: center;
        gap: 10px;
        background: rgba(255, 255, 255, 0.72);
        border: 2px solid rgba(255, 255, 255, 0.92);
        border-radius: 999px;
        padding: 6px 14px 6px 8px;
        box-shadow: 0 6px 18px rgba(37, 67, 92, 0.08);
      }

      /* === Stats badge === */
      .stat-pill {
        display: flex; align-items: center; gap: 8px;
        background: rgba(255, 255, 255, 0.8);
        border: 2px solid rgba(255, 255, 255, 0.95);
        border-bottom: 4px solid #A7D7EF;
        border-radius: 24px;
        padding: 7px 14px;
        box-shadow: 0 6px 16px rgba(37,67,92,0.08);
        transition: transform .15s ease;
      }
      .stat-pill:hover { transform: translateY(-2px); }

      /* === Progress bar === */
      .prog-bar { position: relative; overflow: hidden; box-shadow: inset 0 2px 3px rgba(0,0,0,0.08); }

      /* === Speech bubble bounce === */
      @keyframes bubble-in {
        0%   { opacity:0; transform: translate3d(0, 10px, 0) scale(.96); }
        100% { opacity:1; transform: translate3d(0, 0, 0) scale(1); }
      }
      .speech-bubble {
        animation: bubble-in .35s cubic-bezier(.34,1.56,.64,1) forwards;
        border-bottom: 6px solid #7BC3E6 !important;
      }

      /* === Dock Bawah Transparan Mengambang (Kapsul Elegan) === */
      .dock-nav {
        background: transparent !important;
        border-top: none !important;
        box-shadow: none !important;
        padding: 6px 16px 14px !important;
      }
      .dock-capsule {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 16px;
        background: rgba(255, 255, 255, 0.58);
        border: 2px solid rgba(255, 255, 255, 0.88);
        border-bottom: 4px solid rgba(155, 210, 237, 0.7);
        border-radius: 30px;
        padding: 10px 22px 8px;
        box-shadow: 0 10px 26px rgba(37, 67, 92, 0.11);
      }
      .dock-btn-inner {
        width: 66px; height: 66px; border-radius: 22px;
        display: flex; align-items: center; justify-content: center;
        transition: transform .16s cubic-bezier(.34,1.56,.64,1);
        position: relative; overflow: hidden;
      }
      .dock-btn-inner::before {
        content: ''; position: absolute;
        top: 0; left: 0; right: 0; height: 42%;
        background: linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 100%);
        pointer-events: none;
      }
      .dock-btn:hover .dock-btn-inner { transform: translate3d(0, -5px, 0) scale(1.07); }
      .dock-btn:active .dock-btn-inner { transform: translate3d(0, 2px, 0) scale(.95); }
      .dock-btn-label {
        font-size: 13px; font-weight: 800;
        color: var(--color-navy);
        transition: color .15s;
        margin-top: 6px;
      }
      .dock-btn:hover .dock-btn-label { color: var(--color-title); }

      /* === Modal === */
      .modal-choice-btn {
        padding: 16px 18px; border-radius: 18px;
        border: 2px solid #CBE8F7; border-bottom: 5px solid #A4D5EE;
        background: linear-gradient(180deg, #FFFFFF, #F5FBFF);
        text-align: left; font-size: 16px; font-weight: 800;
        color: var(--color-navy); cursor: pointer; width: 100%;
        transition: border-color .15s, background .15s, transform .15s;
      }
      .modal-choice-btn:hover { border-color: var(--color-sky); background: #EBF7FD; transform: translateY(-2px); }
      .modal-choice-btn:active { transform: translateY(2px); }

      /* === Post-test CTA === */
      .cta-post-test { animation: bob-breathe 2.4s ease-in-out infinite; }

      /* === Habit badge pulse === */
      @keyframes badge-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.22); } }
      .habit-badge { animation: badge-pulse 1.8s ease-in-out infinite; }

      /* === Stage 3 Kolom Responsif === */
      .home-stage-grid {
        display: grid;
        grid-template-columns: 264px minmax(280px, 1fr) 264px;
        gap: 20px;
        align-items: center;
        width: 100%;
        max-width: 1180px;
        margin: 0 auto;
        padding: 12px 24px 8px;
        box-sizing: border-box;
      }
      @media (max-width: 980px) {
        .home-stage-grid {
          grid-template-columns: 1fr;
          gap: 14px;
          padding: 12px 16px;
        }
        .home-side-left { order: 2; }
        .home-center-stage { order: 1; }
        .home-side-right { order: 3; }
      }

      /* === Kartu Widget Samping Home (Ringan tanpa blur berat) === */
      .home-widget-card {
        background: rgba(255, 255, 255, 0.95);
        border: 2px solid #CBE8F7;
        border-bottom: 5px solid #9BD2ED;
        border-radius: 24px;
        padding: 16px;
        box-shadow: 0 10px 24px rgba(37, 67, 92, 0.09);
        transition: transform 0.18s cubic-bezier(0.22,1,0.36,1);
      }
      .home-widget-card:hover {
        transform: translateY(-2px);
      }
      .quest-item {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        background: #F8FCFF;
        border: 1.5px solid #D8EEF9;
        border-bottom: 3px solid #B7E0F4;
        border-radius: 16px;
        cursor: pointer;
        text-align: left;
        font-family: inherit;
        transition: transform 0.16s cubic-bezier(.34,1.56,.64,1), background 0.16s ease, border-color 0.16s ease;
      }
      .quest-item:hover {
        transform: translateY(-2px);
        background: #EDF8FE;
        border-color: var(--color-sky);
      }
      .quest-item:active { transform: translateY(1px); }

      /* === Gelembung Sabun Interaktif Melayang === */
      @keyframes bubble-rise {
        0%   { transform: translate3d(0, 24px, 0) scale(0.85); opacity: 0; }
        15%  { opacity: 0.78; }
        85%  { opacity: 0.65; }
        100% { transform: translate3d(var(--drift, 18px), -340px, 0) scale(1.08); opacity: 0; }
      }
      .room-bubble {
        position: absolute;
        bottom: 90px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92), rgba(186,230,253,0.32) 60%, rgba(74,168,216,0.18));
        border: 1.5px solid rgba(255,255,255,0.85);
        box-shadow: inset -3px -3px 8px rgba(74,168,216,0.18), 0 4px 12px rgba(74,168,216,0.12);
        cursor: pointer;
        pointer-events: auto;
        animation: bubble-rise var(--dur, 11s) linear infinite;
        animation-delay: var(--del, 0s);
        transition: transform 0.15s ease, opacity 0.15s ease;
        will-change: transform, opacity;
      }
      .room-bubble:hover { transform: scale(1.18); }
      .room-bubble.popped {
        transform: scale(1.6) !important;
        opacity: 0 !important;
        pointer-events: none;
      }
    `;

  const xpTotal = pet.xp ?? 0;
  const xpProgress = xpTotal % 100;
  const habitDone = !!(homeData.habit && homeData.habit.today_done);
  const videoDone = !!(homeData.video && homeData.video.completed);
  const habitStreak = homeData.habit?.streak ?? 0;
  const buddyName = homeData.student.pet_name && homeData.student.pet_name !== 'Dento'
    ? homeData.student.pet_name
    : 'Toothy Tooth Buddy';
  const toothTips = [
    'Sikat gigi 2 kali sehari: pagi setelah sarapan dan malam sebelum tidur!',
    'Gunakan pasta gigi berfluorida sebesar biji kacang polong agar gigi makin kuat.',
    'Minum air putih setelah makan manis membantu membilas sisa gula di gigi.',
    'Sikat seluruh permukaan gigi pelan-pelan selama 2 menit dengan gerakan memutar!',
    'Buah segar seperti apel, pir, dan wortel adalah sahabat alami pembersih gigi.',
    'Ganti sikat gigimu setiap 3 bulan sekali atau saat bulunya mulai mekar.',
    'Jangan lupa menyikat gigi geraham belakang tempat sisa makanan suka bersembunyi!',
    'Susu dan keju kaya kalsium yang membuat lapisan email gigi sekuat perisai.',
    'Kuman plak paling aktif saat kita tidur, jadi sikat gigi malam itu super penting!',
    'Bersihkan lidahmu pelan-pelan setelah menyikat gigi agar nafas makin segar.',
    'Periksa ke dokter gigi setiap 6 bulan sekali—dokter gigi adalah teman baik senyummu!',
    'Jangan menggosok gigi terlalu keras ya, gerakan lembut menjaga gusi tetap sehat.',
    'Simpan sikat gigi berdiri tegak di tempat bersih supaya cepat kering.',
    'Sikat gigi milik pribadi, jangan dipinjamkan agar kuman tidak berpindah.',
    'Setelah makan permen atau cokelat, segera berkumur air putih untuk mengusir asam.',
    'Sayuran hijau seperti brokoli dan bayam membuat gusi kuat dan berwarna merah muda sehat.',
    'Jangan gunakan gigi untuk membuka bungkus plastik atau menggigit benda keras ya!',
    'Senyum bersih bikin kamu makin percaya diri dan menyebarkan semangat ke teman-teman!',
    'Minuman bersoda banyak gula dan asam—air putih jauh lebih segar dan ramah gigi!',
    'Mengunyah makanan dengan pelan membantu air liur melindungi gigi dari kuman nakal.',
    'Ganti sikat gigi setelah sembuh dari flu supaya kuman lama tidak kembali lagi.',
    'Gigi susu yang terawat rapi membantu gigi tetap tumbuh sehat dan tersusun indah.',
    'Gunakan timer 2 menit atau nyanyikan lagu ceria saat menyikat gigi agar makin seru!',
    'Kebiasaan kecil merawat gigi setiap hari adalah hadiah besar untuk senyummu selamanya!',
  ];
  let tipIndex = Math.floor(Math.random() * toothTips.length);
  const greetings = [
    `Halo sahabatku! ${buddyName} senang sekali bertemu denganmu hari ini!`,
    `Yuk kita jaga senyum ceria bersama-sama!`,
    `Kamu hebat sudah mampir merawat ${buddyName}!`,
    `Jangan lupa minum air putih hari ini ya, pahlawan gigi!`,
    `Wah, seru banget main bareng kamu! Mau coba permainan apa?`,
    `Gigi bersih, senyum bersinar, semangat belajar tiap hari!`,
  ];
  let greetIndex = 0;

  container.innerHTML = `
    <div class="home-wrapper" style="position: relative; width: 100%; min-height: 100vh; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;">

      <!-- Latar Belakang Kamar/Taman/Langit SVG -->
      <div style="position: absolute; inset: 0; z-index: 2; pointer-events: none;">
        ${bgSvg}
      </div>

      <!-- Bilah Status Atas Transparan dengan Pill Mengambang -->
      <header class="home-header" style="position: relative; z-index: 10; padding: 12px 22px 6px; display: flex; justify-content: space-between; align-items: center;">

        <!-- Profil & Nama -->
        <div class="header-pill-group">
          <div style="background: linear-gradient(135deg, var(--color-sky), var(--color-sky-dark)); width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; font-size: 16px; box-shadow: 0 4px 10px rgba(47,127,174,0.3);">
            ${homeData.student.kode.split('-')[1] || '01'}
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 800; color: var(--color-navy); line-height: 1.15;">${buddyName}</div>
            <div style="font-size: 11px; font-weight: 600; color: #64748B;">Kode: ${homeData.student.kode}</div>
          </div>
        </div>

        <!-- Stat Pills -->
        <div style="display: flex; gap: 12px; align-items: center;">
          <!-- Kebersihan -->
          <div class="stat-pill">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F7FAE" stroke-width="2.5"><path d="M12 2C8 2 5 5 5 9C5 12 7 14 7 18C7 20 8 22 10 22C11 22 11 20 12 20C13 20 13 22 14 22C16 22 17 20 17 18C17 14 19 12 19 9C19 5 16 2 12 2Z"/></svg>
            <div style="display:flex;flex-direction:column;gap:3px;">
              <div style="font-size:10px;font-weight:700;color:#64748B;line-height:1;">Kebersihan</div>
              <div class="prog-bar" style="width: 90px; height: 10px; background: #E2E8F0; border-radius: 10px; overflow: hidden;">
                <div style="width: ${pet.kebersihan}%; height: 100%; background: linear-gradient(90deg, ${pet.kebersihan < 40 ? '#EF4444,#F87171' : (pet.kebersihan < 70 ? '#F59E0B,#FCD34D' : '#4AA8D8,#38BDF8')}); border-radius:10px; transition: width 0.6s ease;"></div>
              </div>
            </div>
            <span style="font-size: 13px; font-weight: 800; color: ${pet.kebersihan < 40 ? '#EF4444' : (pet.kebersihan < 70 ? '#D97706' : '#2F7FAE')};">${pet.kebersihan}%</span>
          </div>

          <!-- Kebahagiaan -->
          <div class="stat-pill">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#FFB3C1" stroke="#E85D5D" stroke-width="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <div style="display:flex;flex-direction:column;gap:3px;">
              <div style="font-size:10px;font-weight:700;color:#64748B;line-height:1;">Kebahagiaan</div>
              <div class="prog-bar" style="width: 90px; height: 10px; background: #E2E8F0; border-radius: 10px; overflow: hidden;">
                <div style="width: ${pet.kebahagiaan}%; height: 100%; background: linear-gradient(90deg, #E85D5D, #FB7185); border-radius:10px; transition: width 0.6s ease;"></div>
              </div>
            </div>
            <span style="font-size: 13px; font-weight: 800; color: #E85D5D;">${pet.kebahagiaan}%</span>
          </div>
        </div>

        <!-- Koin, Level & Kontrol -->
        <div style="display: flex; align-items: center; gap: 12px;">
          <!-- Koin -->
          <div class="koin-badge" style="display: flex; align-items: center; gap: 6px; background: linear-gradient(180deg,#FEF9C3,#FEF08A); border: 2px solid #FCD34D; border-bottom: 4px solid #F59E0B; padding: 6px 14px; border-radius: 24px; cursor:default;">
            ${coinSvg(20)}
            <span style="font-size: 17px; font-weight: 900; color: #92400E;">${pet.koin}</span>
          </div>

          <!-- Level Badge -->
          <div style="background: linear-gradient(135deg, var(--color-sky-dark), #1A6A99); color: #fff; padding: 7px 16px; border-radius: 24px; font-size: 13px; font-weight: 900; box-shadow: 0 4px 10px rgba(47,127,174,0.3); letter-spacing:.3px;">
            Lv.${pet.level}
          </div>

          <!-- Tombol Musik Latar (BGM) -->
          <button id="btn-toggle-bgm" title="Musik Latar (BGM)" style="background: ${sound.isBgmEnabled() ? 'linear-gradient(180deg, #E0F4FD, #BAE6FD)' : 'rgba(255,255,255,0.85)'}; border: 2px solid ${sound.isBgmEnabled() ? '#4AA8D8' : '#CBD5E1'}; border-bottom: 3.5px solid ${sound.isBgmEnabled() ? '#2F7FAE' : '#94A3B8'}; border-radius: 50%; width: 42px; height: 42px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform .15s, background .15s;">
            <span id="bgm-icon" style="display:flex;align-items:center;justify-content:center;">${musicNoteSvg(sound.isBgmEnabled(), 18)}</span>
          </button>

          <!-- Tombol Audio Mute (Semua Suara) -->
          <button id="btn-toggle-sound" title="Suara & Efek" style="background: rgba(255,255,255,0.88); border: 2px solid #CBD5E1; border-bottom: 3.5px solid #94A3B8; border-radius: 50%; width: 42px; height: 42px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform .15s, background .15s;">
            <span id="sound-icon" style="display:flex;align-items:center;justify-content:center;">${speakerSvg(sound.isMuted(), 18)}</span>
          </button>

          <!-- Keluar -->
          <button id="btn-logout" title="Keluar" style="background: rgba(254,226,226,0.92); border: 2px solid #FCA5A5; border-bottom: 3.5px solid #EF4444; color: #DC2626; border-radius: 12px; padding: 8px 14px; font-size: 13px; font-weight: 800; cursor: pointer; transition: background .15s, transform .15s;">
            Keluar
          </button>
        </div>
      </header>

      <!-- Lapisan Gelembung Sabun Interaktif -->
      <div id="room-bubbles-layer" style="position: absolute; inset: 0; z-index: 6; pointer-events: none; overflow: hidden;">
        <div class="room-bubble" style="left: 16%; width: 32px; height: 32px; --dur: 12s; --del: 0s; --drift: 22px;" title="Pecahkan gelembung!"></div>
        <div class="room-bubble" style="left: 29%; width: 22px; height: 22px; --dur: 9.5s; --del: -4s; --drift: -16px;" title="Pecahkan gelembung!"></div>
        <div class="room-bubble" style="left: 71%; width: 28px; height: 28px; --dur: 11s; --del: -2s; --drift: 18px;" title="Pecahkan gelembung!"></div>
        <div class="room-bubble" style="left: 83%; width: 36px; height: 36px; --dur: 13.5s; --del: -6s; --drift: -24px;" title="Pecahkan gelembung!"></div>
        <div class="room-bubble" style="left: 48%; width: 20px; height: 20px; --dur: 10.5s; --del: -7s; --drift: 14px;" title="Pecahkan gelembung!"></div>
      </div>

      <!-- Area Tengah 3 Kolom: Misi Kiri | Dento Tengah | Progres & Tips Kanan -->
      <main class="home-stage-grid" style="position: relative; z-index: 10; flex: 1;">

        <!-- Kolom Kiri: Misi Hari Ini -->
        <aside class="home-side-left" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="home-widget-card">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 30px; height: 30px; border-radius: 10px; background: linear-gradient(180deg, #CCFBF1, #5EEAD4); display: flex; align-items: center; justify-content: center; border: 1.5px solid #0D9488;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0F766E" stroke-width="2.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                </div>
                <span style="font-size: 15px; font-weight: 800; color: var(--color-navy);">Misi Hari Ini</span>
              </div>
              <span style="font-size: 11px; font-weight: 800; color: #0F766E; background: #CCFBF1; padding: 3px 9px; border-radius: 12px;">
                ${habitStreak} hari cerita
              </span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 9px;">
              <!-- Misi 1: Jurnal Gigi -->
              <button class="quest-item" data-quest-route="${habitDone ? 'jurnal-ringkasan' : 'jurnal'}">
                <div style="display: flex; align-items: center; gap: 9px;">
                  <span style="width: 28px; height: 28px; border-radius: 9px; background: #CCFBF1; color: #0F766E; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                  </span>
                  <div>
                    <div style="font-size: 13px; font-weight: 800; color: var(--color-navy); line-height: 1.2;">Jurnal Gigi</div>
                    <div style="font-size: 11px; font-weight: 600; color: #64748B;">${habitDone ? 'Sudah cerita hari ini' : 'Yuk cerita jujur'}</div>
                  </div>
                </div>
                <span style="font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 10px; background: ${habitDone ? '#CCFBF1' : '#E0F4FD'}; color: ${habitDone ? '#0F766E' : '#1F6E9C'}; white-space: nowrap;">
                  ${habitDone ? 'Selesai ✓' : 'Isi →'}
                </span>
              </button>

              <!-- Misi 2: Rawat Gigi -->
              <button class="quest-item" data-quest-route="game/sikat-bersih">
                <div style="display: flex; align-items: center; gap: 9px;">
                  <span style="width: 28px; height: 28px; border-radius: 9px; background: #E0F2FE; color: #0369A1; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 20L18 6M15 3L21 9"/></svg>
                  </span>
                  <div>
                    <div style="font-size: 13px; font-weight: 800; color: var(--color-navy); line-height: 1.2;">Sikat Gigi</div>
                    <div style="font-size: 11px; font-weight: 600; color: #64748B;">${pet.kebersihan < 70 ? 'Bersihkan plak!' : 'Jaga tetap kilau'}</div>
                  </div>
                </div>
                <span style="font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 10px; background: ${pet.kebersihan < 70 ? '#FEF3C7' : '#DCFCE7'}; color: ${pet.kebersihan < 70 ? '#B45309' : '#15803D'}; white-space: nowrap;">
                  ${pet.kebersihan < 70 ? 'Sikat!' : 'Bersih ✓'}
                </span>
              </button>

              <!-- Misi 3: Video Animasi Kesehatan Gigi -->
              <button class="quest-item" data-quest-route="videos?src=misi">
                <div style="display: flex; align-items: center; gap: 9px;">
                  <span style="width: 28px; height: 28px; border-radius: 9px; background: #DCFCE7; color: #15803D; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                  </span>
                  <div>
                    <div style="font-size: 13px; font-weight: 800; color: var(--color-navy); line-height: 1.2;">Video Animasi</div>
                    <div style="font-size: 11px; font-weight: 600; color: #64748B;">${videoDone ? 'Sudah ditonton!' : 'Super Denis Lawan Karies'}</div>
                  </div>
                </div>
                <span style="font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 10px; background: ${videoDone ? '#DCFCE7' : '#DBEAFE'}; color: ${videoDone ? '#15803D' : '#1D4ED8'}; white-space: nowrap;">
                  ${videoDone ? 'Selesai ✓' : 'Tonton →'}
                </span>
              </button>

              <!-- Misi 4: Pesan Harian -->
              <button class="quest-item" data-quest-route="daily">
                <div style="display: flex; align-items: center; gap: 9px;">
                  <span style="width: 28px; height: 28px; border-radius: 9px; background: #FEF9C3; color: #A16207; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  </span>
                  <div>
                    <div style="font-size: 13px; font-weight: 800; color: var(--color-navy); line-height: 1.2;">Pesan Buddy</div>
                    <div style="font-size: 11px; font-weight: 600; color: #64748B;">Klaim koin harian</div>
                  </div>
                </div>
                <span style="font-size: 11px; font-weight: 800; padding: 4px 8px; border-radius: 10px; background: #FEF9C3; color: #92400E; white-space: nowrap;">
                  Buka →
                </span>
              </button>
            </div>
          </div>
        </aside>

        <!-- Kolom Tengah: Gelembung Bicara & Dento Hero -->
        <section class="home-center-stage" style="display: flex; flex-direction: column; align-items: center; justify-content: center;">

          <!-- Gelembung Bicara -->
          <div id="home-speech-bubble" class="speech-bubble" style="background: #FFFFFF; border: 2.5px solid var(--color-sky); padding: 14px 24px; border-radius: 24px; box-shadow: 0 10px 26px rgba(37,67,92,0.11); max-width: 440px; margin-bottom: 14px; text-align: center; position: relative;">
            <p id="home-bubble-text" style="margin: 0; font-size: 16px; font-weight: 700; color: var(--color-navy); line-height: 1.45; transition: opacity 0.2s ease;">
              ${bubbleText}
            </p>
            <svg style="position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);" width="24" height="20" viewBox="0 0 24 20"><path d="M12 20L0 0h24z" fill="white" stroke="rgba(74,168,216,0.65)" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 17L2 2h20z" fill="white"/></svg>
          </div>

          <!-- Tombol Aksi Post-Test Jika Terbuka -->
          ${homeData.post_test && homeData.post_test.unlocked && !homeData.post_test.finished ? `
            <button id="btn-start-post" class="cta-post-test dento-btn-3d" style="margin-bottom: 10px; min-height: 50px; padding: 12px 28px; background: linear-gradient(180deg, #3B82F6, #2563EB); --btn-lip: #1D4ED8; color: #fff; font-size: 16px;">
              ⭐ Mulai Post-Test Sekarang →
            </button>
          ` : ''}

          <!-- Tombol Sertifikat Jika Post-Test Sudah Selesai -->
          ${homeData.post_test && homeData.post_test.finished ? `
            <button id="btn-view-cert" class="dento-btn-3d" style="margin-bottom: 10px; min-height: 50px; padding: 12px 28px; background: linear-gradient(180deg, #F59E0B, #D97706); --btn-lip: #B45309; color: #fff; font-size: 16px;">
              🏆 Lihat Sertifikat Pahlawan Gigi →
            </button>
          ` : ''}

          <!-- Maskot Hero Dento -->
          <div id="mascot-home-host" style="width: 310px; height: 340px; display: flex; align-items: center; justify-content: center; cursor: pointer;"></div>

          <!-- Tombol Interaksi Cepat di Bawah Maskot -->
          <button id="btn-sapa-dento" class="dento-btn-3d" style="margin-top: -12px; padding: 8px 20px; border-radius: 22px; background: linear-gradient(180deg, #FFFFFF, #EDF8FE); --btn-lip: #9BD2ED; border: 2px solid #7CC5E8; color: var(--color-title); font-size: 13px; display: inline-flex; align-items: center; gap: 6px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="#FFD65A" stroke="#D9A400" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Sapa ${buddyName}!
          </button>
        </section>

        <!-- Kolom Kanan: Progres XP & Tip Gigi Seru -->
        <aside class="home-side-right" style="display: flex; flex-direction: column; gap: 14px;">

          <!-- Kartu Progres Level & Hias Dento -->
          <div class="home-widget-card">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span style="font-size: 14px; font-weight: 800; color: var(--color-navy);">Pangkat Pahlawan</span>
              <span style="font-size: 12px; font-weight: 800; color: #1F6E9C; background: #E0F4FD; padding: 3px 10px; border-radius: 12px;">Level ${pet.level}</span>
            </div>
            <div class="prog-bar" style="width: 100%; height: 12px; background: #E2E8F0; border-radius: 10px; overflow: hidden; margin-bottom: 6px;">
              <div style="width: ${Math.max(8, xpProgress)}%; height: 100%; background: linear-gradient(90deg, #38BDF8, #2563EB); border-radius: 10px; transition: width 0.6s ease;"></div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: #64748B; margin-bottom: 12px;">
              <span>${xpProgress} / 100 XP</span>
              <span>Menuju Lv.${pet.level + 1}</span>
            </div>
            <button class="quest-item" data-quest-route="shop" style="justify-content: center; background: linear-gradient(180deg, #F5F3FF, #EDE9FE); border-color: #C4B5FD; border-bottom-color: #8B5CF6; color: #5B21B6; font-size: 13px; font-weight: 800;">
              Hias ${buddyName} di Toko →
            </button>
          </div>

          <!-- Kartu Tips Gigi Sehat Interaktif -->
          <div class="home-widget-card" style="background: linear-gradient(180deg, rgba(255,253,245,0.92), rgba(254,249,195,0.75)); border-color: #FDE68A; border-bottom-color: #F59E0B;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFD65A" stroke="#D97706" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                <span style="font-size: 14px; font-weight: 800; color: #92400E;">Tip Gigi Sehat</span>
              </div>
              <button id="btn-next-tip" style="background: #FFFFFF; border: 1.5px solid #FCD34D; border-bottom: 3px solid #F59E0B; border-radius: 10px; padding: 3px 9px; font-size: 11px; font-weight: 800; color: #92400E; cursor: pointer;">
                Ganti ↻
              </button>
            </div>
            <p id="home-tip-text" style="margin: 0; font-size: 13px; font-weight: 700; color: #78350F; line-height: 1.45; transition: opacity 0.2s ease;">
              ${toothTips[tipIndex]}
            </p>
          </div>

        </aside>

      </main>

      <!-- Dok Menu Bawah Transparan Mengambang (Kapsul Elegan) -->
      <nav class="dock-nav" style="position: relative; z-index: 10; display: flex; justify-content: center;">
        <div class="dock-capsule">

        <!-- 1. Makan -->
        <button class="dock-btn" data-route="game/pilah-makanan" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#FEF3C7,#FDE047); border:2.5px solid #F59E0B; border-bottom:5px solid #D97706; box-shadow:0 8px 18px rgba(245,158,11,0.28);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="#B45309"><path d="M18.5 7.5A4.5 4.5 0 0 0 14 3c-1.5 0-2.5 1-2.5 1S10.5 3 9 3a4.5 4.5 0 0 0-4.5 4.5C4.5 13 11.5 20 11.5 20s7-7 7-12.5z"/></svg>
          </div>
          <span class="dock-btn-label">Makan</span>
        </button>

        <!-- 2. Sikat Gigi -->
        <button class="dock-btn" data-modal="sikat" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#E0F2FE,#7DD3FC); border:2.5px solid #0284C7; border-bottom:5px solid #0369A1; box-shadow:0 8px 18px rgba(2,132,199,0.28);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#075985" stroke-width="2.6"><path d="M4 20L18 6M15 3L21 9M17 5L19 7"/></svg>
          </div>
          <span class="dock-btn-label">Sikat Gigi</span>
        </button>

        <!-- 3. Main -->
        <button class="dock-btn" data-modal="main" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#FCE7F3,#F9A8D4); border:2.5px solid #DB2777; border-bottom:5px solid #BE185D; box-shadow:0 8px 18px rgba(219,39,119,0.28);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#9D174D" stroke-width="2.6"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
          </div>
          <span class="dock-btn-label">Main</span>
        </button>

        <!-- 4. Video Animasi Kesehatan Gigi -->
        <button class="dock-btn" data-route="videos?src=kelas" title="Video Animasi Kesehatan Gigi" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0; position:relative;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#DCFCE7,#86EFAC); border:2.5px solid #16A34A; border-bottom:5px solid #15803D; box-shadow:0 8px 18px rgba(22,163,74,0.28); position:relative; overflow:visible;">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="#166534"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            ${!videoDone ? `
              <div class="habit-badge" style="position:absolute; top:-5px; right:-5px; width:18px; height:18px; background:#F59E0B; border:2.5px solid #fff; border-radius:50%; box-shadow: 0 2px 6px rgba(245,158,11,0.6);"></div>
            ` : ''}
          </div>
          <span class="dock-btn-label">Video</span>
        </button>

        <!-- 5. Toko Aksesori -->
        <button class="dock-btn" data-route="shop" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#EDE9FE,#C4B5FD); border:2.5px solid #7C3AED; border-bottom:5px solid #6D28D9; box-shadow:0 8px 18px rgba(124,58,237,0.28);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#5B21B6" stroke-width="2.6"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </div>
          <span class="dock-btn-label">Toko</span>
        </button>

        <!-- 6. Pesan Hari Ini -->
        <button class="dock-btn" data-route="daily" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#FEF9C3,#FDE047); border:2.5px solid #CA8A04; border-bottom:5px solid #A16207; box-shadow:0 8px 18px rgba(202,138,4,0.25);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#854D0E" stroke-width="2.6"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <span class="dock-btn-label">Pesan</span>
        </button>

        <!-- 7. Jurnal Gigi (Habit Tracker) -->
        <button id="dock-btn-jurnal" style="border:none; background:transparent; display:flex; flex-direction:column; align-items:center; gap:0; cursor:pointer; padding:0; position:relative;">
          <div class="dock-btn-inner" style="background:linear-gradient(180deg,#CCFBF1,#5EEAD4); border:2.5px solid #0D9488; border-bottom:5px solid #0F766E; box-shadow:0 8px 18px rgba(13,148,136,0.3); position:relative; overflow:visible;">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#115E59" stroke-width="2.6"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 10h6"/><path d="M12 7v6"/></svg>
            ${(!homeData.habit || !homeData.habit.today_done) ? `
              <div class="habit-badge" style="position:absolute; top:-5px; right:-5px; width:18px; height:18px; background:#EF4444; border:2.5px solid #fff; border-radius:50%; box-shadow: 0 2px 6px rgba(239,68,68,0.6);"></div>
            ` : ''}
          </div>
          <span class="dock-btn-label">Jurnal</span>
        </button>

        </div>
      </nav>

      <!-- Modal Dialog Pilihan Mini Game -->
      <div id="game-modal" style="display:none; position:fixed; inset:0; z-index:100; background:rgba(15,23,42,0.55); align-items:center; justify-content:center;">
        <div style="background:#fff; padding:32px 28px; border-radius:28px; max-width:430px; width:90%; text-align:center; box-shadow:0 24px 56px rgba(0,0,0,0.25); border:2px solid #CBE8F7; border-bottom:6px solid #9BD2ED;">
          <h2 id="modal-title" style="color:var(--color-title); font-size:24px; font-weight:900; margin:0 0 18px 0;"></h2>
          <div id="modal-options" style="display:flex; flex-direction:column; gap:12px; margin-bottom:20px;"></div>
          <button id="modal-close" style="padding:11px 28px; background:#F1F5F9; border:none; border-radius:12px; font-size:15px; font-weight:700; color:#475569; cursor:pointer; transition:background .15s;">Tutup</button>
        </div>
      </div>

      <!-- Modal Sapaan Check-in Harian Jurnal Gigi (Pemicu Login Pertama) -->
      ${homeData.habit && homeData.habit.prompt_today ? `
        <div id="habit-daily-prompt" style="display:flex; position:fixed; inset:0; z-index:120; background:rgba(15,23,42,0.58); align-items:center; justify-content:center; padding:20px;">
          <div style="background:#fff; padding:36px 32px; border-radius:32px; max-width:440px; width:100%; text-align:center; box-shadow:0 24px 60px rgba(0,0,0,0.3); border:3px solid #0D9488; animation: bubble-in .5s cubic-bezier(.34,1.56,.64,1) forwards;">
            <div style="width:76px; height:76px; margin:0 auto 18px auto; background:linear-gradient(135deg,#CCFBF1,#99F6E4); border-radius:50%; display:flex; align-items:center; justify-content:center; border:3px solid #0D9488; box-shadow: 0 8px 20px rgba(13,148,136,0.25);">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#0D9488" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 10h6"/><path d="M12 7v6"/></svg>
            </div>
            <h2 style="color:var(--color-navy); font-size:26px; font-weight:900; margin:0 0 10px 0;">Yuk Cerita Hari Ini!</h2>
            <p style="color:#475569; font-size:15px; line-height:1.6; margin:0 0 26px 0;">
              Yuk cerita tentang kebiasaan gigimu hari ini bersama Toothy Tooth Buddy.<br>Ceritakan dengan jujur ya, tidak ada jawaban yang salah!
            </p>
            <div style="display:flex; flex-direction:column; gap:12px;">
              <button id="btn-prompt-cerita" style="min-height:54px; padding:14px 28px; background:linear-gradient(135deg, #0D9488, #059669); color:#fff; border:none; border-radius:18px; font-size:18px; font-weight:900; cursor:pointer; box-shadow:0 8px 20px rgba(13,148,136,0.4); transition: transform .15s;" onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='scale(1)'">
                ✨ Ayo Cerita Sekarang!
              </button>
              <button id="btn-prompt-nanti" style="min-height:48px; padding:12px 28px; background:#F1F5F9; color:#64748B; border:none; border-radius:14px; font-size:15px; font-weight:700; cursor:pointer; transition:background .15s;" onmouseover="this.style.background='#E2E8F0'" onmouseout="this.style.background='#F1F5F9'">
                Nanti Dulu
              </button>
            </div>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  // Fungsi pembaruan gelembung bicara saat Toothy disapa atau diklik
  const sayBuddyGreeting = () => {
    const line = greetings[greetIndex % greetings.length];
    greetIndex++;
    const bubbleP = container.querySelector('#home-bubble-text');
    if (bubbleP) {
      bubbleP.style.opacity = '0';
      setTimeout(() => {
        bubbleP.textContent = line;
        bubbleP.style.opacity = '1';
      }, 140);
    }
    return line;
  };

  // Render hero maskot Toothy Tooth Buddy di tengah kamar
  const mascotHost = container.querySelector('#mascot-home-host');
  mascotInstance = createMascot(mascotHost, {
    expression: mascotExpr,
    pose: mascotPose,
    kebersihan: pet.kebersihan,
    equipped: equipped,
  }, {
    size: 300,
    animated: true,
    track: true,
    sleepAfter: 90000,
    onInteract: () => sayBuddyGreeting(),
  });

  // Event handlers audio (BGM & SFX)
  const syncAudioButtons = () => {
    const bgmOn = sound.isBgmEnabled();
    const bgmBtn = container.querySelector('#btn-toggle-bgm');
    const bgmIcon = container.querySelector('#bgm-icon');
    const soundIcon = container.querySelector('#sound-icon');
    if (bgmIcon) bgmIcon.innerHTML = musicNoteSvg(bgmOn, 18);
    if (bgmBtn) {
      bgmBtn.style.background = bgmOn ? 'linear-gradient(180deg, #E0F4FD, #BAE6FD)' : 'rgba(255,255,255,0.85)';
      bgmBtn.style.borderColor = bgmOn ? '#4AA8D8' : '#CBD5E1';
      bgmBtn.style.borderBottomColor = bgmOn ? '#2F7FAE' : '#94A3B8';
    }
    if (soundIcon) soundIcon.innerHTML = speakerSvg(sound.isMuted(), 18);
  };

  container.querySelector('#btn-toggle-bgm')?.addEventListener('click', () => {
    sound.toggleBgm();
    syncAudioButtons();
  });

  container.querySelector('#btn-toggle-sound')?.addEventListener('click', () => {
    sound.toggleMute();
    syncAudioButtons();
  });

  // Event klik gelembung sabun melayang (pop ceria!)
  container.querySelectorAll('.room-bubble').forEach(b => {
    b.addEventListener('click', () => {
      if (b.classList.contains('popped')) return;
      b.classList.add('popped');
      sound.playEffect('pop');
      setTimeout(() => {
        b.classList.remove('popped');
      }, 3500);
    });
  });

  // Event tombol Sapa Toothy Tooth Buddy
  container.querySelector('#btn-sapa-dento')?.addEventListener('click', () => {
    const reactChoices = ['jump', 'dance', 'pop'];
    const r = reactChoices[Math.floor(Math.random() * reactChoices.length)];
    const spoken = sayBuddyGreeting();
    mascotInstance.set({ expression: 'semangat' });
    mascotInstance.react(r);
    mascotInstance.speak(true);
    sound.playBuddyInteract(spoken);

    setTimeout(() => {
      mascotInstance.speak(false);
      mascotInstance.set({ expression: mascotExpr });
    }, 1100);
  });

  // Event ganti Tip Gigi Sehat
  container.querySelector('#btn-next-tip')?.addEventListener('click', () => {
    const tipP = container.querySelector('#home-tip-text');
    if (!tipP) return;
    tipP.style.opacity = '0';
    setTimeout(() => {
      tipIndex = (tipIndex + 1) % toothTips.length;
      tipP.textContent = toothTips[tipIndex];
      tipP.style.opacity = '1';
    }, 160);
  });

  // Event klik misi samping
  container.querySelectorAll('[data-quest-route]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-quest-route');
      if (target) router.navigate(target);
    });
  });

  container.querySelector('#btn-logout').addEventListener('click', async () => {
    if (confirm('Kamu ingin keluar dari Toothy Tooth Buddy?')) {
      await api.post('/api/logout', {});
      router.navigate('login');
    }
  });

  container.querySelector('#btn-start-post')?.addEventListener('click', () => {
    router.navigate('test?jenis=post');
  });

  container.querySelector('#btn-view-cert')?.addEventListener('click', () => {
    router.navigate('certificate');
  });

  // Modal handler untuk pilihan game
  const modal = container.querySelector('#game-modal');
  const modalTitle = container.querySelector('#modal-title');
  const modalOptions = container.querySelector('#modal-options');
  container.querySelector('#modal-close').addEventListener('click', () => {
    modal.style.display = 'none';
  });

  container.querySelectorAll('.dock-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const route = btn.dataset.route;
      const modalType = btn.dataset.modal;

      if (route) {
        router.navigate(route);
      } else if (modalType === 'sikat') {
        modalTitle.textContent = 'Pilih Aktivitas Sikat Gigi';
        modalOptions.innerHTML = `
          <button class="modal-choice-btn" data-target="game/urutan-sikat" style="display:flex;align-items:center;gap:12px;">
            ${modalGameSvg('urutan')}
            <div>
              <div>Urutan Menyikat Gigi</div>
              <div style="font-size:12px; font-weight:600; color:#64748B; margin-top:2px;">Urutkan 6 langkah sikat gigi yang benar.</div>
            </div>
          </button>
          <button class="modal-choice-btn" data-target="game/sikat-bersih" style="display:flex;align-items:center;gap:12px;">
            ${modalGameSvg('sikat')}
            <div>
              <div>Sikat Gigi Bersih</div>
              <div style="font-size:12px; font-weight:600; color:#64748B; margin-top:2px;">Pakai benang gigi, sikat gigi, & obat kumur sampai berkilau!</div>
            </div>
          </button>
        `;
        bindModalChoices();
        modal.style.display = 'flex';
      } else if (modalType === 'main') {
        modalTitle.textContent = 'Pilih Permainan Cerdas';
        modalOptions.innerHTML = `
          <button class="modal-choice-btn" data-target="game/memory-fakta" style="display:flex;align-items:center;gap:12px;">
            ${modalGameSvg('memory')}
            <div>
              <div>Kartu Memory Fakta</div>
              <div style="font-size:12px; font-weight:600; color:#64748B; margin-top:2px;">Temukan 10 pasang kartu bergambar tentang gigi sehat.</div>
            </div>
          </button>
          <button class="modal-choice-btn" data-target="game/kuis-kilat" style="display:flex;align-items:center;gap:12px;">
            ${modalGameSvg('kuis')}
            <div>
              <div>Kuis Kilat Gigi Sehat</div>
              <div style="font-size:12px; font-weight:600; color:#64748B; margin-top:2px;">Tantangan 5 pertanyaan seru dengan penjelasan langsung!</div>
            </div>
          </button>
          <button class="modal-choice-btn" data-target="game/basmi-kuman" style="display:flex;align-items:center;gap:12px;">
            ${modalGameSvg('basmi')}
            <div>
              <div>Basmi Kuman Plak</div>
              <div style="font-size:12px; font-weight:600; color:#64748B; margin-top:2px;">Aksi tangkas 30 detik usir kuman plak & kumpulkan perisai fluorida!</div>
            </div>
          </button>
        `;
        bindModalChoices();
        modal.style.display = 'flex';
      }
    });
  });

  function bindModalChoices() {
    modalOptions.querySelectorAll('.modal-choice-btn').forEach(b => {
      b.addEventListener('click', () => {
        modal.style.display = 'none';
        router.navigate(b.dataset.target);
      });
    });
  }

  // Event Jurnal Gigi Dock
  container.querySelector('#dock-btn-jurnal')?.addEventListener('click', () => {
    if (homeData.habit && homeData.habit.today_done) {
      router.navigate('jurnal-ringkasan');
    } else {
      router.navigate('jurnal');
    }
  });

  // Event Prompt Harian Jurnal
  container.querySelector('#btn-prompt-cerita')?.addEventListener('click', () => {
    router.navigate('jurnal');
  });

  container.querySelector('#btn-prompt-nanti')?.addEventListener('click', async () => {
    try {
      await api.post('/api/jurnal/lewati');
    } catch (e) {}
    container.querySelector('#habit-daily-prompt')?.remove();
  });

  // Prefetch ringan poster & video animasi saat idle agar langsung mulus ketika tombol Video diklik
  if (!document.getElementById('prefetch-edukasi-video')) {
    const posterLink = document.createElement('link');
    posterLink.id = 'prefetch-edukasi-poster';
    posterLink.rel = 'prefetch';
    posterLink.as = 'image';
    posterLink.href = '/media/videos/edukasi_gigi.png';
    document.head.appendChild(posterLink);

    const videoLink = document.createElement('link');
    videoLink.id = 'prefetch-edukasi-video';
    videoLink.rel = 'prefetch';
    videoLink.as = 'video';
    videoLink.href = '/stream/videos/edukasi_gigi.mp4';
    document.head.appendChild(videoLink);
  }

  return {
    destroy() {
      if (mascotInstance) mascotInstance.destroy();
    },
  };
}

import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { sound } from '../audio.js';

export async function createJurnalScreen(container, router) {
  // Inject animasi khusus jurnal
  if (!document.getElementById('jurnal-anim-style')) {
    const st = document.createElement('style');
    st.id = 'jurnal-anim-style';
    st.textContent = `
      @keyframes jslide-in {
        0% { opacity:0; transform: translateY(20px) scale(.97); }
        100% { opacity:1; transform: translateY(0) scale(1); }
      }
      @keyframes jbubble-in {
        0% { opacity:0; transform: scale(.93) translateY(-8px); }
        100% { opacity:1; transform: scale(1) translateY(0); }
      }
      .j-slide-in { animation: jslide-in .45s cubic-bezier(.34,1.4,.64,1) forwards; }
      .j-bubble-in { animation: jbubble-in .4s cubic-bezier(.34,1.56,.64,1) forwards; }
      .btn-opsi-jurnal {
        min-height: 62px; padding: 14px 20px;
        background: linear-gradient(180deg, #FFFFFF 0%, #F7FDFB 100%);
        border: 2.5px solid #CBECE5;
        border-bottom: 5px solid #96DAD0;
        border-radius: 20px;
        display: flex; align-items: center; justify-content: space-between;
        cursor: pointer;
        transition: border-color .18s, background .18s, transform .18s cubic-bezier(.34,1.4,.64,1), box-shadow .18s;
        box-shadow: 0 6px 16px rgba(13,148,136,0.08);
        width: 100%;
      }
      .btn-opsi-jurnal:hover:not(:disabled) {
        border-color: #0D9488;
        background: linear-gradient(180deg, #F0FDFA 0%, #CCFBF1 100%);
        transform: translateY(-3px);
        box-shadow: 0 10px 24px rgba(13,148,136,0.16);
      }
      .btn-opsi-jurnal:active:not(:disabled) {
        transform: translateY(2px);
        border-bottom-width: 2.5px;
      }
      .btn-opsi-jurnal.selected {
        border-color: #0D9488;
        background: linear-gradient(135deg, #CCFBF1, #99F6E4);
        box-shadow: 0 6px 20px rgba(13,148,136,0.25);
      }
      .dot-active { background: #0D9488 !important; }
      .dot-done { background: #10B981 !important; }
    `;
    document.head.appendChild(st);
  }
  container.innerHTML = `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #E8F6FB;">
      <p style="font-size: 20px; color: var(--color-navy); font-weight: 700;">Membuka Jurnal Gigi Dento...</p>
    </div>
  `;

  let jurnalData = null;
  try {
    jurnalData = await api.get('/api/jurnal/hari-ini');
  } catch (err) {
    if (err.status === 403) {
      container.innerHTML = `
        <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #E8F6FB; padding: 24px; text-align: center;">
          <h2 style="color: var(--color-navy); font-size: 24px; margin-bottom: 12px;">Pre-Test Belum Selesai</h2>
          <p style="color: #475569; font-size: 16px; margin-bottom: 24px; max-width: 400px;">Yuk selesaikan Pre-Test terlebih dahulu sebelum mengisi Jurnal Gigi bersama Dento!</p>
          <button id="btn-to-pretest" style="min-height: 52px; padding: 12px 28px; background: var(--color-sky-dark); color: #fff; border: none; border-radius: 14px; font-size: 16px; font-weight: 800; cursor: pointer;">Mulai Pre-Test &rarr;</button>
        </div>
      `;
      container.querySelector('#btn-to-pretest')?.addEventListener('click', () => router.navigate('test?jenis=pre'));
      return {};
    }

    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #E8F6FB; padding: 24px; text-align: center;">
        <h2 style="color: #EF4444; font-size: 22px; margin-bottom: 12px;">Terjadi Kendala</h2>
        <p style="color: #475569; font-size: 16px; margin-bottom: 20px;">${err.message || 'Gagal memuat Jurnal Gigi.'}</p>
        <button id="btn-back-home" style="padding: 12px 24px; background: var(--color-navy); color: #fff; border: none; border-radius: 12px; font-weight: 700; cursor: pointer;">Kembali ke Beranda</button>
      </div>
    `;
    container.querySelector('#btn-back-home')?.addEventListener('click', () => router.navigate('home'));
    return {};
  }

  // Jika sudah selesai hari ini, langsung ke layar terima kasih / ringkasan
  if (jurnalData.selesai) {
    renderCompletionScreen(container, router, null, jurnalData.rekomendasi, true);
    return {};
  }

  let items = jurnalData.items || [];
  let currentIndex = 0;
  let startTime = Date.now();

  function getActiveVisibleItems() {
    return items.filter(it => it.is_visible);
  }

  // Cari index pertanyaan pertama yang belum dijawab pada daftar yang terlihat
  const initialVisible = getActiveVisibleItems();
  const firstUnanswered = initialVisible.findIndex(it => !it.jawaban);
  currentIndex = firstUnanswered !== -1 ? firstUnanswered : 0;

  function renderCurrentQuestion() {
    const visibleList = getActiveVisibleItems();
    if (currentIndex >= visibleList.length) {
      finishJurnal();
      return;
    }

    const item = visibleList[currentIndex];
    startTime = Date.now();

    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; flex-direction: column; justify-content: space-between; background: linear-gradient(160deg, #F0FDF4 0%, #E8F6FB 50%, #EEF9FF 100%);">
        
        <!-- Header & Progress -->
        <header style="padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.8); backdrop-filter: blur(16px) saturate(1.8); border-bottom: 1px solid rgba(13,148,136,0.2); box-shadow: 0 2px 12px rgba(13,148,136,0.06);">
          <button id="btn-exit-jurnal" style="padding: 8px 18px; background: rgba(241,245,249,0.9); border: 1.5px solid #E2E8F0; border-radius: 12px; font-size: 14px; font-weight: 700; color: #475569; cursor: pointer; transition: background .15s, transform .15s;" onmouseover="this.style.background='#E2E8F0'" onmouseout="this.style.background='rgba(241,245,249,0.9)'">
            ← Nanti Dulu
          </button>
          
          <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
            <div style="font-size: 14px; font-weight: 800; color: var(--color-navy);">
              Jurnal Gigi • Pertanyaan ${currentIndex + 1} dari ${visibleList.length}
            </div>
            <!-- Progress Dots -->
            <div style="display: flex; gap: 6px; align-items: center;">
              ${visibleList.map((_, idx) => `
                <div style="width: ${idx === currentIndex ? '28px' : '10px'}; height: 10px; border-radius: 6px; background: ${idx < currentIndex ? 'linear-gradient(90deg,#10B981,#34D399)' : (idx === currentIndex ? 'linear-gradient(90deg,#0D9488,#0F766E)' : '#E2E8F0')}; transition: all 0.4s cubic-bezier(.34,1.56,.64,1); box-shadow: ${idx === currentIndex ? '0 2px 8px rgba(13,148,136,0.4)' : 'none'};"></div>
              `).join('')}
            </div>
          </div>

          <div style="font-size: 12px; font-weight: 800; color: #0D9488; background: linear-gradient(135deg, #CCFBF1, #99F6E4); padding: 7px 14px; border-radius: 20px; border: 1.5px solid rgba(13,148,136,0.3);">
            Jujur & Santai
          </div>
        </header>

        <!-- Main Body: Mascot + Question + Speech Bubble -->
        <main style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 24px; max-width: 700px; margin: 0 auto; width: 100%; box-sizing: border-box;">
          
          <!-- Maskot Dento dengan Balon Dialog -->
          <div class="j-bubble-in" style="display: flex; flex-direction: column; align-items: center; margin-bottom: 20px; width: 100%;">
            <div id="mascot-jurnal-host" style="width: 200px; height: 200px; margin-bottom: 10px; filter: drop-shadow(0 12px 20px rgba(13,148,136,0.18));"></div>
            
            <!-- Speech Bubble -->
            <div id="jurnal-speech-bubble" style="background: rgba(255,255,255,0.96); border: 2.5px solid #0D9488; border-radius: 24px; padding: 20px 28px; position: relative; max-width: 540px; width: 100%; box-shadow: 0 10px 30px rgba(13,148,136,0.14), 0 2px 8px rgba(13,148,136,0.1); text-align: center; cursor: pointer; backdrop-filter: blur(8px);">
              <p style="font-size: 18px; font-weight: 800; color: var(--color-navy); line-height: 1.5; margin: 0 0 8px 0;">
                ${item.teks}
              </p>
              <div id="feedback-text" style="font-size: 13px; font-weight: 600; color: #64748B; transition: color .3s;">
                Ceritakan dengan jujur ya, tidak ada jawaban yang salah.
              </div>
            </div>
          </div>

          <!-- Opsi Jawaban -->
          <div class="j-slide-in" id="options-container" style="display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 480px;">
            ${(item.opsi || []).map((op, i) => `
              <button class="btn-opsi-jurnal" data-nilai="${op.nilai}" style="animation-delay: ${i * 0.07}s;">
                <div style="display: flex; align-items: center; gap: 16px;">
                  <div style="width: 40px; height: 40px; flex-shrink:0; border-radius: 50%; background: linear-gradient(135deg, #F0FDF4, #DCFCE7); border: 2.5px solid #10B981; display: flex; align-items: center; justify-content: center; transition: all .2s;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><circle cx="12" cy="12" r="9"/></svg>
                  </div>
                  <span style="font-size: 17px; font-weight: 800; color: var(--color-navy); text-align: left;">${op.label}</span>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2.5" style="flex-shrink:0; transition: transform .2s;"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            `).join('')}
          </div>

        </main>

        <!-- Footer / Bantuan -->
        <footer style="padding: 14px 24px; text-align: center; color: #94A3B8; font-size: 12px; font-weight: 600; background: rgba(255,255,255,0.5);">
          🔒 Jawaban tersimpan otomatis demi kelancaran belajarmu.
        </footer>

      </div>
    `;

    // Render maskot Dento dengan pose senang & tunjuk
    const host = container.querySelector('#mascot-jurnal-host');
    let mascot = createMascot(host, {
      expression: 'senang',
      pose: 'tunjuk',
      kebersihan: 90,
    }, { size: 220, animated: true });

    // Tombol keluar / nanti dulu
    container.querySelector('#btn-exit-jurnal')?.addEventListener('click', async () => {
      try {
        await api.post('/api/jurnal/lewati');
      } catch (e) {}
      router.navigate('home');
    });

    // Pilihan jawaban diklik
    const buttons = container.querySelectorAll('.btn-opsi-jurnal');
    buttons.forEach(btn => {
      btn.addEventListener('click', async () => {
        const nilai = btn.getAttribute('data-nilai');
        const ms = Date.now() - startTime;

        // Visual feedback
        buttons.forEach(b => {
          b.disabled = true;
          b.style.opacity = '0.6';
        });
        btn.style.opacity = '1';
        btn.style.borderColor = '#0D9488';
        btn.style.background = '#CCFBF1';

        try {
          sound.playEffect('pop');
        } catch (e) {}

        let resp = null;
        try {
          resp = await api.post('/api/jurnal/jawab', {
            item_kode: item.kode,
            nilai: nilai,
            ms: ms,
          });
        } catch (err) {
          alert(err.message || 'Gagal menyimpan jawaban.');
          buttons.forEach(b => { b.disabled = false; b.style.opacity = '1'; });
          return;
        }

        try {
          // Simpan jawaban lokal untuk re-evaluasi tampil_jika
          item.jawaban = { nilai: nilai };

          // Evaluasi ulang tampil_jika untuk item-item berikutnya
          items.forEach(it => {
            if (it.tampil_jika) {
              const cond = it.tampil_jika;
              const parent = items.find(p => p.kode === cond.item);
              if (parent && parent.jawaban && cond.nilai_in.includes(parent.jawaban.nilai)) {
                it.is_visible = true;
              } else {
                it.is_visible = false;
              }
            }
          });

          // Tampilkan tanggapan Dento yang suportif dan netral
          const bubble = container.querySelector('#jurnal-speech-bubble');
          const feedback = container.querySelector('#feedback-text');
          if (feedback && resp && resp.tanggapan) {
            feedback.textContent = resp.tanggapan;
            feedback.style.color = '#0D9488';
            feedback.style.fontWeight = '800';
            feedback.style.fontSize = '15px';
          }

          // Update pose Dento menjadi senang & melambai
          if (mascot) {
            if (typeof mascot.set === 'function') {
              mascot.set({ expression: 'senang', pose: 'lambai' });
            }
            if (typeof mascot.react === 'function') {
              mascot.react('jump');
            }
          }

          // Lanjut otomatis setelah 1.4 detik atau jika user klik bubble
          let advanced = false;
          const advanceNext = () => {
            if (!advanced) {
              advanced = true;
              currentIndex++;
              renderCurrentQuestion();
            }
          };

          const timer = setTimeout(advanceNext, 1400);
          bubble?.addEventListener('click', () => {
            clearTimeout(timer);
            advanceNext();
          }, { once: true });
        } catch (e) {
          console.error('Error advancing question:', e);
          currentIndex++;
          renderCurrentQuestion();
        }
      });
    });
  }

  async function finishJurnal() {
    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #E8F6FB;">
        <p style="font-size: 20px; color: var(--color-navy); font-weight: 700;">Menyimpan Jurnal Gigi...</p>
      </div>
    `;

    try {
      const res = await api.post('/api/jurnal/selesai');
      try {
        sound.playEffect('jump');
      } catch (e) {}
      renderCompletionScreen(container, router, res.reward, res.rekomendasi, false);
    } catch (err) {
      if (err.status === 409) {
        renderCompletionScreen(container, router, null, null, true);
      } else {
        alert(err.message || 'Gagal menyelesaikan jurnal.');
        router.navigate('home');
      }
    }
  }

  renderCurrentQuestion();
  return {};
}

function renderCompletionScreen(container, router, reward, rekomendasi, alreadyFinished) {
  container.innerHTML = `
    <div class="dento-scene-bg" style="display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 24px; text-align: center;">
      
      <div class="dento-card-3d" style="padding: 36px 28px; max-width: 520px; width: 100%; border-color: #99F6E4; border-bottom-color: #2DD4BF;">
        
        <div style="width: 84px; height: 84px; margin: 0 auto 16px auto; background: linear-gradient(180deg, #CCFBF1, #99F6E4); border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid #0D9488; box-shadow: 0 8px 20px rgba(13,148,136,0.2);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#0D9488" stroke-width="2.8"><path d="M20 6L9 17l-5-5"/></svg>
        </div>

        <h1 style="color: var(--color-navy); font-size: 26px; font-weight: 800; margin: 0 0 8px 0;">
          ${alreadyFinished ? 'Jurnal Hari Ini Sudah Selesai!' : 'Terima Kasih Sudah Cerita!'}
        </h1>
        <p style="color: #64748B; font-size: 15px; line-height: 1.5; margin: 0 0 24px 0;">
          Kejujuranmu sangat berharga. Dento bangga kamu sudah menjaga dan memperhatikan kesehatan gigimu hari ini!
        </p>

        <!-- Hadiah Melapor -->
        ${reward ? `
          <div style="background: linear-gradient(180deg, #F8FAFC, #F1F5F9); border: 2px solid #CBD5E1; border-bottom: 4px solid #94A3B8; border-radius: 20px; padding: 16px; margin-bottom: 24px; display: flex; justify-content: space-around; align-items: center;">
            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
              <span style="font-size: 24px; font-weight: 800; color: #D97706;">+${reward.koin}</span>
              <span style="font-size: 12px; font-weight: 700; color: #64748B;">Koin Emas</span>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
              <span style="font-size: 24px; font-weight: 800; color: #2563EB;">+${reward.xp}</span>
              <span style="font-size: 12px; font-weight: 700; color: #64748B;">XP Dento</span>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
              <span style="font-size: 24px; font-weight: 800; color: #EC4899;">+${reward.kebahagiaan}</span>
              <span style="font-size: 12px; font-weight: 700; color: #64748B;">Kebahagiaan</span>
            </div>
          </div>
        ` : ''}

        <!-- Rekomendasi Adaptif Maksimal 1 -->
        ${rekomendasi ? `
          <div style="background: linear-gradient(180deg, #F0FDF4, #ECFDF5); border: 2px solid #34D399; border-bottom: 5px solid #10B981; border-radius: 20px; padding: 20px; margin-bottom: 24px; text-align: left;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 12px; font-weight: 800; color: #065F46; background: #D1FAE5; padding: 4px 10px; border-radius: 12px;">Rekomendasi Spesial</span>
              <span style="font-size: 13px; font-weight: 700; color: #047857;">${rekomendasi.tipe === 'video' ? 'Tontonan Seru' : 'Permainan Seru'}</span>
            </div>
            <h3 style="font-size: 17px; font-weight: 800; color: var(--color-navy); margin: 0 0 6px 0;">${rekomendasi.judul}</h3>
            <p style="font-size: 14px; color: #374151; line-height: 1.4; margin: 0 0 16px 0;">${rekomendasi.deskripsi}</p>
            <div style="display: flex; gap: 10px;">
              <button id="btn-accept-rec" class="dento-btn-3d" style="flex: 1; min-height: 46px; padding: 10px; background: linear-gradient(180deg, #10B981, #059669); --btn-lip: #047857; color: #fff; border-radius: 14px; font-size: 14px;">
                ${rekomendasi.tipe === 'video' ? 'Ayo Tonton &rarr;' : 'Ayo Main &rarr;'}
              </button>
              <button id="btn-decline-rec" style="padding: 10px 16px; background: #E2E8F0; color: #475569; border: none; border-bottom: 3px solid #CBD5E1; border-radius: 14px; font-weight: 700; font-size: 14px; cursor: pointer;">
                Nanti Saja
              </button>
            </div>
          </div>
        ` : ''}

        <!-- Tombol Tindakan -->
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <button id="btn-to-ringkasan" class="dento-btn-3d" style="min-height: 52px; padding: 12px 24px; background: linear-gradient(180deg, #14B8A6, #0D9488); --btn-lip: #0F766E; color: #fff; font-size: 16px;">
            Lihat Ringkasan Kebiasaan
          </button>
          <button id="btn-to-home" style="min-height: 48px; padding: 10px 24px; background: #F1F5F9; color: #475569; border: 2px solid #E2E8F0; border-bottom: 4px solid #CBD5E1; border-radius: 16px; font-size: 15px; font-weight: 800; cursor: pointer;">
            Kembali ke Rumah Dento
          </button>
        </div>

      </div>

    </div>
  `;

  if (rekomendasi) {
    container.querySelector('#btn-accept-rec')?.addEventListener('click', async () => {
      try {
        await api.post(`/api/jurnal/rekomendasi/${rekomendasi.id}/terima`);
      } catch (e) {}

      if (rekomendasi.tipe === 'video') {
        router.navigate(`videos?v=${rekomendasi.target_kode}&src=rekomendasi`);
      } else {
        router.navigate(`game/${rekomendasi.target_kode}`);
      }
    });

    container.querySelector('#btn-decline-rec')?.addEventListener('click', async () => {
      try {
        await api.post(`/api/jurnal/rekomendasi/${rekomendasi.id}/tolak`);
      } catch (e) {}
      container.querySelector('#btn-accept-rec')?.parentElement?.parentElement?.remove();
    });
  }

  container.querySelector('#btn-to-ringkasan')?.addEventListener('click', () => router.navigate('jurnal-ringkasan'));
  container.querySelector('#btn-to-home')?.addEventListener('click', () => router.navigate('home'));
}

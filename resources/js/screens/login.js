import { api } from '../api.js';
import { createMascot } from '../mascot/mascot.js';
import { store } from '../store.js';

export function createLoginScreen(container, router) {
  let mascotInstance = null;

  container.innerHTML = `
    <div class="dento-scene-bg" style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; position: relative; overflow: hidden;">

      <!-- Dekorasi awan & gelembung lembut -->
      <div style="position: absolute; top: 6%; left: 6%; width: 120px; height: 50px; background: rgba(255,255,255,0.7); border-radius: 40px; filter: blur(1px); animation: dento-float-slow 9s ease-in-out infinite; pointer-events: none;"></div>
      <div style="position: absolute; top: 14%; right: 8%; width: 150px; height: 58px; background: rgba(255,255,255,0.65); border-radius: 50px; filter: blur(1px); animation: dento-float-slow 11s ease-in-out infinite reverse; pointer-events: none;"></div>
      <div style="position: absolute; bottom: 8%; left: 10%; width: 90px; height: 90px; background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), rgba(74,168,216,0.16)); border-radius: 50%; animation: dento-float-slow 7s ease-in-out infinite; pointer-events: none;"></div>

      <div class="dento-card-3d" style="padding: 36px 32px 32px; max-width: 440px; width: 100%; text-align: center; position: relative; z-index: 2;">

        <!-- Lencana kecil di atas -->
        <div style="display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #E0F4FD, #CCFBF1); color: #0F766E; padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 800; border: 1.5px solid #99F6E4; margin-bottom: 10px; box-shadow: 0 2px 6px rgba(13,148,136,0.12);">
          Petualangan Gigi Sehat
        </div>

        <div id="mascot-host" style="display: flex; justify-content: center; margin-bottom: 6px; height: 196px; cursor: pointer;"></div>

        <h1 style="color: var(--color-title); font-size: 34px; font-weight: 800; margin: 0 0 4px 0; text-shadow: 0 2px 0 rgba(255,255,255,0.9);">Rumah Dento</h1>
        <p style="color: #64748B; font-size: 16px; font-weight: 600; margin: 0 0 24px 0;">Sahabat Pahlawan Gigi Sehat</p>

        <div id="error-message" style="display: none; background: #FEF2F2; color: #991B1B; padding: 12px 16px; border-radius: 14px; font-size: 14px; font-weight: 700; margin-bottom: 18px; border: 2px solid #FECACA; border-left: 5px solid #EF4444; text-align: left; line-height: 1.4;"></div>

        <form id="login-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div style="text-align: left;">
            <label for="input-kode" style="display: block; font-size: 14px; font-weight: 800; color: var(--color-navy); margin-bottom: 6px;">Kode Peserta</label>
            <input type="text" id="input-kode" class="dento-input" required placeholder="Contoh: S1-01" autocomplete="off"
              style="font-size: 18px; font-weight: 800; text-transform: uppercase;">
          </div>

          <div style="text-align: left;">
            <label for="input-pin" style="display: block; font-size: 14px; font-weight: 800; color: var(--color-navy); margin-bottom: 6px;">4 Angka PIN</label>
            <input type="password" id="input-pin" class="dento-input" required maxlength="4" pattern="[0-9]*" inputmode="numeric" placeholder="••••"
              style="font-size: 24px; font-weight: 800; letter-spacing: 8px; text-align: center;">
          </div>

          <button type="submit" id="btn-submit" class="dento-btn-3d"
            style="min-height: 58px; margin-top: 8px; background: linear-gradient(180deg, #4AA8D8 0%, #2F7FAE 100%); --btn-lip: #1D597D; color: #ffffff; font-size: 20px;">
            Mulai Bermain &rarr;
          </button>
        </form>

        <div style="margin-top: 22px; font-size: 13px; font-weight: 600; color: #64748B; background: #F1F8FC; padding: 10px 14px; border-radius: 14px; border: 1.5px solid #E0F1FA;">
          Belum punya kode? Tanyakan kepada gurumu di kelas ya!
        </div>
      </div>
    </div>
  `;

  const mascotHost = container.querySelector('#mascot-host');
  mascotInstance = createMascot(mascotHost, {
    expression: 'senang',
    pose: 'lambai',
    kebersihan: 100,
  }, { size: 180, track: true });

  const form = container.querySelector('#login-form');
  const kodeInput = container.querySelector('#input-kode');
  const pinInput = container.querySelector('#input-pin');
  const errorBox = container.querySelector('#error-message');
  const submitBtn = container.querySelector('#btn-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Memeriksa...';

    try {
      const res = await api.post('/api/login', {
        kode: kodeInput.value.trim(),
        pin: pinInput.value.trim(),
      });

      store.setState({ student: res.student });

      mascotInstance.set({ expression: 'semangat', pose: 'atas' });
      mascotInstance.react('jump');

      setTimeout(() => {
        if (res.student.needs_onboarding) {
          router.navigate('onboarding');
        } else {
          router.navigate('home');
        }
      }, 700);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Mulai Bermain';

      mascotInstance.set({ expression: 'bingung', pose: 'tunjuk' });
      mascotInstance.react('wobble');

      errorBox.textContent = err.message || 'Tidak dapat terhubung ke server. Periksa jaringan internet ya.';
      errorBox.style.display = 'block';
    }
  });

  return {
    destroy() {
      if (mascotInstance) mascotInstance.destroy();
    },
  };
}

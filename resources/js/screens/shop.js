import { api } from '../api.js';
import { coinSvg, shopItemSvg } from '../icons.js';

export async function createShopScreen(container, router) {
  let shopData = null;

  container.innerHTML = `
    <div class="dento-scene-bg" style="padding: 28px 16px; box-sizing: border-box;">
      <div style="max-width: 840px; margin: 0 auto;">

        <!-- Header Toko -->
        <div class="dento-card-3d" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding: 18px 24px; flex-wrap: wrap; gap: 14px;">
          <div>
            <h1 style="color: var(--color-title); font-size: 26px; font-weight: 800; margin: 0 0 4px 0;">Toko Aksesori Toothy Tooth Buddy</h1>
            <p style="color: #64748B; font-size: 14px; font-weight: 600; margin: 0;">Gunakan koin hasil belajarmu untuk menghias Toothy Tooth Buddy!</p>
          </div>
          <div style="display: flex; align-items: center; gap: 14px;">
            <div style="display: flex; align-items: center; gap: 7px; background: linear-gradient(180deg, #FEF9C3, #FEF08A); border: 2px solid #FCD34D; border-bottom: 4px solid #F59E0B; padding: 8px 16px; border-radius: 20px;">
              ${coinSvg(22)}
              <span id="shop-coin-display" style="font-size: 20px; font-weight: 800; color: #92400E;">0</span>
            </div>
            <button id="btn-back-home" class="dento-btn-3d" style="min-height: 44px; padding: 10px 18px; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff; border-radius: 14px; font-size: 15px;">
              &larr; Rumah
            </button>
          </div>
        </div>

        <!-- Grid Item Toko -->
        <div id="shop-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 18px;">
          <p style="text-align: center; color: #64748B;">Memuat aksesori...</p>
        </div>

      </div>
    </div>
  `;

  async function loadShop() {
    try {
      shopData = await api.get('/api/shop');
      container.querySelector('#shop-coin-display').textContent = shopData.koin;
      renderItems();
    } catch (e) {
      container.querySelector('#shop-grid').innerHTML = `<p style="color:red;">Gagal memuat toko.</p>`;
    }
  }

  function renderItems() {
    const grid = container.querySelector('#shop-grid');
    grid.innerHTML = shopData.items.map(item => `
      <div class="dento-card-3d" style="padding: 22px 20px; border-color: ${item.is_equipped ? 'var(--color-sky)' : '#CBE8F7'}; border-bottom-color: ${item.is_equipped ? 'var(--color-sky-dark)' : '#9BD2ED'}; display: flex; flex-direction: column; align-items: center; text-align: center;">

        <div style="font-size: 11px; font-weight: 800; color: #64748B; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 10px;">
          Slot: ${item.slot}
        </div>

        <div style="width: 84px; height: 84px; border-radius: 22px; background: linear-gradient(180deg, #E8F6FB, #D2EEF9); border: 2px solid #B7E2F6; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; box-shadow: inset 0 2px 6px rgba(255,255,255,0.8);">
          ${shopItemSvg(item.slot, item.svg_key)}
        </div>

        <div style="font-size: 17px; font-weight: 800; color: var(--color-navy); margin-bottom: 4px;">
          ${item.nama}
        </div>

        <div style="font-size: 15px; font-weight: 800; color: #B45309; margin-bottom: 16px; display: inline-flex; align-items: center; gap: 6px;">
          ${coinSvg(18)} <span>${item.harga} Koin</span>
        </div>

        <div style="width: 100%; margin-top: auto;">
          ${!item.is_owned ? `
            <button class="buy-btn dento-btn-3d" data-id="${item.id}"
              style="min-height: 48px; width: 100%; background: linear-gradient(180deg, #10B981, #059669); --btn-lip: #047857; color: #fff; border-radius: 14px; font-size: 15px;">
              Beli Aksesori
            </button>
          ` : (item.is_equipped ? `
            <button class="unequip-btn" data-slot="${item.slot}"
              style="min-height: 48px; width: 100%; background: #F1F5F9; color: #475569; border: 2px solid #CBD5E1; border-bottom: 4px solid #94A3B8; border-radius: 14px; font-weight: 800; font-size: 14px; cursor: pointer;">
              ✓ Terpasang (Lepas)
            </button>
          ` : `
            <button class="equip-btn dento-btn-3d" data-slot="${item.slot}" data-id="${item.id}"
              style="min-height: 48px; width: 100%; background: linear-gradient(180deg, #4AA8D8, #2F7FAE); --btn-lip: #1D597D; color: #fff; border-radius: 14px; font-size: 15px;">
              Pasang
            </button>
          `)}
        </div>
      </div>
    `).join('');

    // Event listeners
    grid.querySelectorAll('.buy-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = parseInt(btn.dataset.id, 10);
        btn.disabled = true;
        btn.textContent = 'Membeli...';
        try {
          const res = await api.post('/api/shop/buy', { item_id: id });
          alert(res.message);
          await loadShop();
        } catch (err) {
          alert(err.message || 'Gagal membeli item.');
          btn.disabled = false;
          btn.textContent = 'Beli Aksesori';
        }
      });
    });

    grid.querySelectorAll('.equip-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const slot = btn.dataset.slot;
        const itemId = parseInt(btn.dataset.id, 10);
        try {
          await api.post('/api/pet/equip', { slot, item_id: itemId });
          await loadShop();
        } catch (err) {
          alert(err.message || 'Gagal memasang aksesori.');
        }
      });
    });

    grid.querySelectorAll('.unequip-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const slot = btn.dataset.slot;
        try {
          await api.post('/api/pet/equip', { slot, item_id: null });
          await loadShop();
        } catch (err) {
          alert(err.message || 'Gagal melepas aksesori.');
        }
      });
    });
  }

  container.querySelector('#btn-back-home').addEventListener('click', () => {
    router.navigate('home');
  });

  loadShop();

  return {};
}

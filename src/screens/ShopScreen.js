import { CARS } from '../data/cars.data.js';
import { GarageScene } from '../three/GarageScene.js';

const formatAmount = amount => Math.max(0, Number(amount) || 0).toLocaleString('en-US');

export class ShopScreen {
  constructor(ctx) {
    Object.assign(this, ctx);
    this.pendingPurchases = new Set();
    this.dead = false;
  }

  async mount() {
    window.scrollTo(0, 0);
    this.state.previewCar(this.state.selectedCarId);
    this.root.innerHTML = `
      <main class="shell shop-screen" dir="rtl">
        <header class="topbar shop-topbar">
          <div class="brand"><span class="brand-mark">R</span> REDLINE</div>
          <button class="btn" type="button" data-back>بازگشت به منو</button>
        </header>
        <header class="screen-head shop-heading">
          <div><span class="eyebrow">نمایش و انتخاب خودرو</span><h1>فروشگاه ماشین</h1><p class="muted">برای انتخاب خودرو، کارت آن را بزن؛ این کار موجودی را تغییر نمی‌دهد.</p></div>
          <div class="shop-wallet" aria-label="موجودی سکه"><img src="assets/images/menu/coin.webp" alt="" width="24" height="24"><span>سکه</span><strong data-shop-coins></strong></div>
        </header>
        <section class="shop-preview-panel card" aria-label="پیش‌نمایش سه‌بعدی خودرو">
          <div class="shop-viewer" data-shop-viewer>
            <div class="shop-loading" data-shop-loading><span class="spinner"></span><span>در حال بارگذاری گاراژ…</span></div>
          </div>
          <div class="shop-preview-caption">
            <div><span class="shop-preview-kicker">پیش‌نمایش فعلی</span><h2 data-preview-name></h2></div>
            <span class="shop-preview-status" data-preview-status role="status" aria-live="polite">انتخاب خودرو، موجودی و مالکیت را تغییر نمی‌دهد.</span>
          </div>
        </section>
        <section class="shop-catalog-section" aria-labelledby="catalog-title">
          <div class="shop-catalog-heading"><div><span class="eyebrow">ناوگان ردلاین</span><h2 id="catalog-title">خودروها</h2></div><span class="muted">اسکرول افقی، کلیدهای جهت یا کشیدن ردیف</span></div>
          <div class="shop-catalog" data-car-list role="list" aria-label="فهرست خودروها؛ برای پیمایش از اسکرول افقی یا کلیدهای جهت استفاده کنید" aria-orientation="horizontal" tabindex="0"></div>
        </section>
        <p class="shop-action-status" data-shop-status role="status" aria-live="polite"></p>
      </main>`;

    this.viewer = this.root.querySelector('[data-shop-viewer]');
    this.loading = this.root.querySelector('[data-shop-loading]');
    this.list = this.root.querySelector('[data-car-list]');
    this.previewName = this.root.querySelector('[data-preview-name]');
    this.previewStatus = this.root.querySelector('[data-preview-status]');
    this.shopStatus = this.root.querySelector('[data-shop-status]');
    this.walletValue = this.root.querySelector('[data-shop-coins]');

    this.root.querySelector('[data-back]').addEventListener('click', () => this.navigate('home'));
    this.list.addEventListener('click', event => this.handleCatalogClick(event));
    this.list.addEventListener('keydown', event => this.handleCatalogKeydown(event));
    this.list.addEventListener('wheel', event => this.handleCatalogWheel(event), { passive: false });
    this.off = this.state.subscribe(change => this.handleStateChange(change));
    this.render();

    try {
      this.scene = new GarageScene(this.viewer, {
        state: this.state,
        onStatus: (message, error) => {
          if (this.dead) return;
          this.loading.hidden = true;
          if (error && this.scene?.currentCarId && this.state.previewCarId !== this.scene.currentCarId) {
            this.state.previewCar(this.scene.currentCarId);
          }
          this.previewStatus.textContent = message;
          this.previewStatus.classList.toggle('error', Boolean(error));
        }
      });
    } catch (error) {
      this.loading.hidden = true;
      this.previewStatus.textContent = 'نمایش سه‌بعدی در دسترس نیست؛ انتخاب خودرو همچنان فقط پیش‌نمایش را تغییر می‌دهد.';
      this.previewStatus.classList.add('error');
      console.error('Shop preview failed:', error);
    }
  }

  handleStateChange(change) {
    if (this.dead) return;
    this.render();
    if (change.type === 'car-preview') {
      const car = CARS.find(item => item.id === change.carId);
      if (car) {
        this.previewName.textContent = car.name;
        this.previewStatus.classList.remove('error');
        this.previewStatus.textContent = car.modelAvailable
          ? 'مدل در صحنهٔ سه‌بعدی بارگذاری می‌شود.'
          : `فایل مدل سه‌بعدی ${car.name} هنوز به پروژه اضافه نشده است.`;
      }
    } else if (change.type === 'car') {
      this.previewName.textContent = this.state.selectedCar.name;
    }
    if (change.type === 'car-purchased') {
      this.shopStatus.textContent = `${CARS.find(car => car.id === change.carId)?.name || 'خودرو'} با موفقیت به مالکیت شما اضافه شد.`;
    }
  }

  render() {
    if (!this.list) return;
    const scrollLeft = this.list.scrollLeft;
    this.walletValue.textContent = formatAmount(this.state.coins);
    const fragment = document.createDocumentFragment();

    for (const car of CARS) {
      const owned = this.state.isCarOwned(car.id);
      const active = this.state.selectedCarId === car.id;
      const previewed = this.state.previewCarId === car.id;
      const article = document.createElement('article');
      article.className = `shop-car${previewed ? ' is-previewed' : ''}`;
      article.setAttribute('role', 'listitem');

      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'shop-car-select';
      select.dataset.preview = car.id;
      select.setAttribute('aria-pressed', String(previewed));
      select.setAttribute('aria-label', `پیش‌نمایش ${car.name}`);

      const visual = document.createElement('span');
      visual.className = `shop-car-visual shop-car-visual-${car.id}`;
      visual.setAttribute('aria-hidden', 'true');
      const index = document.createElement('span');
      index.className = 'shop-car-index';
      index.textContent = String(CARS.indexOf(car) + 1).padStart(2, '0');
      const visualLabel = document.createElement('span');
      visualLabel.className = 'shop-car-visual-label';
      visualLabel.textContent = car.modelAvailable
        ? (owned ? 'در ناوگان شما' : 'قابل پیش‌نمایش')
        : 'مدل سه‌بعدی در دسترس نیست';
      visual.append(index, visualLabel);

      const details = document.createElement('span');
      details.className = 'shop-car-details';
      const name = document.createElement('strong');
      name.className = 'shop-car-name';
      name.textContent = car.name;
      const subtitle = document.createElement('span');
      subtitle.className = 'shop-car-subtitle';
      subtitle.textContent = car.subtitle;
      details.append(name, subtitle);
      select.append(visual, details);

      const meta = document.createElement('div');
      meta.className = 'shop-car-meta';
      const badge = document.createElement('span');
      badge.className = `shop-car-badge${owned ? ' is-owned' : ''}${active ? ' is-active' : ''}`;
      badge.textContent = active ? 'خودروی فعال' : owned ? 'در مالکیت شما' : 'قیمت به‌زودی';
      meta.append(badge);

      const actions = document.createElement('div');
      actions.className = 'shop-car-actions';
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'btn shop-car-action';

      if (owned) {
        action.textContent = active ? 'خودروی فعلی' : 'فعال‌سازی خودرو';
        action.disabled = active;
        if (!active) action.dataset.setActive = car.id;
      } else if (Number.isSafeInteger(car.price) && car.price > 0) {
        action.textContent = `خرید · ${formatAmount(car.price)} سکه`;
        action.disabled = this.pendingPurchases.has(car.id) || !this.state.hasEnoughCurrency({ coins: car.price });
        action.dataset.buy = car.id;
      } else {
        action.textContent = 'قیمت به‌زودی';
        action.disabled = true;
        action.setAttribute('aria-label', `خرید ${car.name} غیرفعال است؛ قیمت به‌زودی`);
      }
      actions.append(action);
      article.append(select, meta, actions);
      fragment.append(article);
    }

    this.list.replaceChildren(fragment);
    this.list.scrollLeft = scrollLeft;
    const previewCar = CARS.find(car => car.id === this.state.previewCarId) || this.state.selectedCar;
    this.previewName.textContent = previewCar.name;
  }

  handleCatalogKeydown(event) {
    const step = Math.max(180, Math.round(this.list.clientWidth * 0.8));
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.list.scrollBy({ left: event.key === 'ArrowLeft' ? -step : step, behavior: 'smooth' });
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.list.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (event.key === 'End') {
      event.preventDefault();
      this.list.scrollTo({ left: -(this.list.scrollWidth - this.list.clientWidth), behavior: 'smooth' });
    }
  }

  handleCatalogWheel(event) {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const maxScroll = this.list.scrollWidth - this.list.clientWidth;
    if (maxScroll <= 0) return;

    const atRightStart = this.list.scrollLeft >= -1;
    const atLeftEnd = this.list.scrollLeft <= -(maxScroll - 1);
    const canScroll = event.deltaY > 0 ? !atLeftEnd : !atRightStart;
    if (!canScroll) return;

    event.preventDefault();
    this.list.scrollLeft -= event.deltaY;
  }

  handleCatalogClick(event) {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const previewButton = target?.closest('[data-preview]');
    if (previewButton) {
      this.shopStatus.textContent = '';
      this.state.previewCar(previewButton.dataset.preview);
      return;
    }

    const activeButton = target?.closest('[data-set-active]');
    if (activeButton) {
      this.shopStatus.textContent = this.state.selectCar(activeButton.dataset.setActive)
        ? 'خودروی فعال به‌روزرسانی شد.'
        : 'تغییر خودروی فعال ذخیره نشد.';
      return;
    }

    const buyButton = target?.closest('[data-buy]');
    if (!buyButton) return;
    const id = buyButton.dataset.buy;
    if (this.pendingPurchases.has(id)) return;
    this.pendingPurchases.add(id);
    buyButton.disabled = true;
    this.shopStatus.textContent = '';

    const car = CARS.find(item => item.id === id);
    if (this.state.buyCar(id)) {
      this.shopStatus.textContent = `${car.name} با موفقیت به مالکیت شما اضافه شد.`;
    } else if (this.state.isCarOwned(id)) {
      this.shopStatus.textContent = 'این خودرو را قبلاً خریده‌اید.';
    } else if (!Number.isSafeInteger(car?.price) || car.price <= 0) {
      this.shopStatus.textContent = 'قیمت این خودرو هنوز مشخص نشده است.';
    } else if (!this.state.hasEnoughCurrency({ coins: car.price })) {
      this.shopStatus.textContent = 'سکهٔ کافی برای خرید این خودرو ندارید.';
    } else {
      this.shopStatus.textContent = 'خرید ذخیره نشد؛ موجودی و مالکیت تغییر نکرد.';
    }
    this.pendingPurchases.delete(id);
    this.render();
  }

  destroy() {
    this.dead = true;
    this.off?.();
    this.scene?.destroy();
  }
}

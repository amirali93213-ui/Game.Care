import { GarageScene } from '../three/GarageScene.js';

const ICONS = {
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/><path d="m19.4 13.5 1.1.9-1.6 2.8-1.4-.5a7.9 7.9 0 0 1-1.5.9l-.2 1.5h-3.3l-.3-1.5a7.9 7.9 0 0 1-1.5-.9l-1.4.5-1.6-2.8 1.1-.9a6.7 6.7 0 0 1 0-1.8l-1.1-.9 1.6-2.8 1.4.5a7.9 7.9 0 0 1 1.5-.9l.3-1.5h3.3l.2 1.5a7.9 7.9 0 0 1 1.5.9l1.4-.5 1.6 2.8-1.1.9a6.7 6.7 0 0 1 0 1.8Z"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
  city: `<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs>
      <linearGradient id="city-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#172642"/><stop offset=".58" stop-color="#81405c"/><stop offset="1" stop-color="#f2a565"/></linearGradient>
      <linearGradient id="city-road" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#40475f"/><stop offset="1" stop-color="#151a28"/></linearGradient>
      <linearGradient id="city-car" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff6870"/><stop offset="1" stop-color="#a91534"/></linearGradient>
      <filter id="city-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <path d="M0 0h220v140H0z" fill="url(#city-sky)"/>
    <circle cx="155" cy="39" r="17" fill="#ffd69c" opacity=".38" filter="url(#city-glow)"/><circle cx="155" cy="39" r="10" fill="#ffd69c" opacity=".82"/>
    <path d="M0 53 23 45v43H0Zm27-22 29-9v76H27Zm34 17 24-7v36H61Zm91-22 23 6v52h-23Zm29 14 39-12v68h-39Z" fill="#1b2b43" opacity=".9"/>
    <path d="M34 41v5m8-7v5M42 59v5m17-8v5m104 9v5m35-14v5m12-8v5" stroke="#ffc77e" stroke-width="2" opacity=".82"/>
    <path d="M84 72h54l65 68H17Z" fill="url(#city-road)"/>
    <path d="m91 77-18 63m45-63 18 63" stroke="#f5d5aa" stroke-width="2" opacity=".55"/>
    <path d="m108 82-2 13m-3 13-3 17" stroke="#fff0ca" stroke-width="3" stroke-linecap="round"/>
    <path d="m79 108 8-14q2-4 7-4h22q5 0 8 4l8 14v13H79Z" fill="url(#city-car)" stroke="#ffc4a0" stroke-width="1.5"/>
    <path d="m91 94-5 11h37l-6-11q-1-2-4-2H95q-3 0-4 2Z" fill="#95c8dc" opacity=".88"/>
    <path d="M81 108h50" stroke="#ffb0a0" stroke-width="2"/><circle cx="91" cy="120" r="4" fill="#111827" stroke="#e7e8ef"/><circle cx="122" cy="120" r="4" fill="#111827" stroke="#e7e8ef"/>
  </svg>`,
  garage: `<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs>
      <linearGradient id="garage-wall" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#18394a"/><stop offset="1" stop-color="#13202d"/></linearGradient>
      <linearGradient id="garage-door" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#446d7b"/><stop offset="1" stop-color="#1c3445"/></linearGradient>
      <linearGradient id="garage-car" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ed5260"/><stop offset="1" stop-color="#8e1831"/></linearGradient>
      <linearGradient id="garage-floor" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#6b8d91"/><stop offset="1" stop-color="#243a47"/></linearGradient>
    </defs>
    <path d="M10 52 110 12l100 40v88H10Z" fill="url(#garage-wall)"/>
    <path d="m18 51 92-36 92 36" fill="none" stroke="#a7d7d6" stroke-width="2" opacity=".75"/>
    <path d="M43 57h134v68H43Z" rx="8" fill="url(#garage-door)" stroke="#91c7c6" stroke-width="2"/>
    <path d="M47 66h126m-126 9h126m-126 9h126" stroke="#87b4b7" stroke-width="1" opacity=".38"/>
    <path d="M26 126h168l16 14H10Z" fill="url(#garage-floor)"/>
    <path d="m64 101 11-18q3-4 8-4h42q5 0 8 4l11 18v18H64Z" fill="url(#garage-car)" stroke="#ffbac1" stroke-width="1.5"/>
    <path d="m81 83-7 15h58l-8-15q-1-2-5-2H86q-4 0-5 2Z" fill="#a7d5dc" opacity=".9"/>
    <path d="M67 102h84" stroke="#ffb2b8" stroke-width="2"/><circle cx="82" cy="119" r="5" fill="#101921" stroke="#d8e7e9"/><circle cx="136" cy="119" r="5" fill="#101921" stroke="#d8e7e9"/>
    <path d="m167 30 7 6-20 22-7-6Zm-5-11a12 12 0 0 0-14 15l5 5 14-15Z" fill="#f3bf70" stroke="#ffe0a0" stroke-width="1.5"/>
    <path d="M65 49h87" stroke="#ffe6a9" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  </svg>`,
  shop: `<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs>
      <linearGradient id="shop-glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#78bdd0" stop-opacity=".8"/><stop offset="1" stop-color="#25495a" stop-opacity=".8"/></linearGradient>
      <linearGradient id="shop-wall" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#664c43"/><stop offset="1" stop-color="#282d3a"/></linearGradient>
      <linearGradient id="shop-car" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffca71"/><stop offset="1" stop-color="#ec633e"/></linearGradient>
    </defs>
    <path d="M19 45h182v87H19Z" fill="url(#shop-wall)"/>
    <path d="m12 45 15-29h166l15 29Z" fill="#d28a55" stroke="#ffd39a" stroke-width="2"/>
    <path d="M32 55h156v61H32Z" fill="url(#shop-glass)" stroke="#b4dfe0" stroke-width="2"/>
    <path d="M82 56v58m54-58v58M33 104h154" stroke="#d1ece9" stroke-width="2" opacity=".55"/>
    <path d="M48 118h124" stroke="#ffd180" stroke-width="2" opacity=".85"/>
    <path d="m61 102 10-17q2-4 7-4h47q5 0 8 4l12 17v15H61Z" fill="url(#shop-car)" stroke="#ffe3ab" stroke-width="1.5"/>
    <path d="m78 84-7 14h59l-8-14q-1-2-5-2H83q-4 0-5 2Z" fill="#a8d9e2" opacity=".92"/>
    <path d="M64 103h88" stroke="#ffe3ab" stroke-width="2"/><circle cx="81" cy="117" r="5" fill="#17222b" stroke="#f4eee4"/><circle cx="137" cy="117" r="5" fill="#17222b" stroke="#f4eee4"/>
    <path d="m46 35 3-8 3 8 8 3-8 3-3 8-3-8-8-3Zm124-1 2-6 2 6 6 2-6 2-2 6-2-6-6-2Z" fill="#fff0bc"/>
  </svg>`
};

export class MainMenuScreen {
  constructor(context) {
    Object.assign(this, context);
    this.dead = false;
  }

  async mount() {
    this.root.innerHTML = `
      <main class="menu-screen" dir="rtl">
        <div class="menu-scene" data-world aria-label="گاراژ سه‌بعدی و خودروی پراید"></div>
        <div class="menu-shade" aria-hidden="true"></div>
        <header class="menu-topbar" aria-label="ابزارهای منو">
          <button class="menu-icon-button" type="button" data-settings aria-label="باز کردن تنظیمات" aria-haspopup="dialog" aria-expanded="false">
            ${ICONS.settings}
          </button>
          <button class="menu-profile" type="button" data-profile disabled aria-label="پروفایل، به‌زودی">
            ${ICONS.profile}<span class="profile-label">پروفایل</span><span class="soon-tag">به‌زودی</span>
          </button>
        </header>

        <div class="menu-wallet" data-wallet aria-label="موجودی ارزها">
          <button class="wallet-pill wallet-pill-coin" type="button" data-open-currency aria-haspopup="dialog" aria-expanded="false" aria-label="باز کردن فروشگاه ارز، موجودی سکه">
            <img class="wallet-icon" src="assets/images/menu/coin.webp" alt="" width="26" height="26">
            <strong class="wallet-value" data-wallet-coins>۰</strong>
          </button>
          <button class="wallet-pill wallet-pill-diamond" type="button" data-open-currency aria-haspopup="dialog" aria-expanded="false" aria-label="باز کردن فروشگاه ارز، موجودی الماس">
            <img class="wallet-icon" src="assets/images/menu/diamond.webp" alt="" width="26" height="26">
            <strong class="wallet-value" data-wallet-diamonds>۰</strong>
          </button>
        </div>

        <div class="currency-backdrop" data-currency-modal hidden>
          <section class="currency-dialog" data-currency-dialog role="dialog" aria-modal="true" aria-labelledby="currency-title" tabindex="-1">
            <header class="currency-header">
              <div><span class="currency-kicker">تبدیل موجودی کیف پول</span><h2 id="currency-title">فروشگاه ارز</h2></div>
              <button class="currency-close" type="button" data-close-currency aria-label="بستن فروشگاه ارز">×</button>
            </header>

            <div class="currency-offers">
              <article class="currency-offer currency-offer-active">
                <div class="currency-offer-heading"><h3>بستهٔ سکه</h3><span class="currency-active-tag">فعال</span></div>
                <div class="currency-exchange-row" aria-label="دریافت ۱۲۰ سکه با پرداخت ۲ الماس">
                  <div class="currency-amount currency-reward"><img src="assets/images/menu/coin.webp" alt="" width="30" height="30"><span>۱۲۰ سکه</span></div>
                  <span class="currency-exchange-arrow" aria-hidden="true">→</span>
                  <div class="currency-amount currency-cost"><img src="assets/images/menu/diamond.webp" alt="" width="30" height="30"><span>۲ الماس</span></div>
                </div>
                <p class="currency-insufficient" data-currency-insufficient role="status">الماس کافی ندارید</p>
                <button class="currency-buy-button" type="button" data-buy-coins>خرید</button>
                <p class="currency-status" data-currency-status role="status" aria-live="polite"></p>
              </article>

              <article class="currency-offer currency-offer-disabled" aria-disabled="true">
                <div class="currency-offer-heading"><h3>خرید الماس</h3><span class="currency-soon-tag">به‌زودی</span></div>
                <p class="currency-disabled-copy">پرداخت آنلاین به‌زودی فعال می‌شود</p>
                <button class="currency-buy-button currency-buy-disabled" type="button" disabled>خرید الماس</button>
              </article>
            </div>
          </section>
        </div>

        <nav class="menu-cards menu-cards-container" aria-label="گزینه‌های اصلی">
          <button class="menu-card menu-card-city active-card" id="btn-enter-city" type="button" data-go="city">
            <div class="card-bg" aria-hidden="true" style="background-image: url('assets/images/menu/city.webp');"></div>
            <div class="card-overlay" aria-hidden="true"></div>
            <div class="card-content"><span class="card-title">ورود به شهر</span><span class="card-subtitle">گردش آزاد و مسابقات</span></div>
          </button>
          <button class="menu-card menu-card-garage locked-card" id="btn-garage" type="button" disabled aria-label="گاراژ و ارتقا، به‌زودی">
            <div class="card-bg" aria-hidden="true" style="background-image: url('assets/images/menu/garage.webp');"></div>
            <div class="card-overlay" aria-hidden="true"></div>
            <div class="card-badge">به‌زودی</div>
            <div class="card-content"><span class="card-title">گاراژ و ارتقا</span><span class="card-subtitle">تیونینگ و شخصی‌سازی</span></div>
          </button>
          <button class="menu-card menu-card-shop active-card" id="btn-shop" type="button" data-go="shop" aria-label="ورود به فروشگاه ماشین">
            <div class="card-bg" aria-hidden="true" style="background-image: url('assets/images/menu/shop.webp');"></div>
            <div class="card-overlay" aria-hidden="true"></div>
            <div class="card-content"><span class="card-title">فروشگاه ماشین</span><span class="card-subtitle">خرید خودروهای جدید</span></div>
          </button>
        </nav>

        <div class="menu-error" data-status role="status" aria-live="polite" hidden></div>

        <div class="settings-backdrop" data-settings-panel hidden>
          <section class="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" tabindex="-1">
            <header class="settings-header">
              <div><span class="settings-kicker">تنظیمات بازی</span><h2 id="settings-title">تنظیمات</h2></div>
              <button class="settings-close" type="button" data-close-settings aria-label="بستن تنظیمات">×</button>
            </header>
            <div class="settings-content">
              <section class="settings-group" aria-labelledby="controls-title">
                <div class="settings-group-heading"><h3 id="controls-title">کنترل‌های رانندگی</h3><span class="settings-state">فعال</span></div>
                <p>گاز <kbd>W</kbd> یا <kbd>↑</kbd> <span class="settings-separator">·</span> ترمز <kbd>S</kbd> یا <kbd>↓</kbd></p>
                <p>فرمان با <kbd>A</kbd> و <kbd>D</kbd> یا کلیدهای جهت؛ در موبایل از دکمه‌های لمسی استفاده کن.</p>
              </section>
              <div class="settings-option" aria-disabled="true"><span>کیفیت گرافیک</span><span class="soon-tag">به‌زودی</span></div>
              <div class="settings-option" aria-disabled="true"><span>تنظیمات صدا</span><span class="soon-tag">به‌زودی</span></div>
            </div>
          </section>
        </div>
      </main>`;

    this.world = this.root.querySelector('[data-world]');
    this.status = this.root.querySelector('[data-status]');
    this.walletValues = {
      coins: this.root.querySelector('[data-wallet-coins]'),
      diamonds: this.root.querySelector('[data-wallet-diamonds]')
    };
    this.currencyModal = this.root.querySelector('[data-currency-modal]');
    this.currencyDialog = this.root.querySelector('[data-currency-dialog]');
    this.currencyTriggers = [...this.root.querySelectorAll('[data-open-currency]')];
    this.currencyCloseButton = this.root.querySelector('[data-close-currency]');
    this.currencyInsufficient = this.root.querySelector('[data-currency-insufficient]');
    this.currencyStatus = this.root.querySelector('[data-currency-status]');
    this.coinPurchaseButton = this.root.querySelector('[data-buy-coins]');
    this.currencyPurchasePending = false;
    this.currencySuccessVisible = false;
    this.renderCurrencyOffer = () => {
      if (this.dead) return;
      const canAfford = this.state.hasEnoughCurrency({ diamonds: 2 });
      this.currencyInsufficient.hidden = canAfford || this.currencySuccessVisible;
      this.coinPurchaseButton.disabled = !canAfford || this.currencyPurchasePending;
    };
    this.renderWallet = () => {
      if (this.dead) return;
      for (const [key, element] of Object.entries(this.walletValues)) {
        element.textContent = Math.max(0, Number(this.state[key]) || 0).toLocaleString('en-US');
      }
      this.renderCurrencyOffer();
    };
    this.renderWallet();
    this.offWallet = this.state.subscribe(this.renderWallet);
    this.settingsPanel = this.root.querySelector('[data-settings-panel]');
    this.settingsTrigger = this.root.querySelector('[data-settings]');
    this.closeSettingsButton = this.root.querySelector('[data-close-settings]');
    this.click = event => {
      const target = event.target instanceof Element ? event.target : event.target.parentElement;
      const walletTrigger = target.closest('[data-open-currency]');
      if (walletTrigger) {
        this.openCurrencyStore(walletTrigger);
        return;
      }
      if (target.closest('[data-close-currency]') || target === this.currencyModal) {
        this.closeCurrencyStore();
        return;
      }
      if (target.closest('[data-buy-coins]')) {
        void this.purchaseCoinPack();
        return;
      }
      if (target.closest('[data-settings]')) {
        this.openSettings();
        return;
      }
      if (target.closest('[data-close-settings]') || target === this.settingsPanel) {
        this.closeSettings();
        return;
      }
      const button = target.closest('[data-go]');
      if (button && !button.disabled) this.navigate(button.dataset.go);
    };
    this.keydown = event => {
      if (event.key !== 'Escape') return;
      if (!this.currencyModal.hidden) this.closeCurrencyStore();
      else if (!this.settingsPanel.hidden) this.closeSettings();
    };
    this.root.addEventListener('click', this.click);
    document.addEventListener('keydown', this.keydown);

    try {
      this.scene = new GarageScene(this.world, {
        state: this.state,
        cinematic: true,
        onStatus: (message, error) => {
          if (this.dead || !this.status) return;
          this.status.hidden = !error;
          if (error) {
            this.status.textContent = 'بارگذاری صحنه با مشکل روبه‌رو شد.';
            console.error('Garage scene failed to load:', message);
          }
        }
      });
    } catch (error) {
      this.status.textContent = 'نمایش صحنهٔ سه‌بعدی در دسترس نیست.';
      this.status.hidden = false;
      console.error(error);
    }
  }

  openSettings() {
    this.settingsPanel.hidden = false;
    this.settingsTrigger.setAttribute('aria-expanded', 'true');
    this.closeSettingsButton.focus();
  }

  closeSettings() {
    if (this.settingsPanel.hidden) return;
    this.settingsPanel.hidden = true;
    this.settingsTrigger.setAttribute('aria-expanded', 'false');
    this.settingsTrigger.focus();
  }

  openCurrencyStore(trigger) {
    this.currencyTrigger = trigger;
    this.currencySuccessVisible = false;
    this.currencyStatus.textContent = '';
    this.currencyModal.hidden = false;
    for (const item of this.currencyTriggers) item.setAttribute('aria-expanded', String(item === trigger));
    this.renderCurrencyOffer();
    this.currencyCloseButton.focus();
  }

  closeCurrencyStore() {
    if (this.currencyModal.hidden) return;
    this.currencyModal.hidden = true;
    for (const item of this.currencyTriggers) item.setAttribute('aria-expanded', 'false');
    this.currencyTrigger?.focus();
    this.currencyTrigger = null;
  }

  async purchaseCoinPack() {
    if (this.dead || this.currencyPurchasePending || this.coinPurchaseButton.disabled) return;

    this.currencyPurchasePending = true;
    this.currencySuccessVisible = false;
    this.currencyStatus.textContent = '';
    this.renderCurrencyOffer();

    try {
      const purchased = this.state.exchangeCurrency({ diamonds: 2 }, { coins: 120 });
      if (purchased) {
        this.currencySuccessVisible = true;
        this.currencyStatus.textContent = '۱۲۰ سکه با موفقیت به کیف پول اضافه شد.';
      } else if (this.state.diamonds < 2) {
        this.currencyStatus.textContent = 'الماس کافی ندارید.';
      } else {
        this.currencyStatus.textContent = 'خرید ذخیره نشد؛ موجودی شما تغییر نکرد.';
      }
    } catch (error) {
      this.currencyStatus.textContent = 'خرید انجام نشد؛ موجودی شما تغییر نکرد.';
      console.error('Currency exchange failed:', error);
    }

    this.renderCurrencyOffer();
    await new Promise(resolve => window.setTimeout(resolve, 500));
    if (this.dead) return;
    this.currencyPurchasePending = false;
    this.renderCurrencyOffer();
  }

  destroy() {
    this.dead = true;
    this.offWallet?.();
    this.root.removeEventListener('click', this.click);
    document.removeEventListener('keydown', this.keydown);
    this.scene?.destroy();
  }
}

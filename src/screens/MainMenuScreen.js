export class MainMenuScreen {
  constructor({ config, state, onEnter, onComingSoon }) {
    Object.assign(this, { config, state, onEnter, onComingSoon });
  }

  mount(root) {
    const format = value => Number(value || 0).toLocaleString('fa-IR');
    const carName = ({ 'bodia-s1': 'بودیا S1', 'doran-gt': 'دوران GT', 'arya-r': 'آریا R' })[this.state.data.carId] || 'بودیا S1';
    const city = this.config.city;
    root.innerHTML = `<section class="menu-screen">
      <div class="menu-backdrop"></div>
      <header class="menu-top">
        <a class="brand" href="#" aria-label="رد لاین"><span class="brand-icon">R</span><span><b>REDLINE</b><small>${city.name} - ${city.mode}</small></span></a>
        <div class="wallet"><span>◉ <b data-coins>${format(this.state.data.coins)}</b> <small>سکه</small></span><span>✦ <b data-score>${format(this.state.data.score)}</b> <small>امتیاز</small></span><button class="profile" aria-label="پروفایل">ر</button></div>
      </header>
      <div class="menu-content">
        <section class="hero-car" aria-label="خودروی انتخاب‌شده ${carName}">
          <div class="garage-sun"></div><div class="track-line"></div>
          <div class="showcase-car"><div class="car-shadow"></div><div class="car-body"><i class="car-window"></i><i class="car-hood"></i><i class="car-light"></i><i class="car-wheel wheel-front"></i><i class="car-wheel wheel-back"></i></div></div>
          <div class="car-caption"><span>خودروی انتخاب‌شده</span><b>${carName}</b><small>سرعت <strong>۳۳۰</strong>　 شتاب <strong>۲۲۵</strong></small></div>
        </section>
      </div>
      <nav class="menu-actions" aria-label="گزینه‌های بازی">
        <button class="menu-card" data-action="shop" disabled><span class="menu-card-icon">▧</span><b>فروشگاه ماشین</b><small>قفل</small></button>
        <button class="menu-card" data-action="upgrade" disabled><span class="menu-card-icon">⚙</span><b>ارتقای ماشین</b><small>قفل</small></button>
        <button class="menu-card city-card" data-action="city"><span class="menu-card-icon">➜</span><b>ورود به شهر</b><small>رانندگی آزاد و مسابقه</small></button>
      </nav>
      <footer class="menu-footer"><div class="footer-links"><span>OPEN WORLD - ISFAHAN</span><button data-action="reset">تنظیمات پیشرفت</button></div></footer>
    </section>`;
    root.querySelector('[data-action=city]').onclick = () => this.config.features.enterCity && this.onEnter();
    for (const [action, title] of [['upgrade', 'ارتقای ماشین'], ['shop', 'فروشگاه ماشین']]) {
      root.querySelector(`[data-action=${action}]`).onclick = () => this.onComingSoon(title);
    }
    root.querySelector('[data-action=reset]').onclick = () => {
      if (confirm('پیشرفت بازی پاک شود؟')) { this.state.reset('bodia-s1'); location.reload(); }
    };
  }
}

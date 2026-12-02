import { CityScene } from '../three/CityScene.js';

export class CityScreen {
  constructor(context) {
    Object.assign(this, context);
    this.dead = false;
    this.controlHandlers = [];
  }

  async mount() {
    this.root.innerHTML = `
      <main class="city-screen">
        <div class="city-world" data-world aria-label="شهر سه‌بعدی برای رانندگی آزاد"></div>
        <div class="city-shade" aria-hidden="true"></div>
        <header class="city-topbar">
          <div class="city-title"><strong>شهر اصفهان</strong><span data-status role="status" aria-live="polite">در حال آماده‌سازی مسیر…</span></div>
          <button class="btn city-exit" data-back>بازگشت به منو</button>
        </header>
        <section class="speed-panel" aria-label="سرعت خودرو">
          <div class="speed-value" data-speed>۰</div><div class="speed-unit">کیلومتر بر ساعت</div>
          <div class="drive-status">WASD یا دکمه‌های جهت</div>
        </section>
        <div class="touch-controls" aria-label="کنترل‌های رانندگی لمسی">
          <button data-drive="left" aria-label="فرمان چپ">←</button>
          <button data-drive="accelerate" aria-label="گاز">▲</button>
          <button data-drive="reverse" aria-label="ترمز و دنده عقب">▼</button>
          <button data-drive="right" aria-label="فرمان راست">→</button>
        </div>
      </main>`;

    this.world = this.root.querySelector('[data-world]');
    this.status = this.root.querySelector('[data-status]');
    this.root.querySelector('[data-back]').onclick = () => this.navigate('home');
    for (const button of this.root.querySelectorAll('[data-drive]')) {
      const name = button.dataset.drive;
      const press = event => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        button.classList.add('is-down');
        this.scene?.setControl(name, true);
      };
      const release = () => {
        button.classList.remove('is-down');
        this.scene?.setControl(name, false);
      };
      button.addEventListener('pointerdown', press);
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('lostpointercapture', release);
      this.controlHandlers.push([button, press, release]);
    }

    this.scene = new CityScene(this.world, {
      state: this.state,
      onStatus: message => {
        if (!this.dead && this.status) this.status.textContent = message;
      },
      onSpeed: speed => {
        const display = this.root.querySelector('[data-speed]');
        if (display) display.textContent = Math.round(speed * 3.6).toLocaleString('fa-IR');
      }
    });
  }

  destroy() {
    this.dead = true;
    this.scene?.destroy();
    for (const [button, press, release] of this.controlHandlers) {
      button.removeEventListener('pointerdown', press);
      button.removeEventListener('pointerup', release);
      button.removeEventListener('pointercancel', release);
      button.removeEventListener('lostpointercapture', release);
    }
  }
}

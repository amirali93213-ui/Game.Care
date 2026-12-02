import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class SceneManager {
  constructor(THREE, host, { continuous = true } = {}) {
    this.THREE = THREE;
    this.host = host;
    this.continuous = continuous;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x171a20);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 700);
    this.camera.position.set(0, 4, 12);
    this.camera.lookAt(0, 1, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !continuous
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', 'نمای سه‌بعدی بازی رد لاین');
    this.renderer.domElement.setAttribute('role', 'img');
    host.append(this.renderer.domElement);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileEquirectangularShader();
    this.room = new RoomEnvironment();
    this.environmentTarget = this.pmrem.fromScene(this.room, 0.04);
    this.scene.environment = this.environmentTarget.texture;
    this.room.traverse(object => {
      object.geometry?.dispose();
      const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      for (const material of materials) material.dispose();
    });

    this.scene.add(new THREE.HemisphereLight(0xdde7ff, 0x30242a, 1.15));
    const key = new THREE.DirectionalLight(0xffe4c7, 2.4);
    key.position.set(-8, 12, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -24;
    key.shadow.camera.right = 24;
    key.shadow.camera.top = 24;
    key.shadow.camera.bottom = -24;
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 4;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x789bff, 1.2);
    rim.position.set(7, 5, -9);
    this.scene.add(rim);

    this.onFrame = () => {};
    this.live = true;
    this.previousTime = performance.now();
    this.elapsed = 0;
    this.loopFrame = 0;
    this.renderFrame = 0;
    this.onResize = () => {
      if (!this.renderer) return;
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.onViewportChange?.(width, height);
      this.invalidate();
    };
    this.observer = new ResizeObserver(this.onResize);
    this.observer.observe(host);
    this.tick = now => {
      if (!this.live || !this.continuous) return;
      this.loopFrame = requestAnimationFrame(this.tick);
      const delta = Math.min((now - this.previousTime) / 1000, 0.05);
      this.previousTime = now;
      this.elapsed += delta;
      this.onFrame(delta, this.elapsed);
      this.renderer.render(this.scene, this.camera);
    };
    this.invalidate();
    if (this.continuous) this.startLoop();
  }

  startLoop() {
    if (!this.live || this.loopFrame) return;
    this.previousTime = performance.now();
    this.loopFrame = requestAnimationFrame(this.tick);
  }

  invalidate() {
    if (!this.live || this.continuous || this.renderFrame) return;
    this.renderFrame = requestAnimationFrame(() => {
      this.renderFrame = 0;
      if (this.live) this.renderer.render(this.scene, this.camera);
    });
  }

  setContinuous(value) {
    const next = Boolean(value);
    if (next === this.continuous || !this.live) return;
    this.continuous = next;
    if (next) this.startLoop();
    else {
      cancelAnimationFrame(this.loopFrame);
      this.loopFrame = 0;
      this.invalidate();
    }
  }

  destroy() {
    if (!this.live) return;
    this.live = false;
    cancelAnimationFrame(this.loopFrame);
    cancelAnimationFrame(this.renderFrame);
    this.loopFrame = 0;
    this.renderFrame = 0;
    this.observer.disconnect();
    this.environmentTarget.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.renderer = null;
  }
}

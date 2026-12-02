import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { ModelLoader } from './ModelLoader.js';
import { CarPresenter, disposeTree, measureObject } from './CarPresenter.js';
import { CARS } from '../data/cars.data.js';

const DRIVE_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

export class CityScene {
  constructor(host, { onStatus = () => {}, onSpeed = () => {}, state } = {}) {
    this.host = host;
    this.onStatus = onStatus;
    this.onSpeed = onSpeed;
    this.state = state;
    this.dead = false;
    this.manager = new SceneManager(THREE, host, { continuous: true });
    this.loader = new ModelLoader();
    this.presenter = new CarPresenter(THREE, this.manager.scene);
    this.keys = new Set();
    this.touch = new Set();
    this.buildings = [];
    this.speed = 0;
    this.heading = 0;
    this.manager.scene.background = this.createSky();
    this.manager.scene.fog = new THREE.Fog(0x968a94, 80, 530);
    this.buildRoad();
    this.buildCity();
    this.bindKeyboard();
    this.manager.onFrame = delta => this.update(delta);
    this.loadCar();
  }

  createSky() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    const sky = context.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#282f55');
    sky.addColorStop(0.42, '#70748d');
    sky.addColorStop(0.66, '#e39377');
    sky.addColorStop(0.72, '#d36d61');
    sky.addColorStop(1, '#39323d');
    context.fillStyle = sky;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const sun = context.createRadialGradient(690, 330, 5, 690, 330, 90);
    sun.addColorStop(0, 'rgba(255,225,173,.95)');
    sun.addColorStop(0.18, 'rgba(255,193,142,.65)');
    sun.addColorStop(1, 'rgba(255,161,130,0)');
    context.fillStyle = sun;
    context.fillRect(560, 200, 260, 260);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    this.skyTexture = texture;
    return texture;
  }

  buildRoad() {
    const scene = this.manager.scene;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10000, 10000),
      new THREE.MeshStandardMaterial({ color: 0x373438, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.09;
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10000),
      new THREE.MeshStandardMaterial({ color: 0x292b30, roughness: 0.94, metalness: 0.02 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = -0.015;
    road.receiveShadow = true;
    scene.add(road);

    const sidewalkMaterial = new THREE.MeshStandardMaterial({ color: 0x8e8883, roughness: 0.92 });
    const curbMaterial = new THREE.MeshStandardMaterial({ color: 0xb9a99b, roughness: 0.85 });
    for (const side of [-1, 1]) {
      const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(4, 10000), sidewalkMaterial);
      sidewalk.rotation.x = -Math.PI / 2;
      sidewalk.position.set(side * 11, 0.005, 0);
      sidewalk.receiveShadow = true;
      scene.add(sidewalk);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 10000), curbMaterial);
      curb.position.set(side * 9.05, 0.08, 0);
      curb.receiveShadow = true;
      scene.add(curb);
    }

    const paint = new THREE.MeshStandardMaterial({ color: 0xf0dfbd, roughness: 0.7, emissive: 0x332117, emissiveIntensity: 0.12 });
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.018, 10000), paint);
    edge.position.set(-8.35, 0.008, 0);
    const otherEdge = edge.clone();
    otherEdge.position.x = 8.35;
    scene.add(edge, otherEdge);
    const dashGeometry = new THREE.BoxGeometry(0.11, 0.02, 5.5);
    for (const x of [-3, 0, 3]) {
      for (let z = -120; z < 6000; z += 13) {
        const dash = new THREE.Mesh(dashGeometry, paint);
        dash.position.set(x, 0.012, z);
        scene.add(dash);
      }
    }
  }

  buildingMaterial(index) {
    const palette = [0x72676a, 0x5c606b, 0x9a8072, 0x51545d, 0x827d79, 0x626b70];
    return new THREE.MeshStandardMaterial({ color: palette[index % palette.length], roughness: 0.88, metalness: 0.04 });
  }

  buildCity() {
    const scene = this.manager.scene;
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0xffc88d,
      emissive: 0xff8c4a,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.12
    });
    const windowGeometry = new THREE.BoxGeometry(1.05, 0.72, 0.1);
    const seed = (index, salt = 0) => {
      const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
      return value - Math.floor(value);
    };

    let index = 0;
    for (let z = -70; z < 820; z += 29) {
      for (const side of [-1, 1]) {
        const width = 7 + seed(index, 1) * 8;
        const depth = 12 + seed(index, 2) * 13;
        const floors = 3 + Math.floor(seed(index, 3) * 6);
        const height = floors * 3.4;
        const x = side * (13.5 + width * 0.5 + seed(index, 4) * 2.5);
        const centerZ = z + (seed(index, 5) - 0.5) * 12;
        const group = new THREE.Group();
        group.position.set(x, 0, centerZ);
        const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), this.buildingMaterial(index));
        building.position.y = height * 0.5;
        building.castShadow = index % 3 === 0;
        building.receiveShadow = true;
        group.add(building);

        const windowsPerFloor = Math.max(2, Math.floor(width / 2.3));
        for (let floor = 0; floor < floors - 1; floor++) {
          for (let col = 0; col < windowsPerFloor; col++) {
            const pane = new THREE.Mesh(windowGeometry, windowMaterial);
            pane.position.set(-width * 0.5 + ((col + 0.5) * width) / windowsPerFloor, 1.2 + floor * 3.35, -depth * 0.5 - 0.055);
            group.add(pane);
          }
        }
        scene.add(group);
        this.buildings.push({ group, side, seed: index, width, depth, height, z: centerZ });
        index++;
      }
    }

    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x32353e, metalness: 0.7, roughness: 0.4 });
    const lampMaterial = new THREE.MeshStandardMaterial({
      color: 0xffdfb4,
      emissive: 0xffa45e,
      emissiveIntensity: 1.8,
      roughness: 0.25
    });
    for (const z of [-12, 36, 84, 132, 180, 228, 276, 324]) {
      for (const side of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.5, 8), poleMaterial);
        pole.position.set(side * 8.65, 2.75, z);
        pole.castShadow = true;
        scene.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), poleMaterial);
        arm.position.set(side * 8.25, 5.35, z);
        scene.add(arm);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), lampMaterial);
        bulb.position.set(side * 7.82, 5.24, z);
        scene.add(bulb);
        if (Math.abs(z) < 60) {
          const light = new THREE.PointLight(0xffc58f, 11, 14, 2);
          light.position.copy(bulb.position);
          scene.add(light);
        }
      }
    }

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(5, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffc18d, fog: false })
    );
    sun.position.set(-65, 55, 230);
    scene.add(sun);
  }

  bindKeyboard() {
    this.keyDown = event => {
      const key = event.key.toLowerCase();
      if (!DRIVE_KEYS.has(key)) return;
      event.preventDefault();
      this.keys.add(key);
    };
    this.keyUp = event => this.keys.delete(event.key.toLowerCase());
    this.blur = () => this.keys.clear();
    window.addEventListener('keydown', this.keyDown, { passive: false });
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.blur);
  }

  async loadCar() {
    const activeCarId = this.state?.selectedCarId || 'pride';
    const car = CARS.find(item => item.id === activeCarId && item.modelAvailable)
      || CARS.find(item => item.id === 'pride');
    if (!car) {
      this.onStatus('خودروی فعال برای رانندگی پیدا نشد.');
      return;
    }

    try {
      const model = await this.loader.load(car.model);
      if (this.dead) {
        disposeTree(model);
        return;
      }
      this.car = model;
      const { size } = measureObject(THREE, model);
      const scale = Math.min(
        1,
        size.x > 0 ? 1.9 / size.x : 1,
        size.y > 0 ? 1.75 / size.y : 1,
        size.z > 0 ? 4.25 / size.z : 1
      );
      this.presenter.set(model, { scale, position: { x: 0, y: 0, z: 0 }, floorY: 0 });
      this.onStatus(`${car.name} آمادهٔ رانندگی است.`);
    } catch {
      if (!this.dead) this.onStatus(`بارگذاری ${car.name} ناموفق بود. مسیر ${car.model} را بررسی کنید.`);
    }
  }

  setControl(name, pressed) {
    if (pressed) this.touch.add(name);
    else this.touch.delete(name);
  }

  isPressed(name) {
    const mapping = {
      accelerate: ['w', 'arrowup'],
      reverse: ['s', 'arrowdown'],
      left: ['a', 'arrowleft'],
      right: ['d', 'arrowright']
    };
    return this.touch.has(name) || mapping[name].some(key => this.keys.has(key));
  }

  update(delta) {
    if (!this.car) return;
    const accelerating = this.isPressed('accelerate');
    const reversing = this.isPressed('reverse');
    const steer = (this.isPressed('left') ? 1 : 0) - (this.isPressed('right') ? 1 : 0);
    if (accelerating) this.speed = Math.min(22, this.speed + 8.5 * delta);
    else if (reversing) this.speed = Math.max(-7, this.speed - 11 * delta);
    else this.speed *= Math.exp(-0.8 * delta);

    const steeringStrength = Math.min(Math.abs(this.speed) / 5, 1);
    this.heading += steer * steeringStrength * Math.sign(this.speed || 1) * delta * 1.15;
    this.car.rotation.y = this.heading;
    this.car.position.x += Math.sin(this.heading) * this.speed * delta;
    this.car.position.z += Math.cos(this.heading) * this.speed * delta;

    const chaseOffset = new THREE.Vector3(
      -Math.sin(this.heading) * 9.2,
      4.5,
      -Math.cos(this.heading) * 10.5
    );
    const desired = this.car.position.clone().add(chaseOffset);
    const blend = 1 - Math.exp(-4.5 * delta);
    this.manager.camera.position.lerp(desired, blend);
    const look = this.car.position.clone().add(new THREE.Vector3(Math.sin(this.heading) * 3.4, 1.15, Math.cos(this.heading) * 3.4));
    this.manager.camera.lookAt(look);
    this.onSpeed(this.speed);

    for (const building of this.buildings) {
      if (building.group.position.z < this.car.position.z - 75) {
        const nextZ = this.car.position.z + 720 + (building.seed % 6) * 25;
        building.z = nextZ;
        building.group.position.z = nextZ;
      }
    }
  }

  destroy() {
    this.dead = true;
    this.loader.destroy();
    this.presenter.destroy();
    window.removeEventListener('keydown', this.keyDown);
    window.removeEventListener('keyup', this.keyUp);
    window.removeEventListener('blur', this.blur);
    disposeTree(this.manager.scene);
    this.skyTexture.dispose();
    this.manager.destroy();
  }
}

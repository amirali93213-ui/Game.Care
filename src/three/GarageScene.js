import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { ModelLoader } from './ModelLoader.js';
import { CarPresenter, disposeTree, measureObject } from './CarPresenter.js';
import { CameraController } from './CameraController.js';
import { CONFIG } from '../config/game.config.js';
import { CARS } from '../data/cars.data.js';

const vectorLabel = vector => `${vector.x.toFixed(2)} × ${vector.y.toFixed(2)} × ${vector.z.toFixed(2)} م`;

export class GarageScene {
  constructor(host, { onStatus = () => {}, state, cinematic = false } = {}) {
    this.host = host;
    this.onStatus = onStatus;
    this.cinematic = cinematic;
    this.dead = false;
    this.manager = new SceneManager(THREE, host, { continuous: false });
    this.loader = new ModelLoader();
    this.presenter = new CarPresenter(THREE, this.manager.scene);
    this.cameraControl = new CameraController(this.manager.camera);
    this.loadedCars = new Map();
    this.carPlacements = new Map();
    this.carSelectionToken = 0;
    this.unsub = null;
    this.carPlacement = null;
    this.addContactSurface();
    this.manager.onViewportChange = (width, height) => this.updateMenuCamera(width, height);
    if (state) this.startBound(state);
    else this.start();
  }

  addContactSurface() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ color: 0x07090d, opacity: 0.4 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.0005;
    floor.receiveShadow = true;
    this.manager.scene.add(floor);
    this.floor = floor;
  }

  addGarageLighting(position, floorY) {
    const target = new THREE.Object3D();
    target.position.set(position.x, floorY + 0.55, position.z);
    this.manager.scene.add(target);
    for (const [offset, color, intensity] of [
      [-1.25, 0xffe0c2, 115],
      [1.2, 0xcadfff, 92]
    ]) {
      const spot = new THREE.SpotLight(color, intensity, 12, Math.PI / 4.2, 0.78, 1.7);
      spot.position.set(position.x + offset, floorY + 3.35, position.z + 0.8);
      spot.target = target;
      spot.castShadow = true;
      spot.shadow.mapSize.set(1024, 1024);
      spot.shadow.bias = -0.0003;
      spot.shadow.normalBias = 0.025;
      spot.shadow.radius = 5;
      this.manager.scene.add(spot);
      const fill = new THREE.PointLight(color, intensity * 0.045, 8, 2);
      fill.position.set(position.x + offset, floorY + 3.1, position.z + 0.6);
      this.manager.scene.add(fill);
    }
    const bounce = new THREE.PointLight(0xff4350, 7, 5, 2);
    bounce.position.set(position.x, floorY + 1.4, position.z - 1.8);
    this.manager.scene.add(bounce);
  }

  async start(initialCarId = 'pride') {
    const initialCar = CARS.find(car => car.id === initialCarId && car.modelAvailable)
      || CARS.find(car => car.id === CONFIG.defaultCar);
    const carId = initialCar.id;
    const carPath = initialCar.model;
    const results = await Promise.allSettled([
      this.loader.load(CONFIG.garageModel),
      this.loader.load(carPath)
    ]);
    if (this.dead) {
      for (const result of results) if (result.status === 'fulfilled') disposeTree(result.value);
      return;
    }

    const errors = [];
    if (results[0].status === 'fulfilled') {
      this.garage = results[0].value;
      const garageMetrics = measureObject(THREE, this.garage);
      this.garageBounds = garageMetrics.box.clone();
      this.garage.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      this.manager.scene.add(this.garage);
    } else {
      errors.push(`گاراژ: ${CONFIG.garageModel}`);
    }

    if (results[1].status === 'fulfilled') {
      this.loadedCars.set(carId, results[1].value);
      this.carPlacement = this.calculateParking(results[1].value);
      this.carPlacements.set(carId, this.carPlacement);
      this.currentCarId = carId;
      this.presenter.set(results[1].value, this.carPlacement);
      this.addGarageLighting(this.carPlacement.position, this.carPlacement.floorY);
      // Keep the fixed menu camera inside the garage so the front wall cannot
      // block the car or force a view from outside the doorway.
      const carBounds = new THREE.Box3().setFromObject(this.presenter.current);
      const carCenter = carBounds.getCenter(new THREE.Vector3());
      const target = new THREE.Vector3(
        carCenter.x,
        this.carPlacement.floorY + 0.82,
        carCenter.z
      );
      this.cameraTarget = target;
      this.updateMenuCamera(this.host.clientWidth, this.host.clientHeight);
    } else {
      errors.push(`خودرو: ${carPath}`);
    }

    if (this.dead) return;
    this.manager.invalidate();
    if (errors.length) {
      this.onStatus(`بارگذاری بخشی از مدل‌ها ناموفق بود. مسیرهای بررسی‌نشده: ${errors.join('، ')}`, true);
      return;
    }

    const opening = this.openingMetrics;
    const car = this.parkedCarMetrics;
    this.onStatus(
      `کف داخلی ${this.interiorMetrics.x.toFixed(2)} × ${this.interiorMetrics.z.toFixed(2)} م · دهانه ${vectorLabel(opening)} · ${initialCar.name} ${vectorLabel(car)}؛ چرخ‌ها روی کف‌اند.`,
      false
    );
  }

  calculateParking(car) {
    const carMetrics = measureObject(THREE, car);

    const openingObject = this.garage.getObjectByName('garage+door1234567');
    const openingBox = openingObject
      ? new THREE.Box3().setFromObject(openingObject)
      : new THREE.Box3(
          new THREE.Vector3(1.22, 0, -0.21),
          new THREE.Vector3(3.66, 2.59, 0.21)
        );
    this.openingBox = openingBox.clone();
    const openingSize = openingBox.getSize(new THREE.Vector3());
    const openingCenter = openingBox.getCenter(new THREE.Vector3());
    this.openingMetrics = openingSize.clone();

    const interiorFloor = this.findInteriorFloor(openingBox, openingCenter);
    const floorBounds = interiorFloor?.box || new THREE.Box3(
      new THREE.Vector3(openingBox.min.x - 0.4, openingBox.min.y, openingBox.min.z - 7.6),
      new THREE.Vector3(openingBox.max.x + 11.6, openingBox.min.y, openingBox.max.z)
    );
    this.interiorFloor = interiorFloor?.object || null;
    this.interiorFloorBounds = floorBounds.clone();
    this.interiorMetrics = floorBounds.getSize(new THREE.Vector3());

    const widthLimit = (openingSize.x || 2.44) * CONFIG.doorWidthRatio;
    const heightLimit = (openingSize.y || 2.59) * 0.68;
    const depthLimit = this.interiorMetrics.z * 0.78;
    const scale = Math.min(
      1,
      widthLimit / carMetrics.size.x,
      heightLimit / carMetrics.size.y,
      depthLimit / carMetrics.size.z
    );
    this.parkedCarMetrics = carMetrics.size.clone().multiplyScalar(scale);
    const scaledLength = carMetrics.size.z * scale;
    const scaledWidth = carMetrics.size.x * scale;
    const depth = this.interiorMetrics.z;
    const desiredZ = floorBounds.max.z - depth * 0.66;
    const safeMinZ = floorBounds.min.z + scaledLength * 0.5 + 0.45;
    const safeMaxZ = floorBounds.max.z - scaledLength * 0.5 - 1.75;
    const centerZ = safeMinZ <= safeMaxZ
      ? THREE.MathUtils.clamp(desiredZ, safeMinZ, safeMaxZ)
      : floorBounds.getCenter(new THREE.Vector3()).z;
    const safeMinX = floorBounds.min.x + scaledWidth * 0.5 + 0.3;
    const safeMaxX = floorBounds.max.x - scaledWidth * 0.5 - 0.3;
    const position = {
      x: safeMinX <= safeMaxX ? THREE.MathUtils.clamp(openingCenter.x, safeMinX, safeMaxX) : openingCenter.x,
      y: 0,
      z: centerZ
    };
    const floorY = floorBounds.max.y;
    this.floor.position.y = floorY + 0.0005;
    return { scale, position, rotationY: 0, floorY };
  }

  findInteriorFloor(openingBox, openingCenter) {
    const candidates = [];
    this.garage.traverse(object => {
      if (!object.isMesh) return;
      const box = new THREE.Box3().setFromObject(object);
      const size = box.getSize(new THREE.Vector3());
      const isFloorSurface = size.y <= 0.025 && Math.abs(box.max.y) <= 0.12;
      const containsEntry = openingCenter.x >= box.min.x && openingCenter.x <= box.max.x
        && openingBox.min.z >= box.min.z - 0.05 && openingBox.min.z <= box.max.z + 0.05;
      if (!isFloorSurface || !containsEntry || size.x < 5 || size.z < 5 || size.x > 25 || size.z > 14) return;
      candidates.push({ object, box, area: size.x * size.z });
    });
    candidates.sort((a, b) => a.area - b.area);
    return candidates[0] || null;
  }

  updateMenuCamera(width = this.host.clientWidth, height = this.host.clientHeight) {
    if (!this.cameraTarget || !this.carPlacement || !this.interiorFloorBounds) return;
    const aspect = Math.max(width, 1) / Math.max(height, 1);
    const floor = this.interiorFloorBounds;
    const openingFront = this.openingBox ? this.openingBox.max.z - 0.25 : floor.max.z - 0.25;
    const entryZ = Math.min(floor.max.z - 0.25, openingFront);
    const cameraZ = Math.max(floor.min.z + 1.1, entryZ - 1.4);
    const depthOffset = Math.max(cameraZ - this.carPlacement.position.z, 0.5);
    const mobile = aspect < 1.2;
    const portrait = aspect < 0.72;
    const angle = THREE.MathUtils.degToRad(portrait ? 30 : mobile ? 36 : 40);
    const fov = portrait ? 80 : mobile ? 64 : aspect < 1.6 ? 44 : 40;
    const viewTarget = this.cameraTarget.clone();
    if (mobile) viewTarget.y = floor.max.y + 0.15;

    this.manager.camera.fov = fov;
    this.manager.camera.updateProjectionMatrix();
    const baseDepth = Math.max(cameraZ - viewTarget.z, 0.5);
    const safeDepth = Math.max(entryZ - 0.45 - viewTarget.z, baseDepth);
    const distanceScale = portrait ? 1.28 : mobile ? 1.14 : 1.1;
    const maxDepth = Math.min(safeDepth, baseDepth * distanceScale * 1.5);
    const maxRadius = maxDepth / Math.cos(angle);
    let radius = Math.min(baseDepth * distanceScale / Math.cos(angle), maxRadius);
    const heightOffset = mobile ? 1.1 : 0.74;
    const carBounds = this.presenter.current
      ? new THREE.Box3().setFromObject(this.presenter.current)
      : null;
    const corners = [];
    if (carBounds) {
      for (const x of [carBounds.min.x, carBounds.max.x]) {
        for (const y of [carBounds.min.y, carBounds.max.y]) {
          for (const z of [carBounds.min.z, carBounds.max.z]) corners.push(new THREE.Vector3(x, y, z));
        }
      }
    }

    const cardsTop = this.host.parentElement?.querySelector('.menu-cards')?.getBoundingClientRect().top;
    const topbarBottom = this.host.parentElement?.querySelector('.menu-topbar')?.getBoundingClientRect().bottom || 0;
    const safeBottom = Number.isFinite(cardsTop) ? cardsTop - 20 : height * (mobile ? 0.62 : 0.72);
    const safeTop = topbarBottom + 18;
    const minNdcY = 1 - 2 * safeBottom / Math.max(height, 1);
    const maxNdcY = 1 - 2 * safeTop / Math.max(height, 1);
    const frameCar = distance => {
      this.cameraControl.setView({ target: viewTarget, radius: distance, height: heightOffset, angle, fov });
      this.manager.camera.updateMatrixWorld(true);
      if (!corners.length) return true;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const point of corners) {
        const projected = point.clone().project(this.manager.camera);
        minX = Math.min(minX, projected.x);
        maxX = Math.max(maxX, projected.x);
        minY = Math.min(minY, projected.y);
        maxY = Math.max(maxY, projected.y);
      }
      return minX >= -0.86 && maxX <= 0.86 && minY >= minNdcY && maxY <= maxNdcY;
    };

    const maxHorizontal = Math.max(radius, maxRadius);
    for (let attempt = 0; attempt < 36; attempt += 1) {
      if (frameCar(radius) || radius >= maxHorizontal - 0.01) break;
      radius = Math.min(maxHorizontal, radius * 1.045);
    }
    frameCar(radius);
    this.manager.invalidate();
  }

  bind(state) {
    this.state = state;
    this.unsub = state.subscribe(({ type, selectedCarId, carId }) => {
      if (type === 'car') this.select(selectedCarId);
      else if (type === 'car-preview') this.select(carId);
    });
    this.select(state.previewCarId || state.selectedCarId);
  }

  async select(id) {
    const carData = CARS.find(car => car.id === id);
    if (!carData) return false;
    const token = ++this.carSelectionToken;
    if (!carData.modelAvailable) {
      this.onStatus(`مدل سه‌بعدی ${carData.name} هنوز در پروژه موجود نیست (${carData.model}). پیش‌نمایش فعلی حفظ شد.`, true);
      return false;
    }

    if (this.loadedCars.has(id)) {
      const presented = this.presentCar(id);
      if (presented) this.onStatus(`مدل ${carData.name} بارگذاری شد.`, false);
      return presented;
    }
    await this.loadCar(id, token);
    return this.currentCarId === id;
  }

  async loadCar(id, token) {
    const carData = CARS.find(car => car.id === id);
    if (!carData) return;
    try {
      const model = await this.loader.load(carData.model);
      if (this.dead) {
        disposeTree(model);
        return;
      }
      this.loadedCars.set(id, model);
      this.carPlacements.set(id, this.calculateParking(model));
      if (token !== this.carSelectionToken) return;
      this.presentCar(id);
      this.onStatus(`مدل ${carData.name} بارگذاری شد.`, false);
    } catch {
      if (!this.dead && token === this.carSelectionToken) {
        this.onStatus(`مدل ${carData.name} بارگذاری نشد؛ پیش‌نمایش قبلی حفظ شد.`, true);
      }
    }
  }

  presentCar(id) {
    const model = this.loadedCars.get(id);
    const placement = this.carPlacements.get(id);
    if (!model || !placement) return false;
    this.carPlacement = placement;
    this.presenter.set(model, placement);
    this.currentCarId = id;
    const bounds = new THREE.Box3().setFromObject(this.presenter.current);
    const center = bounds.getCenter(new THREE.Vector3());
    this.cameraTarget = new THREE.Vector3(center.x, placement.floorY + 0.82, center.z);
    this.updateMenuCamera(this.host.clientWidth, this.host.clientHeight);
    this.manager.invalidate();
    return true;
  }

  async startBound(state) {
    await this.start(state.selectedCarId);
    if (!this.dead) this.bind(state);
  }

  destroy() {
    this.dead = true;
    this.unsub?.();
    this.loader.destroy();
    this.cameraControl.destroy();
    const disposed = new Set();
    for (const object of [...this.loadedCars.values(), this.garage]) {
      if (object && !disposed.has(object)) {
        disposed.add(object);
        disposeTree(object);
      }
    }
    this.presenter.destroy();
    this.manager.scene.remove(this.floor);
    this.floor.geometry.dispose();
    this.floor.material.dispose();
    this.manager.destroy();
  }
}

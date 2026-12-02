export function measureObject(THREE, object) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  return { box, size, center };
}

export class CarPresenter {
  constructor(THREE, scene) {
    this.THREE = THREE;
    this.scene = scene;
    this.current = null;
  }

  set(object, { scale = 1, position = { x: 0, y: 0, z: 0 }, rotationY = 0, floorY = 0 } = {}) {
    if (this.current) this.scene.remove(this.current);
    this.current = object;
    object.scale.setScalar(scale);
    object.rotation.y = rotationY;
    object.position.set(position.x, position.y, position.z);
    const scaled = measureObject(this.THREE, object);
    object.position.y += floorY - scaled.box.min.y + 0.001;
    this.prepareMaterials(object);
    object.traverse(node => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    this.scene.add(object);
    object.updateMatrixWorld(true);
    return measureObject(this.THREE, object);
  }

  prepareMaterials(object) {
    object.traverse(node => {
      const name = (node.name || '').toLowerCase();
      const list = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
      for (const material of list) {
        if ('envMapIntensity' in material) material.envMapIntensity = 1.65;
        if (name === 'body' || name.includes('body paint')) {
          material.color?.set(0xc91f31);
          material.metalness = 0.72;
          material.roughness = 0.24;
        }
        if (name === 'glass' || name.includes('window')) {
          material.roughness = 0.16;
          material.metalness = 0.2;
          material.transparent = true;
          material.opacity = 0.62;
          material.depthWrite = false;
        }
        if (name.includes('frontlight') || name.includes('frontlamp')) {
          material.emissive?.set(0xc8e5ff);
          material.emissiveIntensity = 1.8;
          material.roughness = 0.22;
        } else if (name.includes('rearlight') || name.includes('backlight')) {
          material.emissive?.set(0xff1724);
          material.emissiveIntensity = 1.25;
        }
        material.needsUpdate = true;
      }
    });
  }

  destroy() {
    if (this.current) this.scene.remove(this.current);
    this.current = null;
  }
}

export function disposeTree(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root?.traverse?.(object => {
    if (object.geometry) geometries.add(object.geometry);
    const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
    for (const material of list) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
}

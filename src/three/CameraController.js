export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.target = { x: 0, y: 0, z: 0 };
  }

  setView({ target, radius = 10, height = 4, angle = 0.5, fov }) {
    this.target = { x: target.x, y: target.y, z: target.z };
    if (fov) this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(
      this.target.x + Math.sin(angle) * radius,
      this.target.y + height,
      this.target.z + Math.cos(angle) * radius
    );
    this.camera.lookAt(this.target.x, this.target.y, this.target.z);
  }

  destroy() {}
}

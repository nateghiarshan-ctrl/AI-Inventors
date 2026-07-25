import * as THREE from 'three';
import { clamp } from './Utils.js';

export class CameraController {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.target = null;
    this.yaw = 0;
    this.pitch = 0.35;
    this.distance = 7;
    this.sensitivity = 0.0022;
    this.shakeAmount = 0;
    this.shakeDuration = 0;
    this.currentPos = new THREE.Vector3();
    this.offset = new THREE.Vector3(0, 1.6, 0);
    this._smoothYaw = 0;
    this._smoothPitch = 0.35;
  }

  init() {
    this.canvas.addEventListener('click', () => {
      if (!document.pointerLockElement) {
        this.canvas.requestPointerLock();
      }
    });
  }

  setTarget(obj) {
    this.target = obj;
    if (obj) {
      this.currentPos.copy(obj.position).add(this.offset);
      this.currentPos.z += this.distance;
    }
  }

  shake(intensity = 0.25, duration = 0.18) {
    this.shakeAmount = Math.max(this.shakeAmount, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  getYaw() { return this.yaw; }

  update(dt, mouseDeltaX, mouseDeltaY) {
    if (!this.target) return;

    this.yaw -= mouseDeltaX * this.sensitivity;
    this.pitch -= mouseDeltaY * this.sensitivity;
    this.pitch = clamp(this.pitch, 0.08, 1.35);

    // Smooth camera rotation
    this._smoothYaw = this._smoothYaw + (this.yaw - this._smoothYaw) * Math.min(1, 16 * dt);
    this._smoothPitch = this._smoothPitch + (this.pitch - this._smoothPitch) * Math.min(1, 16 * dt);

    const targetPos = this.target.position.clone().add(this.offset);

    const idealX = targetPos.x + this.distance * Math.sin(this._smoothYaw) * Math.cos(this._smoothPitch);
    const idealY = targetPos.y + this.distance * Math.sin(this._smoothPitch);
    const idealZ = targetPos.z + this.distance * Math.cos(this._smoothYaw) * Math.cos(this._smoothPitch);
    const ideal = new THREE.Vector3(idealX, idealY, idealZ);

    // Smooth follow
    this.camera.position.lerp(ideal, Math.min(1, 10 * dt));

    // Camera shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const s = this.shakeAmount * (this.shakeDuration / 0.18);
      this.camera.position.x += (Math.random() - 0.5) * s;
      this.camera.position.y += (Math.random() - 0.5) * s;
      this.camera.position.z += (Math.random() - 0.5) * s * 0.5;
      if (this.shakeDuration <= 0) this.shakeAmount = 0;
    }

    this.camera.lookAt(targetPos);

    // Keep camera above ground
    if (this.camera.position.y < 0.5) this.camera.position.y = 0.5;
  }
}

import * as THREE from 'three';
import { randomRange } from './Utils.js';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
  }

  spawnHitEffect(position, count = 10, color = 0xffcc44) {
    for (let i = 0; i < count; i++) {
      const geo = new THREE.SphereGeometry(0.04 + Math.random() * 0.06, 4, 4);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);

      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.3) * Math.PI;
      const speed = randomRange(3, 8);
      const vel = new THREE.Vector3(
        Math.cos(angle) * Math.cos(elev) * speed,
        Math.abs(Math.sin(elev)) * speed + 1,
        Math.sin(angle) * Math.cos(elev) * speed
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.5, maxLife: 0.5, gravity: true });
    }
  }

  spawnDeathEffect(position) {
    // Star burst
    for (let i = 0; i < 20; i++) {
      const hue = 0.3 + Math.random() * 0.2;
      const col = new THREE.Color().setHSL(hue, 1, 0.5);
      const geo = new THREE.SphereGeometry(0.06 + Math.random() * 0.08, 4, 4);
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      const angle = Math.random() * Math.PI * 2;
      const speed = randomRange(4, 9);
      const vel = new THREE.Vector3(
        Math.cos(angle) * speed,
        randomRange(4, 10),
        Math.sin(angle) * speed
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.9, maxLife: 0.9, gravity: true });
    }
    // Expanding ring
    this._spawnRing(position, 0x44ff88, 0.6);
  }

  spawnSwordTrailPoint(position, color = 0x88aaff) {
    const geo = new THREE.SphereGeometry(0.05, 4, 4);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(position);
    this.scene.add(mesh);
    this.particles.push({ mesh, vel: new THREE.Vector3(), life: 0.12, maxLife: 0.12, gravity: false });
  }

  spawnCoinsEffect(position) {
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.SphereGeometry(0.06, 4, 4);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      const angle = Math.random() * Math.PI * 2;
      const vel = new THREE.Vector3(
        Math.cos(angle) * 3,
        randomRange(3, 6),
        Math.sin(angle) * 3
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.6, maxLife: 0.6, gravity: true });
    }
  }

  _spawnRing(position, color, duration) {
    const geo = new THREE.RingGeometry(0.1, 0.4, 24);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(position);
    mesh.position.y += 0.1;
    mesh.rotation.x = -Math.PI / 2;
    this.scene.add(mesh);
    this.particles.push({ mesh, vel: new THREE.Vector3(), life: duration, maxLife: duration, ring: true, gravity: false });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      const t = Math.max(0, p.life / p.maxLife);

      if (p.ring) {
        const scale = 1 + (1 - t) * 8;
        p.mesh.scale.set(scale, scale, scale);
        p.mesh.material.opacity = t * 0.8;
      } else {
        if (p.gravity) p.vel.y -= 14 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.material.opacity = t;
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }
  }
}

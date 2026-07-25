import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        
        // Setup instanced mesh for combat sparks
        const sparkGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        this.maxSparks = 500;
        this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, this.maxSparks);
        this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(this.sparkMesh);
        
        // Setup instanced mesh for ambient dust
        const dustGeo = new THREE.PlaneGeometry(0.05, 0.05);
        const dustMat = new THREE.MeshBasicMaterial({ 
            color: 0xffffff, 
            transparent: true, 
            opacity: 0.2, 
            side: THREE.DoubleSide 
        });
        this.maxDust = 1000;
        this.dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, this.maxDust);
        this.scene.add(this.dustMesh);
        
        // Initialize dust
        this.dustParticles = [];
        for (let i = 0; i < this.maxDust; i++) {
            this.dustParticles.push({
                pos: new THREE.Vector3(
                    (Math.random() - 0.5) * 100,
                    Math.random() * 10,
                    (Math.random() - 0.5) * 100
                ),
                vel: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.2,
                    (Math.random() - 0.5) * 0.5
                ),
                scale: Math.random() * 0.5 + 0.5
            });
        }
        
        this.dummy = new THREE.Object3D();
    }
    
    spawnSparks(position, count, colorHex = 0xffaa00) {
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxSparks) {
                this.particles.shift(); // Remove oldest
            }
            
            this.particles.push({
                pos: position.clone().add(new THREE.Vector3(
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5
                )),
                vel: new THREE.Vector3(
                    (Math.random() - 0.5) * 15,
                    Math.random() * 10 + 5,
                    (Math.random() - 0.5) * 15
                ),
                life: 1.0,
                color: new THREE.Color(colorHex)
            });
        }
    }
    
    update(dt) {
        // Update sparks
        let sparkCount = 0;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt * 2;
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            p.vel.y -= 20 * dt; // gravity
            p.pos.addScaledVector(p.vel, dt);
            
            this.dummy.position.copy(p.pos);
            const scale = p.life;
            this.dummy.scale.set(scale, scale, scale);
            this.dummy.updateMatrix();
            this.sparkMesh.setMatrixAt(sparkCount, this.dummy.matrix);
            this.sparkMesh.setColorAt(sparkCount, p.color);
            sparkCount++;
        }
        
        this.sparkMesh.count = sparkCount;
        this.sparkMesh.instanceMatrix.needsUpdate = true;
        if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;
        
        // Update dust
        for (let i = 0; i < this.maxDust; i++) {
            const d = this.dustParticles[i];
            d.pos.addScaledVector(d.vel, dt);
            
            // Wrap around
            if (d.pos.x > 50) d.pos.x -= 100;
            if (d.pos.x < -50) d.pos.x += 100;
            if (d.pos.z > 50) d.pos.z -= 100;
            if (d.pos.z < -50) d.pos.z += 100;
            if (d.pos.y > 10) d.pos.y -= 10;
            if (d.pos.y < 0) d.pos.y += 10;
            
            this.dummy.position.copy(d.pos);
            // Slowly rotate dust to camera
            this.dummy.rotation.y += dt;
            this.dummy.scale.set(d.scale, d.scale, d.scale);
            this.dummy.updateMatrix();
            this.dustMesh.setMatrixAt(i, this.dummy.matrix);
        }
        
        this.dustMesh.instanceMatrix.needsUpdate = true;
    }
}

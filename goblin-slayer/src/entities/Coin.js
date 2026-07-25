import * as THREE from 'three';

export class Coin {
    constructor(game, position) {
        this.game = game;
        
        const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16);
        const mat = new THREE.MeshStandardMaterial({ 
            color: 0xffd700, 
            metalness: 1.0, 
            roughness: 0.2,
            emissive: 0xaa8800,
            emissiveIntensity: 0.2
        });
        
        this.mesh = new THREE.Mesh(geo, mat);
        
        // Initial jump
        this.mesh.position.copy(position);
        this.mesh.position.y += 1;
        
        this.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 5,
            Math.random() * 5 + 5,
            (Math.random() - 0.5) * 5
        );
        
        this.mesh.rotation.x = Math.PI / 2;
        
        this.game.scene.add(this.mesh);
        
        this.isCollected = false;
        this.gravity = -20;
        this.isGrounded = false;
        
        // Point light for glowing effect
        this.light = new THREE.PointLight(0xffd700, 1, 2);
        this.mesh.add(this.light);
    }

    update(dt) {
        if (this.isCollected) return;
        
        if (!this.isGrounded) {
            this.velocity.y += this.gravity * dt;
            this.mesh.position.addScaledVector(this.velocity, dt);
            
            let groundHeight = 0;
            if (this.game.environment && this.game.environment.getTerrainHeight) {
                groundHeight = this.game.environment.getTerrainHeight(this.mesh.position.x, this.mesh.position.z);
            }
            
            if (this.mesh.position.y < groundHeight + 0.2) {
                this.mesh.position.y = groundHeight + 0.2;
                this.isGrounded = true;
                this.velocity.set(0,0,0);
            }
        }
        
        // Spin
        this.mesh.rotation.z += dt * 3;
        
        // Check collection
        if (this.game.player && this.isGrounded) {
            const dist = this.mesh.position.distanceTo(this.game.player.position);
            if (dist < 2.0) {
                this.collect();
            }
        }
    }
    
    collect() {
        this.isCollected = true;
        this.game.addCoins(1);
        this.game.scene.remove(this.mesh);
        // Play sound if possible
    }
}

import * as THREE from 'three';

export class Goblin {
    constructor(game, type = 'normal') {
        this.game = game;
        this.type = type;
        
        // Base stats (Normal)
        this.maxHealth = 100;
        this.speed = 4;
        this.damage = 8; // Reduced from 15
        this.coinDrop = [5, 10];
        this.scale = 1.0;
        this.color = 0x228b22; // Green
        this.attackRange = 2.5;
        this.attackCooldown = 2.0;
        
        this._applyTypeStats();
        
        this.health = this.maxHealth;
        this.state = 'spawn'; // spawn, chase, attack, hit, dead
        
        this.velocity = new THREE.Vector3();
        this.gravity = -30;
        
        this.attackTimer = 0;
        this.hitTimer = 0;
        this.isGrounded = false;
        
        this.radius = 0.8 * this.scale;
        
        this._buildModel();
        
        // Random spawn near edges
        const angle = Math.random() * Math.PI * 2;
        const dist = 30 + Math.random() * 20;
        this.mesh.position.set(Math.cos(angle) * dist, 10, Math.sin(angle) * dist);
        this.position = this.mesh.position;
    }

    _applyTypeStats() {
        switch (this.type) {
            case 'fast':
                this.maxHealth = 70;
                this.speed = 6.5;
                this.damage = 5; // Reduced from 10
                this.coinDrop = [8, 15];
                this.scale = 0.8;
                this.color = 0x32cd32; // Lime green
                this.attackCooldown = 1.2;
                break;
            case 'heavy':
                this.maxHealth = 200;
                this.speed = 2.5;
                this.damage = 15; // Reduced from 30
                this.coinDrop = [15, 25];
                this.scale = 1.4;
                this.color = 0x006400; // Dark green
                this.attackCooldown = 3.0;
                break;
            case 'boss':
                this.maxHealth = 500;
                this.speed = 3.0;
                this.damage = 25; // Reduced from 45
                this.coinDrop = [100, 100];
                this.scale = 2.5;
                this.color = 0x800000; // Dark Red
                this.attackCooldown = 2.5;
                this.attackRange = 4.0;
                break;
        }
    }

    _buildModel() {
        this.mesh = new THREE.Group();
        
        // Body
        const bodyGeo = new THREE.CylinderGeometry(0.5, 0.4, 1.2, 8);
        const bodyMat = new THREE.MeshPhysicalMaterial({ color: this.color, roughness: 0.8, clearcoat: 0.1 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 1.35;
        body.castShadow = true;
        this.mesh.add(body);
        
        // Head
        const headGroup = new THREE.Group();
        const headGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
        const headMat = new THREE.MeshPhysicalMaterial({ color: this.color, roughness: 0.7 });
        const head = new THREE.Mesh(headGeo, headMat);
        head.castShadow = true;
        headGroup.add(head);
        
        // Eyes (Glowing)
        const eyeColor = this.type === 'boss' ? 0xff0000 : 0xffcc00;
        const eyeGeo = new THREE.SphereGeometry(0.1, 8, 8);
        const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
        const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
        eyeL.position.set(-0.2, 0.1, 0.35);
        const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
        eyeR.position.set(0.2, 0.1, 0.35);
        headGroup.add(eyeL);
        headGroup.add(eyeR);
        
        headGroup.position.y = 2.2;
        this.mesh.add(headGroup);

        // Legs
        this.legGroup = new THREE.Group();
        this.mesh.add(this.legGroup);
        
        const legGeo = new THREE.CylinderGeometry(0.15, 0.1, 0.8, 8);
        legGeo.translate(0, -0.4, 0); 
        const legMat = new THREE.MeshPhysicalMaterial({ color: 0x332211, roughness: 0.9 });
        
        this.legL = new THREE.Mesh(legGeo, legMat);
        this.legL.position.set(-0.2, 0.8, 0);
        this.legL.castShadow = true;
        this.legGroup.add(this.legL);
        
        this.legR = new THREE.Mesh(legGeo, legMat);
        this.legR.position.set(0.2, 0.8, 0);
        this.legR.castShadow = true;
        this.legGroup.add(this.legR);
        
        // Weapon (Club/Axe)
        const weaponGeo = new THREE.BoxGeometry(0.2, 1.5, 0.2);
        const weaponMat = new THREE.MeshPhysicalMaterial({ color: 0x5c4033, roughness: 1.0 }); // Brown
        this.weapon = new THREE.Mesh(weaponGeo, weaponMat);
        this.weapon.position.set(0.6, 1.3, 0.5);
        this.weapon.rotation.x = Math.PI / 4;
        this.weapon.castShadow = true;
        this.mesh.add(this.weapon);
        
        this.mesh.scale.set(this.scale, this.scale, this.scale);
        
        this.game.scene.add(this.mesh);
        
        this.walkCycle = 0;
        
        // Notify UI if boss
        if (this.type === 'boss') {
            this.game.uiManager.updateBossHealth(this.health, this.maxHealth);
        }
    }

    update(dt) {
        if (this.state === 'dead') {
            // Sink into ground
            this.position.y -= dt * 2;
            return;
        }

        this._applyPhysics(dt);

        if (this.state === 'hit') {
            this.hitTimer -= dt;
            if (this.hitTimer <= 0) {
                this.state = 'chase';
                this.mesh.children[0].material.color.setHex(this.color); // Reset color
            }
            return; // Can't move/attack while recovering from hit
        }
        
        if (this.attackTimer > 0) {
            this.attackTimer -= dt;
        }

        if (this.state === 'spawn') {
            if (this.isGrounded) this.state = 'chase';
            return;
        }
        
        if (this.state === 'chase' || this.state === 'attack') {
            this._updateAI(dt);
        }
        
        // Animate weapon
        if (this.state === 'attack' && this.attackTimer > this.attackCooldown - 0.5) {
            // Swing animation
            const progress = (this.attackCooldown - this.attackTimer) / 0.5;
            this.weapon.rotation.x = Math.PI / 4 + Math.sin(progress * Math.PI) * Math.PI;
        } else {
            // Idle weapon
            this.weapon.rotation.x = THREE.MathUtils.lerp(this.weapon.rotation.x, Math.PI / 4, dt * 5);
        }
    }
    
    _applyPhysics(dt) {
        this.velocity.y += this.gravity * dt;

        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;
        this.position.z += this.velocity.z * dt;
        
        let groundHeight = 0;
        if (this.game.environment && this.game.environment.getTerrainHeight) {
            groundHeight = this.game.environment.getTerrainHeight(this.position.x, this.position.z);
        }
        
        // Ground collision
        if (this.position.y < groundHeight) {
            this.position.y = groundHeight;
            this.velocity.y = 0;
            this.isGrounded = true;
            this.velocity.x *= 0.8; // friction
            this.velocity.z *= 0.8;
        }

        // Animate legs
        if (this.isGrounded && this.state !== 'dead') {
            const horizontalSpeed = Math.sqrt(this.velocity.x*this.velocity.x + this.velocity.z*this.velocity.z);
            if (horizontalSpeed > 0.5) {
                this.walkCycle += horizontalSpeed * dt * 2.0; // Goblins walk a bit faster relative to size
                const swing = Math.sin(this.walkCycle) * 0.8;
                this.legL.rotation.x = swing;
                this.legR.rotation.x = -swing;
            } else {
                this.walkCycle = 0;
                this.legL.rotation.x = THREE.MathUtils.lerp(this.legL.rotation.x, 0, dt * 10);
                this.legR.rotation.x = THREE.MathUtils.lerp(this.legR.rotation.x, 0, dt * 10);
            }
        }
    }

    _updateAI(dt) {
        if (!this.game.player || this.game.player.health <= 0) {
            this.state = 'idle';
            return;
        }

        const playerPos = this.game.player.position;
        const dist = this.position.distanceTo(playerPos);
        
        // Look at player
        const dx = playerPos.x - this.position.x;
        const dz = playerPos.z - this.position.z;
        this.mesh.rotation.y = Math.atan2(dx, dz);
        
        if (dist > this.attackRange) {
            this.state = 'chase';
            // Move towards player
            const length = Math.sqrt(dx*dx + dz*dz);
            if (length > 0 && this.isGrounded) {
                this.velocity.x = (dx / length) * this.speed;
                this.velocity.z = (dz / length) * this.speed;
            }
        } else {
            this.state = 'attack';
            this.velocity.x = 0;
            this.velocity.z = 0;
            
            // Attack player
            if (this.attackTimer <= 0) {
                this.attack();
            }
        }
    }

    attack() {
        this.attackTimer = this.attackCooldown;
        // The actual hit registration is handled by Game -> CombatManager or directly here
        if (this.position.distanceTo(this.game.player.position) <= this.attackRange + 1) {
            // Check if player is dodging
            if (!this.game.player.isDodging) {
                this.game.player.takeDamage(this.damage);
                
                // Boss knockback
                if (this.type === 'boss') {
                    const dir = this.game.player.position.clone().sub(this.position).normalize();
                    this.game.player.velocity.x = dir.x * 15;
                    this.game.player.velocity.y = 5;
                    this.game.player.velocity.z = dir.z * 15;
                }
            }
        }
    }

    takeDamage(amount, knockbackForce = 10, sourcePos) {
        if (this.state === 'dead') return;
        
        this.health -= amount;
        this.state = 'hit';
        this.hitTimer = 0.4;
        
        // Flash red
        this.mesh.children[0].material.color.setHex(0xff0000);
        
        // Update boss health UI
        if (this.type === 'boss') {
            this.game.uiManager.updateBossHealth(this.health, this.maxHealth);
        }

        if (this.health <= 0) {
            this.die();
        } else if (sourcePos && this.type !== 'boss') {
            // Knockback (boss doesn't get knocked back)
            const dir = this.position.clone().sub(sourcePos).normalize();
            this.velocity.x = dir.x * knockbackForce;
            this.velocity.y = knockbackForce * 0.5;
            this.velocity.z = dir.z * knockbackForce;
            this.isGrounded = false;
        }
    }

    die() {
        this.state = 'dead';
        this.health = 0;
        this.mesh.rotation.x = -Math.PI / 2;
        this.mesh.position.y += 0.5 * this.scale;
        
        // Drop coins
        const minCoins = this.coinDrop[0];
        const maxCoins = this.coinDrop[1];
        const numCoins = Math.floor(Math.random() * (maxCoins - minCoins + 1)) + minCoins;
        
        for (let i = 0; i < numCoins; i++) {
            this.game.spawnCoin(this.position);
        }
        
        if (this.type === 'boss') {
            this.game.uiManager.hideBossHealth();
        }
    }

    destroy() {
        this.game.scene.remove(this.mesh);
    }
}

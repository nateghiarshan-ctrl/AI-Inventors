import * as THREE from 'three';

export class Player {
    constructor(game) {
        this.game = game;
        
        // Stats
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.baseSpeed = 8;
        this.speedMultiplier = 1;
        this.baseDamage = 25;
        this.damageMultiplier = 1;
        this.attackSpeedMultiplier = 1;
        
        // Movement state
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.isGrounded = false;
        this.isDodging = false;
        this.dodgeTimer = 0;
        this.dodgeDuration = 0.4;
        this.dodgeCooldown = 1.0;
        this.dodgeCooldownTimer = 0;
        
        // Combat state
        this.isAttacking = false;
        this.attackTimer = 0;
        this.attackDuration = 0.5; // Will be modified by attack speed
        this.comboStep = 0;
        this.lastAttackTime = 0;
        this.comboWindow = 1.0;
        
        // Physics
        this.gravity = -30;
        this.jumpForce = 12;
        this.radius = 1; // For collisions
        
        this._buildModel();
        
        // Position
        this.position = this.mesh.position;
        this.position.y = 2; // spawn slightly above ground
    }

    _buildModel() {
        this.mesh = new THREE.Group();
        
        // Body (Torso)
        const bodyGeo = new THREE.CylinderGeometry(0.5, 0.4, 1.2, 16);
        const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x2244aa, roughness: 0.6, metalness: 0.2, clearcoat: 0.1 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 1.6;
        body.castShadow = true;
        this.mesh.add(body);
        
        // Head
        const headGroup = new THREE.Group();
        const headGeo = new THREE.SphereGeometry(0.4, 16, 16);
        const headMat = new THREE.MeshPhysicalMaterial({ color: 0xffccaa, roughness: 0.4 });
        const head = new THREE.Mesh(headGeo, headMat);
        head.castShadow = true;
        headGroup.add(head);
        
        // Eyes (Glowing)
        const eyeGeo = new THREE.SphereGeometry(0.08, 8, 8);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00ffff }); // Glowing cyan eyes
        const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
        eyeL.position.set(-0.15, 0.05, 0.35);
        const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
        eyeR.position.set(0.15, 0.05, 0.35);
        headGroup.add(eyeL);
        headGroup.add(eyeR);
        
        headGroup.position.y = 2.5;
        this.mesh.add(headGroup);

        // Legs
        this.legGroup = new THREE.Group();
        this.mesh.add(this.legGroup);
        
        const legGeo = new THREE.CylinderGeometry(0.2, 0.15, 1.0, 8);
        // Move origin to top of leg for proper rotation
        legGeo.translate(0, -0.5, 0); 
        const legMat = new THREE.MeshPhysicalMaterial({ color: 0x112255, roughness: 0.8 });
        
        this.legL = new THREE.Mesh(legGeo, legMat);
        this.legL.position.set(-0.25, 1.0, 0);
        this.legL.castShadow = true;
        this.legGroup.add(this.legL);
        
        this.legR = new THREE.Mesh(legGeo, legMat);
        this.legR.position.set(0.25, 1.0, 0);
        this.legR.castShadow = true;
        this.legGroup.add(this.legR);
        
        // Arm + Sword container (for rotating)
        this.swordArm = new THREE.Group();
        this.swordArm.position.set(0.7, 1.8, 0);
        this.mesh.add(this.swordArm);
        
        // Realistic Sword Group
        this.swordMesh = new THREE.Group();
        
        // Handle
        const handleGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8);
        const handleMat = new THREE.MeshPhysicalMaterial({ color: 0x4a3219, roughness: 0.9 });
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.position.y = 0.2;
        handle.castShadow = true;
        this.swordMesh.add(handle);

        // Crossguard
        const guardGeo = new THREE.BoxGeometry(0.4, 0.1, 0.1);
        const guardMat = new THREE.MeshPhysicalMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 });
        const guard = new THREE.Mesh(guardGeo, guardMat);
        guard.position.y = 0.45;
        guard.castShadow = true;
        this.swordMesh.add(guard);

        // Blade (Diamond shaped cross-section)
        const bladeGeo = new THREE.CylinderGeometry(0.01, 0.1, 1.8, 4);
        const bladeMat = new THREE.MeshPhysicalMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1, clearcoat: 1.0 });
        this.bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
        this.bladeMesh.position.y = 1.35; // Center of blade
        this.bladeMesh.rotation.y = Math.PI / 4; // Rotate to have sharp edges on sides
        this.bladeMesh.castShadow = true;
        this.swordMesh.add(this.bladeMesh);
        
        this.swordMesh.position.z = 0.5;
        this.swordMesh.rotation.x = Math.PI / 4;
        this.swordArm.add(this.swordMesh);
        
        // Default sword arm rotation
        this.swordArm.rotation.x = -Math.PI / 6;

        this.game.scene.add(this.mesh);
        
        this.walkCycle = 0;
    }

    update(dt) {
        if (this.health <= 0) return; // Dead

        this._handleInput(dt);
        this._applyPhysics(dt);
        this._updateCombat(dt);
        
        // Timers
        if (this.dodgeTimer > 0) this.dodgeTimer -= dt;
        if (this.dodgeCooldownTimer > 0) this.dodgeCooldownTimer -= dt;
        
        if (this.dodgeTimer <= 0) {
            this.isDodging = false;
        }
    }

    _handleInput(dt) {
        if (this.isDodging) return; // Can't change direction while dodging

        const input = this.game.inputManager;
        
        // Movement direction relative to camera yaw
        const camYaw = this.game.cameraManager.yaw;
        
        let moveX = 0;
        let moveZ = 0;

        if (input.isPressed('KeyW')) moveZ -= 1;
        if (input.isPressed('KeyS')) moveZ += 1;
        if (input.isPressed('KeyA')) moveX -= 1;
        if (input.isPressed('KeyD')) moveX += 1;

        // Normalise
        if (moveX !== 0 || moveZ !== 0) {
            const length = Math.sqrt(moveX*moveX + moveZ*moveZ);
            moveX /= length;
            moveZ /= length;
            
            // Rotate based on camera
            const finalX = moveX * Math.cos(camYaw) - moveZ * Math.sin(camYaw);
            const finalZ = moveX * Math.sin(camYaw) + moveZ * Math.cos(camYaw);
            
            let speed = this.baseSpeed * this.speedMultiplier;
            if (input.isPressed('ShiftLeft')) speed *= 1.5; // Run
            
            // Allow movement while attacking, but much slower
            if (this.isAttacking) {
                speed *= 0.3; 
            }

            // Apply movement (snappy, no sliding)
            this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, finalX * speed, 15 * dt);
            this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, finalZ * speed, 15 * dt);
            
            // Rotate player to face movement (only if not attacking heavily)
            if (!this.isAttacking || this.currentAttackType === 'normal') {
                const targetRotation = Math.atan2(finalX, finalZ);
                let rotDiff = targetRotation - this.mesh.rotation.y;
                // Normalize angle to -PI to PI
                while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
                while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
                this.mesh.rotation.y += rotDiff * 15 * dt;
            }
        } else {
            // Snappy stop (high friction)
            this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, 0, 20 * dt);
            this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, 0, 20 * dt);
        }

        // Jump
        if (input.isPressed('Space') && this.isGrounded && !this.isAttacking) {
            this.velocity.y = this.jumpForce;
            this.isGrounded = false;
        }
        
        // Dodge (Dash)
        if (input.isPressed('ControlLeft') && this.dodgeCooldownTimer <= 0 && !this.isAttacking) {
            this.isDodging = true;
            this.dodgeTimer = this.dodgeDuration;
            this.dodgeCooldownTimer = this.dodgeCooldown;
            
            // Dash in the direction we are currently facing
            const dashSpeed = 25;
            this.velocity.x = Math.sin(this.mesh.rotation.y) * dashSpeed;
            this.velocity.z = Math.cos(this.mesh.rotation.y) * dashSpeed;
        }

        // Attacks
        if (input.consumeLeftClick()) {
            this.startAttack('normal');
        } else if (input.consumeRightClick()) {
            this.startAttack('heavy');
        }
    }

    _applyPhysics(dt) {
        // Gravity
        this.velocity.y += this.gravity * dt;

        // Apply velocity
        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;
        this.position.z += this.velocity.z * dt;

        // Get procedural ground height
        let groundHeight = 0;
        if (this.game.environment && this.game.environment.getTerrainHeight) {
            groundHeight = this.game.environment.getTerrainHeight(this.position.x, this.position.z);
        }

        if (this.position.y < groundHeight) {
            this.position.y = groundHeight;
            this.velocity.y = 0;
            this.isGrounded = true;
        } else if (this.position.y > groundHeight + 0.1) {
            this.isGrounded = false;
        }
        
        // Very basic wall collision (stay in bounds)
        const bound = 98;
        if (this.position.x > bound) this.position.x = bound;
        if (this.position.x < -bound) this.position.x = -bound;
        if (this.position.z > bound) this.position.z = bound;
        if (this.position.z < -bound) this.position.z = -bound;
        
        // Animate legs
        if (this.isGrounded) {
            const horizontalSpeed = Math.sqrt(this.velocity.x*this.velocity.x + this.velocity.z*this.velocity.z);
            if (horizontalSpeed > 0.5) {
                this.walkCycle += horizontalSpeed * dt * 1.5;
                const swing = Math.sin(this.walkCycle) * 0.8;
                this.legL.rotation.x = swing;
                this.legR.rotation.x = -swing;
            } else {
                this.walkCycle = 0;
                this.legL.rotation.x = THREE.MathUtils.lerp(this.legL.rotation.x, 0, dt * 10);
                this.legR.rotation.x = THREE.MathUtils.lerp(this.legR.rotation.x, 0, dt * 10);
            }
        } else {
            // Jump pose
            this.legL.rotation.x = THREE.MathUtils.lerp(this.legL.rotation.x, -0.2, dt * 10);
            this.legR.rotation.x = THREE.MathUtils.lerp(this.legR.rotation.x, 0.4, dt * 10);
        }
    }

    startAttack(type) {
        if (this.isAttacking) return; // Wait for current attack to finish
        
        const now = performance.now() / 1000;
        if (now - this.lastAttackTime > this.comboWindow) {
            this.comboStep = 0;
        }
        
        this.isAttacking = true;
        this.currentAttackType = type;
        
        // Adjust attack duration based on type and stats
        const baseDuration = type === 'normal' ? 0.4 : 0.7;
        this.attackDuration = baseDuration / this.attackSpeedMultiplier;
        this.attackTimer = this.attackDuration;
        
        // Damage multiplier based on type and combo
        this.currentAttackDamage = this.baseDamage * this.damageMultiplier;
        if (type === 'heavy') this.currentAttackDamage = 45 * this.damageMultiplier;
        
        // Combo damage bonus
        if (type === 'normal') {
            if (this.comboStep === 1) this.currentAttackDamage *= 1.2;
            if (this.comboStep === 2) this.currentAttackDamage *= 1.5;
        }
        
        this.lastAttackTime = now;
        
        // The actual hit detection will happen via Game.js -> CombatManager
        // about halfway through the animation.
        this.hasHit = false;
        
        // Sound
        if (this.game.audioManager) {
            this.game.audioManager.playSound('swing');
        }
    }

    _updateCombat(dt) {
        if (!this.isAttacking) {
            // Idle sword position
            this.swordArm.rotation.x = THREE.MathUtils.lerp(this.swordArm.rotation.x, -Math.PI / 6, 10 * dt);
            this.swordArm.rotation.z = THREE.MathUtils.lerp(this.swordArm.rotation.z, 0, 10 * dt);
            return;
        }

        this.attackTimer -= dt;
        
        const progress = 1 - (this.attackTimer / this.attackDuration); // 0 to 1
        
        // Animate sword
        if (this.currentAttackType === 'normal') {
            if (this.comboStep === 0) {
                // Right to left swing
                this.swordArm.rotation.x = Math.PI / 2;
                this.swordArm.rotation.z = Math.sin(progress * Math.PI) * -Math.PI;
            } else if (this.comboStep === 1) {
                // Left to right swing
                this.swordArm.rotation.x = Math.PI / 2;
                this.swordArm.rotation.z = -Math.PI + Math.sin(progress * Math.PI) * Math.PI;
            } else {
                // Overhead smash
                this.swordArm.rotation.x = -Math.PI / 4 + Math.sin(progress * Math.PI) * (Math.PI);
                this.swordArm.rotation.z = 0;
            }
        } else {
            // Heavy attack - big overhead smash with rotation
            this.mesh.rotation.y += dt * 10; // Spin player
            this.swordArm.rotation.x = Math.PI / 2;
            this.swordArm.rotation.z = -Math.PI/2;
        }

        // Trigger hit detection halfway through
        if (progress > 0.3 && progress < 0.7 && !this.hasHit) {
            this.hasHit = true;
            this.game.combatManager.checkPlayerHit();
        }

        if (this.attackTimer <= 0) {
            this.isAttacking = false;
            if (this.currentAttackType === 'normal') {
                this.comboStep = (this.comboStep + 1) % 3;
            } else {
                this.comboStep = 0;
            }
        }
    }

    takeDamage(amount) {
        if (this.dodgeTimer > 0) return; // Invincible while dodging
        
        this.health -= amount;
        this.game.uiManager.updateHealth(this.health, this.maxHealth);
        this.game.cameraManager.shake(0.2, 0.5);
        
        // Flash red
        this.mesh.children[0].material.color.setHex(0xff0000);
        setTimeout(() => {
            if (this.mesh) this.mesh.children[0].material.color.setHex(0x2244aa);
        }, 200);

        if (this.health <= 0) {
            this.die();
        }
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
        this.game.uiManager.updateHealth(this.health, this.maxHealth);
    }

    die() {
        this.health = 0;
        this.mesh.rotation.z = -Math.PI / 2;
        this.mesh.position.y = 0.5;
        this.game.triggerGameOver();
    }
}

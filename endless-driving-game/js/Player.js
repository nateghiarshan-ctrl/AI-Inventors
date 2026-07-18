import * as THREE from 'three';

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);
        
        // Physics and position
        this.lanes = [3.5, 0, -3.5]; // Left, Center, Right lanes (looking down +Z)
        this.currentLane = 1; // Center lane
        this.targetX = this.lanes[this.currentLane];
        
        this.group.position.set(this.targetX, 0, 0);
        
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.speed = 40; // Base forward speed
        this.maxSpeed = 150;
        this.acceleration = 1.5; // Speed increase per second
        
        this.isJumping = false;
        this.gravity = -50;
        this.jumpForce = 20;
        
        this.lightState = 0; // 0 = off, 1 = low, 2 = high

        // Model (Placeholder BMW-style car)
        this.createPlaceholderCar();

        // Collider box
        this.collider = new THREE.Box3();
    }

    createPlaceholderCar() {
        // Car Body (Blue by default)
        const savedColor = localStorage.getItem('car_color') || 0x0066cc;
        const bodyGeo = new THREE.BoxGeometry(2, 1, 4.5);
        this.bodyMat = new THREE.MeshStandardMaterial({ color: parseInt(savedColor), roughness: 0.2, metalness: 0.8 });
        const body = new THREE.Mesh(bodyGeo, this.bodyMat);
        body.position.y = 0.8;
        body.castShadow = true;
        this.group.add(body);

        // Cabin (Black glass)
        const cabinGeo = new THREE.BoxGeometry(1.8, 0.8, 2.5);
        const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.9 });
        const cabin = new THREE.Mesh(cabinGeo, cabinMat);
        cabin.position.y = 1.7;
        cabin.position.z = -0.2;
        cabin.castShadow = true;
        this.group.add(cabin);
        
        // Wheels
        const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
        
        this.wheels = [];
        const wheelPositions = [
            [-1.1, 0.4, 1.5], // FL
            [1.1, 0.4, 1.5],  // FR
            [-1.1, 0.4, -1.5], // RL
            [1.1, 0.4, -1.5]   // RR
        ];

        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeo, wheelMat);
            wheel.position.set(...pos);
            wheel.castShadow = true;
            this.group.add(wheel);
            this.wheels.push(wheel);
        });

        // Headlights
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), lightMat);
        hlL.position.set(-0.7, 1, 2.26);
        this.group.add(hlL);
        
        const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), lightMat);
        hlR.position.set(0.7, 1, 2.26);
        this.group.add(hlR);

        // Spotlights
        this.leftSpot = new THREE.SpotLight(0xffffff, 0, 50, Math.PI/4, 0.5, 1);
        this.leftSpot.position.set(-0.7, 1, 2.3);
        this.leftSpot.target.position.set(-0.7, 0, 10);
        this.leftSpot.castShadow = true;
        this.group.add(this.leftSpot);
        this.group.add(this.leftSpot.target);

        this.rightSpot = new THREE.SpotLight(0xffffff, 0, 50, Math.PI/4, 0.5, 1);
        this.rightSpot.position.set(0.7, 1, 2.3);
        this.rightSpot.target.position.set(0.7, 0, 10);
        this.rightSpot.castShadow = true;
        this.group.add(this.rightSpot);
        this.group.add(this.rightSpot.target);
        
        // Taillights
        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), tailMat);
        tlL.position.set(-0.7, 1, -2.26);
        this.group.add(tlL);
        
        const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), tailMat);
        tlR.position.set(0.7, 1, -2.26);
        this.group.add(tlR);
    }

    setColor(colorHex) {
        if (this.bodyMat) {
            this.bodyMat.color.setHex(colorHex);
        }
    }
    
    jump(force = this.jumpForce) {
        if (!this.isJumping || this.group.position.y < 1) {
            this.isJumping = true;
            this.velocity.y = force;
        }
    }

    update(dt, input) {
        // Handle lane changing
        if (input.consumeLeft() && this.currentLane > 0) {
            this.currentLane--;
            this.targetX = this.lanes[this.currentLane];
        }
        if (input.consumeRight() && this.currentLane < 2) {
            this.currentLane++;
            this.targetX = this.lanes[this.currentLane];
        }

        // Handle jump
        if (input.consumeJump()) {
            this.jump();
        }

        // Handle lights
        if (input.consumeLightToggle()) {
            this.lightState = (this.lightState + 1) % 3;
            if (this.lightState === 0) {
                this.leftSpot.intensity = 0;
                this.rightSpot.intensity = 0;
            } else if (this.lightState === 1) {
                this.leftSpot.intensity = 2;
                this.leftSpot.distance = 50;
                this.rightSpot.intensity = 2;
                this.rightSpot.distance = 50;
            } else if (this.lightState === 2) {
                this.leftSpot.intensity = 5;
                this.leftSpot.distance = 150;
                this.rightSpot.intensity = 5;
                this.rightSpot.distance = 150;
            }
        }

        // Smooth lane change (lerp)
        this.group.position.x += (this.targetX - this.group.position.x) * 10 * dt;
        
        // Tilt car during lane change
        const tiltTarget = (this.targetX - this.group.position.x) * -0.05;
        this.group.rotation.z += (tiltTarget - this.group.rotation.z) * 10 * dt;
        
        // Rotation on Y for turning feel
        const turnTarget = (this.targetX - this.group.position.x) * -0.1;
        this.group.rotation.y += (turnTarget - this.group.rotation.y) * 10 * dt;

        // Apply gravity and vertical movement
        if (this.isJumping || this.group.position.y > 0) {
            this.velocity.y += this.gravity * dt;
            this.group.position.y += this.velocity.y * dt;

            // Landing
            if (this.group.position.y <= 0) {
                this.group.position.y = 0;
                this.velocity.y = 0;
                this.isJumping = false;
                // Basic landing squash/stretch or shake could go here
            }
        }

        // Forward movement
        if (this.speed < this.maxSpeed) {
            this.speed += this.acceleration * dt;
        }
        this.group.position.z += this.speed * dt;
        
        // Rotate wheels based on speed
        const wheelRotSpeed = (this.speed / 0.4) * dt; // rough estimation
        this.wheels.forEach(wheel => {
            wheel.rotation.x -= wheelRotSpeed;
        });

        // Update collider
        this.collider.setFromObject(this.group);
        // Slightly shrink collider to make it more forgiving
        this.collider.expandByScalar(-0.2); 
    }

    reset() {
        this.currentLane = 1;
        this.targetX = this.lanes[this.currentLane];
        this.group.position.set(this.targetX, 0, 0);
        this.group.rotation.set(0,0,0);
        this.speed = 40;
        this.velocity.set(0,0,0);
        this.isJumping = false;
    }
}

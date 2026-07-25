import * as THREE from 'three';

export class CameraManager {
    constructor(game) {
        this.game = game;
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        // Camera properties
        this.distance = 7;
        this.height = 3;
        this.pitch = 0.2; // Radians
        this.yaw = Math.PI; // Radians
        
        this.minPitch = -0.5;
        this.maxPitch = 1.2;
        
        this.sensitivity = 0.002;
        
        this.target = new THREE.Vector3();
        
        this.shakeTime = 0;
        this.shakeIntensity = 0;
        
        // Add listener for resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
        });
    }

    update(dt) {
        if (!this.game.player || !this.game.inputManager.isLocked) return;

        // Mouse look
        const movementX = this.game.inputManager.mouse.movementX;
        const movementY = this.game.inputManager.mouse.movementY;

        if (movementX !== 0 || movementY !== 0) {
            this.yaw -= movementX * this.sensitivity;
            this.pitch -= movementY * this.sensitivity;
            
            // Clamp pitch
            this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
            
            this.game.inputManager.clearMouseMovement();
        }

        // Calculate camera position relative to player
        const playerPos = this.game.player.position.clone();
        playerPos.y += 1.5; // Look at player's head/torso
        
        // Smooth target following
        this.target.lerp(playerPos, 0.2);

        // Spherical coordinates to Cartesian
        const hDistance = this.distance * Math.cos(this.pitch);
        const vDistance = this.distance * Math.sin(this.pitch);

        const offsetX = hDistance * Math.sin(this.yaw);
        const offsetZ = hDistance * Math.cos(this.yaw);

        this.camera.position.set(
            this.target.x + offsetX,
            this.target.y + vDistance,
            this.target.z + offsetZ
        );

        // Apply shake
        if (this.shakeTime > 0) {
            this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
            this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
            this.camera.position.z += (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeTime -= dt;
        }

        this.camera.lookAt(this.target);
    }
    
    shake(duration, intensity) {
        this.shakeTime = duration;
        this.shakeIntensity = intensity;
    }
}

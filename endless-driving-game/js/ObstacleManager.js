import * as THREE from 'three';

export class ObstacleManager {
    constructor(scene) {
        this.scene = scene;
        this.obstacles = [];
        this.coins = [];
        this.lanes = [3.5, 0, -3.5];
        
        // Materials
        this.barrierMat = new THREE.MeshStandardMaterial({ color: 0xff3300 });
        this.coinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.2 });
        this.trafficMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
        this.rampMat = new THREE.MeshStandardMaterial({ color: 0x228822 });
    }

    spawnObstacle(zPos) {
        // Simple logic: spawn 1 or 2 barriers randomly in lanes
        const numObstacles = Math.random() > 0.7 ? 2 : 1;
        const availableLanes = [0, 1, 2];
        
        for(let i = 0; i < numObstacles; i++) {
            const laneIdx = availableLanes.splice(Math.floor(Math.random() * availableLanes.length), 1)[0];
            
            const isTraffic = Math.random() > 0.5;
            const isRamp = Math.random() > 0.8; // 20% chance to be a ramp instead
            
            let mesh;
            let type;
            let collider = new THREE.Box3();

            if (isRamp) {
                // Ramp
                const geo = new THREE.BoxGeometry(2.5, 0.5, 5);
                mesh = new THREE.Mesh(geo, this.rampMat);
                mesh.rotation.x = Math.PI / 12; // sloped upwards
                mesh.position.set(this.lanes[laneIdx], 0, zPos + Math.random() * 20);
                type = 'ramp';
            } else if (isTraffic) {
                // Traffic car with taillights
                mesh = new THREE.Group();
                const geo = new THREE.BoxGeometry(2, 1.5, 4);
                const carBody = new THREE.Mesh(geo, this.trafficMat);
                carBody.position.y = 0.75;
                carBody.castShadow = true;
                mesh.add(carBody);
                
                const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
                const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), tailLightMat);
                tl1.position.set(-0.7, 1, -2.01);
                const tl2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.1), tailLightMat);
                tl2.position.set(0.7, 1, -2.01);
                mesh.add(tl1);
                mesh.add(tl2);

                mesh.position.set(this.lanes[laneIdx], 0, zPos + Math.random() * 20);
                
                // Determine speed (some cars move faster)
                mesh.userData.speed = 10 + Math.random() * 15;
                type = 'traffic';
            } else {
                // Barrier
                const geo = new THREE.BoxGeometry(2.5, 1, 1);
                mesh = new THREE.Mesh(geo, this.barrierMat);
                mesh.position.set(this.lanes[laneIdx], 0.5, zPos + Math.random() * 20);
                type = 'barrier';
            }
            
            mesh.castShadow = true;
            this.scene.add(mesh);
            collider.setFromObject(mesh);
            
            this.obstacles.push({
                mesh,
                collider,
                type,
                active: true
            });
        }

        // Spawn Coins
        if (Math.random() > 0.5) {
            const coinLaneIdx = availableLanes.length > 0 ? availableLanes[0] : Math.floor(Math.random() * 3);
            for(let i=0; i<5; i++) {
                const geo = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16);
                geo.rotateX(Math.PI/2);
                const mesh = new THREE.Mesh(geo, this.coinMat);
                mesh.position.set(this.lanes[coinLaneIdx], 0.6, zPos + i * 2);
                
                let collider = new THREE.Box3();
                collider.setFromObject(mesh);
                
                this.scene.add(mesh);
                this.coins.push({
                    mesh,
                    collider,
                    active: true
                });
            }
        }
    }

    update(dt, playerZ, playerCollider, playerSpeed) {
        let collisionResult = { crashed: false, coinsCollected: 0, hitRamp: false };
        
        // Update obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            let obs = this.obstacles[i];
            
            if (obs.active) {
                if (obs.type === 'traffic') {
                    // Traffic moves slightly forward
                    obs.mesh.position.z += obs.mesh.userData.speed * dt;
                    obs.collider.setFromObject(obs.mesh);
                }

                // Check collision
                if (playerCollider.intersectsBox(obs.collider)) {
                    if (obs.type === 'ramp') {
                        collisionResult.hitRamp = true;
                        obs.active = false; // Prevents re-triggering jump every frame
                    } else {
                        collisionResult.crashed = true;
                    }
                }
            }

            // Remove obstacles that are far behind
            if (obs.mesh.position.z < playerZ - 20) {
                this.scene.remove(obs.mesh);
                obs.mesh.traverse((child) => {
                    if (child.isMesh) {
                        if (child.geometry) child.geometry.dispose();
                        // Materials are shared in this game, but let's be safe if we created unique ones.
                        // Actually, since materials are shared (this.trafficMat, this.rampMat, etc), 
                        // we should NOT dispose them here unless they are unique, but we will skip material dispose
                        // to avoid turning other cars black. Disposing geometry is the main leak/error cause.
                    }
                });
                if (obs.mesh.geometry) obs.mesh.geometry.dispose();
                this.obstacles.splice(i, 1);
            }
        }

        // Update coins
        for (let i = this.coins.length - 1; i >= 0; i--) {
            let coin = this.coins[i];
            if (coin.active) {
                coin.mesh.rotation.y += 3 * dt;
                
                if (playerCollider.intersectsBox(coin.collider)) {
                    coin.active = false;
                    this.scene.remove(coin.mesh);
                    collisionResult.coinsCollected++;
                }
            }

            if (coin.mesh.position.z < playerZ - 20) {
                if(coin.active) this.scene.remove(coin.mesh);
                coin.mesh.geometry.dispose();
                this.coins.splice(i, 1);
            }
        }

        return collisionResult;
    }

    reset() {
        this.obstacles.forEach(obs => {
            this.scene.remove(obs.mesh);
            obs.mesh.traverse((child) => {
                if (child.isMesh && child.geometry) {
                    child.geometry.dispose();
                }
            });
            if (obs.mesh.geometry) obs.mesh.geometry.dispose();
        });
        this.coins.forEach(coin => {
            this.scene.remove(coin.mesh);
            coin.mesh.geometry.dispose();
        });
        this.obstacles = [];
        this.coins = [];
    }
}

import * as THREE from 'three';

export class RoadManager {
    constructor(scene) {
        this.scene = scene;
        this.segments = [];
        this.segmentLength = 60;
        this.activeSegments = 6; // How many segments ahead to render
        this.currentSegmentIndex = 0;
        
        // Materials
        this.roadMat = new THREE.MeshStandardMaterial({ 
            color: 0x333333, 
            roughness: 0.8,
            metalness: 0.2
        });
        this.lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
        this.wallMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

        this.initRoad();
    }

    createSegment(zPos) {
        const segment = new THREE.Group();
        
        // Main road surface
        const roadGeo = new THREE.PlaneGeometry(12, this.segmentLength);
        const road = new THREE.Mesh(roadGeo, this.roadMat);
        road.rotation.x = -Math.PI / 2;
        road.receiveShadow = true;
        segment.add(road);

        // Lane lines
        for(let i=0; i<this.segmentLength/5; i++) {
            if(i % 2 === 0) { // Dashed line effect
                const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.5), this.lineMat);
                line1.rotation.x = -Math.PI / 2;
                line1.position.set(-1.75, 0.01, -this.segmentLength/2 + i*5 + 1.25);
                segment.add(line1);

                const line2 = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.5), this.lineMat);
                line2.rotation.x = -Math.PI / 2;
                line2.position.set(1.75, 0.01, -this.segmentLength/2 + i*5 + 1.25);
                segment.add(line2);
            }
        }
        
        // Sidewalks
        const swLGeo = new THREE.BoxGeometry(2, 0.2, this.segmentLength);
        const swL = new THREE.Mesh(swLGeo, this.sidewalkMat);
        swL.position.set(-7, 0.1, 0);
        swL.receiveShadow = true;
        segment.add(swL);
        
        const swRGeo = new THREE.BoxGeometry(2, 0.2, this.segmentLength);
        const swR = new THREE.Mesh(swRGeo, this.sidewalkMat);
        swR.position.set(7, 0.1, 0);
        swR.receiveShadow = true;
        segment.add(swR);

        const isTunnel = Math.random() > 0.8; // 20% chance for a tunnel

        if (isTunnel) {
            // Create tunnel cover
            const tunnelGeo = new THREE.CylinderGeometry(10, 10, this.segmentLength, 16, 1, true, 0, Math.PI);
            tunnelGeo.rotateZ(Math.PI / 2);
            tunnelGeo.rotateY(Math.PI / 2); // align with Z axis
            const tunnelMat = new THREE.MeshStandardMaterial({ color: 0x111111, side: THREE.BackSide, roughness: 0.5 });
            const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
            tunnel.position.set(0, 0, 0);
            segment.add(tunnel);
            
            // Add lights to tunnel ceiling
            for(let i=0; i<this.segmentLength/20; i++) {
                const light = new THREE.PointLight(0xffaa00, 1, 30);
                light.position.set(0, 9, -this.segmentLength/2 + i*20 + 10);
                segment.add(light);
                
                // Visible light bulb
                const bulbGeo = new THREE.BoxGeometry(2, 0.2, 1);
                const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
                const bulb = new THREE.Mesh(bulbGeo, bulbMat);
                bulb.position.copy(light.position);
                segment.add(bulb);
            }
        } else {
            // Walls / Buildings placeholders only if not in tunnel
            if (Math.random() > 0.3) {
                const wallH = 10 + Math.random() * 20;
                const wallLGeo = new THREE.BoxGeometry(1, wallH, this.segmentLength);
                const wallL = new THREE.Mesh(wallLGeo, this.wallMat);
                wallL.position.set(-8.5, wallH/2, 0);
                segment.add(wallL);
            }
            if (Math.random() > 0.3) {
                const wallH = 10 + Math.random() * 20;
                const wallRGeo = new THREE.BoxGeometry(1, wallH, this.segmentLength);
                const wallR = new THREE.Mesh(wallRGeo, this.wallMat);
                wallR.position.set(8.5, wallH/2, 0);
                segment.add(wallR);
            }
        }

        segment.position.z = zPos;
        this.scene.add(segment);
        return segment;
    }

    initRoad() {
        for(let i=-1; i<this.activeSegments; i++) {
            this.segments.push(this.createSegment(i * this.segmentLength));
        }
    }

    update(playerZ) {
        // Calculate which segment the player is currently on
        const playerSegment = Math.floor(playerZ / this.segmentLength);
        
        if (playerSegment > this.currentSegmentIndex) {
            this.currentSegmentIndex = playerSegment;
            
            // Move the oldest segment to the front
            const oldestSegment = this.segments.shift();
            const newZ = (this.currentSegmentIndex + this.activeSegments - 1) * this.segmentLength;
            oldestSegment.position.z = newZ;
            
            // Note: In a full game, we would re-generate buildings or features here to make it infinite but varied.
            // For now, we just move the group.

            this.segments.push(oldestSegment);
            return newZ; // Return the new Z position so obstacles can be spawned there
        }
        return null;
    }

    reset() {
        this.currentSegmentIndex = 0;
        for(let i=0; i<this.segments.length; i++) {
            this.segments[i].position.z = (i - 1) * this.segmentLength;
        }
    }
}

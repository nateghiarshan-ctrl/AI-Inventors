import * as THREE from 'three';

export class Environment {
    constructor(scene) {
        this.scene = scene;
        this.init();
    }

    init() {
        // Advanced Lighting
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
        hemiLight.position.set(0, 200, 0);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffddaa, 1.5);
        dirLight.position.set(-50, 100, -50);
        dirLight.castShadow = true;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;
        dirLight.shadow.camera.left = -100;
        dirLight.shadow.camera.right = 100;
        dirLight.shadow.camera.near = 0.1;
        dirLight.shadow.camera.far = 300;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.bias = -0.001;
        this.scene.add(dirLight);

        // Fog for atmosphere
        this.scene.fog = new THREE.FogExp2(0x11111a, 0.012);
        this.scene.background = new THREE.Color(0x11111a);

        // Procedural Ground
        const groundGeo = new THREE.PlaneGeometry(250, 250, 64, 64);
        
        // Displace vertices to make bumpy terrain
        const posAttribute = groundGeo.attributes.position;
        for (let i = 0; i < posAttribute.count; i++) {
            const x = posAttribute.getX(i);
            const y = posAttribute.getY(i); // This is Z in world space before rotation
            
            // Simple noise using Math.sin
            const z = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 2 + Math.sin(x * 0.1) * 0.5;
            
            // Keep center flat for spawn
            const dist = Math.sqrt(x*x + y*y);
            const blend = Math.min(1, Math.max(0, (dist - 15) / 10)); // 0 at center, 1 far away
            
            posAttribute.setZ(i, z * blend);
        }
        groundGeo.computeVertexNormals();

        const groundMat = new THREE.MeshPhysicalMaterial({ 
            color: 0x1a2e12, 
            roughness: 0.9,
            metalness: 0.1,
            clearcoat: 0.1,
            clearcoatRoughness: 0.8
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        this.groundGeo = groundGeo;

        this.createScenery();
    }

    getTerrainHeight(x, z) {
        const dist = Math.sqrt(x*x + z*z);
        const blend = Math.min(1, Math.max(0, (dist - 15) / 10));
        return (Math.sin(x * 0.05) * Math.cos(-z * 0.05) * 2 + Math.sin(x * 0.1) * 0.5) * blend;
    }

    createScenery() {
        // Trees (Instanced)
        const treeCount = 150;
        const trunkGeo = new THREE.CylinderGeometry(0.5, 0.8, 4, 8);
        const trunkMat = new THREE.MeshPhysicalMaterial({ color: 0x4a3219, roughness: 1.0 });
        const leavesGeo = new THREE.ConeGeometry(2.5, 6, 8);
        const leavesMat = new THREE.MeshPhysicalMaterial({ color: 0x0f2913, roughness: 0.9 });
        
        this.trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
        this.leaves = new THREE.InstancedMesh(leavesGeo, leavesMat, treeCount);
        this.trunks.castShadow = true;
        this.trunks.receiveShadow = true;
        this.leaves.castShadow = true;
        this.leaves.receiveShadow = true;
        
        // Rocks (Instanced)
        const rockCount = 80;
        const rockGeo = new THREE.DodecahedronGeometry(1.5, 1);
        const rockMat = new THREE.MeshPhysicalMaterial({ color: 0x666666, roughness: 0.7, metalness: 0.2 });
        this.rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
        this.rocks.castShadow = true;
        this.rocks.receiveShadow = true;
        
        // Grass (Instanced)
        const grassCount = 10000;
        // A simple blade of grass (triangle)
        const grassGeo = new THREE.ConeGeometry(0.1, 1.0, 3);
        grassGeo.translate(0, 0.5, 0); // Origin at bottom
        const grassMat = new THREE.MeshPhysicalMaterial({ color: 0x2d5c1f, roughness: 1.0, side: THREE.DoubleSide });
        this.grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
        // Grass doesn't cast shadow for performance, but receives it
        this.grass.receiveShadow = true;

        const dummy = new THREE.Object3D();

        // Place Trees
        let tIdx = 0;
        for(let i=0; i<treeCount; i++) {
            let x, z;
            do {
                x = (Math.random() - 0.5) * 200;
                z = (Math.random() - 0.5) * 200;
            } while (Math.sqrt(x*x + z*z) < 25); // Clear center
            
            const y = this.getTerrainHeight(x, z);
            
            dummy.position.set(x, y + 2, z);
            dummy.rotation.set(0, Math.random()*Math.PI, 0);
            dummy.scale.set(1, 1 + Math.random()*0.5, 1);
            dummy.updateMatrix();
            this.trunks.setMatrixAt(tIdx, dummy.matrix);
            
            dummy.position.set(x, y + 5, z);
            dummy.updateMatrix();
            this.leaves.setMatrixAt(tIdx, dummy.matrix);
            
            tIdx++;
        }
        
        // Place Rocks
        for(let i=0; i<rockCount; i++) {
            const x = (Math.random() - 0.5) * 200;
            const z = (Math.random() - 0.5) * 200;
            const y = this.getTerrainHeight(x, z);
            
            const scale = 0.5 + Math.random() * 1.5;
            dummy.position.set(x, y + scale*0.5 - 0.2, z);
            dummy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            this.rocks.setMatrixAt(i, dummy.matrix);
        }
        
        // Place Grass
        for(let i=0; i<grassCount; i++) {
            const x = (Math.random() - 0.5) * 200;
            const z = (Math.random() - 0.5) * 200;
            const y = this.getTerrainHeight(x, z);
            
            dummy.position.set(x, y, z);
            dummy.rotation.set(
                (Math.random() - 0.5) * 0.2, // slight lean
                Math.random()*Math.PI*2,     // random rotation
                (Math.random() - 0.5) * 0.2  // slight lean
            );
            const scale = 0.5 + Math.random();
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            this.grass.setMatrixAt(i, dummy.matrix);
        }
        
        this.scene.add(this.trunks);
        this.scene.add(this.leaves);
        this.scene.add(this.rocks);
        this.scene.add(this.grass);

        // Invisible walls to keep player in
        const wallMat = new THREE.MeshBasicMaterial({ visible: false });
        const createWall = (w, h, d, x, y, z) => {
            const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
            wall.position.set(x, y, z);
            this.scene.add(wall);
        }
        createWall(200, 50, 5, 0, 25, -100);
        createWall(200, 50, 5, 0, 25, 100);
        createWall(5, 50, 200, -100, 25, 0);
        createWall(5, 50, 200, 100, 25, 0);
    }
}

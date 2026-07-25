import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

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
        this.crashed = false;
        this.isBraking = false;

        this.carType = parseInt(localStorage.getItem('endless_selected_car') || 0);
        this.handlingSpeed = 10;
        
        // Model (BMW-style car variations)
        this.carMeshes = [];
        this.createPlaceholderCar(this.carType);

        // Collider box
        this.collider = new THREE.Box3();
    }

    setCarType(typeId) {
        this.carType = typeId;
        
        // Remove old meshes
        this.carMeshes.forEach(mesh => {
            this.group.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) mesh.material.dispose();
        });
        this.carMeshes = [];
        this.wheels = [];
        
        // Remove old lights if they exist in carMeshes (they don't, but let's clear lights specifically)
        if (this.leftSpot) {
            this.group.remove(this.leftSpot);
            this.group.remove(this.leftSpot.target);
            this.group.remove(this.rightSpot);
            this.group.remove(this.rightSpot.target);
        }

        this.createPlaceholderCar(this.carType);
    }

    createPlaceholderCar(typeId) {
        const savedColor = localStorage.getItem('car_color') || 0x0066cc;
        this.bodyMat = new THREE.MeshStandardMaterial({ color: parseInt(savedColor), roughness: 0.2, metalness: 0.8 });
        const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.9 });
        const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1.0, roughness: 0.1 });
        const grilleMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.8 });
        
        let bodyGeo, cabinGeo, cabinY, cabinZ, spoilerGeo;
        let grilleW = 0.35, grilleH = 0.2, grilleGap = 0.08;
        let bodyW = 2, bodyH = 0.9, bodyD = 4.5;
        let cabinD = 2.4;

        if (typeId === 0) {
            // Sedan (BMW 3 Series style)
            this.maxSpeed = 150;
            this.handlingSpeed = 10;
            bodyW = 2; bodyH = 0.9; bodyD = 4.5;
            cabinD = 2.4;
            bodyGeo = new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.15);
            cabinGeo = new RoundedBoxGeometry(1.8, 0.7, cabinD, 4, 0.2);
            cabinY = 1.6;
            cabinZ = -0.2;
            grilleW = 0.35; grilleH = 0.2;
        } else if (typeId === 1) {
            // Sports Car (BMW M4 style)
            this.maxSpeed = 200;
            this.handlingSpeed = 15;
            bodyW = 2.1; bodyH = 0.8; bodyD = 4.6;
            cabinD = 2.1;
            bodyGeo = new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.2);
            cabinGeo = new RoundedBoxGeometry(1.6, 0.55, cabinD, 4, 0.25);
            cabinY = 1.35;
            cabinZ = -0.4;
            spoilerGeo = new RoundedBoxGeometry(2.0, 0.05, 0.4, 2, 0.02);
            grilleW = 0.4; grilleH = 0.25; grilleGap = 0.1;
        } else if (typeId === 2) {
            // Supercar (BMW i8 / M8 style)
            this.maxSpeed = 250;
            this.handlingSpeed = 20;
            bodyW = 2.2; bodyH = 0.65; bodyD = 4.8;
            cabinD = 1.8;
            bodyGeo = new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.25);
            cabinGeo = new RoundedBoxGeometry(1.4, 0.45, cabinD, 4, 0.2);
            cabinY = 1.1;
            cabinZ = -0.5;
            spoilerGeo = new RoundedBoxGeometry(2.2, 0.08, 0.6, 2, 0.04);
            grilleW = 0.45; grilleH = 0.15; grilleGap = 0.15;
        } else if (typeId === 3) {
            // SUV (Range Rover / BMW X5 style)
            this.maxSpeed = 130;
            this.handlingSpeed = 7;
            bodyW = 2.4; bodyH = 1.2; bodyD = 4.8;
            cabinD = 2.8;
            bodyGeo = new RoundedBoxGeometry(bodyW, bodyH, bodyD, 4, 0.18);
            cabinGeo = new RoundedBoxGeometry(2.1, 0.95, cabinD, 4, 0.2);
            cabinY = 2.0;
            cabinZ = -0.1;
            grilleW = 0.5; grilleH = 0.3; grilleGap = 0.1;
        }

        // SUV gets taller ride height
        const rideHeight = (typeId === 3) ? 0.55 : 0.3;

        // Body
        const body = new THREE.Mesh(bodyGeo, this.bodyMat);
        body.position.y = bodyH / 2 + rideHeight;
        body.castShadow = true;
        this.group.add(body);
        this.carMeshes.push(body);

        // Cabin (Tinted Glass)
        const windowMat = new THREE.MeshStandardMaterial({ 
            color: 0x050505, 
            roughness: 0.1, 
            metalness: 0.8,
            transparent: true,
            opacity: 0.7
        });
        const cabin = new THREE.Mesh(cabinGeo, windowMat);
        cabin.position.y = (typeId === 3) ? cabinY + 0.25 : cabinY;
        cabin.position.z = cabinZ;
        cabin.castShadow = true;
        this.group.add(cabin);
        this.carMeshes.push(cabin);
        
        // --- INTERIOR ---
        const dashGeo = new RoundedBoxGeometry(bodyW - 0.4, 0.4, 0.5, 2, 0.05);
        const dashMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.position.set(0, cabinY - 0.15, cabinZ + cabinD/2 - 0.25);
        this.group.add(dash);
        this.carMeshes.push(dash);

        // Steering Wheel
        const wheelCenterX = -0.4;
        const wheelCenterY = dash.position.y + 0.2;
        const wheelCenterZ = dash.position.z - 0.25;
        
        const steeringGeo = new THREE.TorusGeometry(0.18, 0.04, 8, 24);
        const steeringMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
        this.steeringWheel = new THREE.Mesh(steeringGeo, steeringMat);
        this.steeringWheel.position.set(wheelCenterX, wheelCenterY, wheelCenterZ);
        // Angle the steering wheel towards the driver (driver sits at negative Z relative to wheel)
        this.steeringWheel.rotation.x = -Math.PI / 6;
        
        // Steering Column
        const columnGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.3);
        columnGeo.rotateX(Math.PI / 2);
        const column = new THREE.Mesh(columnGeo, steeringMat);
        column.position.set(0, 0, 0.15); // relative to wheel
        this.steeringWheel.add(column);
        
        this.group.add(this.steeringWheel);
        this.carMeshes.push(this.steeringWheel);
        
        // Infotainment Screen
        const screenGeo = new RoundedBoxGeometry(0.5, 0.3, 0.05, 2, 0.01);
        const screenMat = new THREE.MeshStandardMaterial({ 
            color: 0x000000, 
            emissive: 0x0066ff, 
            emissiveIntensity: 0.8,
            roughness: 0.2 
        });
        const screen = new THREE.Mesh(screenGeo, screenMat);
        screen.position.set(0, dash.position.y + 0.25, dash.position.z - 0.1);
        screen.rotation.x = -Math.PI / 12; // tilted slightly up towards driver
        this.group.add(screen);
        this.carMeshes.push(screen);
        // --- END INTERIOR ---
        
        // Iconic BMW Kidney Grilles
        const grilleGeo = new RoundedBoxGeometry(grilleW, grilleH, 0.1, 2, 0.05);
        const frontZ = bodyD / 2;
        
        // Left Kidney
        const kidneyL = new THREE.Mesh(grilleGeo, grilleMat);
        kidneyL.position.set(-grilleW/2 - grilleGap/2, body.position.y, frontZ);
        this.group.add(kidneyL);
        this.carMeshes.push(kidneyL);
        // Right Kidney
        const kidneyR = new THREE.Mesh(grilleGeo, grilleMat);
        kidneyR.position.set(grilleW/2 + grilleGap/2, body.position.y, frontZ);
        this.group.add(kidneyR);
        this.carMeshes.push(kidneyR);

        // Spoiler
        if (spoilerGeo) {
            const spoilerMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
            const spoiler = new THREE.Mesh(spoilerGeo, spoilerMat);
            spoiler.position.y = body.position.y + bodyH / 2 + 0.2;
            spoiler.position.z = -bodyD / 2 + 0.3;
            spoiler.castShadow = true;
            this.group.add(spoiler);
            this.carMeshes.push(spoiler);
            
            // Struts
            const strutGeo = new THREE.BoxGeometry(0.1, 0.2, 0.1);
            const strutL = new THREE.Mesh(strutGeo, spoilerMat);
            strutL.position.set(-0.8, spoiler.position.y - 0.1, spoiler.position.z);
            this.group.add(strutL);
            this.carMeshes.push(strutL);
            const strutR = new THREE.Mesh(strutGeo, spoilerMat);
            strutR.position.set(0.8, spoiler.position.y - 0.1, spoiler.position.z);
            this.group.add(strutR);
            this.carMeshes.push(strutR);
        }
        
        // Wheels — SUV gets larger wheels and higher mounting
        const wheelRadius = (typeId === 3) ? 0.52 : 0.4;
        const wheelWidth  = (typeId === 3) ? 0.38 : 0.3;
        const wheelY      = (typeId === 3) ? wheelRadius : 0.4;

        // ── Shared materials ────────────────────────────────────────────────
        const tyreMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95, metalness: 0.0 });
        const rimFaceMat  = new THREE.MeshStandardMaterial({ color: 0xd0d4d8, metalness: 0.95, roughness: 0.08 });
        const rimLipMat   = new THREE.MeshStandardMaterial({ color: 0xe8eaec, metalness: 1.0,  roughness: 0.05 });
        const brakeMat    = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.7,  metalness: 0.2 });
        const hubMat      = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9,  roughness: 0.15 });

        // ── Dimensions ──────────────────────────────────────────────────────
        const hw = bodyW / 2;
        const hl = bodyD / 2 - 0.8;
        const rimR     = wheelRadius * 0.72;   // outer rim radius
        const spokeR   = wheelRadius * 0.62;   // spoke reaches to here
        const hubR     = wheelRadius * 0.14;   // centre hub cap
        const lipW     = wheelWidth * 0.10;    // outer chrome lip width
        const faceOffX = wheelWidth * 0.5 - lipW * 0.5; // face sits just inside outer edge

        this.wheels = [];
        // Fitment fix: shift pivot inward by half wheel-width so outer tyre face
        // is exactly flush with the body edge (hw from centre).
        const fitX = hw - wheelWidth * 0.5;
        const wheelPositions = [
            [-fitX, wheelY,  hl],
            [ fitX, wheelY,  hl],
            [-fitX, wheelY, -hl],
            [ fitX, wheelY, -hl]
        ];

        wheelPositions.forEach((pos, i) => {
            const side = (i % 2 === 0) ? -1 : 1; // left wheels: -1, right: +1

            // ── Pivot group (spins for rolling) ─────────────────────────────
            const wheelPivot = new THREE.Group();
            wheelPivot.position.set(...pos);
            this.group.add(wheelPivot);
            this.wheels.push(wheelPivot);
            this.carMeshes.push(wheelPivot);

            // ── 1. Rubber tyre ───────────────────────────────────────────────
            const tyreGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 32);
            tyreGeo.rotateZ(Math.PI / 2);
            const tyre = new THREE.Mesh(tyreGeo, tyreMat);
            tyre.castShadow = true;
            wheelPivot.add(tyre);

            // ── 2. Outer chrome lip ring ─────────────────────────────────────
            const lipGeo = new THREE.CylinderGeometry(wheelRadius * 0.97, wheelRadius * 0.97, lipW, 32);
            lipGeo.rotateZ(Math.PI / 2);
            const lip = new THREE.Mesh(lipGeo, rimLipMat);
            lip.position.x = side * faceOffX; // sits at the outermost face
            wheelPivot.add(lip);

            // ── 3. Recessed brake disc (dark inner barrel) ───────────────────
            const discR   = rimR * 0.95;
            const discDepth = wheelWidth * 0.55;
            const discGeo = new THREE.CylinderGeometry(discR, discR, discDepth, 28);
            discGeo.rotateZ(Math.PI / 2);
            const disc = new THREE.Mesh(discGeo, brakeMat);
            disc.position.x = side * (faceOffX - discDepth * 0.1); // slightly recessed
            wheelPivot.add(disc);

            // ── 4. Five tapered spokes ───────────────────────────────────────
            const numSpokes = 5;
            for (let s = 0; s < numSpokes; s++) {
                const angle = (s / numSpokes) * Math.PI * 2;

                // Each spoke is a trapezoid shape: wider near hub, narrower near rim
                const spokeLen = spokeR - hubR;
                const spokeGeo = new THREE.BoxGeometry(
                    wheelWidth * 0.28,   // thickness along axle (depth into wheel face)
                    spokeLen,            // length (radially outward)
                    wheelWidth * 0.18    // width (tangential) — narrow for sporty look
                );
                // Taper: scale Z at the tip narrower — achieved by rotating a wider box
                const spoke = new THREE.Mesh(spokeGeo, rimFaceMat);
                // Offset so spoke runs from hubR outward to spokeR
                spoke.position.y = hubR + spokeLen * 0.5;
                spoke.position.x = side * faceOffX;

                // Wrapper so we can rotate around the axle (X axis at pivot origin)
                const spokeWrapper = new THREE.Group();
                spokeWrapper.rotation.x = angle;
                spokeWrapper.add(spoke);
                wheelPivot.add(spokeWrapper);
            }

            // ── 5. Centre hub cap ────────────────────────────────────────────
            const hubGeo = new THREE.CylinderGeometry(hubR, hubR, wheelWidth * 0.35, 16);
            hubGeo.rotateZ(Math.PI / 2);
            const hub = new THREE.Mesh(hubGeo, hubMat);
            hub.position.x = side * faceOffX;
            wheelPivot.add(hub);

            // ── 6. Hub centre dot (BMW-style roundel placeholder) ────────────
            const dotGeo = new THREE.CylinderGeometry(hubR * 0.45, hubR * 0.45, wheelWidth * 0.38, 12);
            dotGeo.rotateZ(Math.PI / 2);
            const dot = new THREE.Mesh(dotGeo, rimLipMat);
            dot.position.x = side * faceOffX;
            wheelPivot.add(dot);
        });

        // Headlights (Sleek LED look)
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const hlGeo = new RoundedBoxGeometry(0.5, 0.1, 0.1, 2, 0.02);
        
        const hlL = new THREE.Mesh(hlGeo, lightMat);
        hlL.position.set(-hw + 0.3, body.position.y + 0.15, frontZ);
        // Angle the headlights slightly to look aggressive
        hlL.rotation.z = -0.1;
        this.group.add(hlL);
        this.carMeshes.push(hlL);
        
        const hlR = new THREE.Mesh(hlGeo, lightMat);
        hlR.position.set(hw - 0.3, body.position.y + 0.15, frontZ);
        hlR.rotation.z = 0.1;
        this.group.add(hlR);
        this.carMeshes.push(hlR);

        // Spotlights
        this.leftSpot = new THREE.SpotLight(0xffffff, 0, 50, Math.PI/4, 0.5, 1);
        this.leftSpot.position.set(-hw + 0.3, body.position.y + 0.15, frontZ + 0.05);
        this.leftSpot.target.position.set(-hw + 0.3, 0, 10);
        this.leftSpot.castShadow = true;
        this.group.add(this.leftSpot);
        this.group.add(this.leftSpot.target);

        this.rightSpot = new THREE.SpotLight(0xffffff, 0, 50, Math.PI/4, 0.5, 1);
        this.rightSpot.position.set(hw - 0.3, body.position.y + 0.15, frontZ + 0.05);
        this.rightSpot.target.position.set(hw - 0.3, 0, 10);
        this.rightSpot.castShadow = true;
        this.group.add(this.rightSpot);
        this.group.add(this.rightSpot.target);
        
        // Taillights (L-Shape Modern BMW style)
        this.tailMat = new THREE.MeshBasicMaterial({ color: 0x550000 });
        const backZ = -bodyD / 2;
        
        const tailGeoH = new RoundedBoxGeometry(0.4, 0.08, 0.1, 2, 0.02);
        const tlL_H = new THREE.Mesh(tailGeoH, this.tailMat);
        tlL_H.position.set(-hw + 0.3, body.position.y + 0.2, backZ);
        this.group.add(tlL_H);
        this.carMeshes.push(tlL_H);
        
        const tlR_H = new THREE.Mesh(tailGeoH, this.tailMat);
        tlR_H.position.set(hw - 0.3, body.position.y + 0.2, backZ);
        this.group.add(tlR_H);
        this.carMeshes.push(tlR_H);

        // Indicators
        this.indicatorMatOff = new THREE.MeshBasicMaterial({ color: 0x331100 });
        this.indicatorMatOn = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        
        const indGeo = new RoundedBoxGeometry(0.25, 0.08, 0.1, 2, 0.02);
        this.indL = new THREE.Mesh(indGeo, this.indicatorMatOff);
        this.indL.position.set(-hw + 0.15, body.position.y + 0.1, backZ);
        this.group.add(this.indL);
        this.carMeshes.push(this.indL);

        this.indR = new THREE.Mesh(indGeo, this.indicatorMatOff);
        this.indR.position.set(hw - 0.15, body.position.y + 0.1, backZ);
        this.group.add(this.indR);
        this.carMeshes.push(this.indR);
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
        this.group.position.x += (this.targetX - this.group.position.x) * this.handlingSpeed * dt;
        
        // Tilt car during lane change
        const tiltTarget = (this.targetX - this.group.position.x) * -0.05;
        this.group.rotation.z += (tiltTarget - this.group.rotation.z) * this.handlingSpeed * dt;
        
        // Rotation on Y for turning feel
        const turnTarget = (this.targetX - this.group.position.x) * -0.1;
        this.group.rotation.y += (turnTarget - this.group.rotation.y) * this.handlingSpeed * dt;
        
        // Rotate interior steering wheel
        if (this.steeringWheel) {
            // The steering wheel rotates around its Z-axis (local to the torus) based on the turn amount
            // Since turnTarget goes from positive to negative, we map it to steering wheel rotation
            // A max turnTarget might be ~0.35. We want the wheel to turn up to 90 degrees (Math.PI/2)
            const wheelTurnTarget = (this.targetX - this.group.position.x) * 0.5;
            this.steeringWheel.rotation.z += (wheelTurnTarget - this.steeringWheel.rotation.z) * this.handlingSpeed * dt;
        }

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

        this.isBraking = input.isBraking();
        // Forward movement (Manual Acceleration)
        if (input.isAccelerating()) {
            this.speed += (this.acceleration * 2) * dt;
        } else if (this.isBraking) {
            this.speed -= (this.acceleration * 4) * dt;
        } else {
            // Coasting
            this.speed -= (this.acceleration * 0.5) * dt;
        }
        
        // Clamp speed
        this.speed = Math.max(0, Math.min(this.speed, this.maxSpeed));
        
        this.group.position.z += this.speed * dt;
        
        // Rotate wheel pivot groups based on speed
        // The pivot groups are plain Groups (no geometry rotation), so rotation.x spins around the axle
        const wheelRotSpeed = (this.speed / (this.carType === 3 ? 0.52 : 0.4)) * dt;
        this.wheels.forEach(wheel => {
            wheel.rotation.x -= wheelRotSpeed;
        });

        // Update collider
        this.collider.setFromObject(this.group);
        // Slightly shrink collider to make it more forgiving
        this.collider.expandByScalar(-0.2); 
    }

    updateIndicators(time) {
        if (!this.indL || !this.indR) return;

        let leftOn = false;
        let rightOn = false;

        const flash = (Math.floor(time / 400) % 2 === 0);

        if (this.crashed) {
            leftOn = flash;
            rightOn = flash;
        } else {
            // Turning left or right
            const turnDist = this.targetX - this.group.position.x;
            if (turnDist < -0.1) {
                leftOn = flash;
            } else if (turnDist > 0.1) {
                rightOn = flash;
            }
        }

        this.indL.material = leftOn ? this.indicatorMatOn : this.indicatorMatOff;
        this.indR.material = rightOn ? this.indicatorMatOn : this.indicatorMatOff;
        
        if (this.tailMat) {
            if (this.isBraking) {
                this.tailMat.color.setHex(0xff0000); // Bright red
            } else {
                this.tailMat.color.setHex(0x550000); // Dark red
            }
        }
    }

    reset() {
        this.currentLane = 1;
        this.targetX = this.lanes[this.currentLane];
        this.group.position.set(this.targetX, 0, 0);
        this.group.rotation.set(0,0,0);
        this.speed = 40;
        this.velocity.set(0,0,0);
        this.isJumping = false;
        this.crashed = false;
        this.isBraking = false;
    }
}

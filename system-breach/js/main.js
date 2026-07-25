import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- Global State ---
const gameState = {
    accessLevel: 0,
    isPlaying: false
};

// --- Setup Three.js ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020205); // Very dark blue/black
scene.fog = new THREE.FogExp2(0x020205, 0.05);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.6, 0); // Player height

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
// We would add post-processing (bloom/glitch) here later if needed,
// but for vanilla starting point, standard renderer is fine.
document.body.appendChild(renderer.domElement);

// --- Controls ---
const controls = new PointerLockControls(camera, document.body);

// --- Interaction (Raycaster) ---
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0); // Center of screen
const interactables = [];
let currentInteractable = null;

// --- UI Elements ---
const startScreen = document.getElementById('start-screen');
const gameUi = document.getElementById('game-ui');
const bootText = document.getElementById('boot-text');
const startBtn = document.getElementById('start-btn');
const interactionPrompt = document.getElementById('interaction-prompt');
const crosshair = document.getElementById('crosshair');

// Terminal UI
const terminalScreen = document.getElementById('terminal-screen');
const terminalContent = document.getElementById('terminal-content');
const terminalCloseBtn = document.getElementById('terminal-close-btn');

// --- Boot Sequence ---
const bootLines = [
    "SYSTEM BOOTING...",
    "UNKNOWN USER DETECTED",
    "CONSCIOUSNESS SIGNATURE FOUND",
    "ERROR: USER LOCATION INVALID",
    "CURRENT LOCATION: SYSTEM://INTERNAL",
    "EXIT ACCESS: DENIED",
    "",
    "YOU ARE INSIDE THE SYSTEM.",
    "THERE IS NO LOGOUT.",
    "FIND ANOTHER WAY OUT."
];

async function playBootSequence() {
    bootText.textContent = "";
    for (let line of bootLines) {
        bootText.textContent += line + "\n";
        await new Promise(r => setTimeout(r, 400 + Math.random() * 400));
    }
    startBtn.style.display = 'inline-block';
}

startBtn.addEventListener('click', () => {
    controls.lock();
});

controls.addEventListener('lock', () => {
    startScreen.classList.remove('active');
    gameUi.classList.add('active');
    gameState.isPlaying = true;
});

controls.addEventListener('unlock', () => {
    if (gameState.isPlaying) {
        // Pause menu could go here
    }
});

// --- Movement Setup ---
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const moveState = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

document.addEventListener('keydown', (e) => {
    switch (e.code) {
        case 'KeyW': moveState.forward = true; break;
        case 'KeyA': moveState.left = true; break;
        case 'KeyS': moveState.backward = true; break;
        case 'KeyD': moveState.right = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'KeyW': moveState.forward = false; break;
        case 'KeyA': moveState.left = false; break;
        case 'KeyS': moveState.backward = false; break;
        case 'KeyD': moveState.right = false; break;
    }
});

// Interaction key
document.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && currentInteractable && controls.isLocked) {
        handleInteraction(currentInteractable);
    }
    
    if (e.code === 'Escape' && gameState.isPlaying && !controls.isLocked) {
        closeTerminal();
    }
});

function openTerminal(data) {
    controls.unlock();
    terminalScreen.classList.add('active');
    
    let contentHtml = `<h3>${data.title}</h3><br>`;
    data.files.forEach(file => {
        contentHtml += `<div style="cursor:pointer; color:var(--primary-color); margin-bottom:10px;" onclick="document.getElementById('file-viewer').innerHTML = '${file.content.replace(/\n/g, '<br>')} '">> ${file.name}</div>`;
    });
    contentHtml += `<br><div id="file-viewer" style="border-top:1px solid var(--primary-color); padding-top:10px; margin-top:10px;">Select a file to read.</div>`;
    
    terminalContent.innerHTML = contentHtml;
}

function closeTerminal() {
    terminalScreen.classList.remove('active');
    controls.lock(); // Return to game
}

terminalCloseBtn.addEventListener('click', closeTerminal);

// --- Basic Level Geometry ---
// Floor
const gridHelper = new THREE.GridHelper(50, 50, 0x00ffcc, 0x003333);
scene.add(gridHelper);

// --- Level Geometry ---
function createLevels() {
    const wallMaterial = new THREE.MeshBasicMaterial({ color: 0x002222, wireframe: true });
    
    // Level 1: Start Room (z: -10 to 10)
    const wallGeo1 = new THREE.BoxGeometry(20, 5, 1);
    const wall1 = new THREE.Mesh(wallGeo1, wallMaterial);
    wall1.position.set(0, 2.5, -10);
    scene.add(wall1);
    
    // Front wall of Room 1 has a gap for the door
    const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 1), wallMaterial);
    frontWallLeft.position.set(-6, 2.5, 10);
    scene.add(frontWallLeft);
    const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 1), wallMaterial);
    frontWallRight.position.set(6, 2.5, 10);
    scene.add(frontWallRight);
    
    const wall3 = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 20), wallMaterial);
    wall3.position.set(-10, 2.5, 0);
    scene.add(wall3);
    
    const wall4 = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 20), wallMaterial);
    wall4.position.set(10, 2.5, 0);
    scene.add(wall4);
    
    // Terminal 1
    const termGeo = new THREE.BoxGeometry(1, 1, 1);
    const termMat = new THREE.MeshBasicMaterial({ color: 0x0055ff, wireframe: true });
    const terminal = new THREE.Mesh(termGeo, termMat);
    terminal.position.set(0, 1.5, -9);
    terminal.userData = {
        type: 'terminal', title: 'USER_DIRECTORY',
        files: [
            { name: 'USER_01.txt', content: 'Entry 1: System corrupted.' },
            { name: 'ACCESS.log', content: 'Access denied on Level 1 door.' },
            { name: 'clue.tmp', content: 'Four processes started.\\nOnly one survived.\\nRemember the order:\\nCPU -> RAM -> GPU -> STORAGE' }
        ]
    };
    scene.add(terminal); interactables.push(terminal);
    
    // Puzzle Switches
    const switchGeo = new THREE.BoxGeometry(0.5, 0.5, 0.2);
    const switchMat = new THREE.MeshBasicMaterial({ color: 0xff3333, wireframe: true });
    const switchNames = ['CPU', 'RAM', 'GPU', 'STORAGE'];
    const positions = [{x: -9.8, z: -5}, {x: -9.8, z: -2}, {x: -9.8, z: 1}, {x: -9.8, z: 4}];
    
    switchNames.forEach((name, idx) => {
        const sw = new THREE.Mesh(switchGeo, switchMat.clone());
        sw.position.set(positions[idx].x, 2, positions[idx].z);
        sw.userData = { type: 'switch', id: name, active: false };
        scene.add(sw); interactables.push(sw);
    });
    
    // Door 1
    const doorGeo = new THREE.BoxGeometry(4, 4, 1);
    const doorMat = new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.5 });
    const door1 = new THREE.Mesh(doorGeo, doorMat);
    door1.position.set(0, 2, 9.5); 
    door1.userData = { type: 'door', reqAccess: 1, open: false };
    scene.add(door1); interactables.push(door1);
    
    // ----------------------------------------------------
    // Level 2: Memory Sector (z: 10 to 40)
    // ----------------------------------------------------
    const memWallMat = new THREE.MeshBasicMaterial({ color: 0x004400, wireframe: true });
    
    // Corridor to Level 2
    const c1Left = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 10), memWallMat);
    c1Left.position.set(-2.5, 2.5, 15); scene.add(c1Left);
    const c1Right = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 10), memWallMat);
    c1Right.position.set(2.5, 2.5, 15); scene.add(c1Right);
    
    // Room 2 Walls
    const r2Back = new THREE.Mesh(new THREE.BoxGeometry(20, 5, 1), memWallMat);
    r2Back.position.set(0, 2.5, 20); scene.add(r2Back); // back gap
    
    const r2FrontL = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 1), memWallMat);
    r2FrontL.position.set(-6, 2.5, 40); scene.add(r2FrontL);
    const r2FrontR = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 1), memWallMat);
    r2FrontR.position.set(6, 2.5, 40); scene.add(r2FrontR);
    
    const r2Left = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 20), memWallMat);
    r2Left.position.set(-10, 2.5, 30); scene.add(r2Left);
    const r2Right = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 20), memWallMat);
    r2Right.position.set(10, 2.5, 30); scene.add(r2Right);
    
    // Memory Puzzle Screens (Left wall in Room 2)
    const screenGeo = new THREE.BoxGeometry(0.2, 2, 2);
    const screenBaseMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    window.memoryScreens = [];
    
    for(let i=0; i<4; i++) {
        const screen = new THREE.Mesh(screenGeo, screenBaseMat.clone());
        screen.position.set(-9.8, 2.5, 24 + i*3);
        screen.userData = { type: 'memory_screen', id: i };
        scene.add(screen); interactables.push(screen);
        memoryScreens.push(screen);
    }
    
    // Memory Start Button
    const startGeo = new THREE.BoxGeometry(1, 1, 1);
    const startBtnMat = new THREE.MeshBasicMaterial({ color: 0x00aa00, wireframe: true });
    const memStart = new THREE.Mesh(startGeo, startBtnMat);
    memStart.position.set(0, 1.5, 25);
    memStart.userData = { type: 'memory_start' };
    scene.add(memStart); interactables.push(memStart);
    
    // Door 2
    const door2 = new THREE.Mesh(doorGeo, doorMat.clone());
    door2.position.set(0, 2, 39.5); 
    door2.userData = { type: 'door', reqAccess: 2, open: false };
    scene.add(door2); interactables.push(door2);

    // ----------------------------------------------------
    // Level 3: Security Firewall (z: 40 to 80)
    // ----------------------------------------------------
    const fwWallMat = new THREE.MeshBasicMaterial({ color: 0x440000, wireframe: true });
    
    // Corridor to Level 3
    const c2Left = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 10), fwWallMat);
    c2Left.position.set(-2.5, 2.5, 45); scene.add(c2Left);
    const c2Right = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 10), fwWallMat);
    c2Right.position.set(2.5, 2.5, 45); scene.add(c2Right);
    
    // Room 3 Walls
    const r3Back = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 1), fwWallMat);
    r3Back.position.set(0, 2.5, 50); scene.add(r3Back); // back gap
    
    const r3Front = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 1), fwWallMat);
    r3Front.position.set(0, 2.5, 80); scene.add(r3Front);
    
    const r3Left = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 30), fwWallMat);
    r3Left.position.set(-15, 2.5, 65); scene.add(r3Left);
    const r3Right = new THREE.Mesh(new THREE.BoxGeometry(1, 5, 30), fwWallMat);
    r3Right.position.set(15, 2.5, 65); scene.add(r3Right);
    
    // Firewall Nodes
    const nodeNames = ['A', 'B', 'C'];
    const nodePos = [{x: -12, z: 60}, {x: 12, z: 65}, {x: -12, z: 75}];
    nodeNames.forEach((name, idx) => {
        const node = new THREE.Mesh(termGeo, termMat.clone());
        node.material.color.setHex(0xff0000); // Red terminals
        node.position.set(nodePos[idx].x, 1.5, nodePos[idx].z);
        node.userData = { type: 'fw_node', id: name, active: true };
        scene.add(node); interactables.push(node);
    });
    
    // Security Scanners
    window.scanners = [];
    const scanGeo = new THREE.CylinderGeometry(2, 2, 0.1, 16);
    const scanMat = new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.3 });
    for(let i=0; i<3; i++) {
        let scanner = new THREE.Mesh(scanGeo, scanMat);
        scanner.position.set(i%2===0 ? -5 : 5, 0.1, 58 + (i*8));
        scanner.userData = { speed: 10 + (i*2), dir: i%2===0 ? 1 : -1, bounds: [-12, 12] };
        scene.add(scanner);
        window.scanners.push(scanner);
    }
    
    // Clue Terminal for Level 3
    const fwTerm = new THREE.Mesh(termGeo, termMat.clone());
    fwTerm.position.set(0, 1.5, 52);
    fwTerm.userData = {
        type: 'terminal', title: 'FIREWALL_CONTROL',
        files: [
            { name: 'SECURITY.log', content: 'FIREWALL NODE A: ACTIVE\\nFIREWALL NODE B: ACTIVE\\nFIREWALL NODE C: ACTIVE\\n\\nEMERGENCY SHUTDOWN REQUIRES:\\nNODE C -> NODE A -> NODE B' }
        ]
    };
    scene.add(fwTerm); interactables.push(fwTerm);
    
    // Door 3
    const door3 = new THREE.Mesh(doorGeo, doorMat.clone());
    door3.position.set(0, 2, 79.5); 
    door3.userData = { type: 'door', reqAccess: 3, open: false };
    scene.add(door3); interactables.push(door3);
}
createLevels();

// --- Puzzle Logic ---
const requiredOrder = ['CPU', 'RAM', 'GPU', 'STORAGE'];
let currentOrder = [];

function handleInteraction(obj) {
    if (obj.userData.type === 'terminal') {
        openTerminal(obj.userData);
    } else if (obj.userData.type === 'switch') {
        if (!obj.userData.active) {
            obj.userData.active = true;
            obj.material.color.setHex(0x00ffcc); // Turn green
            currentOrder.push(obj.userData.id);
            checkPuzzle();
        }
    } else if (obj.userData.type === 'door') {
        if (gameState.accessLevel >= obj.userData.reqAccess) {
            if(!obj.userData.open) {
                obj.position.y += 5; // Open door (move up)
                obj.userData.open = true;
                document.getElementById('objective-text').innerText = "DOOR OPENED";
            }
        } else {
            document.getElementById('objective-text').innerText = `REQUIRES ACCESS LEVEL ${obj.userData.reqAccess}`;
            setTimeout(() => { document.getElementById('objective-text').innerText = ""; }, 2000);
        }
    } else if (obj.userData.type === 'memory_start') {
        playMemorySequence();
    } else if (obj.userData.type === 'memory_screen') {
        handleMemoryInput(obj.userData.id);
    } else if (obj.userData.type === 'fw_node') {
        handleFwNode(obj.userData.id, obj);
    }
}

function checkPuzzle() {
    let correct = true;
    for (let i = 0; i < currentOrder.length; i++) {
        if (currentOrder[i] !== requiredOrder[i]) {
            correct = false;
            break;
        }
    }
    
    if (!correct) {
        // Reset puzzle
        currentOrder = [];
        interactables.filter(i => i.userData.type === 'switch').forEach(sw => {
            sw.userData.active = false;
            sw.material.color.setHex(0xff3333);
        });
        document.getElementById('objective-text').innerText = "SEQUENCE FAILED";
        setTimeout(() => { document.getElementById('objective-text').innerText = ""; }, 2000);
    } else if (currentOrder.length === requiredOrder.length) {
        // Puzzle solved
        gameState.accessLevel = Math.max(gameState.accessLevel, 1);
        document.getElementById('access-value').innerText = gameState.accessLevel;
        document.getElementById('objective-text').innerText = "ACCESS LEVEL 1 ACQUIRED";
    }
}

// --- Level 2: Memory Puzzle ---
let memSequence = [];
let playerMemInput = [];
let memPlaying = false;

async function playMemorySequence() {
    memPlaying = true;
    memSequence = [];
    playerMemInput = [];
    document.getElementById('objective-text').innerText = "MEMORIZE SEQUENCE";
    
    for(let i=0; i<5; i++) memSequence.push(Math.floor(Math.random() * 4));
    
    for(let i=0; i<memSequence.length; i++) {
        await new Promise(r => setTimeout(r, 600));
        let screen = window.memoryScreens[memSequence[i]];
        screen.material.color.setHex(0x00ff00);
        await new Promise(r => setTimeout(r, 400));
        screen.material.color.setHex(0x111111);
    }
    document.getElementById('objective-text').innerText = "ENTER SEQUENCE";
    memPlaying = false;
}

function handleMemoryInput(id) {
    if(memPlaying || memSequence.length === 0) return;
    
    playerMemInput.push(id);
    let screen = window.memoryScreens[id];
    let currentIdx = playerMemInput.length - 1;
    
    if(playerMemInput[currentIdx] !== memSequence[currentIdx]) {
        screen.material.color.setHex(0xff0000);
        setTimeout(() => screen.material.color.setHex(0x111111), 500);
        document.getElementById('objective-text').innerText = "SEQUENCE FAILED";
        memSequence = [];
    } else {
        screen.material.color.setHex(0x00ff00);
        setTimeout(() => screen.material.color.setHex(0x111111), 300);
        if(playerMemInput.length === memSequence.length) {
            document.getElementById('objective-text').innerText = "MEMORY SECTOR OVERRIDDEN";
            gameState.accessLevel = Math.max(gameState.accessLevel, 2);
            document.getElementById('access-value').innerText = gameState.accessLevel;
            memSequence = [];
        }
    }
}

// --- Level 3: Firewall Nodes ---
const fwRequired = ['C', 'A', 'B'];
let fwCurrent = [];

function handleFwNode(id, obj) {
    if(!obj.userData.active) return;
    
    fwCurrent.push(id);
    obj.userData.active = false;
    obj.material.color.setHex(0x00ff00);
    
    let currentIdx = fwCurrent.length - 1;
    if(fwCurrent[currentIdx] !== fwRequired[currentIdx]) {
        document.getElementById('objective-text').innerText = "FIREWALL SHUTDOWN FAILED";
        fwCurrent = [];
        interactables.filter(i => i.userData.type === 'fw_node').forEach(node => {
            node.userData.active = true;
            node.material.color.setHex(0xff0000);
        });
    } else {
        if(fwCurrent.length === fwRequired.length) {
            document.getElementById('objective-text').innerText = "FIREWALL BREACHED";
            gameState.accessLevel = Math.max(gameState.accessLevel, 3);
            document.getElementById('access-value').innerText = gameState.accessLevel;
            window.scanners.forEach(scan => scan.visible = false); // disable scanners
        }
    }
}

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0x00ffcc, 1, 20);
pointLight.position.set(0, 4, 0);
scene.add(pointLight);

// --- Window Resize ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Game Loop ---
let prevTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000;

    if (controls.isLocked === true) {
        // Movement Logic
        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        direction.z = Number(moveState.forward) - Number(moveState.backward);
        direction.x = Number(moveState.right) - Number(moveState.left);
        direction.normalize();

        const speed = 20.0;
        if (moveState.forward || moveState.backward) velocity.z -= direction.z * speed * delta;
        if (moveState.left || moveState.right) velocity.x -= direction.x * speed * delta;

        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);
        
        // Bounds checking
        let pX = camera.position.x;
        let pZ = camera.position.z;
        
        // AABB Collision definitions
        const bounds = [
            // Room 1
            { xMin: -9, xMax: 9, zMin: -9, zMax: 9.5 },
            // Corridor 1
            { xMin: -2, xMax: 2, zMin: 9.5, zMax: 20 },
            // Room 2
            { xMin: -9, xMax: 9, zMin: 20, zMax: 39.5 },
            // Corridor 2
            { xMin: -2, xMax: 2, zMin: 39.5, zMax: 50 },
            // Room 3
            { xMin: -14, xMax: 14, zMin: 50, zMax: 79.5 }
        ];
        
        let inBounds = false;
        for (let b of bounds) {
            if (pX >= b.xMin && pX <= b.xMax && pZ >= b.zMin && pZ <= b.zMax) {
                inBounds = true;
                break;
            }
        }
        
        if (!inBounds) {
            // Undo movement if out of bounds (simple collision)
            controls.moveRight(velocity.x * delta);
            controls.moveForward(velocity.z * delta);
        }
        
        // Raycast for interactions
        raycaster.setFromCamera(center, camera);
        const intersects = raycaster.intersectObjects(interactables);
        
        if (intersects.length > 0 && intersects[0].distance < 3) {
            if (currentInteractable !== intersects[0].object) {
                currentInteractable = intersects[0].object;
                interactionPrompt.style.display = 'block';
                crosshair.classList.add('active');
            }
        } else {
            if (currentInteractable !== null) {
                currentInteractable = null;
                interactionPrompt.style.display = 'none';
                crosshair.classList.remove('active');
            }
        }
        
        // Stealth Scanners Logic (Level 3)
        if(gameState.accessLevel < 3) {
            window.scanners.forEach(scan => {
                if(!scan.visible) return;
                
                scan.position.x += scan.userData.speed * scan.userData.dir * delta;
                if (scan.position.x > scan.userData.bounds[1] || scan.position.x < scan.userData.bounds[0]) {
                    scan.userData.dir *= -1;
                }
                
                // Collision with player (distance check)
                let dx = scan.position.x - camera.position.x;
                let dz = scan.position.z - camera.position.z;
                if(Math.sqrt(dx*dx + dz*dz) < 2.5) { // detection radius
                    // Detected! Teleport back to Level 3 start
                    camera.position.set(0, 1.6, 48);
                    document.getElementById('objective-text').innerText = "DETECTED BY SECURITY";
                    setTimeout(() => {
                        if(document.getElementById('objective-text').innerText === "DETECTED BY SECURITY") {
                            document.getElementById('objective-text').innerText = "";
                        }
                    }, 2000);
                }
            });
        }
    }

    prevTime = time;
    renderer.render(scene, camera);
}

// Start sequence
playBootSequence();
animate();

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { InputManager } from './Input.js';
import { Player } from './Player.js';
import { RoadManager } from './Road.js';
import { ObstacleManager } from './ObstacleManager.js';

class Game {
    constructor() {
        this.gameState = 'menu'; // menu, playing, gameover
        this.cameraMode = 'chase'; // chase, firstperson
        
        // Stats
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.multiplier = 1;
        this.bestScore = localStorage.getItem('endless_best_score') || 0;

        // Cars data
        this.cars = [
            { name: "Sedan",      cost: 0,    speedPct: 50,  handlingPct: 40 },
            { name: "Sports Car", cost: 500,  speedPct: 75,  handlingPct: 65 },
            { name: "Supercar",   cost: 1500, speedPct: 100, handlingPct: 90 },
            { name: "SUV",        cost: 800,  speedPct: 45,  handlingPct: 30 }
        ];
        this.unlockedCars = JSON.parse(localStorage.getItem('endless_unlocked_cars') || '[0]');
        this.selectedCarIndex = parseInt(localStorage.getItem('endless_selected_car') || 0);
        this.viewedCarIndex = this.selectedCarIndex;

        this.ui = {
            mainMenu: document.getElementById('main-menu'),
            hud: document.getElementById('hud'),
            gameOver: document.getElementById('game-over'),
            btnPlay: document.getElementById('btn-play'),
            btnRetry: document.getElementById('btn-retry'),
            btnMenu: document.getElementById('btn-menu'),
            score: document.getElementById('score'),
            coins: document.getElementById('coins'),
            multiplier: document.getElementById('multiplier'),
            speedValue: document.getElementById('speed-value'),
            finalDistance: document.getElementById('final-distance'),
            finalCoins: document.getElementById('final-coins'),
            finalScore: document.getElementById('final-score'),
            newBestScore: document.getElementById('new-best-score'),
            bestScoreDisplay: document.getElementById('best-score-display'),
            totalCoinsDisplay: document.getElementById('total-coins-display'),
            carName: document.getElementById('car-name'),
            statSpeed: document.getElementById('stat-speed'),
            statHandling: document.getElementById('stat-handling'),
            btnPrevCar: document.getElementById('prev-car'),
            btnNextCar: document.getElementById('next-car'),
            btnBuy: document.getElementById('btn-buy'),
            ownedBadge: document.getElementById('owned-badge'),
            bgMusic: document.getElementById('bg-music')
        };
        
        if (this.ui.bgMusic) {
            this.ui.bgMusic.volume = 0.4;
        }

        this.ui.bestScoreDisplay.textContent = this.bestScore;
        this.ui.totalCoinsDisplay.textContent = localStorage.getItem('endless_total_coins') || 0;

        this.initThreeJS();
        this.initGameObjects();
        this.bindEvents();
        
        this.clock = new THREE.Clock();
        this.animate();
    }

    initThreeJS() {
        this.container = document.getElementById('game-container');
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.FogExp2(0x050505, 0.015);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffddaa, 0.8);
        dirLight.position.set(100, 200, -50);
        dirLight.castShadow = true;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;
        dirLight.shadow.camera.left = -100;
        dirLight.shadow.camera.right = 100;
        dirLight.shadow.camera.near = 0.1;
        dirLight.shadow.camera.far = 500;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        this.scene.add(dirLight);
        
        // Setup OrbitControls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxDistance = 50;
        this.controls.minDistance = 2;

        window.addEventListener('resize', () => this.onWindowResize());
    }

    initGameObjects() {
        this.input = new InputManager();
        this.player = new Player(this.scene);
        this.roadManager = new RoadManager(this.scene);
        this.obstacleManager = new ObstacleManager(this.scene);
        
        // Initial setup for camera menu view
        this.updateCamera(0, true);
        this.updateShopUI();
    }

    bindEvents() {
        this.ui.btnPlay.addEventListener('click', () => this.startGame());
        this.ui.btnRetry.addEventListener('click', () => this.startGame());
        this.ui.btnMenu.addEventListener('click', () => this.showMenu());
        
        // Color Picker
        const swatches = document.querySelectorAll('.color-swatch');
        const savedColor = localStorage.getItem('car_color') || '0x0066cc';
        
        swatches.forEach(swatch => {
            if (swatch.dataset.color === savedColor) {
                swatch.classList.add('selected');
            }
            
            swatch.addEventListener('click', (e) => {
                swatches.forEach(s => s.classList.remove('selected'));
                e.target.classList.add('selected');
                
                const colorHex = e.target.dataset.color;
                localStorage.setItem('car_color', colorHex);
                // Re-create the player's placeholder car to immediately reflect the color 
                // and the current car type in the menu without having to play first
                this.player.setCarType(this.viewedCarIndex);
            });
        });

        // Car Shop events
        this.ui.btnPrevCar.addEventListener('click', () => {
            this.viewedCarIndex = (this.viewedCarIndex - 1 + this.cars.length) % this.cars.length;
            this.updateShopUI();
            this.player.setCarType(this.viewedCarIndex);
        });

        this.ui.btnNextCar.addEventListener('click', () => {
            this.viewedCarIndex = (this.viewedCarIndex + 1) % this.cars.length;
            this.updateShopUI();
            this.player.setCarType(this.viewedCarIndex);
        });

        this.ui.btnBuy.addEventListener('click', () => {
            const car = this.cars[this.viewedCarIndex];
            const isOwned = this.unlockedCars.includes(this.viewedCarIndex);
            
            if (!isOwned) {
                let totalCoins = parseInt(localStorage.getItem('endless_total_coins') || 0);
                if (totalCoins >= car.cost) {
                    totalCoins -= car.cost;
                    localStorage.setItem('endless_total_coins', totalCoins);
                    this.ui.totalCoinsDisplay.textContent = totalCoins;
                    
                    this.unlockedCars.push(this.viewedCarIndex);
                    localStorage.setItem('endless_unlocked_cars', JSON.stringify(this.unlockedCars));
                    
                    this.selectedCarIndex = this.viewedCarIndex;
                    localStorage.setItem('endless_selected_car', this.selectedCarIndex);
                    this.updateShopUI();
                }
            } else {
                // Select car
                this.selectedCarIndex = this.viewedCarIndex;
                localStorage.setItem('endless_selected_car', this.selectedCarIndex);
                this.updateShopUI();
            }
        });
    }

    updateShopUI() {
        const car = this.cars[this.viewedCarIndex];
        this.ui.carName.textContent = car.name;
        
        // Update stats
        this.ui.statSpeed.style.width = car.speedPct + '%';
        this.ui.statHandling.style.width = car.handlingPct + '%';
        
        const isOwned = this.unlockedCars.includes(this.viewedCarIndex);
        const isSelected = this.selectedCarIndex === this.viewedCarIndex;
        
        if (isSelected) {
            this.ui.btnBuy.classList.add('hidden');
            this.ui.ownedBadge.classList.remove('hidden');
            this.ui.ownedBadge.textContent = "SELECTED";
            this.ui.ownedBadge.style.color = "#00cc00"; // Green
        } else if (isOwned) {
            this.ui.btnBuy.classList.remove('hidden');
            this.ui.btnBuy.textContent = "SELECT";
            this.ui.btnBuy.disabled = false;
            this.ui.ownedBadge.classList.add('hidden');
        } else {
            this.ui.btnBuy.classList.remove('hidden');
            this.ui.btnBuy.textContent = "BUY - " + car.cost + " COINS";
            this.ui.ownedBadge.classList.add('hidden');
            
            let totalCoins = parseInt(localStorage.getItem('endless_total_coins') || 0);
            this.ui.btnBuy.disabled = totalCoins < car.cost;
        }
    }

    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.multiplier = 1;
        
        // Ensure player is using the selected car when starting
        this.player.setCarType(this.selectedCarIndex);
        this.player.reset();
        this.roadManager.reset();
        this.obstacleManager.reset();

        this.ui.mainMenu.classList.remove('active');
        this.ui.gameOver.classList.remove('active');
        this.ui.hud.classList.add('active');
        
        // Reset camera to chase mode
        this.cameraMode = 'chase';
        // Remove any first-person anchor left from a previous run
        if (this._fpAnchor) {
            this.player.group.remove(this._fpAnchor);
            this._fpAnchor = null;
        }
        // Place camera behind and above the car to start
        const startPos = this.player.group.position;
        this.camera.position.set(startPos.x, startPos.y + 5, startPos.z - 11);
        
        if (this.ui.bgMusic) {
            this.ui.bgMusic.currentTime = 0;
            this.ui.bgMusic.play().catch(e => console.log("Audio autoplay prevented"));
        }
        
        this.updateUI();
    }

    showMenu() {
        this.gameState = 'menu';
        this.ui.gameOver.classList.remove('active');
        this.ui.hud.classList.remove('active');
        this.ui.mainMenu.classList.add('active');
        
        this.ui.bestScoreDisplay.textContent = this.bestScore;
        this.ui.totalCoinsDisplay.textContent = localStorage.getItem('endless_total_coins') || 0;
        
        if (this.ui.bgMusic) {
            this.ui.bgMusic.pause();
        }
        
        // When returning to menu, show the selected car
        this.viewedCarIndex = this.selectedCarIndex;
        this.player.setCarType(this.selectedCarIndex);
        this.updateShopUI();
        
        this.player.reset();
        this.updateCamera(0, true);
    }

    gameOver() {
        this.gameState = 'gameover';
        this.player.crashed = true;
        this.ui.hud.classList.remove('active');
        this.ui.gameOver.classList.add('active');
        
        const finalScoreVal = Math.floor(this.score);
        this.ui.finalDistance.textContent = Math.floor(this.distance) + ' m';
        this.ui.finalCoins.textContent = this.coins;
        this.ui.finalScore.textContent = finalScoreVal;
        
        if (finalScoreVal > this.bestScore) {
            this.bestScore = finalScoreVal;
            localStorage.setItem('endless_best_score', this.bestScore);
        }
        
        let currentTotalCoins = parseInt(localStorage.getItem('endless_total_coins') || 0);
        localStorage.setItem('endless_total_coins', currentTotalCoins + this.coins);
        
        this.ui.newBestScore.textContent = this.bestScore;
        
        if (this.ui.bgMusic) {
            this.ui.bgMusic.pause();
        }
    }

    updateCamera(dt, isMenu = false) {
        if (isMenu) {
            // Menu: re-enable orbit controls for the rotating showcase view
            this.controls.autoRotate = true;
            this.controls.autoRotateSpeed = 2.0;
            this.controls.target.set(0, 1, 0);
            this.controls.enabled = true;
            this.controls.update();

        } else if (this.cameraMode === 'firstperson') {
            // ── First-person / cockpit view ──────────────────────────────────
            // Disable OrbitControls entirely so mouse dragging doesn't steal
            // input or teleport the camera away.
            this.controls.enabled = false;

            // Use a camera-anchor that lives inside the car's Group so the
            // car's own world-matrix (position + yaw tilt) is inherited for free.
            if (!this._fpAnchor) {
                this._fpAnchor = new THREE.Object3D();
                // Driver seat: slightly left of centre, at eye height, near windshield
                this._fpAnchor.position.set(-0.35, 1.45, 0.8);
                this.player.group.add(this._fpAnchor);
            }

            // Snap camera to anchor world position
            this._fpAnchor.getWorldPosition(this.camera.position);

            // Build a "look forward" point well ahead of the car in world space
            const lookTarget = new THREE.Vector3(0, 1.3, 20);
            // Convert from anchor-local space → world space
            this._fpAnchor.localToWorld(lookTarget);
            this.camera.lookAt(lookTarget);

            this.camera.fov = 80;
            this.camera.updateProjectionMatrix();

        } else {
            // ── Chase / third-person view ────────────────────────────────────
            // Disable orbit during play so mouse drags don't break the game.
            this.controls.enabled = false;

            const playerPos = this.player.group.position;

            // Smoothly follow the car with a fixed chase offset
            const chaseOffset = new THREE.Vector3(0, 5, -11);
            // Apply the car's yaw so the camera swings with lane changes
            chaseOffset.applyEuler(new THREE.Euler(0, this.player.group.rotation.y, 0));
            const desiredPos = playerPos.clone().add(chaseOffset);

            // Lerp camera towards desired position for smooth follow
            this.camera.position.lerp(desiredPos, Math.min(1, 8 * dt));

            // Look at a point slightly above the car
            const lookAt = playerPos.clone();
            lookAt.y += 1;
            this.camera.lookAt(lookAt);

            // Speed-based FOV expansion
            const speedFactor = this.player.speed / this.player.maxSpeed;
            const targetFov = 60 + speedFactor * 30;
            this.camera.fov += (targetFov - this.camera.fov) * 5 * dt;
            this.camera.updateProjectionMatrix();
        }
    }

    showCameraHint(mode) {
        let hint = document.getElementById('camera-hint');
        if (!hint) {
            hint = document.createElement('div');
            hint.id = 'camera-hint';
            hint.style.cssText = `
                position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
                background: rgba(0,0,0,0.7); color: white; padding: 8px 20px;
                border-radius: 20px; font-family: Inter, sans-serif; font-size: 0.9rem;
                font-weight: 700; letter-spacing: 1px; pointer-events: none;
                transition: opacity 0.5s; z-index: 999;
            `;
            document.body.appendChild(hint);
        }
        hint.textContent = mode === 'firstperson' ? '🚗 COCKPIT VIEW' : '📷 CHASE CAM';
        hint.style.opacity = '1';
        clearTimeout(this._hintTimer);
        this._hintTimer = setTimeout(() => { hint.style.opacity = '0'; }, 2000);
    }

    updateUI() {
        this.ui.score.textContent = Math.floor(this.score);
        this.ui.coins.textContent = this.coins;
        this.ui.multiplier.textContent = this.multiplier;
        
        // Convert three.js speed units to visual KM/H (rough approximation)
        this.ui.speedValue.textContent = Math.floor(this.player.speed * 2);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const dt = Math.min(this.clock.getDelta(), 0.1);

        if (this.gameState === 'playing') {
            if (this.input.consumeEscape()) {
                this.showMenu();
                return;
            }
            
            this.player.update(dt, this.input);
            
            // Toggle camera mode
            if (this.input.consumeCameraToggle()) {
                this.cameraMode = (this.cameraMode === 'chase') ? 'firstperson' : 'chase';
                // Show a HUD hint
                this.showCameraHint(this.cameraMode);
            }
            
            const playerZ = this.player.group.position.z;
            
            // Update Road
            const newSegmentZ = this.roadManager.update(playerZ);
            if (newSegmentZ !== null && newSegmentZ > 0) {
                // Spawn obstacles on the new segment
                this.obstacleManager.spawnObstacle(newSegmentZ);
            }

            // Update Obstacles and Collisions
            const collisionResult = this.obstacleManager.update(dt, playerZ, this.player.collider, this.player.speed);
            
            if (collisionResult.hitRamp) {
                this.player.jump(30); // Higher jump force for ramps
            }
            
            if (collisionResult.crashed) {
                this.gameOver();
            }
            
            if (collisionResult.coinsCollected > 0) {
                this.coins += collisionResult.coinsCollected;
                this.score += collisionResult.coinsCollected * 10 * this.multiplier;
            }

            // Scoring
            this.distance = playerZ;
            this.score += (this.player.speed / 10) * dt * this.multiplier;

            this.updateCamera(dt);
            this.updateUI();

        } else if (this.gameState === 'menu') {
            this.updateCamera(dt, true);
        }

        this.player.updateIndicators(Date.now());
        this.renderer.render(this.scene, this.camera);
    }
}

// Start game
window.onload = () => {
    new Game();
};

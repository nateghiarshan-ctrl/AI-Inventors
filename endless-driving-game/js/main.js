import * as THREE from 'three';
import { InputManager } from './Input.js';
import { Player } from './Player.js';
import { RoadManager } from './Road.js';
import { ObstacleManager } from './ObstacleManager.js';

class Game {
    constructor() {
        this.gameState = 'menu'; // menu, playing, gameover
        
        // Stats
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.multiplier = 1;
        this.bestScore = localStorage.getItem('endless_best_score') || 0;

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

        window.addEventListener('resize', () => this.onWindowResize());
    }

    initGameObjects() {
        this.input = new InputManager();
        this.player = new Player(this.scene);
        this.roadManager = new RoadManager(this.scene);
        this.obstacleManager = new ObstacleManager(this.scene);
        
        // Initial setup for camera menu view
        this.updateCamera(0, true);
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
                this.player.setColor(parseInt(colorHex));
            });
        });
    }

    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.multiplier = 1;
        
        this.player.reset();
        this.roadManager.reset();
        this.obstacleManager.reset();

        this.ui.mainMenu.classList.remove('active');
        this.ui.gameOver.classList.remove('active');
        this.ui.hud.classList.add('active');
        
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
        
        this.player.reset();
        this.updateCamera(0, true);
    }

    gameOver() {
        this.gameState = 'gameover';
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
            // Menu camera slowly rotating around the car
            const time = Date.now() * 0.001;
            this.camera.position.x = Math.sin(time) * 10;
            this.camera.position.z = Math.cos(time) * 10 + 5;
            this.camera.position.y = 3;
            this.camera.lookAt(0, 1, 0);
        } else {
            // Chase camera
            const idealOffset = new THREE.Vector3(0, 4, -10); // Behind and above
            idealOffset.applyQuaternion(this.player.group.quaternion);
            idealOffset.add(this.player.group.position);
            
            // Lerp camera for smoothness
            this.camera.position.lerp(idealOffset, 5 * dt);
            
            const lookAtTarget = new THREE.Vector3().copy(this.player.group.position).add(new THREE.Vector3(0, 1, 10));
            
            // Adding a bit of dynamic shake based on speed
            const speedFactor = this.player.speed / this.player.maxSpeed;
            if(speedFactor > 0.5) {
                const shake = (Math.random() - 0.5) * 0.1 * speedFactor;
                lookAtTarget.x += shake;
                lookAtTarget.y += shake;
            }

            // Adjust FOV based on speed for dramatic effect
            const targetFov = 60 + (speedFactor * 30);
            this.camera.fov += (targetFov - this.camera.fov) * 5 * dt;
            this.camera.updateProjectionMatrix();

            this.camera.lookAt(lookAtTarget);
        }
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

        this.renderer.render(this.scene, this.camera);
    }
}

// Start game
window.onload = () => {
    new Game();
};

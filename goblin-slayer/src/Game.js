import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { InputManager } from './systems/InputManager.js';
import { CameraManager } from './systems/CameraManager.js';
import { UIManager } from './systems/UIManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { CombatManager } from './systems/CombatManager.js';
import { WaveManager } from './systems/WaveManager.js';
import { ShopManager } from './systems/ShopManager.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { Environment } from './world/Environment.js';
import { Player } from './entities/Player.js';
import { Coin } from './entities/Coin.js';

export class Game {
    constructor() {
        this.state = 'menu'; // menu, playing, shop, gameover
        
        // Three.js setup
        this.scene = new THREE.Scene();
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        // Managers
        this.inputManager = new InputManager();
        this.cameraManager = new CameraManager(this);
        
        // Post-processing setup
        const renderScene = new RenderPass(this.scene, this.cameraManager.camera);
        const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
        bloomPass.threshold = 0.2;
        bloomPass.strength = 1.2; // intense glow
        bloomPass.radius = 0.5;
        const outputPass = new OutputPass();

        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(renderScene);
        this.composer.addPass(bloomPass);
        this.composer.addPass(outputPass);

        this.uiManager = new UIManager(this);
        this.audioManager = new AudioManager();
        this.combatManager = new CombatManager(this);
        this.waveManager = new WaveManager(this);
        this.shopManager = new ShopManager(this);
        
        // Particle Engine
        this.particleSystem = new ParticleSystem(this.scene);
        
        // Game Entities
        this.environment = new Environment(this.scene);
        this.player = null;
        this.goblins = [];
        this.coinsArr = [];
        
        this.coins = parseInt(localStorage.getItem('goblinCoins')) || 0;
        
        // Shop toggling
        window.addEventListener('keydown', (e) => {
            if ((e.code === 'KeyB' || e.code === 'Tab') && this.state === 'playing') {
                e.preventDefault();
                this.openShop();
            }
        });
        
        this.inputManager.onPointerLockChange = (isLocked) => {
            if (!isLocked && this.state === 'playing') {
                // Could pause here, but for now we'll just allow it
            } else if (isLocked && this.state === 'shop') {
                this.closeShop();
            }
        };

        // Resize handler
        window.addEventListener('resize', () => {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            if (this.composer) {
                this.composer.setSize(window.innerWidth, window.innerHeight);
            }
        });

        this.lastTime = performance.now();
        
        // Start rendering loop immediately (background menu)
        requestAnimationFrame((t) => this.loop(t));
        
        this.uiManager.showScreen('mainMenu');
    }

    startGame() {
        // Clear previous state
        this._clearEntities();
        
        this.state = 'playing';
        this.player = new Player(this);
        
        // Refresh coins from local storage just in case
        this.coins = parseInt(localStorage.getItem('goblinCoins')) || 0;
        
        this.uiManager.updateCoins(this.coins);
        this.uiManager.updateHealth(this.player.health, this.player.maxHealth);
        this.uiManager.hideBossHealth();
        
        this.waveManager.currentWave = 0;
        this.waveManager.start();
        
        this.uiManager.showScreen('hud');
        
        // Resume audio context if it was suspended
        if (this.audioManager.ctx.state === 'suspended') {
            this.audioManager.ctx.resume();
        }
        
        // Lock pointer for mouse look
        this.inputManager.lockPointer();
    }

    restartGame() {
        this.startGame();
    }

    triggerGameOver() {
        this.state = 'gameover';
        this.inputManager.unlockPointer();
        this.uiManager.showScreen('death');
    }

    openShop() {
        this.state = 'shop';
        this.inputManager.unlockPointer();
        this.uiManager.showScreen('shop');
        this.uiManager.updateShopButtons(this.coins);
    }

    closeShop() {
        this.state = 'playing';
        this.uiManager.showScreen('hud');
        this.inputManager.lockPointer();
    }
    
    addCoins(amount) {
        this.coins += amount;
        localStorage.setItem('goblinCoins', this.coins);
        this.uiManager.updateCoins(this.coins);
        if (amount > 0 && this.audioManager) {
            this.audioManager.playSound('coin');
        }
    }
    
    spawnCoin(position) {
        const coin = new Coin(this, position);
        this.coinsArr.push(coin);
    }

    _clearEntities() {
        if (this.player) {
            this.scene.remove(this.player.mesh);
            this.player = null;
        }
        
        this.goblins.forEach(g => g.destroy());
        this.goblins = [];
        
        this.coinsArr.forEach(c => this.scene.remove(c.mesh));
        this.coinsArr = [];
    }

    loop(time) {
        requestAnimationFrame((t) => this.loop(t));

        const dt = Math.min((time - this.lastTime) / 1000, 0.1);
        this.lastTime = time;

        if (this.state === 'playing') {
            if (this.player) this.player.update(dt);
            
            // Update Goblins
            for (let i = this.goblins.length - 1; i >= 0; i--) {
                const gob = this.goblins[i];
                gob.update(dt);
                if (gob.state === 'dead' && gob.position.y < -2) {
                    gob.destroy();
                    this.goblins.splice(i, 1);
                }
            }
            
            // Update Coins
            for (let i = this.coinsArr.length - 1; i >= 0; i--) {
                const coin = this.coinsArr[i];
                coin.update(dt);
                if (coin.isCollected) {
                    this.coinsArr.splice(i, 1);
                }
            }
            
            this.waveManager.update(dt);
            this.cameraManager.update(dt);
            this.particleSystem.update(dt);
        } else if (this.state === 'menu') {
            // Slow camera pan for menu
            this.cameraManager.yaw += 0.1 * dt;
            const hDist = 30;
            this.cameraManager.camera.position.set(
                Math.sin(this.cameraManager.yaw) * hDist,
                15,
                Math.cos(this.cameraManager.yaw) * hDist
            );
            this.cameraManager.camera.lookAt(0, 0, 0);
        }

        this.composer.render();
    }
}

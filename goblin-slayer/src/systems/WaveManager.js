import { Goblin } from '../entities/Goblin.js';

export class WaveManager {
    constructor(game) {
        this.game = game;
        this.currentWave = 0;
        this.isActive = false;
        
        this.waveTimer = 0;
        this.timeBetweenWaves = 5.0; // seconds
        this.state = 'waiting'; // waiting, spawning, active
        
        this.goblinsToSpawn = [];
        this.spawnTimer = 0;
    }

    startNextWave() {
        this.currentWave++;
        this.state = 'spawning';
        this.game.uiManager.updateWave(this.currentWave);
        this.game.uiManager.showNotification(`WAVE ${this.currentWave}`, 3000);
        
        if (this.game.player && this.currentWave > 1) {
            this.game.player.heal(50);
            this.game.uiManager.showNotification(`+50 HEALTH`, 2000);
        }
        
        this._generateWave();
    }

    _generateWave() {
        this.goblinsToSpawn = [];
        
        // Define wave compositions
        if (this.currentWave === 1) {
            this.goblinsToSpawn = ['normal', 'normal', 'normal'];
        } else if (this.currentWave === 2) {
            this.goblinsToSpawn = ['normal', 'normal', 'normal', 'fast', 'fast'];
        } else if (this.currentWave === 3) {
            this.goblinsToSpawn = ['normal', 'normal', 'fast', 'fast', 'heavy', 'heavy', 'normal'];
        } else if (this.currentWave === 4) {
            this.goblinsToSpawn = Array(6).fill('normal').concat(Array(3).fill('fast')).concat(['heavy']);
        } else if (this.currentWave === 5) {
            this.goblinsToSpawn = ['boss', 'normal', 'normal', 'fast', 'heavy', 'normal'];
        } else {
            // Infinite scaling after wave 5
            const numEnemies = 10 + Math.floor(this.currentWave * 1.5);
            for (let i = 0; i < numEnemies; i++) {
                const rand = Math.random();
                if (rand < 0.1 && this.currentWave % 5 === 0 && i === 0) {
                    this.goblinsToSpawn.push('boss');
                } else if (rand < 0.2) {
                    this.goblinsToSpawn.push('heavy');
                } else if (rand < 0.5) {
                    this.goblinsToSpawn.push('fast');
                } else {
                    this.goblinsToSpawn.push('normal');
                }
            }
        }
    }

    update(dt) {
        if (!this.isActive) return;

        if (this.state === 'waiting') {
            this.waveTimer -= dt;
            if (this.waveTimer <= 0) {
                this.startNextWave();
            }
        } else if (this.state === 'spawning') {
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0 && this.goblinsToSpawn.length > 0) {
                const type = this.goblinsToSpawn.pop();
                const goblin = new Goblin(this.game, type);
                this.game.goblins.push(goblin);
                
                this.spawnTimer = 0.5; // Spawn 1 enemy every 0.5 seconds
            } else if (this.goblinsToSpawn.length === 0) {
                this.state = 'active';
            }
        } else if (this.state === 'active') {
            // Check if wave is clear
            const aliveGoblins = this.game.goblins.filter(g => g.state !== 'dead');
            if (aliveGoblins.length === 0) {
                this.state = 'waiting';
                this.waveTimer = this.timeBetweenWaves;
                this.game.uiManager.showNotification('WAVE CLEARED', 2000);
            }
        }
    }
    
    start() {
        this.isActive = true;
        this.state = 'waiting';
        this.waveTimer = 2.0; // Start first wave quickly
    }
}

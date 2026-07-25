export class CombatManager {
    constructor(game) {
        this.game = game;
    }

    checkPlayerHit() {
        const player = this.game.player;
        if (!player) return;

        const swordPos = new THREE.Vector3();
        player.swordMesh.getWorldPosition(swordPos);
        
        let hitSomeone = false;

        this.game.goblins.forEach(goblin => {
            if (goblin.state === 'dead') return;

            // Simple distance check from sword center to goblin center
            const dist = swordPos.distanceTo(goblin.position);
            
            // Check if within arc in front of player
            const playerToGoblin = goblin.position.clone().sub(player.position).normalize();
            const playerForward = new THREE.Vector3(0, 0, 1).applyQuaternion(player.mesh.quaternion);
            
            const dot = playerToGoblin.dot(playerForward);
            
            // If very close to sword, OR in front of player and close enough
            if (dist < goblin.radius + 1.5 || (dot > 0 && player.position.distanceTo(goblin.position) < 3.5)) {
                hitSomeone = true;
                goblin.takeDamage(player.currentAttackDamage, 15, player.position);
                
                // Hit particles
                if (this.game.particleSystem) {
                    const sparkColor = goblin.type === 'boss' ? 0xff0000 : 0xffaa00;
                    this.game.particleSystem.spawnSparks(goblin.position.clone().add(new THREE.Vector3(0, 1, 0)), 15, sparkColor);
                }
                
                // Sound
                if (this.game.audioManager) {
                    this.game.audioManager.playSound('hit');
                }
            }
        });
        
        if (hitSomeone) {
            // Slight camera shake for impact
            const shake = player.currentAttackType === 'heavy' ? 0.3 : 0.1;
            this.game.cameraManager.shake(0.1, shake);
        }
    }
}

import * as THREE from 'three';

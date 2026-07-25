export class ShopManager {
    constructor(game) {
        this.game = game;
        
        this.upgrades = {
            damage: { level: 1, maxLevel: 5 },
            health: { level: 1, maxLevel: 10 },
            speed: { level: 1, maxLevel: 3 },
            attackspeed: { level: 1, maxLevel: 3 },
            sword: { level: 1, maxLevel: 2 }
        };
    }

    buyUpgrade(type, cost, element, btn) {
        if (this.game.coins < cost) return; // Not enough coins
        
        const upgrade = this.upgrades[type];
        if (upgrade.level >= upgrade.maxLevel) return; // Maxed out

        // Deduct coins
        this.game.addCoins(-cost);
        
        // Apply upgrade
        upgrade.level++;
        
        const player = this.game.player;
        if (type === 'damage') {
            player.damageMultiplier += 0.25;
            
            // Update UI text
            if (upgrade.level < upgrade.maxLevel) {
                element.querySelector('.lvl').innerText = upgrade.level;
                element.querySelector('.next-lvl').innerText = upgrade.level + 1;
            } else {
                element.querySelector('.item-name').innerText = "Sword Damage Level MAX";
                btn.innerText = "MAXED";
            }
            
            if (upgrade.level < upgrade.maxLevel) {
                const newCost = cost * 2;
                element.setAttribute('data-cost', newCost);
                btn.innerText = `${newCost} Coins`;
            }
        } 
        else if (type === 'health') {
            player.maxHealth += 20;
            player.heal(player.maxHealth); // Full heal on upgrade
            
            // Rebuyable multiple times, constant cost or slightly scaling
            const newCost = cost + 50;
            element.setAttribute('data-cost', newCost);
            btn.innerText = `${newCost} Coins`;
        }
        else if (type === 'speed') {
            player.speedMultiplier += 0.15;
            if (upgrade.level >= upgrade.maxLevel) {
                element.querySelector('.item-name').innerText = "Movement Speed MAX";
                btn.innerText = "MAXED";
            } else {
                const newCost = cost * 2;
                element.setAttribute('data-cost', newCost);
                btn.innerText = `${newCost} Coins`;
            }
        }
        else if (type === 'attackspeed') {
            player.attackSpeedMultiplier += 0.2;
            if (upgrade.level >= upgrade.maxLevel) {
                element.querySelector('.item-name').innerText = "Attack Speed MAX";
                btn.innerText = "MAXED";
            } else {
                const newCost = cost * 2;
                element.setAttribute('data-cost', newCost);
                btn.innerText = `${newCost} Coins`;
            }
        }
        else if (type === 'sword') {
            // Better Sword visual + big damage boost
            player.baseDamage = 50;
            // Change sword material to gold/glow
            if (player.bladeMesh) {
                player.bladeMesh.material.color.setHex(0xffd700);
                player.bladeMesh.material.emissive.setHex(0x332200);
            }
            player.swordMesh.scale.set(1.2, 1.2, 1.2);
            
            element.querySelector('.item-name').innerText = "Legendary Sword";
            btn.innerText = "OWNED";
        }

        // Update button states
        this.game.uiManager.updateShopButtons(this.game.coins);
    }
}

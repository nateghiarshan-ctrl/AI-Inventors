export class UIManager {
    constructor(game) {
        this.game = game;

        // Screens
        this.screens = {
            mainMenu: document.getElementById('main-menu'),
            howToPlay: document.getElementById('how-to-play-menu'),
            hud: document.getElementById('hud'),
            shop: document.getElementById('shop-menu'),
            death: document.getElementById('death-screen')
        };

        // Elements
        this.els = {
            healthValue: document.getElementById('health-value'),
            healthMax: document.getElementById('health-max'),
            healthFill: document.getElementById('health-bar-fill'),
            coinValue: document.getElementById('coin-value'),
            waveValue: document.getElementById('wave-value'),
            deathWaveValue: document.getElementById('death-wave-value'),
            notifyText: document.getElementById('notification-text'),
            shopCoinValue: document.getElementById('shop-coin-value'),
            bossHealthContainer: document.getElementById('boss-health-container'),
            bossHealthFill: document.getElementById('boss-health-bar-fill')
        };

        this._bindEvents();
    }

    _bindEvents() {
        // Main Menu
        document.getElementById('btn-play').addEventListener('click', () => {
            this.game.startGame();
        });

        document.getElementById('btn-how-to-play').addEventListener('click', () => {
            this.showScreen('howToPlay');
        });

        // How to play
        document.getElementById('btn-back-main').addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        // Shop
        document.getElementById('btn-close-shop').addEventListener('click', () => {
            this.game.closeShop();
        });

        // Shop items
        const shopItems = document.querySelectorAll('.shop-item');
        shopItems.forEach(item => {
            const btn = item.querySelector('.btn-buy');
            btn.addEventListener('click', () => {
                const upgradeType = item.getAttribute('data-upgrade');
                const cost = parseInt(item.getAttribute('data-cost'));
                this.game.shopManager.buyUpgrade(upgradeType, cost, item, btn);
            });
        });

        // Death Screen
        document.getElementById('btn-restart').addEventListener('click', () => {
            this.game.restartGame();
        });
    }

    showScreen(screenName) {
        for (const key in this.screens) {
            this.screens[key].classList.add('hidden');
            this.screens[key].classList.remove('active');
        }
        
        if (screenName && this.screens[screenName]) {
            this.screens[screenName].classList.remove('hidden');
            this.screens[screenName].classList.add('active');
        }
    }

    updateHealth(current, max) {
        this.els.healthValue.innerText = Math.ceil(current);
        this.els.healthMax.innerText = max;
        const percent = Math.max(0, Math.min(100, (current / max) * 100));
        this.els.healthFill.style.width = `${percent}%`;
    }
    
    updateBossHealth(current, max) {
        if (current <= 0) {
            this.els.bossHealthContainer.classList.add('hidden');
            return;
        }
        this.els.bossHealthContainer.classList.remove('hidden');
        const percent = Math.max(0, Math.min(100, (current / max) * 100));
        this.els.bossHealthFill.style.width = `${percent}%`;
    }
    
    hideBossHealth() {
        this.els.bossHealthContainer.classList.add('hidden');
    }

    updateCoins(amount) {
        this.els.coinValue.innerText = amount;
        this.els.shopCoinValue.innerText = amount;
    }

    updateWave(waveNumber) {
        this.els.waveValue.innerText = waveNumber;
        this.els.deathWaveValue.innerText = waveNumber;
    }

    showNotification(text, duration = 3000) {
        this.els.notifyText.innerText = text;
        this.els.notifyText.classList.remove('hidden');
        
        if (this.notifyTimeout) clearTimeout(this.notifyTimeout);
        
        this.notifyTimeout = setTimeout(() => {
            this.els.notifyText.classList.add('hidden');
        }, duration);
    }
    
    updateShopButtons(coins) {
        const shopItems = document.querySelectorAll('.shop-item');
        shopItems.forEach(item => {
            const btn = item.querySelector('.btn-buy');
            const cost = parseInt(item.getAttribute('data-cost'));
            if (coins >= cost) {
                btn.classList.remove('disabled');
            } else {
                btn.classList.add('disabled');
            }
        });
    }
}

export class InputManager {
    constructor() {
        this.keys = {
            left: false,
            right: false,
            up: false,
            down: false,
            space: false,
            l: false,
            escape: false
        };
        
        this.swipeDir = null;
        this.touchStartX = 0;
        this.touchStartY = 0;

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        window.addEventListener('touchstart', (e) => this.onTouchStart(e), {passive: false});
        window.addEventListener('touchmove', (e) => this.onTouchMove(e), {passive: false});
        window.addEventListener('touchend', (e) => this.onTouchEnd(e));
    }

    onKeyDown(e) {
        if (e.key === 'a' || e.key === 'ArrowLeft') this.keys.left = true;
        if (e.key === 'd' || e.key === 'ArrowRight') this.keys.right = true;
        if (e.key === 'w' || e.key === 'ArrowUp') this.keys.up = true;
        if (e.key === 's' || e.key === 'ArrowDown') this.keys.down = true;
        if (e.key === ' ') this.keys.space = true;
        if (e.key === 'l' || e.key === 'L') this.keys.l = true;
        if (e.key === 'Escape') this.keys.escape = true;
    }

    onKeyUp(e) {
        if (e.key === 'a' || e.key === 'ArrowLeft') this.keys.left = false;
        if (e.key === 'd' || e.key === 'ArrowRight') this.keys.right = false;
        if (e.key === 'w' || e.key === 'ArrowUp') this.keys.up = false;
        if (e.key === 's' || e.key === 'ArrowDown') this.keys.down = false;
        if (e.key === ' ') this.keys.space = false;
        if (e.key === 'l' || e.key === 'L') this.keys.l = false;
        if (e.key === 'Escape') this.keys.escape = false;
    }

    onTouchStart(e) {
        this.touchStartX = e.changedTouches[0].screenX;
        this.touchStartY = e.changedTouches[0].screenY;
    }

    onTouchMove(e) {
        // Prevent default scrolling behavior on game
        if (e.target.tagName !== 'BUTTON') {
            e.preventDefault();
        }
    }

    onTouchEnd(e) {
        let touchEndX = e.changedTouches[0].screenX;
        let touchEndY = e.changedTouches[0].screenY;
        this.handleSwipe(touchEndX, touchEndY);
    }

    handleSwipe(touchEndX, touchEndY) {
        let dx = touchEndX - this.touchStartX;
        let dy = touchEndY - this.touchStartY;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            // Horizontal swipe
            if (Math.abs(dx) > 30) {
                if (dx > 0) this.swipeDir = 'right';
                else this.swipeDir = 'left';
            }
        } else {
            // Vertical swipe
            if (Math.abs(dy) > 30) {
                if (dy < 0) this.swipeDir = 'up'; // up swipe
            }
        }
    }

    consumeLeft() {
        if (this.keys.left) {
            this.keys.left = false; // consume it
            return true;
        }
        if (this.swipeDir === 'left') {
            this.swipeDir = null;
            return true;
        }
        return false;
    }

    consumeRight() {
        if (this.keys.right) {
            this.keys.right = false;
            return true;
        }
        if (this.swipeDir === 'right') {
            this.swipeDir = null;
            return true;
        }
        return false;
    }
    
    consumeJump() {
        if (this.keys.space || this.keys.up) {
            this.keys.space = false;
            this.keys.up = false;
            return true;
        }
        if (this.swipeDir === 'up') {
            this.swipeDir = null;
            return true;
        }
        return false;
    }
    
    consumeLightToggle() {
        if (this.keys.l) {
            this.keys.l = false; // consume it
            return true;
        }
        return false;
    }

    consumeEscape() {
        if (this.keys.escape) {
            this.keys.escape = false;
            return true;
        }
        return false;
    }
}

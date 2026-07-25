export class InputManager {
    constructor() {
        this.keys = {
            left: false,
            right: false,
            up: false,
            down: false,
            space: false,
            l: false,
            escape: false,
            w: false,
            s: false,
            c: false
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
        const key = e.key.toLowerCase();
        if (key === 'a' || e.key === 'ArrowLeft') this.keys.left = true;
        if (key === 'd' || e.key === 'ArrowRight') this.keys.right = true;
        if (key === 'w' || e.key === 'ArrowUp') this.keys.w = true;
        if (key === 's' || e.key === 'ArrowDown') this.keys.s = true;
        if (e.key === ' ') this.keys.space = true;
        if (key === 'l') this.keys.l = true;
        if (e.key === 'Escape') this.keys.escape = true;
        if (key === 'c') this.keys.c = true;
    }

    onKeyUp(e) {
        const key = e.key.toLowerCase();
        if (key === 'a' || e.key === 'ArrowLeft') this.keys.left = false;
        if (key === 'd' || e.key === 'ArrowRight') this.keys.right = false;
        if (key === 'w' || e.key === 'ArrowUp') this.keys.w = false;
        if (key === 's' || e.key === 'ArrowDown') this.keys.s = false;
        if (e.key === ' ') this.keys.space = false;
        if (key === 'l') this.keys.l = false;
        if (e.key === 'Escape') this.keys.escape = false;
        if (key === 'c') this.keys.c = false;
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
        if (this.keys.space) {
            this.keys.space = false;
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

    isAccelerating() {
        return this.keys.w;
    }

    isBraking() {
        return this.keys.s;
    }

    consumeCameraToggle() {
        if (this.keys.c) {
            this.keys.c = false;
            return true;
        }
        return false;
    }
}

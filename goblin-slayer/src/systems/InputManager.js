export class InputManager {
    constructor() {
        this.keys = {};
        this.mouse = {
            left: false,
            right: false,
            movementX: 0,
            movementY: 0
        };
        this.isLocked = false;
        
        this.onPointerLockChange = null;

        this._init();
    }

    _init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouse.left = true;
            if (e.button === 2) this.mouse.right = true;
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.left = false;
            if (e.button === 2) this.mouse.right = false;
        });

        window.addEventListener('mousemove', (e) => {
            if (this.isLocked) {
                this.mouse.movementX = e.movementX || 0;
                this.mouse.movementY = e.movementY || 0;
            }
        });
        
        // Prevent context menu on right click
        window.addEventListener('contextmenu', e => e.preventDefault());

        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === document.body;
            if (this.onPointerLockChange) {
                this.onPointerLockChange(this.isLocked);
            }
        });
    }

    lockPointer() {
        document.body.requestPointerLock();
    }
    
    unlockPointer() {
        document.exitPointerLock();
    }

    isPressed(keyCode) {
        return !!this.keys[keyCode];
    }
    
    clearMouseMovement() {
        this.mouse.movementX = 0;
        this.mouse.movementY = 0;
    }
    
    consumeLeftClick() {
        const val = this.mouse.left;
        this.mouse.left = false;
        return val;
    }

    consumeRightClick() {
        const val = this.mouse.right;
        this.mouse.right = false;
        return val;
    }
}

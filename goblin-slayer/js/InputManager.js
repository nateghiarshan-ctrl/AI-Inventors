export class InputManager {
  constructor() {
    this.keys = new Set();
    this.mouseLeft = false;
    this.mouseRight = false;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this._pendingLeft = false;
    this._pendingRight = false;
    this.isLocked = false;
  }

  init() {
    window.addEventListener('keydown', e => {
      this.keys.add(e.code);
      e.code === 'Space' && e.preventDefault();
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));

    window.addEventListener('mousedown', e => {
      if (e.button === 0) { this.mouseLeft = true; this._pendingLeft = true; }
      if (e.button === 2) { this.mouseRight = true; this._pendingRight = true; }
    });
    window.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouseLeft = false;
      if (e.button === 2) this.mouseRight = false;
    });
    window.addEventListener('contextmenu', e => e.preventDefault());

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement !== null;
    });
    document.addEventListener('pointerlockerror', () => {
      console.warn('Pointer lock failed');
    });

    window.addEventListener('mousemove', e => {
      if (this.isLocked) {
        this.mouseDeltaX += e.movementX;
        this.mouseDeltaY += e.movementY;
      }
    });
  }

  consumeMouseDelta() {
    const d = { x: this.mouseDeltaX, y: this.mouseDeltaY };
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    return d;
  }

  consumeLeftClick() {
    if (this._pendingLeft) { this._pendingLeft = false; return true; }
    return false;
  }

  consumeRightClick() {
    if (this._pendingRight) { this._pendingRight = false; return true; }
    return false;
  }

  isDown(code) { return this.keys.has(code); }

  getMovementVector() {
    let x = 0, z = 0;
    if (this.isDown('KeyW') || this.isDown('ArrowUp')) z -= 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) z += 1;
    if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
    if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
    const len = Math.hypot(x, z);
    if (len > 0) { x /= len; z /= len; }
    return { x, z };
  }

  isRunning() { return this.isDown('ShiftLeft') || this.isDown('ShiftRight'); }
  isJumping() { return this.isDown('Space'); }
  isDodging() { return this.isDown('ControlLeft') || this.isDown('ControlRight'); }
  isShopKey() { return this.isDown('KeyB'); }
}

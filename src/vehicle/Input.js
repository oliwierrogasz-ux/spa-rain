export class Input {
  constructor() {
    this.k = new Set();
    this.touch = { left: false, right: false, throttle: false, brake: false };
    this.cam = 0;
    addEventListener('keydown', e => {
      this.k.add(e.code);
      if (e.code === 'KeyC') this.cam = (this.cam + 1) % 3;
    });
    addEventListener('keyup', e => this.k.delete(e.code));

    // Duże przyciski ekranowe dla Safari na iPhonie. Pointer Events obsługują dotyk i mysz.
    const controls = document.querySelectorAll('[data-control]');
    controls.forEach(button => {
      const key = button.dataset.control;
      const down = e => { e.preventDefault(); this.touch[key] = true; button.classList.add('pressed'); };
      const up = e => { e.preventDefault(); this.touch[key] = false; button.classList.remove('pressed'); };
      button.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => button.addEventListener(type, up));
      button.addEventListener('contextmenu', e => e.preventDefault());
    });
    document.getElementById('camera')?.addEventListener('click', () => { this.cam = (this.cam + 1) % 3; });
  }
  get throttle() { return this.touch.throttle || this.k.has('KeyW') || this.k.has('ArrowUp') ? 1 : 0; }
  get brake() { return this.touch.brake || this.k.has('KeyS') || this.k.has('ArrowDown') ? 1 : 0; }
  get steer() {
    return (this.touch.left || this.k.has('KeyA') || this.k.has('ArrowLeft') ? 1 : 0) -
      (this.touch.right || this.k.has('KeyD') || this.k.has('ArrowRight') ? 1 : 0);
  }
}

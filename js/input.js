export class InputController {
  constructor() {
    this.keys = new Set();
    this.touchDir = { up: false, down: false, left: false, right: false };

    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        this.keys.add(k);
        e.preventDefault();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  setTouchDirection(dir, active) {
    if (dir in this.touchDir) {
      this.touchDir[dir] = active;
    }
  }

  getVector() {
    // En pantalla: arriba = (-1, -1), abajo = (+1, +1), izquierda = (-1, +1), derecha = (+1, -1)
    let sx = 0;
    let sy = 0;

    if (this.keys.has("w") || this.keys.has("arrowup") || this.touchDir.up) sy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown") || this.touchDir.down) sy += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft") || this.touchDir.left) sx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright") || this.touchDir.right) sx += 1;

    // Convertir dirección de pantalla a dirección en rejilla isométrica
    return {
      dx: sx + sy,
      dy: sy - sx
    };
  }
}

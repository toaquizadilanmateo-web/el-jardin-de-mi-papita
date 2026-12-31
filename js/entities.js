export class Wolf {
  constructor(startX = 5, startY = 5) {
    this.gx = startX;
    this.gy = startY;
    this.speed = 3.2; // casillas por segundo
    this.facing = 1;  // 1 derecha, -1 izquierda
    this.isMoving = false;
    this.walkTime = 0;
    this.mood = "happy"; // happy | celebrate | rest
  }

  update(dt, input, maxCols, maxRows) {
    const { dx, dy } = input;
    const len = Math.hypot(dx, dy);

    if (len > 0.01) {
      const nx = dx / len;
      const ny = dy / len;

      this.gx += nx * this.speed * dt;
      this.gy += ny * this.speed * dt;

      // Mantener al lobito dentro del jardín
      const margin = 0.25;
      this.gx = Math.max(margin, Math.min(maxCols - 1 - margin, this.gx));
      this.gy = Math.max(margin, Math.min(maxRows - 1 - margin, this.gy));

      // Orientación visual en isométrico
      const screenDirX = nx - ny;
      if (Math.abs(screenDirX) > 0.05) {
        this.facing = screenDirX >= 0 ? 1 : -1;
      }

      this.isMoving = true;
      this.walkTime += dt * 10;
    } else {
      this.isMoving = false;
      this.walkTime += dt * 2.5;
    }
  }

  draw(ctx, x, y, tileWidth) {
    const scale = tileWidth / 96;
    const bob = this.isMoving ? Math.abs(Math.sin(this.walkTime)) * 5 : Math.sin(this.walkTime) * 1.6;
    const legSwing = this.isMoving ? Math.sin(this.walkTime) * 4 : 0;
    const tailWag = Math.sin(this.walkTime * (this.isMoving ? 1.4 : 0.9)) * 0.25;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Sombra suave en el suelo
    ctx.fillStyle = "rgba(74, 44, 58, 0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Voltear según dirección
    ctx.scale(this.facing, 1);
    ctx.translate(0, -bob);

    // Colita esponjosa
    ctx.save();
    ctx.translate(-14, -18);
    ctx.rotate(-0.4 + tailWag);
    ctx.fillStyle = "#8e96a0";
    ctx.beginPath();
    ctx.ellipse(-9, 0, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2f4f7";
    ctx.beginPath();
    ctx.ellipse(-15, 0, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Patitas traseras
    ctx.fillStyle = "#7a828c";
    ctx.beginPath();
    ctx.roundRect(-12 + legSwing * 0.6, -9, 7, 11, 3);
    ctx.roundRect(4 - legSwing * 0.6, -9, 7, 11, 3);
    ctx.fill();

    // Cuerpo gris
    ctx.fillStyle = "#959da8";
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pecho blanco
    ctx.fillStyle = "#f5f7fa";
    ctx.beginPath();
    ctx.ellipse(8, -16, 7, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cabeza
    ctx.fillStyle = "#9da5b0";
    ctx.beginPath();
    ctx.arc(10, -32, 13, 0, Math.PI * 2);
    ctx.fill();

    // Orejas puntiagudas
    ctx.fillStyle = "#7d8590";
    ctx.beginPath();
    ctx.moveTo(2, -41);
    ctx.lineTo(0, -54);
    ctx.lineTo(10, -44);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(12, -43);
    ctx.lineTo(17, -55);
    ctx.lineTo(21, -41);
    ctx.closePath();
    ctx.fill();

    // Interior rosa suave de orejas
    ctx.fillStyle = "#f4b6c8";
    ctx.beginPath();
    ctx.moveTo(3, -43);
    ctx.lineTo(2, -50);
    ctx.lineTo(8, -44);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(14, -43);
    ctx.lineTo(17, -50);
    ctx.lineTo(19, -42);
    ctx.closePath();
    ctx.fill();

    // Hocico blanco
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(17, -29, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nariz y ojito tierno
    ctx.fillStyle = "#3a2832";
    ctx.beginPath();
    ctx.arc(23, -30, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(14, -34, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Brillo del ojito
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(14.8, -34.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Rubor pastel
    ctx.fillStyle = "rgba(255, 133, 181, 0.55)";
    ctx.beginPath();
    ctx.ellipse(11, -29, 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

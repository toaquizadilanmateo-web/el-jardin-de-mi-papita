export class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  spawnIntroBurst(originX, originY) {
    const kinds = ["heart", "flower", "sparkle"];
    const colors = ["#ff5d9e", "#ff9ec4", "#ffd166", "#f48fb1", "#c8e6c9"];

    for (let i = 0; i < 75; i++) {
      const angle = (Math.PI * 2 * i) / 75 + (Math.random() - 0.5) * 0.25;
      const speed = 2.8 + Math.random() * 7.8;
      this.particles.push({
        kind: kinds[i % kinds.length],
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        size: 10 + Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        decay: 0.01 + Math.random() * 0.01,
        color: colors[i % colors.length]
      });
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      if (p.kind === "heart") this.drawHeart(p.size, p.color);
      else if (p.kind === "flower") this.drawFlower(p.size, p.color);
      else this.drawSparkle(p.size, p.color);
      this.ctx.restore();
    }
  }

  drawHeart(size, color) {
    const s = size * 0.55;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(0, s * 0.6);
    this.ctx.bezierCurveTo(-s * 1.4, -s * 0.5, -s * 0.7, -s * 1.6, 0, -s * 0.5);
    this.ctx.bezierCurveTo(s * 0.7, -s * 1.6, s * 1.4, -s * 0.5, 0, s * 0.6);
    this.ctx.fill();
  }

  drawFlower(size, color) {
    const petals = 5;
    const r = size * 0.38;
    this.ctx.fillStyle = color;
    for (let i = 0; i < petals; i++) {
      const a = (Math.PI * 2 * i) / petals;
      this.ctx.beginPath();
      this.ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.75, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.fillStyle = "#fff59d";
    this.ctx.beginPath();
    this.ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawSparkle(size, color) {
    const s = size * 0.6;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -s);
    this.ctx.lineTo(s * 0.28, -s * 0.28);
    this.ctx.lineTo(s, 0);
    this.ctx.lineTo(s * 0.28, s * 0.28);
    this.ctx.lineTo(0, s);
    this.ctx.lineTo(-s * 0.28, s * 0.28);
    this.ctx.lineTo(-s, 0);
    this.ctx.lineTo(-s * 0.28, -s * 0.28);
    this.ctx.closePath();
    this.ctx.fill();
  }
}

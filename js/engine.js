import { getTileMetrics, gridToIso } from "./iso.js";
import { Wolf } from "./entities.js";

const BUSH_SPOTS = [
  { gx: 0, gy: 0, scale: 1.05 },
  { gx: 10, gy: 0, scale: 1.0 },
  { gx: 0, gy: 10, scale: 1.05 },
  { gx: 10, gy: 10, scale: 1.0 },
  { gx: 3, gy: 0, scale: 0.85 },
  { gx: 7, gy: 0, scale: 0.85 },
  { gx: 0, gy: 6, scale: 0.9 },
  { gx: 10, gy: 6, scale: 0.9 }
];

const FOUNTAIN_SPOT = { gx: 6, gy: 5 };

const CRITTERS = [
  { kind: "bunny", baseX: 4.2, baseY: 6.4, ampX: 0.55, ampY: 0.25, speed: 0.9, phase: 0.4 },
  { kind: "bird", baseX: 6.8, baseY: 3.6, ampX: 0.7, ampY: 0.35, speed: 1.3, phase: 2.1 },
  { kind: "butterfly", baseX: 3.5, baseY: 4.2, ampX: 0.9, ampY: 0.65, speed: 1.7, phase: 1.1 }
];

export class GardenEngine {
  constructor(canvas, input, garden) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.garden = garden;
    this.cols = 11;
    this.rows = 11;
    this.wolf = new Wolf(5, 5);
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.time = 0;
    this.nearFlower = null;
    this.lastScreenMetrics = null;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isPortraitMobile = this.width < 600;
    const metrics = getTileMetrics(this.width);
    const boardWidth = (this.cols + this.rows) * metrics.tileWidth * 0.5;
    const boardHeight = (this.cols + this.rows) * metrics.tileHeight * 0.5 + metrics.tileHeight * 0.8;

    const availW = this.width * (isPortraitMobile ? 0.94 : 0.88);
    const availH = this.height * (isPortraitMobile ? 0.58 : 0.74);
    const fitZoom = Math.min(availW / boardWidth, availH / boardHeight, 1);

    this.camera.zoom = Math.max(0.56, fitZoom);
    this.camera.x = 0;
    this.camera.y = isPortraitMobile ? 16 : 0;
  }

  getZoneColor(gx, gy) {
    if (gx === 5 || gy === 5) return { top: "#f7dfb9", left: "#dfc092", right: "#cfa974" };
    if (gx >= 4 && gx <= 6 && gy >= 4 && gy <= 6) return { top: "#c8efb8", left: "#9fd48d", right: "#84bd72" };
    if ((gx <= 2 && gy <= 2) || (gx >= 8 && gy >= 8)) return { top: "#ffd6e7", left: "#f3aecb", right: "#dc8fb1" };
    return { top: "#b7e7b0", left: "#8cc986", right: "#72b06c" };
  }

  drawTile(gx, gy, metrics, originX, originY) {
    const { x, y } = gridToIso(gx, gy, metrics, originX, originY);
    const hw = metrics.tileWidth * 0.5;
    const hh = metrics.tileHeight * 0.5;
    const depth = Math.max(8, metrics.tileHeight * 0.35);
    const palette = this.getZoneColor(gx, gy);
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = palette.left;
    ctx.beginPath();
    ctx.moveTo(-hw, 0); ctx.lineTo(0, hh); ctx.lineTo(0, hh + depth); ctx.lineTo(-hw, depth);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = palette.right;
    ctx.beginPath();
    ctx.moveTo(0, hh); ctx.lineTo(hw, 0); ctx.lineTo(hw, depth); ctx.lineTo(0, hh + depth);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = palette.top;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -hh); ctx.lineTo(hw, 0); ctx.lineTo(0, hh); ctx.lineTo(-hw, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  drawHighlightRing(ctx, flower, plot, x, y, tileWidth, isNear) {
    const bloomed = plot && plot.stage === "bloomed";
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.2);
    const rx = tileWidth * (isNear ? 0.44 + pulse * 0.05 : 0.39);
    const ry = rx * 0.52;

    ctx.save();
    ctx.translate(x, y + 2);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.14, ry * 1.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = bloomed
      ? "rgba(255, 133, 181, 0.16)"
      : isNear
      ? `rgba(255, 243, 176, ${0.22 + pulse * 0.16})`
      : `rgba(255, 255, 255, ${0.18 + pulse * 0.12})`;
    ctx.fill();

    ctx.setLineDash(bloomed ? [] : [7, 5]);
    ctx.lineWidth = isNear ? 4 : 3;
    ctx.strokeStyle = bloomed ? "#ff5d9e" : isNear ? "#ffe066" : "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const badgeY = -tileWidth * 0.46 - Math.sin(this.time * 3) * 3;
    ctx.fillStyle = bloomed ? "#ff5d9e" : "rgba(74, 44, 58, 0.85)";
    ctx.beginPath();
    ctx.arc(0, badgeY, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(bloomed ? "✓" : "E", 0, badgeY + 0.5);

    ctx.restore();
  }

  drawBush(ctx, x, y, tileWidth, scale) {
    const r = tileWidth * 0.18 * scale;
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(40, 70, 50, 0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 6, r * 1.25, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5aa868";
    ctx.beginPath();
    ctx.arc(-r * 0.55, 0, r * 0.72, 0, Math.PI * 2);
    ctx.arc(r * 0.55, 0, r * 0.72, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.42, r * 0.86, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff9ec4";
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.25, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.38, -r * 0.1, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawFountain(ctx, x, y, tileWidth) {
    const rx = tileWidth * 0.42;
    const ry = rx * 0.54;
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#d9d2dc";
    ctx.beginPath();
    ctx.ellipse(0, 4, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#8fd8f8";
    ctx.beginPath();
    ctx.ellipse(0, 1, rx * 0.74, ry * 0.74, 0, 0, Math.PI * 2);
    ctx.fill();

    const ripple = (this.time * 0.65) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * (1 - ripple)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 1, rx * (0.2 + ripple * 0.55), ry * (0.2 + ripple * 0.55), 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f4eff6";
    ctx.fillRect(-5, -24, 10, 24);
    ctx.beginPath();
    ctx.ellipse(0, -24, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const dropT = (this.time * 1.8 + i * 0.33) % 1;
      const dx = (i - 1) * 9 * dropT;
      const dy = -26 - Math.sin(dropT * Math.PI) * 14 + dropT * 18;
      ctx.fillStyle = "#dff6ff";
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawCritter(ctx, critter, x, y, tileWidth) {
    const s = tileWidth * 0.12;
    ctx.save();
    ctx.translate(x, y);

    if (critter.kind === "butterfly") {
      const wing = 0.35 + Math.abs(Math.sin(this.time * 12 + critter.phase)) * 0.75;
      ctx.translate(0, -18 - Math.sin(this.time * 4 + critter.phase) * 5);
      ctx.fillStyle = "#ff85b5";
      ctx.beginPath();
      ctx.ellipse(-6 * wing, 0, 7 * wing, 4.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(6 * wing, 0, 7 * wing, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (critter.kind === "bird") {
      const hop = Math.abs(Math.sin(this.time * 5 + critter.phase)) * 5;
      ctx.translate(0, -6 - hop);
      ctx.fillStyle = "#fff59d";
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.85, s * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8a65";
      ctx.beginPath();
      ctx.moveTo(s * 0.7, -1);
      ctx.lineTo(s * 1.25, 1);
      ctx.lineTo(s * 0.7, 3);
      ctx.closePath();
      ctx.fill();
    } else {
      const hop = Math.abs(Math.sin(this.time * 4 + critter.phase)) * 4;
      ctx.translate(0, -4 - hop);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.9, s * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-s * 0.25, -s * 0.95, s * 0.22, s * 0.65, -0.15, 0, Math.PI * 2);
      ctx.ellipse(s * 0.15, -s * 0.95, s * 0.22, s * 0.65, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  getFlowerScreenPos(flower) {
    if (!this.lastScreenMetrics) return null;
    const { metrics, originX, originY } = this.lastScreenMetrics;
    return gridToIso(flower.spot.gx, flower.spot.gy, metrics, originX, originY);
  }

  update(dt) {
    this.time += dt;
    const vec = this.input ? this.input.getVector() : { dx: 0, dy: 0 };
    this.wolf.update(dt, vec, this.cols, this.rows);

    if (!Number.isFinite(this.wolf.gx) || !Number.isFinite(this.wolf.gy)) {
      this.wolf.gx = 5;
      this.wolf.gy = 5;
    } else {
      this.wolf.gx = Math.max(0.15, Math.min(this.cols - 1.15, this.wolf.gx));
      this.wolf.gy = Math.max(0.15, Math.min(this.rows - 1.15, this.wolf.gy));
    }

    this.nearFlower = this.garden ? this.garden.getNearestFlower(this.wolf.gx, this.wolf.gy) : null;
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#fff5f9");
    grad.addColorStop(0.55, "#e8f7e8");
    grad.addColorStop(1, "#d5eed8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    const metrics = getTileMetrics(this.width);
    const originX = this.width * 0.5 + this.camera.x;
    const originY = this.height * (this.width < 600 ? 0.31 : 0.24) + this.camera.y;
    this.lastScreenMetrics = { metrics, originX, originY };

    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.5);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.width * 0.5, -this.height * 0.5);

    for (let gy = 0; gy < this.rows; gy++) {
      for (let gx = 0; gx < this.cols; gx++) {
        this.drawTile(gx, gy, metrics, originX, originY);
      }
    }

    const drawables = [];

    for (const bush of BUSH_SPOTS) {
      const pos = gridToIso(bush.gx, bush.gy, metrics, originX, originY);
      drawables.push({
        depth: bush.gx + bush.gy,
        draw: () => this.drawBush(ctx, pos.x, pos.y, metrics.tileWidth, bush.scale)
      });
    }

    const fountainPos = gridToIso(FOUNTAIN_SPOT.gx, FOUNTAIN_SPOT.gy, metrics, originX, originY);
    drawables.push({
      depth: FOUNTAIN_SPOT.gx + FOUNTAIN_SPOT.gy,
      draw: () => this.drawFountain(ctx, fountainPos.x, fountainPos.y, metrics.tileWidth)
    });

    if (this.garden) {
      for (const flower of this.garden.flowers) {
        const plot = this.garden.state.data.plots[flower.id];
        const pos = gridToIso(flower.spot.gx, flower.spot.gy, metrics, originX, originY);
        drawables.push({
          depth: flower.spot.gx + flower.spot.gy,
          draw: () => {
            const isNear = this.nearFlower && this.nearFlower.id === flower.id;
            this.drawHighlightRing(ctx, flower, plot, pos.x, pos.y, metrics.tileWidth, isNear);
            this.garden.drawPlotMarker(ctx, flower, plot, pos.x, pos.y, metrics.tileWidth, isNear);
          }
        });
      }
    }

    for (const critter of CRITTERS) {
      const cx = critter.baseX + Math.sin(this.time * critter.speed + critter.phase) * critter.ampX;
      const cy = critter.baseY + Math.cos(this.time * critter.speed * 0.8 + critter.phase) * critter.ampY;
      const pos = gridToIso(cx, cy, metrics, originX, originY);
      drawables.push({
        depth: cx + cy + 0.05,
        draw: () => this.drawCritter(ctx, critter, pos.x, pos.y, metrics.tileWidth)
      });
    }

    const wolfPos = gridToIso(this.wolf.gx, this.wolf.gy, metrics, originX, originY);
    drawables.push({
      depth: this.wolf.gx + this.wolf.gy,
      draw: () => {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(wolfPos.x, wolfPos.y + 4, metrics.tileWidth * 0.24, metrics.tileWidth * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fill();
        this.wolf.draw(ctx, wolfPos.x, wolfPos.y, metrics.tileWidth);
        ctx.restore();
      }
    });

    drawables.sort((a, b) => a.depth - b.depth);
    for (const item of drawables) item.draw();

    ctx.restore();
  }
}

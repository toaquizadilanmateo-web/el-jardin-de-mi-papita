import { SPECIAL_FLOWERS } from "./data.js";

export class GardenManager {
  constructor(state) {
    this.state = state;
    this.flowers = SPECIAL_FLOWERS;
  }

  getNearestFlower(gx, gy, maxDist = 1.35) {
    let best = null;
    let bestDist = maxDist;
    for (const f of this.flowers) {
      const d = Math.hypot(gx - f.spot.gx, gy - f.spot.gy);
      if (d <= bestDist) {
        best = f;
        bestDist = d;
      }
    }
    return best;
  }

  interactWithFlower(flowerId, particles, screenPos) {
    const flower = this.flowers.find((f) => f.id === flowerId);
    if (!flower) return { type: "none" };

    const plot = this.state.data.plots[flowerId];
    const inv = this.state.data.inventory;

    // Etapa 0 -> 1: plantar semilla
    if (plot.stage === 0) {
      if (inv.seeds <= 0) {
        return { type: "info", message: `No tienes más semillas para ${flower.species}.` };
      }
      inv.seeds -= 1;
      plot.stage = 1;
      this.state.save();
      return { type: "info", message: `Plantaste una semilla de ${flower.species}. Dale agua, abono y luz solar.` };
    }

    // Etapas 1 a 3: aplicar cuidados (agua, abono, luz solar)
    if (plot.stage < 4) {
      let applied = false;
      if (plot.water === 0 && inv.water > 0) {
        inv.water -= 1;
        plot.water = 1;
        applied = true;
      } else if (plot.compost === 0 && inv.compost > 0) {
        inv.compost -= 1;
        plot.compost = 1;
        applied = true;
      } else if (plot.sunlight === 0 && inv.sunlight > 0) {
        inv.sunlight -= 1;
        plot.sunlight = 1;
        applied = true;
      }

      if (!applied) {
        return { type: "info", message: `Te faltan recursos para cuidar ${flower.species}.` };
      }

      const cares = plot.water + plot.compost + plot.sunlight;
      if (cares === 1) plot.stage = 2; // Brote
      if (cares === 2) plot.stage = 3; // Crecimiento
      if (cares >= 3) {
        plot.stage = 4; // Flor adulta
        plot.bloomed = true;
        if (particles && screenPos) {
          particles.spawnIntroBurst(screenPos.x, screenPos.y - 24);
        }
      }

      this.state.save();
      if (plot.stage === 4) {
        return { type: "bloom", flower, plot };
      }
      return {
        type: "info",
        message: `${flower.species} pasó a etapa ${plot.stage}/4 (Agua ${plot.water}/1 · Abono ${plot.compost}/1 · Sol ${plot.sunlight}/1).`
      };
    }

    // Etapa 4: mostrar su recuerdo dedicado
    plot.readMessage = true;
    this.state.save();
    return { type: "story", flower, plot };
  }

  drawPlotMarker(ctx, flower, plot, x, y, tileWidth, isNear) {
    const scale = tileWidth / 96;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Aro suave de parcela
    ctx.strokeStyle = isNear ? "#ff5d9e" : "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = isNear ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Dibujar según etapa (brote ~16px alto -> adulta ~44px alto = ~2.75x)
    if (plot.stage === 1) {
      ctx.fillStyle = "#8d6e63";
      ctx.beginPath();
      ctx.ellipse(0, -2, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (plot.stage === 2) {
      // Etapa 2: brote inicial
      ctx.strokeStyle = "#5fa85b";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -16);
      ctx.stroke();
      ctx.fillStyle = "#7cc474";
      ctx.beginPath();
      ctx.ellipse(-5, -12, 5, 2.8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(5, -12, 5, 2.8, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (plot.stage === 3) {
      // Etapa 3: crecimiento
      ctx.strokeStyle = "#4d944a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -29);
      ctx.stroke();
      ctx.fillStyle = flower.color;
      ctx.beginPath();
      ctx.arc(0, -31, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (plot.stage >= 4) {
      // Etapa 4: flor adulta (~2.75x más alta que el brote)
      ctx.strokeStyle = "#3f823d";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44);
      ctx.stroke();

      ctx.fillStyle = "#68b563";
      ctx.beginPath();
      ctx.ellipse(-8, -18, 8, 4.2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(8, -22, 8, 4.2, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Corola luminosa
      const petals = 6;
      for (let i = 0; i < petals; i++) {
        const a = (Math.PI * 2 * i) / petals;
        ctx.fillStyle = i % 2 === 0 ? flower.color : flower.petalDark;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 9, -45 + Math.sin(a) * 9, 8.5, 5.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = flower.center;
      ctx.beginPath();
      ctx.arc(0, -45, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

import { GAME_CONFIG, SPECIAL_FLOWERS } from "./data.js";

export function createDefaultState() {
  const plots = {};
  for (const flower of SPECIAL_FLOWERS) {
    plots[flower.id] = {
      flowerId: flower.id,
      stage: 0, // 0: vacía, 1: semilla, 2: brote, 3: crecimiento, 4: adulta
      water: 0,
      compost: 0,
      sunlight: 0,
      bloomed: false,
      readMessage: false
    };
  }

  return {
    inventory: {
      seeds: 5,
      water: 8,
      compost: 6,
      sunlight: 6
    },
    plots,
    wolfDialogueShown: false,
    photosUnlocked: [false, false, false]
  };
}

export class GameState {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.storageKey);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        inventory: { ...base.inventory, ...(parsed.inventory || {}) },
        plots: { ...base.plots, ...(parsed.plots || {}) }
      };
    } catch {
      return createDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(GAME_CONFIG.storageKey, JSON.stringify(this.data));
    } catch {
      // Ignorar si el navegador bloquea almacenamiento
    }
  }

  getBloomedCount() {
    return Object.values(this.data.plots).filter((p) => p.stage >= 4).length;
  }
}

import { GAME_CONFIG } from "./data.js";
import { ParticleSystem } from "./particles.js";
import { GameState, createDefaultState } from "./state.js";
import { GardenManager } from "./garden.js";
import { GardenEngine } from "./engine.js";
import { InputController } from "./input.js";
import { GameUI } from "./ui.js";
import { MusicPlayer } from "./audio.js";

window.__JARDIN_MODULE_READY__ = true;

const fxCanvas = document.getElementById("fx-canvas");
const gameCanvas = document.getElementById("game-canvas");
const introScreen = document.getElementById("intro-screen");
const kittyTrigger =
  document.getElementById("kitty-trigger") ||
  document.querySelector("[data-kitty-trigger], .kitty-trigger, .intro-kitty");
const gameContainer = document.getElementById("game-container");
const hudRoot = document.getElementById("hud-root");
const modalRoot = document.getElementById("modal-root");

const particles = new ParticleSystem(fxCanvas);
particles.resize();

const state = new GameState();
const garden = new GardenManager(state);
const input = new InputController();
const music = new MusicPlayer();
const engine = new GardenEngine(gameCanvas, input, garden);

let hasStarted = false;
let gameActive = false;
let lastTime = performance.now();
let lastHudKey = "";
let musicStatus = {
  playing: false,
  track: music.getCurrentTrack(),
  volume: music.volume,
  fallback: false
};

function resetGardenRun() {
  state.data = createDefaultState();
  state.save();
  lastHudKey = "";
}

const ui = new GameUI(hudRoot, modalRoot, {
  onAction: handleInteract,
  onReset: () => {
    resetGardenRun();
    ui.showToast("Progreso reiniciado. ¡Volvamos a cultivar!");
  },
  onToggleMusic: async () => {
    const res = await music.togglePlay();
    musicStatus = { playing: res.playing, track: res.track, volume: music.volume, fallback: res.fallback };
    lastHudKey = "";
  },
  onNextTrack: () => {
    const track = music.next();
    musicStatus = { ...musicStatus, track, fallback: false };
    lastHudKey = "";
  },
  onVolume: (val) => {
    music.setVolume(val);
    musicStatus = { ...musicStatus, volume: music.volume };
  },
  onStopGardenMusic: () => {
    music.pause();
    musicStatus = { ...musicStatus, playing: false };
    lastHudKey = "";
  }
});

function handleInteract() {
  if (!gameActive || !engine.nearFlower) {
    ui.showToast("Acércate a una de las 5 parcelas del jardín.");
    return;
  }
  const screenPos = engine.getFlowerScreenPos(engine.nearFlower);
  const result = garden.interactWithFlower(engine.nearFlower.id, particles, screenPos);

  if (result.type === "bloom") {
    ui.showToast(`¡Floreció ${result.flower.species}!`);
    const bloomed = state.getBloomedCount();

    let afterFlowerClose = null;
    if (bloomed === 3 && !state.data.wolfDialogueShown) {
      state.data.wolfDialogueShown = true;
      state.save();
      afterFlowerClose = () => ui.openWolfModal();
    } else if (bloomed === 5) {
      afterFlowerClose = () => ui.openFinalLetterModal();
    }

    ui.openFlowerModal(result.flower, afterFlowerClose);
  } else if (result.type === "story") {
    ui.openFlowerModal(result.flower);
  } else if (result.message) {
    ui.showToast(result.message);
  }
  lastHudKey = "";
}

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "e") handleInteract();
});

window.addEventListener("resize", () => {
  particles.resize();
  engine.resize();
});

function burstAt(x, y) {
  if (!fxCanvas) return;
  fxCanvas.style.position = "fixed";
  fxCanvas.style.inset = "0";
  fxCanvas.style.pointerEvents = "none";
  fxCanvas.style.zIndex = "99";
  particles.resize();
  try {
    particles.spawnIntroBurst(x, y);
  } catch {
    // Si el método tiene otro nombre en particles.js, no rompe la transición
  }
}

function startAdventure(clientX, clientY) {
  if (hasStarted) return;
  hasStarted = true;

  resetGardenRun();

  const rect = kittyTrigger ? kittyTrigger.getBoundingClientRect() : null;
  const originX =
    typeof clientX === "number" && clientX > 0
      ? clientX
      : rect
        ? rect.left + rect.width / 2
        : window.innerWidth * 0.5;
  const originY =
    typeof clientY === "number" && clientY > 0
      ? clientY
      : rect
        ? rect.top + rect.height / 2
        : window.innerHeight * 0.5;

  if (kittyTrigger) {
    kittyTrigger.classList.add("is-burst");
    kittyTrigger.style.pointerEvents = "none";
  }

  burstAt(originX, originY);
  setTimeout(() => burstAt(window.innerWidth * 0.5, window.innerHeight * 0.45), 220);
  setTimeout(() => {
    burstAt(window.innerWidth * 0.3, window.innerHeight * 0.55);
    burstAt(window.innerWidth * 0.7, window.innerHeight * 0.55);
  }, 460);

  if (introScreen) introScreen.classList.add("is-leaving");

  music.playTrack(0).then((res) => {
    musicStatus = { playing: res.playing, track: res.track, volume: music.volume, fallback: res.fallback };
    lastHudKey = "";
  });

  setTimeout(() => {
    if (introScreen) introScreen.remove();
    if (gameContainer) {
      gameContainer.classList.remove("is-hidden");
      gameContainer.setAttribute("aria-hidden", "false");
    }
    engine.resize();
    gameActive = true;
    ui.renderHud(state, null, musicStatus, (dir, active) => input.setTouchDirection(dir, active));
    ui.showToast(`Bienvenida a ${GAME_CONFIG.title}`);
  }, GAME_CONFIG.transitionDurationMs);
}

if (kittyTrigger) {
  kittyTrigger.addEventListener("click", (e) => startAdventure(e.clientX, e.clientY));
} else if (introScreen) {
  introScreen.addEventListener("click", (e) => startAdventure(e.clientX, e.clientY));
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  particles.update();
  particles.draw();

  if (gameActive) {
    engine.update(dt);
    engine.render();

    const inv = state.data.inventory;
    const nearId = engine.nearFlower ? engine.nearFlower.id : "none";
    const hudKey = `${nearId}-${state.getBloomedCount()}-${inv.seeds}-${inv.water}-${inv.compost}-${inv.sunlight}-${musicStatus.playing}-${musicStatus.track.title}-${musicStatus.volume}-${musicStatus.fallback}`;
    if (hudKey !== lastHudKey) {
      lastHudKey = hudKey;
      ui.renderHud(state, engine.nearFlower, musicStatus, (dir, active) => input.setTouchDirection(dir, active));
    }
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

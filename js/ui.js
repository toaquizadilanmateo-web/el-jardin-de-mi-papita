import { MEMORY_PHOTOS, WOLF_SPECIAL_DIALOGUE, FINAL_LETTER, SECRET_BONUS } from "./data.js";

export class GameUI {
  constructor(hudRoot, modalRoot, callbacks) {
    this.hudRoot = hudRoot;
    this.modalRoot = modalRoot;
    this.onAction = callbacks.onAction;
    this.onReset = callbacks.onReset;
    this.onToggleMusic = callbacks.onToggleMusic;
    this.onNextTrack = callbacks.onNextTrack;
    this.onVolume = callbacks.onVolume;
    this.onStopGardenMusic = callbacks.onStopGardenMusic;
    this.toastTimer = null;
  }

  getUnlockedPhotos(bloomedCount) {
    return [bloomedCount >= 2, bloomedCount >= 4, bloomedCount >= 5];
  }

  renderHud(state, nearFlower, musicStatus, touchInputCallback) {
    const inv = state.data.inventory;
    const bloomed = state.getBloomedCount();
    const track = musicStatus.track;
    const isTouchDevice = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const interactLabel = nearFlower
      ? (isTouchDevice ? `Tocar: ${nearFlower.species}` : `Interactuar: ${nearFlower.species} (E)`)
      : (isTouchDevice ? "Acércate a una flor" : "Acércate a una parcela");

    this.hudRoot.innerHTML = `
      <div class="top-hud">
        <div class="preview-banner">
          Flores: ${bloomed}/5 · 🌱 ${inv.seeds} · 💧 ${inv.water} · 🌿 ${inv.compost} · ☀️ ${inv.sunlight}
        </div>
        <button type="button" id="wolf-btn" class="hud-mini-btn">🐺 Lobito</button>
        <button type="button" id="photos-btn" class="hud-mini-btn">📷 Fotos</button>
        <button type="button" id="letter-btn" class="hud-mini-btn" ${bloomed < 5 ? "disabled" : ""}>💌 Carta</button>
        <button type="button" id="reset-save-btn" class="hud-mini-btn">Reiniciar</button>
      </div>

      <div class="music-bar">
        <button type="button" id="music-toggle" class="hud-mini-btn">${musicStatus.playing ? "⏸" : "▶"}</button>
        <button type="button" id="music-next" class="hud-mini-btn">⏭</button>
        <span class="music-label">${track.title} — ${track.artist}${musicStatus.fallback ? " (sin audio)" : ""}</span>
        <input type="range" id="music-volume" min="0" max="1" step="0.05" value="${musicStatus.volume}" aria-label="Volumen" />
      </div>

      <div id="toast-box" class="toast-box is-hidden"></div>

      <button type="button" id="secret-btn" class="secret-cta ${bloomed >= 5 ? "is-ready" : "is-locked"}">
        ${SECRET_BONUS.buttonLabel}
      </button>

      <div class="action-dock">
        <button type="button" id="interact-btn" class="action-btn ${nearFlower ? "is-ready" : ""}">
          ${interactLabel}
        </button>
      </div>

      <div class="touch-dpad" aria-label="Controles táctiles">
        <button type="button" class="dpad-btn dpad-up" data-dir="up" aria-label="Arriba">▲</button>
        <button type="button" class="dpad-btn dpad-left" data-dir="left" aria-label="Izquierda">◀</button>
        <button type="button" class="dpad-btn dpad-down" data-dir="down" aria-label="Abajo">▼</button>
        <button type="button" class="dpad-btn dpad-right" data-dir="right" aria-label="Derecha">▶</button>
      </div>
    `;

    this.hudRoot.querySelector("#interact-btn")?.addEventListener("click", () => this.onAction());
    this.hudRoot.querySelector("#reset-save-btn")?.addEventListener("click", () => this.onReset());
    this.hudRoot.querySelector("#wolf-btn")?.addEventListener("click", () => this.openWolfModal());
    this.hudRoot.querySelector("#photos-btn")?.addEventListener("click", () => this.openPhotosModal(bloomed));
    this.hudRoot.querySelector("#letter-btn")?.addEventListener("click", () => this.openFinalLetterModal());
    this.hudRoot.querySelector("#secret-btn")?.addEventListener("click", () => this.openSecretModal());
    this.hudRoot.querySelector("#music-toggle")?.addEventListener("click", () => this.onToggleMusic());
    this.hudRoot.querySelector("#music-next")?.addEventListener("click", () => this.onNextTrack());
    this.hudRoot.querySelector("#music-volume")?.addEventListener("input", (e) => this.onVolume(e.target.value));

    this.hudRoot.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.dataset.dir;
      const press = (e) => {
        e.preventDefault();
        btn.classList.add("is-pressed");
        touchInputCallback(dir, true);
      };
      const release = (e) => {
        e.preventDefault();
        btn.classList.remove("is-pressed");
        touchInputCallback(dir, false);
      };
      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
    });
  }

  showToast(text) {
    const box = this.hudRoot.querySelector("#toast-box");
    if (!box) return;
    box.textContent = text;
    box.classList.remove("is-hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => box.classList.add("is-hidden"), 2800);
  }

    openFlowerModal(flower, onClose = null) {
    this.modalRoot.innerHTML = `
      <div class="story-backdrop" role="dialog" aria-modal="true">
        <div class="story-card">
          <div class="story-tag">${flower.species}</div>
          <h2 class="story-title">${flower.title}</h2>
          <p class="story-quote">${flower.quote}</p>
          <button type="button" id="close-modal-btn" class="story-close-btn">Guardar en el corazón</button>
        </div>
      </div>
    `;
    this.modalRoot.querySelector("#close-modal-btn").addEventListener("click", () => {
      this.modalRoot.innerHTML = "";
      if (typeof onClose === "function") onClose();
    });
  }


  openWolfModal() {
    this.modalRoot.innerHTML = `
      <div class="story-backdrop" role="dialog" aria-modal="true">
        <div class="story-card">
          <div class="story-tag">🐺 El lobito</div>
          <h2 class="story-title">${WOLF_SPECIAL_DIALOGUE.title}</h2>
          ${WOLF_SPECIAL_DIALOGUE.paragraphs.map((p) => `<p class="story-quote">${p}</p>`).join("")}
          <button type="button" id="close-modal-btn" class="story-close-btn">Abrazar al lobito</button>
        </div>
      </div>
    `;
    this.modalRoot.querySelector("#close-modal-btn").addEventListener("click", () => {
      this.modalRoot.innerHTML = "";
    });
  }

  openPhotosModal(bloomedCount) {
    const unlocked = this.getUnlockedPhotos(bloomedCount);
    const cards = MEMORY_PHOTOS.map((photo, idx) => {
      const isOpen = unlocked[idx];
      return `
        <div class="photo-slot ${isOpen ? "is-unlocked" : "is-locked"}">
          <strong>${photo.title}</strong>
          ${
            isOpen
              ? `<img src="${photo.src}" alt="${photo.title}" class="photo-img" onerror="this.replaceWith(Object.assign(document.createElement('p'),{className:'photo-hint',textContent:'Coloca ${photo.src} en assets/images/'}))" />`
              : `<p class="photo-hint">Bloqueada — ${photo.unlockHint}</p>`
          }
        </div>
      `;
    }).join("");

    this.modalRoot.innerHTML = `
      <div class="story-backdrop" role="dialog" aria-modal="true">
        <div class="story-card photo-card-wide">
          <div class="story-tag">Recuerdos reales</div>
          <h2 class="story-title">Nuestras fotografías</h2>
          <div class="photo-grid">${cards}</div>
          <button type="button" id="close-modal-btn" class="story-close-btn">Cerrar</button>
        </div>
      </div>
    `;
    this.modalRoot.querySelector("#close-modal-btn").addEventListener("click", () => {
      this.modalRoot.innerHTML = "";
    });
  }

  openFinalLetterModal() {
    this.modalRoot.innerHTML = `
      <div class="story-backdrop letter-backdrop" role="dialog" aria-modal="true">
        <div class="story-card letter-card">
          <div class="story-tag">🌷 Carta final</div>
          <h2 class="story-title">${FINAL_LETTER.title}</h2>
          ${FINAL_LETTER.paragraphs.map((p) => `<p class="story-quote">${p}</p>`).join("")}
          <button type="button" id="close-modal-btn" class="story-close-btn">Conservar siempre</button>
        </div>
      </div>
    `;
    this.modalRoot.querySelector("#close-modal-btn").addEventListener("click", () => {
      this.modalRoot.innerHTML = "";
    });
  }

  openSecretModal() {
    if (this.onStopGardenMusic) this.onStopGardenMusic();

    const secretAudio = new Audio(SECRET_BONUS.song.file);
    secretAudio.volume = 0.65;
    secretAudio.preload = "auto";
    let isSecretPlaying = false;
    let animId = null;

    this.modalRoot.innerHTML = `
      <div class="story-backdrop secret-backdrop" role="dialog" aria-modal="true">
        <div class="story-card secret-stage-card">
          <canvas id="secret-canvas" class="secret-canvas" width="640" height="320"></canvas>

          <div class="secret-controls">
            <button type="button" id="secret-play-btn" class="hud-mini-btn">▶ ${SECRET_BONUS.song.title}</button>
            <button type="button" id="secret-replay-btn" class="hud-mini-btn">↻ Repetir</button>
            <button type="button" id="close-secret-btn" class="story-close-btn">Cerrar</button>
          </div>

          <p class="photo-hint">${SECRET_BONUS.subtitle}</p>
        </div>
      </div>
    `;

    const canvas = this.modalRoot.querySelector("#secret-canvas");
    const ctx = canvas.getContext("2d");
    const playBtn = this.modalRoot.querySelector("#secret-play-btn");
    const replayBtn = this.modalRoot.querySelector("#secret-replay-btn");
    const closeBtn = this.modalRoot.querySelector("#close-secret-btn");

    const syncPlayLabel = () => {
      playBtn.textContent = isSecretPlaying
        ? `⏸ ${SECRET_BONUS.song.title}`
        : `▶ ${SECRET_BONUS.song.title}`;
    };

    secretAudio.play().then(() => {
      isSecretPlaying = true;
      syncPlayLabel();
    }).catch(() => {
      isSecretPlaying = false;
      syncPlayLabel();
    });

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width || 600;
      const h = rect.height || 290;
      canvas.width = Math.max(300, Math.floor(w * dpr));
      canvas.height = Math.max(220, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let size = resizeCanvas();
    let startTime = performance.now();
    let dustParticles = [];
    let fireworks = [];
    let lastFirework = 0;
    let burstTriggered = false;

    const resetSequence = () => {
      size = resizeCanvas();
      startTime = performance.now();
      dustParticles = [];
      fireworks = [];
      lastFirework = 0;
      burstTriggered = false;
    };

    const spawnDustFromBouquet = (cx, cy) => {
      for (let i = 0; i < 110; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.7 + Math.random() * 2.7;
        dustParticles.push({
          x: cx + (Math.random() - 0.5) * 130,
          y: cy + (Math.random() - 0.5) * 85,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 2 + Math.random() * 3.6,
          alpha: 1,
          color: Math.random() > 0.4 ? "#ffd6eb" : "#fff5b8"
        });
      }
    };

    const spawnFirework = (w, h) => {
      const fx = w * (0.15 + Math.random() * 0.7);
      const fy = h * (0.18 + Math.random() * 0.42);
      const colors = ["#ff6aa6", "#ffc2dc", "#ffe066", "#ffffff", "#f497c6"];
      const palette = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 30; i++) {
        const a = (Math.PI * 2 * i) / 30;
        const sp = 1.4 + Math.random() * 3.2;
        fireworks.push({
          x: fx,
          y: fy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          color: palette
        });
      }
    };

    const drawBouquet = (cx, cy, alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(1.38, 1.38);

      ctx.fillStyle = "#ffe3ee";
      ctx.beginPath();
      ctx.moveTo(-40, 10);
      ctx.lineTo(40, 10);
      ctx.lineTo(0, 82);
      ctx.closePath();
      ctx.fill();

      const blooms = [
        { dx: -28, dy: -8, r: 19, c: "#ff85b5" },
        { dx: 28, dy: -8, r: 19, c: "#ff85b5" },
        { dx: 0, dy: -22, r: 23, c: "#ff5d9e" },
        { dx: -15, dy: 8, r: 17, c: "#ffc2dc" },
        { dx: 15, dy: 8, r: 17, c: "#ffc2dc" },
        { dx: 0, dy: 14, r: 15, c: "#f497c6" }
      ];
      for (const b of blooms) {
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.arc(b.dx, b.dy, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff3b0";
        ctx.beginPath();
        ctx.arc(b.dx, b.dy, b.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawButterfly = (x, y, flap, alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      const wingScale = 0.35 + Math.abs(Math.sin(flap)) * 0.75;

      ctx.fillStyle = "#ff85b5";
      ctx.beginPath();
      ctx.ellipse(-13 * wingScale, -4, 15 * wingScale, 9.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(13 * wingScale, -4, 15 * wingScale, 9.5, 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffc2dc";
      ctx.beginPath();
      ctx.ellipse(-9 * wingScale, 7, 9 * wingScale, 6, 0.25, 0, Math.PI * 2);
      ctx.ellipse(9 * wingScale, 7, 9 * wingScale, 6, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#4a2c3a";
      ctx.fillRect(-1.5, -10, 3, 22);
      ctx.restore();
    };

    const renderAnim = (now) => {
      const t = (now - startTime) / 1000;
      const { w, h } = size;
      const cx = w * 0.5;
      const cy = h * 0.52;

      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#241326");
      bg.addColorStop(1, "#4a203d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (t > 3.2 && now - lastFirework > 650) {
        lastFirework = now;
        spawnFirework(w, h);
      }

      for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.018;
        if (p.alpha <= 0) {
          fireworks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const bouquetAlpha = t < 2.2 ? Math.min(1, t / 1.4) : Math.max(0, 1 - (t - 2.2) / 1.1);
      drawBouquet(cx, cy, bouquetAlpha);

      if (t < 3.1) {
        const bx = cx + Math.cos(t * 2.2) * 115;
        const by = cy - 35 + Math.sin(t * 4.4) * 30;
        drawButterfly(bx, by, t * 14, Math.min(1, t / 0.5));
      }

      if (t > 2.5 && !burstTriggered) {
        burstTriggered = true;
        spawnDustFromBouquet(cx, cy);
      }

      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const d = dustParticles[i];
        d.x += d.vx;
        d.y += d.vy;
        d.alpha -= 0.011;
        if (d.alpha <= 0) {
          dustParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const phrases = SECRET_BONUS.finalPhrases || ["TE QUIERO MUCHO SAMIA"];
      const phraseStart = 3.2;
      const phraseSpan = 3.6;
      const totalPhrasesTime = phraseStart + phrases.length * phraseSpan;

      if (t > phraseStart) {
        const elapsed = t - phraseStart;
        const idx = Math.min(phrases.length - 1, Math.floor(elapsed / phraseSpan));
        const localT = elapsed - idx * phraseSpan;
        const isLast = idx === phrases.length - 1;

        let textAlpha = 1;
        if (localT < 0.8) {
          textAlpha = localT / 0.8;
        } else if (!isLast && localT > phraseSpan - 0.8) {
          textAlpha = Math.max(0, (phraseSpan - localT) / 0.8);
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, textAlpha));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const baseSize = Math.max(15, Math.min(32, w * 0.048));
        ctx.font = `800 ${baseSize}px system-ui, sans-serif`;
        ctx.shadowColor = "#ff85b5";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#fff5fa";

        const line = phrases[idx];
        const maxWidth = w * 0.88;
        if (ctx.measureText(line).width > maxWidth) {
          const mid = Math.floor(line.length / 2);
          const splitAt = line.lastIndexOf(" ", mid) > 0 ? line.lastIndexOf(" ", mid) : mid;
          const part1 = line.slice(0, splitAt).trim();
          const part2 = line.slice(splitAt).trim();
          ctx.font = `800 ${Math.max(14, baseSize * 0.82)}px system-ui, sans-serif`;
          ctx.fillText(part1, cx, cy - baseSize * 0.65);
          ctx.fillText(part2, cx, cy + baseSize * 0.65);
        } else {
          ctx.fillText(line, cx, cy);
        }

        ctx.restore();
      }

      if (t > totalPhrasesTime + 8) {
        lastFirework = now;
      }

      animId = requestAnimationFrame(renderAnim);
    };

    animId = requestAnimationFrame(renderAnim);

    playBtn?.addEventListener("click", async () => {
      if (!isSecretPlaying) {
        try {
          await secretAudio.play();
          isSecretPlaying = true;
        } catch {
          isSecretPlaying = false;
        }
      } else {
        secretAudio.pause();
        isSecretPlaying = false;
      }
      syncPlayLabel();
    });

    replayBtn?.addEventListener("click", () => {
      resetSequence();
    });

    closeBtn?.addEventListener("click", () => {
      if (animId) cancelAnimationFrame(animId);
      secretAudio.pause();
      secretAudio.currentTime = 0;
      this.modalRoot.innerHTML = "";
    });
  }
}

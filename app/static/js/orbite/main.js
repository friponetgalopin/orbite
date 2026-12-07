// Boucle de jeu, entrées clavier et tactiles, record conservé dans le navigateur.
import { Game } from "./game.js";
import { Renderer } from "./render.js";

const BEST_KEY = "orbite:best";

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // stockage indisponible (navigation privée…) : le record ne sera pas gardé
  }
}

const canvas = document.querySelector("#jeu");
if (canvas) start(canvas);

function start(canvas) {
  const game = new Game();
  const renderer = new Renderer(canvas);
  let best = loadBest();

  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    game.action();
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      if (!e.repeat) game.action();
    }
  });
  window.addEventListener("resize", () => renderer.resize());

  let last = performance.now();
  function frame(now) {
    // Pas de temps limité : onglet en arrière-plan, ralentissements.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    game.update(dt);
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    renderer.draw(game, best, dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

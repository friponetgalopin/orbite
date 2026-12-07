// État et règles du jeu, sans aucune dépendance au DOM (testé dans tests/test_navigateur_jeu.py).
import { firstPlanet, nextPlanet, starBetween, WORLD_HEIGHT, WORLD_WIDTH } from "./level.js";
import { angleFrom, distance, isInsideOrbit, launchVelocity, orbitPosition } from "./physics.js";
import { createRng } from "./rng.js";

export const LAUNCH_SPEED = 430;
export const MAX_FLIGHT_TIME = 2.5;
export const START_LIVES = 3;
export const POINTS_PER_PLANET = 10;
export const POINTS_PER_STAR = 5;
export const STAR_PICKUP_RADIUS = 20;
/** Position verticale (fraction de l'écran) où la caméra place la planète courante. */
export const CAMERA_ANCHOR = 0.7;
const MAX_STEP = 1 / 120;

// phase : "ready" | "playing" | "over"
// player : { mode: "orbit", planet, angle } ou { mode: "flight", from, pos, vel, time }
// events : "launch" | "capture" | "star" | "lost" | "gameover", ceux de la dernière mise à jour
export class Game {
  constructor(seed = Date.now()) {
    this.reset(seed);
  }

  reset(seed = Date.now()) {
    this.rng = createRng(seed);
    this.phase = "ready";
    this.planets = [firstPlanet()];
    this.stars = [];
    this.player = { mode: "orbit", planet: 0, angle: -Math.PI / 2 };
    this.score = 0;
    this.lives = START_LIVES;
    this.highest = 0; // indice de la planète la plus haute atteinte
    this.cameraY = 0;
    this.events = [];
    this.ensurePlanets();
  }

  /** Action unique du joueur (clic, toucher, espace). */
  action() {
    if (this.phase === "over") {
      this.reset();
      this.phase = "playing";
      return;
    }
    if (this.phase === "ready") this.phase = "playing";
    this.launch();
  }

  launch() {
    if (this.phase !== "playing" || this.player.mode !== "orbit") return;
    const planet = this.planets[this.player.planet];
    this.player = {
      mode: "flight",
      from: this.player.planet,
      pos: orbitPosition(planet, this.player.angle),
      vel: launchVelocity(planet, this.player.angle, LAUNCH_SPEED),
      time: 0,
    };
    this.events.push("launch");
  }

  update(dt) {
    this.events = [];
    let remaining = Math.max(0, dt);
    while (remaining > 0) {
      const step = Math.min(remaining, MAX_STEP);
      this.step(step);
      remaining -= step;
    }
    this.updateCamera(dt);
  }

  playerPosition() {
    const p = this.player;
    return p.mode === "orbit" ? orbitPosition(this.planets[p.planet], p.angle) : p.pos;
  }

  /** Convertit une ordonnée du monde en ordonnée écran. */
  toScreenY(worldY) {
    return worldY - this.cameraY + WORLD_HEIGHT * CAMERA_ANCHOR;
  }

  step(dt) {
    const p = this.player;
    if (p.mode === "orbit") {
      // En attente ou en jeu : le joueur tourne autour de sa planète.
      p.angle += this.planets[p.planet].angularSpeed * dt;
      return;
    }
    if (this.phase !== "playing") return;

    p.time += dt;
    p.pos = { x: p.pos.x + p.vel.x * dt, y: p.pos.y + p.vel.y * dt };
    this.collectStars(p.pos);

    for (let i = 0; i < this.planets.length; i++) {
      if (i !== p.from && isInsideOrbit(p.pos, this.planets[i])) {
        this.capture(i, p.pos);
        return;
      }
    }
    if (this.isLost(p.pos, p.time)) this.loseLife(p.from);
  }

  capture(index, pos) {
    this.player = { mode: "orbit", planet: index, angle: angleFrom(this.planets[index], pos) };
    if (index > this.highest) {
      this.score += (index - this.highest) * POINTS_PER_PLANET;
      this.highest = index;
    }
    this.events.push("capture");
    this.ensurePlanets();
  }

  collectStars(pos) {
    for (const star of this.stars) {
      if (!star.taken && distance(star, pos) <= STAR_PICKUP_RADIUS) {
        star.taken = true;
        this.score += POINTS_PER_STAR;
        this.events.push("star");
      }
    }
  }

  isLost(pos, time) {
    const sy = this.toScreenY(pos.y);
    return (
      time > MAX_FLIGHT_TIME ||
      pos.x < -40 ||
      pos.x > WORLD_WIDTH + 40 ||
      sy < -WORLD_HEIGHT * 0.5 ||
      sy > WORLD_HEIGHT + 40
    );
  }

  loseLife(respawnPlanet) {
    this.lives -= 1;
    this.events.push("lost");
    this.player = { mode: "orbit", planet: respawnPlanet, angle: -Math.PI / 2 };
    if (this.lives <= 0) {
      this.phase = "over";
      this.events.push("gameover");
    }
  }

  updateCamera(dt) {
    const p = this.player;
    const target = this.planets[p.mode === "orbit" ? p.planet : p.from].y;
    this.cameraY += (target - this.cameraY) * (1 - Math.exp(-4 * dt));
  }

  /** Génère des planètes jusqu'à remplir largement l'écran au-dessus du joueur. */
  ensurePlanets() {
    const limit = this.cameraY - WORLD_HEIGHT * 1.5;
    let last = this.planets[this.planets.length - 1];
    while (last.y > limit || this.planets.length < 6) {
      const next = nextPlanet(this.rng, last, this.planets.length);
      const star = starBetween(this.rng, last, next);
      if (star) this.stars.push({ ...star, taken: false });
      this.planets.push(next);
      last = next;
    }
  }
}

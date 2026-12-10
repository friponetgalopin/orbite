// Gravité : loi 1/r² à portée limitée, masses, potentiel exact, générateur à graine.
// Recopié tel quel du bac à sable d'orbit-hopper (commit 95cfb27). Aucune dépendance au DOM.

export const PHYS = { T: 3, portee1: 5, portee2: 9, dt: 1 / 480, rJoueur: 3 };
export const CFG_DEF = { action: 'orbite', portee: 30, k: 2.5, taille: 'distance', marge: 0.15, treuil: 120, choc: 'rebond', loin: 0.25 };

// Densité constante : une orbite circulaire à 3 rayons dure T secondes, quelle que soit la planète.
export function masse(R) { return (4 * Math.PI ** 2 * (3 * R) ** 3) / PHYS.T ** 2; }

// Portée de la gravité : pleine jusqu'à 5 rayons, s'éteint en douceur jusqu'à 9 rayons.
export function attenuation(u) {
  if (u <= PHYS.portee1) return 1;
  if (u >= PHYS.portee2) return 0;
  const t = (u - PHYS.portee1) / (PHYS.portee2 - PHYS.portee1);
  return 1 - t * t * (3 - 2 * t);
}

// Potentiel exact de cette force : U(r) = -(mu/R) * G(r/R), avec G(u) = intégrale de u à l'infini de s(x)/x².
export const TABLE = (() => {
  const n = 4000, a = PHYS.portee1, h = (PHYS.portee2 - a) / n, g = new Float64Array(n + 1);
  const f = (x) => attenuation(x) / (x * x);
  for (let i = n - 1; i >= 0; i--) { const x0 = a + i * h; g[i] = g[i + 1] + (h * (f(x0) + 4 * f(x0 + h / 2) + f(x0 + h))) / 6; }
  return { a, h, n, g };
})();
export function integraleG(u) {
  if (u >= PHYS.portee2) return 0;
  if (u <= PHYS.portee1) return 1 / u - 1 / PHYS.portee1 + TABLE.g[0];
  const t = (u - TABLE.a) / TABLE.h, i = Math.min(TABLE.n - 1, Math.floor(t)), f = t - i;
  return TABLE.g[i] * (1 - f) + TABLE.g[i + 1] * f;
}
export function potentiel(p, r) { return (-p.mu / p.R) * integraleG(r / p.R); }

export function rngGraine(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function planete(x, y, R, teinte) { return { x, y, R, mu: masse(R), teinte }; }

// Trou noir : même loi que les planètes, mais très lourd pour sa taille. R sert d'échelle à sa gravité
// (pleine jusqu'à 5 R = 300 px, éteinte à 9 R = 540 px) ; on ne voit que son horizon : le traverser, c'est
// être aspiré. On ne s'y accroche pas (choix de gacarrere après essai, 8 déc.) : il ne sert que de fronde.
// Aucune planète n'est gardée à moins de `vide` px d'un trou noir.
export const TROU = { echelle: 60, masse: 3, horizon: 30, vide: 400 };
export function trouNoir(x, y) {
  return { x, y, R: TROU.echelle, mu: TROU.masse * masse(TROU.echelle), horizon: TROU.horizon, trou: true, teinte: 30 };
}

// Amas d'astéroïdes [x, y, rayon, nombre] : des cailloux solides, sans gravité, où l'on ne s'accroche pas ; on y
// rebondit (contact ordinaire, sans perte de vitesse). Toujours les mêmes pour un amas donné.
export function amas([x, y, r, n]) {
  const rnd = rngGraine(Math.round(x * 7 + y * 13)), L = [];
  for (let essai = 0; L.length < n && essai < n * 30; essai++) {
    const a = rnd() * 2 * Math.PI, d = r * Math.sqrt(rnd()), R = 8 + 14 * rnd(), c = { x: x + d * Math.cos(a), y: y + d * Math.sin(a), R };
    if (L.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > q.R + R + 6)) L.push({ ...c, mu: 0, caillou: true, teinte: Math.floor(rnd() * 360) });
  }
  return L;
}

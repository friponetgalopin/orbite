// Orbite imposée : à l'appui, une orbite de Kepler qui passe par la position actuelle, suivie exactement.
import { PHYS } from "./gravite.js";

// ---- Orbite imposée ----
// À l'appui, on calcule une orbite de Kepler (attraction k·μ) qui passe par la position actuelle,
// dans le sens de rotation actuel : un cercle si l'on arrive perpendiculairement, une ellipse si
// l'on arrive en biais. Son point le plus bas reste au-dessus de la surface. Tant qu'on tient,
// on suit exactement cette orbite (solution analytique, aucune dérive).
export function orbiteImposee(m, p) {
  const j = m.joueur;
  const dx = j.x - p.x, dy = j.y - p.y, r = Math.hypot(dx, dy), ux = dx / r, uy = dy / r;
  const vr0 = j.vx * ux + j.vy * uy, vt0 = j.vy * ux - j.vx * uy, v0 = Math.hypot(j.vx, j.vy);
  // S'accrocher ne ralentit jamais : l'attraction de l'orbite est celle de la planète (k·μ), ou plus forte
  // si l'on va déjà plus vite que cette orbite (on garde alors sa vitesse). Mode « distance » seulement.
  const K = m.cfg.taille === 'vitesse' ? m.cfg.k * p.mu : Math.max(m.cfg.k * p.mu, v0 * v0 * r);
  const sens = vt0 >= 0 ? 1 : -1, sortant = vr0 >= 0 ? 1 : -1;
  const rmin = p.R + PHYS.rJoueur + m.cfg.marge * p.R;
  // Taille : l'orbite passe à la distance actuelle (demi-grand axe = r), ou dépend de la vitesse d'arrivée.
  const vEff = m.cfg.taille === 'vitesse' ? v0 : Math.sqrt(K / r);
  let a = 1 / Math.max(2 / r - (vEff * vEff) / K, 1 / (3 * r));
  a = Math.max(a, (r + rmin) / 2);
  // Forme : l'aplatissement vient de l'angle d'arrivée, borné pour passer par r sans toucher la surface.
  const cosIn = v0 > 1e-9 ? Math.abs(vt0) / v0 : 1;
  let e = Math.sqrt(Math.max(0, 1 - (r * vEff * cosIn) ** 2 / (K * a)));
  e = Math.min(Math.max(e, Math.abs(1 - r / a)), 1 - rmin / a);
  const v = Math.sqrt(K * (2 / r - 1 / a)), h = Math.sqrt(K * a * (1 - e * e));
  const vt = Math.min(v, h / r), vr = Math.sqrt(Math.max(0, v * v - vt * vt));
  // Repère où l'on tourne dans le sens trigonométrique (y retourné si besoin).
  const vxS = sortant * vr * ux - sens * vt * uy, vyS = sortant * vr * uy + sens * vt * ux; // vitesse imposée (écran)
  const X = dx, Y = sens * dy, VX = vxS, VY = sens * vyS;
  const vv = VX * VX + VY * VY, rv = X * VX + Y * VY;
  const ex = ((vv - K / r) * X - rv * VX) / K, ey = ((vv - K / r) * Y - rv * VY) / K;
  const w = e > 1e-6 ? Math.atan2(ey, ex) : Math.atan2(Y, X);
  const nu = Math.atan2(Y, X) - w;
  const E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2));
  const o = { mode: 'orbite', p, a, e, w, sens, K, M0: E - e * Math.sin(E), n: Math.sqrt(K / a ** 3), tau: 0, v0, rmin,
    E, vRef: v, loin: m.cfg.loin, vmin: m.cfg.vmin, vmax: m.cfg.vmax };
  // Kepler pur se calcule exactement tant que les bornes de vitesse ne mordent pas (apoastre, périastre).
  o.exact = o.loin >= 1 && vKepler(o, Math.PI) >= o.vmin && vKepler(o, 0) <= o.vmax;
  o.periode = o.exact ? (2 * Math.PI) / o.n : periodeLissee(o);
  return o;
}

// ---- Ralentissement au loin ----
// Sur une orbite de Kepler, on va bien moins vite au point lointain qu'au point proche. Le réglage
// « loin » (s, de 0 à 1) garde exactement le même ovale mais adoucit cet écart : la vitesse le long
// de l'ovale vaut v_accroche × (v_Kepler / v_accroche)^s. s = 1 : Kepler pur ; s = 0 : vitesse
// constante. Au point d'accroche, la vitesse est la même quel que soit s.
export function vKepler(o, E) { const r = o.a * (1 - o.e * Math.cos(E)); return Math.sqrt(o.K * Math.max(2 / r - 1 / o.a, 0)); }
export function vLissee(o, E) { return Math.min(Math.max(o.vRef * (vKepler(o, E) / o.vRef) ** o.loin, o.vmin), o.vmax); }
// dE/dt : vitesse voulue divisée par la longueur d'ovale parcourue par unité de E.
export function dEdt(o, E) { const c = Math.cos(E); return vLissee(o, E) / (o.a * Math.sqrt(1 - o.e * o.e * c * c)); }
export function periodeLissee(o) {
  const N = 256; let T = 0;
  for (let i = 0; i < N; i++) T += 1 / dEdt(o, ((i + 0.5) / N) * 2 * Math.PI);
  return (T * 2 * Math.PI) / N;
}

export function pointOrbite(o, E) {
  const c = Math.cos(E), s = Math.sin(E), b = Math.sqrt(1 - o.e * o.e), d = 1 - o.e * c;
  const xp = o.a * (c - o.e), yp = o.a * b * s, vxp = (-o.a * o.n * s) / d, vyp = (o.a * o.n * b * c) / d;
  const cw = Math.cos(o.w), sw = Math.sin(o.w);
  return { x: o.p.x + xp * cw - yp * sw, y: o.p.y + o.sens * (xp * sw + yp * cw), vx: vxp * cw - vyp * sw, vy: o.sens * (vxp * sw + vyp * cw) };
}

// Équation de Kepler E − e·sin E = M : la solution est encadrée par [M − e, M + e] et la fonction croît,
// donc Newton protégé par dichotomie converge toujours, même pour une orbite très aplatie.
export function anomalie(M, e) {
  let lo = M - e, hi = M + e, E = M + e * Math.sin(M);
  for (let i = 0; i < 60; i++) {
    const f = E - e * Math.sin(E) - M;
    if (Math.abs(f) < 1e-12) break;
    if (f > 0) hi = E; else lo = E;
    let En = E - f / (1 - e * Math.cos(E));
    if (!(En > lo && En < hi)) En = (lo + hi) / 2;
    E = En;
  }
  return E;
}

export function suivreOrbite(m, dt = 0) {
  const o = m.prise;
  if (o.exact) { Object.assign(m.joueur, pointOrbite(o, anomalie(o.M0 + o.n * o.tau, o.e))); return; }
  if (dt > 0) { // Runge-Kutta 4 sur E : on reste exactement sur l'ovale, seule la cadence est intégrée
    const k1 = dEdt(o, o.E), k2 = dEdt(o, o.E + (k1 * dt) / 2), k3 = dEdt(o, o.E + (k2 * dt) / 2), k4 = dEdt(o, o.E + k3 * dt);
    o.E += ((k1 + 2 * k2 + 2 * k3 + k4) * dt) / 6;
  }
  const q = pointOrbite(o, o.E), f = vLissee(o, o.E) / Math.hypot(q.vx, q.vy);
  q.vx *= f; q.vy *= f;
  Object.assign(m.joueur, q);
}

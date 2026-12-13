// Monde généré par zones autour du joueur, sans bord ou limité à un disque (galaxie), et planète cible.
import { CFG_DEF, TROU, planete, rngGraine } from "./gravite.js";

// Monde sans bord, sans grille. Chaque zone de MONDE.zone px tire au hasard MONDE.candidats
// planètes candidates (position, rayon, « besoin d'espace »), toujours les mêmes pour une graine.
// Une candidate est gardée si aucune candidate gardée plus prioritaire n'est trop proche : c'est un
// tirage séquentiel au hasard, dont le résultat ne dépend pas de l'ordre dans lequel on explore.
// Trop proche = moins de (max(3R'+9R, 3R+9R') + 20) × besoin d'espace : l'orbite à 3 rayons de
// chaque planète reste hors de portée des autres (stable), et le besoin d'espace (de 1 à 1,65,
// tiré au hasard) crée des amas et des trouées. Seules les zones proches du joueur sont actives.
export const MONDE = { zone: 1000, candidats: 5, voisinage: 2, rMin: 18, rMax: 48 };
export function hachage(seed, i, j) {
  let h = (seed * 374761393 + i * 668265263 + j * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0;
}
export function candidatsZone(m, i, j) {
  const cle = i + ',' + j;
  let L = m.zones.get(cle);
  if (L) return L;
  const Z = MONDE.zone, rnd = rngGraine(hachage(m.seed, i, j));
  L = [];
  for (let k = 0; k < MONDE.candidats; k++) {
    const x = (i - 0.5 + rnd()) * Z, y = (j - 0.5 + rnd()) * Z, R = MONDE.rMin + rnd() * (MONDE.rMax - MONDE.rMin);
    L.push({ x, y, R, teinte: Math.floor(rnd() * 360), prio: rnd(), espace: 1 + 0.65 * rnd() ** 2, i, j, garde: undefined, p: null });
  }
  if (i === 0 && j === 0) L.push({ x: 0, y: 0, R: 30, teinte: 200, prio: 2, espace: 1, i, j, garde: undefined, p: null }); // départ
  m.zones.set(cle, L);
  return L;
}
export function tropProches(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) < (Math.max(3 * b.R + 9 * a.R, 3 * a.R + 9 * b.R) + 20) * Math.max(a.espace, b.espace);
}
// La plus grande distance d'exclusion (12 × 48 + 20) × 1,65 = 984 px reste sous la taille d'une zone :
// il suffit de regarder les 9 zones autour.
export function estGardee(m, c) {
  if (c.garde !== undefined) return c.garde;
  for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++)
    for (const d of candidatsZone(m, c.i + di, c.j + dj))
      if (d !== c && d.prio > c.prio && tropProches(c, d) && estGardee(m, d)) return (c.garde = false);
  return (c.garde = true);
}
// Une galaxie (m.rayon fini) ne garde que les planètes entièrement dans son disque, centré sur le départ.
export function planetesZone(m, i, j) {
  return candidatsZone(m, i, j).filter((c) => estGardee(m, c) && Math.hypot(c.x, c.y) + c.R <= m.rayon
      && m.trous.every((t) => Math.hypot(c.x - t.x, c.y - t.y) >= TROU.vide))
    .map((c) => c.p || (c.p = planete(c.x, c.y, c.R, c.teinte)));
}
// Planète la plus proche du point (x, y) : sert à désigner une planète d'un niveau par un endroit de la carte.
export function planeteVers(m, x, y) {
  const Z = MONDE.zone, ci = Math.round(x / Z), cj = Math.round(y / Z); let best = null, bd = Infinity;
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++)
    for (const p of planetesZone(m, i, j)) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
  return best;
}
// Met à jour les planètes actives quand le joueur change de zone.
export function actualiserMonde(m) {
  if (!m.zones) return;
  const Z = MONDE.zone, ci = Math.round(m.joueur.x / Z), cj = Math.round(m.joueur.y / Z);
  if (ci === m.ci && cj === m.cj) return;
  m.ci = ci; m.cj = cj; const v = MONDE.voisinage, L = [];
  for (let i = ci - v; i <= ci + v; i++) for (let j = cj - v; j <= cj + v; j++) L.push(...planetesZone(m, i, j));
  // Trous noirs toujours actifs (gravité). Cailloux : ceux du voisinage seulement, comme les planètes ; tous, c'était
  // plus de 200 contacts testés à chaque pas, et 192 pas par image pour la trajectoire prévue (lent sur téléphone).
  const d = (v + 0.5) * Z, pres = m.cailloux.filter((c) => Math.abs(c.x - ci * Z) <= d && Math.abs(c.y - cj * Z) <= d);
  m.planetes = L.filter((p) => p.eclatee === undefined).concat(m.trous, pres);
  m.lourds = m.planetes.filter((p) => p.mu); // ceux qui attirent : la gravité ne parcourt qu'eux
}

// planetes fourni : monde fixe (tests) ; sinon monde généré, sans bord ou de rayon donné (galaxie),
// avec ses trous noirs et ses cailloux (amas, gravite.js).
export function creerMonde(seed = 1, cfg = {}, planetes = null, rayon = Infinity, trous = [], cailloux = []) {
  const m = { seed, rayon, trous, cailloux, planetes: planetes || [], zones: planetes ? null : new Map(), ci: NaN, cj: NaN,
    prise: null, t: 0, chocs: 0, cometes: [], cfg: { ...CFG_DEF, ...cfg }, sauts: 0, atteintes: [], rndCible: rngGraine(seed * 31 + 5) };
  const p0 = planetes ? planetes[0] : planetesZone(m, 0, 0).find((q) => q.x === 0 && q.y === 0), r0 = 3 * p0.R;
  m.p0 = p0;
  m.joueur = { x: p0.x, y: p0.y - r0, vx: Math.sqrt(p0.mu / r0), vy: 0 };
  actualiserMonde(m);
  m.visitees = new Set([p0]);
  m.cible = choisirCible(m, p0);
  return m;
}

// ---- Cible ----
// Une planète à atteindre : il suffit de s'y accrocher. Elle est à quelques sauts de la planète
// d'où l'on part (entre CIBLE.min et CIBLE.max px, soit 2 à 3 voisines, les voisines étant à
// ~620 px), jamais une planète déjà atteinte. Quand on l'atteint, la suivante s'allume plus loin.
export const CIBLE = { min: 1000, max: 1600 };
export function choisirCible(m, depuis) {
  const d = (q) => Math.hypot(q.x - depuis.x, q.y - depuis.y);
  let choix = m.planetes.filter((q) => !m.visitees.has(q) && d(q) >= CIBLE.min && d(q) <= CIBLE.max);
  if (!choix.length) { // bord du monde ou tout visité : la plus proche de la fourchette
    choix = m.planetes.filter((q) => q !== depuis && !m.visitees.has(q));
    if (!choix.length) { m.visitees = new Set([depuis]); choix = m.planetes.filter((q) => q !== depuis); }
    choix.sort((a, b) => Math.abs(d(a) - CIBLE.min) - Math.abs(d(b) - CIBLE.min));
    choix = choix.slice(0, 1);
  }
  return choix[Math.floor(m.rndCible() * choix.length)];
}
export function verifierCible(m) {
  if (!m.prise || m.prise.p !== m.cible) return;
  const p = m.cible;
  m.atteintes.push({ p, sauts: m.sauts, t: m.t });
  m.visitees.add(p); m.sauts = 0;
  m.cible = choisirCible(m, p);
}

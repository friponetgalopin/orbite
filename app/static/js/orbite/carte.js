// Carte d'une galaxie (album, page de la galaxie) : toute la galaxie vue d'en haut, son bord en pointillé, ses trous
// noirs et ses amas ; les planètes visitées (carnet.js, releves) à l'encre avec leur fanion, les autres au crayon.
// Lit le carnet ; n'écrit rien.
import { releve } from "./carnet.js";
import { amas, trouNoir } from "./gravite.js";
import { creerMonde, planetesZone } from "./monde.js";
import { GALAXIES } from "./niveaux.js";
import { P, T, plein, plume, ptsCercle } from "./plume.js";

// Les planètes d'une galaxie (sans trous noirs ni cailloux), calculées une fois : la graine donne toujours les mêmes.
const cache = {};
export function planetes(gi) {
  if (cache[gi]) return cache[gi];
  const g = GALAXIES[gi], m = creerMonde(g.graine, {}, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y))), k = Math.ceil(g.rayon / 1000) + 1, L = [];
  for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) L.push(...planetesZone(m, i, j));
  return (cache[gi] = L);
}

// Dessine la carte de la galaxie gi dans le canvas c (carré, sa largeur CSS). Le thème doit être celui de la galaxie.
export function dessinerCarte(c, gi) {
  const g = GALAXIES[gi], W = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2), ctx = c.getContext('2d');
  c.width = c.height = W * d;
  const s = (W / 2 - 6) / g.rayon, avant = { ctx: P.ctx, s: P.s };
  P.ctx = ctx; P.s = 1;
  ctx.setTransform(d, 0, 0, d, W * d / 2, W * d / 2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const X = (x) => x * s, r = (R) => Math.max(2.2, R * s * 1.6); // planètes grossies pour rester lisibles
  // Le bord : là où commence la dérive.
  ctx.strokeStyle = T.crayon; ctx.lineWidth = 1; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(0, 0, g.rayon * s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = T.crayon;
  for (const q of (g.amas || []).flatMap(amas)) { ctx.beginPath(); ctx.arc(X(q.x), X(q.y), Math.max(0.8, q.R * s), 0, 7); ctx.fill(); }
  for (const [x, y] of g.trous || []) { ctx.fillStyle = T.ink; ctx.beginPath(); ctx.arc(X(x), X(y), 3.2, 0, 7); ctx.fill(); }
  for (const p of planetes(gi)) {
    const x = X(p.x), y = X(p.y), R = r(p.R);
    if (!releve(gi, p)) { plume(ptsCercle(x, y, R, p.teinte), 1, T.crayon, p.teinte, 0.15); continue; }
    ctx.fillStyle = T.ombre; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    const fx = x + R * 0.6, fy = y - R * 0.8, h = 9; // le fanion, comme en jeu (atlas.js)
    plume([fx, fy, fx, fy - h], 1, T.ink, p.teinte, 0.05, plein);
    ctx.fillStyle = T.ink; ctx.beginPath(); ctx.moveTo(fx, fy - h); ctx.lineTo(fx + 6, fy - h + 2); ctx.lineTo(fx, fy - h + 4); ctx.fill();
  }
  Object.assign(P, avant);
}

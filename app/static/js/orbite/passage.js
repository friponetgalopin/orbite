// Passage d'une galaxie à la suivante (dialog #passage), à la fin du dernier niveau : la galaxie quittée à gauche,
// la nouvelle à droite, et le vaisseau qui fait le trajet une fois, sur une route au stylo rouge (ce qui va
// arriver) qui passe à l'encre derrière lui. Lit la progression pour les étoiles ; n'écrit rien.
import { anneau, corps, vaisseau } from "./atlas.js";
import { ouvrir } from "./menus.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { P, T, habiller, plume, ptsCercle } from "./plume.js";

const $ = (id) => document.getElementById(id);
const DUREE = 1800; // ms

function planete(x, y, R, teinte, aAnneau) {
  const p = { x, y, R, teinte };
  if (aAnneau) anneau(p, Math.PI, 2 * Math.PI);
  corps(p); plume(ptsCercle(x, y, R, teinte), 1.9, T.ink, teinte, 0.4);
  if (aAnneau) anneau(p, 0, Math.PI);
}

// Une image : t de 0 (départ) à 1 (arrivée), le long d'une courbe de Bézier qui monte d'une planète à l'autre.
function dessiner(c, ga, gb, t) {
  const ctx = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight, d = c.width / W;
  const A = [48, H * 0.66], B = [W - 56, H * 0.42], K = [W * 0.48, -H * 0.1];
  const pt = (s) => [0, 1].map((i) => (1 - s) ** 2 * A[i] + 2 * (1 - s) * s * K[i] + s * s * B[i]);
  const trace = (s0, s1) => { ctx.beginPath(); for (let k = 0; k <= 40; k++) ctx.lineTo(...pt(s0 + (s1 - s0) * k / 40)); ctx.stroke(); };
  // La route part du bord de la petite planète et s'arrête avant l'anneau de la grande, quelle que soit la largeur.
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), DEBUT = 34 / L, FIN = 1 - 78 / L;
  const avant = { ctx: P.ctx, s: P.s }, s = DEBUT + (FIN - DEBUT) * t;
  P.ctx = ctx; P.s = 1;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  habiller(ga.theme); planete(...A, 22, 45, false);
  habiller(gb.theme); planete(...B, 28, 135, true);
  ctx.lineWidth = 1.4; ctx.strokeStyle = T.rouge; ctx.setLineDash([2, 6]); trace(s, FIN);
  ctx.strokeStyle = T.ink; ctx.setLineDash([]); trace(DEBUT, s);
  const [x, y] = pt(s), [x2, y2] = pt(s + 0.01);
  vaisseau(x, y, Math.atan2(y2 - y, x2 - x), gb.theme.fusee);
  Object.assign(P, avant);
}

// Ouvre le passage vers le niveau i (premier de sa galaxie). entrer : ce que fait le bouton.
export function passage(i, prog, entrer) {
  const gi = NIVEAUX[i].galaxie, ga = GALAXIES[gi - 1], gb = GALAXIES[gi];
  const L = NIVEAUX.filter((n) => n.galaxie === gi - 1), total = L.reduce((t, n) => t + (prog[n.id] || 0), 0);
  $('p-fait').textContent = `Galaxie ${gi} terminée : ${total}/${3 * L.length} ★`;
  $('p-rang').textContent = `Galaxie ${gi + 1}`;
  $('p-nom').textContent = gb.nom;
  $('p-texte').textContent = gb.accroche;
  $('p-entrer').textContent = `Entrer dans ${gb.nom[0].toLowerCase()}${gb.nom.slice(1)}`;
  $('p-entrer').onclick = entrer;
  ouvrir('passage');
  const c = $('p-route'), d = Math.min(devicePixelRatio || 1, 2);
  c.width = c.clientWidth * d; c.height = c.clientHeight * d;
  const t0 = performance.now(), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const image = (now) => {
    if (!$('passage').open) return;
    const u = calme ? 1 : Math.min(1, (now - t0) / DUREE);
    dessiner(c, ga, gb, u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
    habiller(gb.theme); // le jeu derrière est déjà dans la nouvelle galaxie
    if (u < 1) requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}

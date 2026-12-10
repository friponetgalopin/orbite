// Entrée dans une galaxie (dialog #passage), avant son niveau 1 : la galaxie d'avant à gauche (rien pour la
// première), celle où l'on entre à droite, et le vaisseau qui fait le trajet une fois, sur une route au stylo rouge
// (ce qui va arriver) qui passe à l'encre derrière lui. « Nouvelle galaxie » tant que son niveau 1 n'est pas réussi.
// Lit la progression ; n'écrit rien.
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
  const A = ga ? [48, H * 0.66] : [-30, H * 0.8], B = [W - 56, H * 0.42], K = [W * 0.48, -H * 0.1];
  const pt = (s) => [0, 1].map((i) => (1 - s) ** 2 * A[i] + 2 * (1 - s) * s * K[i] + s * s * B[i]);
  const trace = (s0, s1) => { ctx.beginPath(); for (let k = 0; k <= 40; k++) ctx.lineTo(...pt(s0 + (s1 - s0) * k / 40)); ctx.stroke(); };
  // La route part du bord de la petite planète et s'arrête avant l'anneau de la grande, quelle que soit la largeur.
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), DEBUT = 34 / L, FIN = 1 - 78 / L;
  const avant = { ctx: P.ctx, s: P.s }, s = DEBUT + (FIN - DEBUT) * t;
  P.ctx = ctx; P.s = 1;
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (ga) { habiller(ga.theme); planete(...A, 22, 45, false); }
  habiller(gb.theme); planete(...B, 28, 135, true);
  ctx.lineWidth = 1.4; ctx.strokeStyle = T.rouge; ctx.setLineDash([2, 6]); trace(s, FIN);
  ctx.strokeStyle = T.ink; ctx.setLineDash([]); trace(DEBUT, s);
  const [x, y] = pt(s), [x2, y2] = pt(s + 0.01);
  vaisseau(x, y, Math.atan2(y2 - y, x2 - x), gb.theme.fusee);
  Object.assign(P, avant);
}

// Ouvre l'entrée du niveau i (premier de sa galaxie). entrer : ce que fait le bouton.
export function passage(i, prog, entrer) {
  const gi = NIVEAUX[i].galaxie, ga = GALAXIES[gi - 1], gb = GALAXIES[gi];
  const deja = !!prog[NIVEAUX[i].id]; // pas de numéro de galaxie (gacarrere, 10 déc.) : seulement « Nouvelle galaxie » la 1re fois
  $('p-rang').textContent = deja ? '' : 'Nouvelle galaxie'; $('p-rang').hidden = deja;
  $('p-nom').textContent = gb.nom;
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

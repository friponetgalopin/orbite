// Trait à la plume (charte « carnet ») : un trait qui attaque fin, appuie, puis s'effile en se relevant, avec une
// épaisseur qui vit un peu et un tremblé léger. Tout le dessin du jeu passe par là, à l'encre comme au stylo rouge.
// Les points sont dans le repère du monde ; les épaisseurs en pixels d'écran (divisées par l'échelle P.s).
export const P = { ctx: null, s: 1 };
// Papier, encre, crayon gris, stylo rouge (ce qui va arriver : cible, lâcher, trajectoire). Mêmes valeurs que app.css.
export const T = { bg: '#eef0ea', g1: '#dde1d8', g2: '#c6ccc1', ink: '#1c2742', cr: 'rgba(28,39,66,.55)', cr2: 'rgba(28,39,66,.22)',
  crayon: '#7d8597', rouge: '#c0392b', lavis: 'rgba(192,57,43,.1)', fill: '#f8f9f5', voile: 'rgba(238,240,234,.55)', ombre: '#1c2742' };
const BASE = { ...T };
// Thème d'une galaxie (niveaux.js) : papier, quadrillage et accent des ombres ; le reste du carnet ne change pas.
export function habiller(th = {}) {
  const bg = th.papier || BASE.bg, rgb = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16)).join(',');
  Object.assign(T, BASE, { bg, g1: th.g1 || BASE.g1, g2: th.g2 || BASE.g2, fill: th.fill || BASE.fill, voile: `rgba(${rgb},.55)`, ombre: th.accent || BASE.ombre });
}
const ITALIQUE = '"EB Garamond", Georgia, serif', CHIFFRES = '"IBM Plex Mono", ui-monospace, monospace';

// Annotation en pixels d'écran, avec un liseré couleur papier pour rester lisible sur les traits.
// main : italique de planche d'astronomie (annotations) ; sinon chiffres en Plex Mono.
export function ecrire(t, x, y, coul, taille = 12, { align = 'left', main = true, rot = 0 } = {}) {
  const { ctx } = P; ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = main ? `italic 500 ${Math.round(taille * 1.3)}px ${ITALIQUE}` : `400 ${taille}px ${CHIFFRES}`;
  ctx.fillStyle = coul; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.strokeStyle = T.bg; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeText(t, 0, 0); ctx.fillText(t, 0, 0);
  ctx.restore();
}

// Bruit lisse et déterministe : le même trait garde la même forme d'une image à l'autre.
export const N = (t, g) => Math.sin(t * 1.3 + g) * 0.6 + Math.sin(t * 3.1 + g * 1.7) * 0.3 + Math.sin(t * 7.3 + g * 2.3) * 0.1;
const appui = (t) => (0.45 + 0.55 * Math.min(1, t * 5)) * (1 - 0.45 * Math.max(0, (t - 0.75) / 0.25)); // attaque, plein, levé
export const plein = () => 1;

// pts : [x0, y0, x1, y1, …] ; w : épaisseur en px d'écran ; g : graine du bruit ; trem : tremblé en px.
export function plume(pts, w, coul, g = 0, trem = 0.8, profil = appui) {
  const { ctx, s } = P, n = pts.length / 2; if (n < 2) return;
  const L = [0]; for (let i = 1; i < n; i++) { const dx = pts[2 * i] - pts[2 * i - 2], dy = pts[2 * i + 1] - pts[2 * i - 1]; L.push(L[i - 1] + Math.sqrt(dx * dx + dy * dy)); } // sqrt : hypot est lent, et plume tourne des centaines de fois par image
  const tot = L[n - 1]; if (!tot) return;
  const g1 = [], g2 = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), tx = pts[2 * b] - pts[2 * a], ty = pts[2 * b + 1] - pts[2 * a + 1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
    const nx = -ty / tl, ny = tx / tl, u = L[i] * s, hw = (w / s) * 0.5 * profil(L[i] / tot) * (1 + 0.2 * N(u / 7, g)), off = (trem / s) * N(u / 26, g + 5);
    const x = pts[2 * i] + nx * off, y = pts[2 * i + 1] + ny * off;
    g1.push(x + nx * hw, y + ny * hw); g2.push(x - nx * hw, y - ny * hw);
  }
  ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(g1[0], g1[1]);
  for (let i = 2; i < g1.length; i += 2) ctx.lineTo(g1[i], g1[i + 1]);
  for (let i = g2.length - 2; i >= 0; i -= 2) ctx.lineTo(g2[i], g2[i + 1]);
  ctx.closePath(); ctx.fill();
}

// Segment légèrement bombé (courbe = flèche relative au milieu ; 0 : droit).
export function ptsLigne(x1, y1, x2, y2, g = 0, courbe = 0.03) {
  const p = [], dx = x2 - x1, dy = y2 - y1, k = courbe * Math.sign(N(g, 1) || 1);
  for (let i = 0; i <= 14; i++) { const t = i / 14, b = k * Math.sin(Math.PI * t); p.push(x1 + dx * t - dy * b, y1 + dy * t + dx * b); }
  return p;
}

// Cercle à main : il dépasse un peu son point de départ (tour > 1) et s'écarte légèrement en finissant.
export function ptsCercle(x, y, r, g = 0, tour = 1.07, ry = 1) {
  const p = [], n = Math.max(24, Math.min(140, Math.round((r * P.s) / 2))), a0 = (g * 2.39) % (2 * Math.PI);
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + t * tour * 2 * Math.PI, rr = r * (1 + 0.018 * N(a * 2, g) + 0.035 * t);
    p.push(x + rr * Math.cos(a), y + rr * ry * Math.sin(a));
  }
  return p;
}

// Flèche : fût droit (seule l'épaisseur vit), pointe en deux coups dont le second déborde.
export function flechePlume(x1, y1, x2, y2, coul, w, g = 0) {
  const s = P.s, a = Math.atan2(y2 - y1, x2 - x1), h = 15 / s;
  plume(ptsLigne(x1, y1, x2, y2, g, 0), w, coul, g, 0.12);
  plume(ptsLigne(x2, y2, x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5), g + 1, 0), w, coul, g + 1, 0.1);
  plume(ptsLigne(x2 + (2 / s) * Math.cos(a), y2 + (2 / s) * Math.sin(a), x2 - 0.8 * h * Math.cos(a + 0.5), y2 - 0.8 * h * Math.sin(a + 0.5), g + 2, 0), w * 0.9, coul, g + 2, 0.1);
}

// Pointillés à la plume le long d'une trajectoire : de petits coups inégaux, tous les 10 px d'écran.
export function tiretsPlume(pts, coul, w = 2.2) {
  let acc = 0, d = 0, cur = null;
  for (let i = 2; i < pts.length; i += 2) {
    acc += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]) * P.s;
    if (!cur && acc > 10) { cur = [pts[i], pts[i + 1]]; acc = 0; }
    else if (cur) { cur.push(pts[i], pts[i + 1]); if (acc > 6 + 3 * N(d, 2)) { plume(cur, w, coul, d++, 0.3); cur = null; acc = 0; } }
  }
}

// Dessins propres aux planètes remarquables (album, carnet.js) : chacune garde le trait du carnet et l'accent de
// sa galaxie (T.ombre), avec un détail qu'aucune autre planète n'a. Le rouge reste réservé à ce qui va arriver.
// motif : clé de MOTIFS, donnée par `remarquables` dans niveaux.js. Dessine toute la planète, contour compris.
import { corps } from "./atlas.js";
import { P, T, plein, plume, ptsCercle } from "./plume.js";

const contour = (p, w = 1.9) => plume(ptsCercle(p.x, p.y, p.R, p.teinte), w, T.ink, p.teinte, 0.4);
const ovale = (x, y, rx, ry, rot, de = 0, a = 2 * Math.PI, n = 48) => {
  const L = []; for (let i = 0; i <= n; i++) { const t = de + ((a - de) * i) / n, u = rx * Math.cos(t), v = ry * Math.sin(t); L.push(x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)); }
  return L;
};
const dans = (p, fn) => { const { ctx } = P; ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, p.R * 0.98, 0, 7); ctx.clip(); fn(ctx); ctx.restore(); };

// L'Œil : géante à bandes, avec une tempête ovale hachurée et sa spirale.
function oeil(p) {
  corps(p);
  dans(p, (ctx) => {
    const x = p.x + p.R * 0.28, y = p.y + p.R * 0.2, rx = p.R * 0.34, ry = p.R * 0.19;
    ctx.fillStyle = T.fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.12, 0, 7); ctx.fill();
    plume(ovale(x, y, rx, ry, -0.12, 0, 2.1 * Math.PI), 1.4, T.ombre, p.teinte + 3, 0.15);
    const S = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * 4.2 * Math.PI, k = 1 - t; S.push(x + rx * 0.75 * k * Math.cos(a), y + ry * 0.75 * k * Math.sin(a)); }
    plume(S, 0.9, T.ombre, p.teinte + 7, 0.05);
  });
  contour(p);
}

// La Naine aux anneaux : une toute petite planète, trois anneaux trop grands pour elle, très inclinés.
function naine(p) {
  const bagues = [[2.4, 1.8], [3.1, 1.2], [3.7, 0.8]], rot = -0.6;
  for (const [k, w] of bagues) plume(ovale(p.x, p.y, p.R * k, p.R * k * 0.3, rot, Math.PI, 2 * Math.PI), w, T.ink, p.teinte + k, 0.2);
  corps({ ...p, teinte: p.teinte % 90 }); contour(p, 1.6); // lisse, quelle que soit sa famille
  for (const [k, w] of bagues) plume(ovale(p.x, p.y, p.R * k, p.R * k * 0.3, rot, 0, Math.PI), w, T.ink, p.teinte + k + 1, 0.2);
}

// La Couronnée : trois lunes à égale distance au-dessus d'elle, sur une orbite en pointillé, comme un diadème.
function couronnee(p) {
  const { ctx, s } = P, rx = p.R * 1.5, ry = p.R * 1.5, rot = 0;
  const lunes = [-2.3, -Math.PI / 2, -0.84].map((a) => [p.x + rx * Math.cos(a) * Math.cos(rot) - ry * Math.sin(a) * Math.sin(rot), p.y + rx * Math.cos(a) * Math.sin(rot) + ry * Math.sin(a) * Math.cos(rot)]);
  ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.setLineDash([3 / s, 4 / s]); ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, rot, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  corps(p); contour(p);
  lunes.forEach(([x, y], i) => { const l = { x, y, R: p.R * 0.2, teinte: p.teinte + 40 + i * 13 }; corps(l); plume(ptsCercle(x, y, l.R, l.teinte), 1.3, T.ink, l.teinte, 0.2); });
}

// La Sentinelle : presque toute dans la nuit, hachurée serré à l'accent ; un mince croissant éclairé veille.
function sentinelle(p) {
  const { ctx, s } = P;
  ctx.fillStyle = T.fill; ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, 7); ctx.clip();
  ctx.beginPath(); ctx.rect(p.x - 2 * p.R, p.y - 2 * p.R, 4 * p.R, 4 * p.R); ctx.arc(p.x - p.R * 0.78, p.y - p.R * 0.5, p.R * 0.98, 0, 7); ctx.clip('evenodd');
  ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath();
  for (let k = -p.R * 3; k < p.R * 3; k += 3.2 / s) { ctx.moveTo(p.x + k - p.R, p.y - p.R); ctx.lineTo(p.x + k + p.R, p.y + p.R); ctx.moveTo(p.x + k + p.R, p.y - p.R); ctx.lineTo(p.x + k - p.R, p.y + p.R); }
  ctx.stroke(); ctx.restore();
  contour(p);
}

// La Vigie : deux aiguilles rocheuses qui dépassent du bord, un fanion sur la plus haute.
function vigie(p) {
  const a = -1.15, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, base = p.R * 0.9, h = p.R * 0.95, l = p.R * 0.32;
  const pt = (d, c) => [p.x + ux * d + vx * c, p.y + uy * d + vy * c];
  const pic = [...pt(base - p.R * 0.2, -l * 2.2), ...pt(base + h * 0.5, -l * 1.3), ...pt(base + h * 0.2, -l * 0.7), ...pt(base + h, 0), ...pt(base + h * 0.45, l * 0.6), ...pt(base - p.R * 0.2, l * 1.2)];
  corps(p);
  const { ctx, s } = P, chemin = () => { ctx.beginPath(); ctx.moveTo(pic[0], pic[1]); for (let i = 2; i < pic.length; i += 2) ctx.lineTo(pic[i], pic[i + 1]); };
  ctx.fillStyle = T.fill; chemin(); ctx.fill();
  ctx.save(); chemin(); ctx.clip(); const [sx, sy] = pt(base + h, 0), [bx, by] = pt(base - p.R * 0.2, 0); // versant à l'ombre
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(bx, by); ctx.lineTo(...pt(base - p.R * 0.2, l * 1.2)); ctx.clip();
  ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath();
  for (let k = -p.R * 4; k < p.R * 4; k += 4 / s) { ctx.moveTo(p.x + k - 2 * p.R, p.y - 2 * p.R); ctx.lineTo(p.x + k + 2 * p.R, p.y + 2 * p.R); }
  ctx.stroke(); ctx.restore();
  plume(pic, 1.6, T.ink, p.teinte + 3, 0.1, plein); contour(p); // le bord passe devant le pied des aiguilles
  const [hx, hy] = pt(base + h, 0), m = p.R * 0.55, [fx, fy] = [hx + ux * m, hy + uy * m];
  plume([hx, hy, fx, fy], 1.1, T.ink, p.teinte + 9, 0.05, plein);
  ctx.fillStyle = T.ombre; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + vx * m * 0.6 - ux * m * 0.15, fy + vy * m * 0.6 - uy * m * 0.15); ctx.lineTo(fx - ux * m * 0.32, fy - uy * m * 0.32); ctx.fill();
}

// La Taillée : une pierre de carrière, contour à facettes et arêtes, les faces à l'ombre hachurées à l'accent.
function taillee(p) {
  const { ctx, s } = P, n = 9, cx = p.x, cy = p.y, S = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI - 0.3, r = p.R * (0.93 + 0.1 * Math.sin(i * 2.7)); S.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  const c = [cx - p.R * 0.12, cy - p.R * 0.1];
  ctx.fillStyle = T.fill; ctx.beginPath(); S.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
  S.forEach(([x, y], i) => {
    const [x2, y2] = S[(i + 1) % n], mx = (x + x2) / 2 - cx, my = (y + y2) / 2 - cy;
    if (mx + my > p.R * 0.15) { // faces tournées à l'opposé de la lumière (en haut à gauche)
      ctx.save(); ctx.beginPath(); ctx.moveTo(...c); ctx.lineTo(x, y); ctx.lineTo(x2, y2); ctx.clip();
      ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath();
      for (let k = -p.R * 3; k < p.R * 3; k += (mx + my > p.R * 0.9 ? 3 : 5) / s) { ctx.moveTo(cx + k - p.R, cy - p.R); ctx.lineTo(cx + k + p.R, cy + p.R); }
      ctx.stroke(); ctx.restore();
    }
    plume([...c, x, y], 0.8, T.ink, p.teinte + i, 0.05, plein);
  });
  plume([...S.flat(), ...S[0]], 1.9, T.ink, p.teinte, 0.15, plein);
}

// La Frileuse : une calotte de neige au bord festonné sur une roche striée, et des glaçons pendus sous elle, trop longs.
function frileuse(p) {
  const { ctx } = P;
  corps({ ...p, teinte: p.teinte % 90 }); // lisse, quelle que soit sa famille
  dans(p, () => {
    const F = []; for (let i = 0; i <= 24; i++) { const t = i / 24; F.push(p.x - p.R + 2 * p.R * t, p.y - p.R * (0.38 + 0.07 * Math.sin(t * 19))); }
    for (const dy of [-0.05, 0.22, 0.5]) { const L = []; for (let i = 0; i <= 16; i++) { const t = i / 16; L.push(p.x - p.R + 2 * p.R * t, p.y + p.R * (dy + 0.05 * Math.sin(t * 7 + dy * 9))); } plume(L, 0.9, T.ombre, p.teinte + dy * 10, 0.2); } // roche sous la neige
    ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(p.x - p.R, p.y - p.R); for (let i = 0; i < F.length; i += 2) ctx.lineTo(F[i], F[i + 1]); ctx.lineTo(p.x + p.R, p.y - p.R); ctx.fill();
    plume(F, 1.1, T.ombre, p.teinte + 5, 0.15);
  });
  contour(p);
  [[0.55, 0.45], [0.3, 0.75], [0.05, 0.55], [-0.2, 0.85], [-0.45, 0.4]].forEach(([d, l], i) => { // [décalage depuis le bas, longueur] en R
    const a = Math.PI / 2 + d, w = 0.07, b1 = [p.x + p.R * 0.97 * Math.cos(a - w), p.y + p.R * 0.97 * Math.sin(a - w)], b2 = [p.x + p.R * 0.97 * Math.cos(a + w), p.y + p.R * 0.97 * Math.sin(a + w)];
    const pointe = [p.x + p.R * Math.cos(a) * 0.95, p.y + p.R * (0.95 + l)];
    ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(...b1); ctx.lineTo(...pointe); ctx.lineTo(...b2); ctx.fill();
    plume([...b1, ...pointe, ...b2], 1.2, T.ink, p.teinte + i, 0.05, plein);
    plume([(b1[0] + b2[0]) / 2 + p.R * 0.03, (b1[1] + b2[1]) / 2, pointe[0] + p.R * 0.01, pointe[1] - p.R * l * 0.3], 0.8, T.ombre, p.teinte + i + 7, 0.05);
  });
}

// La Craquelée : sa glace s'est fendue en plaques, séparées par des chenaux hachurés à l'accent.
const PLAQUES = [[-0.5, -0.45], [0.25, -0.55], [0.7, 0.05], [-0.1, 0.05], [-0.65, 0.35], [0.3, 0.6], [-0.15, -0.95], [0.95, -0.6], [-1, -0.2], [0.9, 0.75], [-0.3, 0.95]];
function craquelee(p) {
  const { ctx, s } = P, hach = (pas) => { ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath(); for (let k = -p.R * 3; k < p.R * 3; k += pas / s) { ctx.moveTo(p.x + k - p.R, p.y - p.R); ctx.lineTo(p.x + k + p.R, p.y + p.R); } ctx.stroke(); };
  corps({ ...p, teinte: p.teinte % 90 });
  dans(p, () => {
    hach(1.6); // les chenaux, sous les plaques
    PLAQUES.forEach(([cx, cy], i) => { // une plaque : la cellule de Voronoï de son centre, rétrécie
      const L = [];
      for (let a = 0; a < 64; a++) {
        const t = (a / 64) * 2 * Math.PI, ux = Math.cos(t), uy = Math.sin(t); let r = 3;
        for (const [ox, oy] of PLAQUES) { const dx = ox - cx, dy = oy - cy, d = ux * dx + uy * dy; if (d > 0) r = Math.min(r, (dx * dx + dy * dy) / (2 * d)); }
        r = Math.max(0, r - 0.06); L.push(p.x + p.R * (cx + r * ux), p.y + p.R * (cy + r * uy));
      }
      ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(L[0], L[1]); for (let k = 2; k < L.length; k += 2) ctx.lineTo(L[k], L[k + 1]); ctx.fill();
      plume([...L, L[0], L[1]], 1, T.ink, p.teinte + i, 0.1, plein);
    });
    ctx.beginPath(); ctx.rect(p.x - 2 * p.R, p.y - 2 * p.R, 4 * p.R, 4 * p.R); ctx.arc(p.x - p.R * 0.45, p.y - p.R * 0.45, p.R * 1.05, 0, 7); ctx.clip('evenodd');
    hach(4.5); // l'ombre de la sphère, par-dessus
  });
  contour(p);
}

// L'Écho (Dédale) : la planète et deux reprises d'elle-même au crayon, décalées vers l'arrière, de plus en plus pâles,
// comme si elle venait de ressortir d'un trou de ver.
function echo(p) {
  const { ctx } = P;
  for (const [k, al] of [[2, 0.3], [1, 0.55]]) {
    const q = { ...p, x: p.x - p.R * 0.55 * k, y: p.y + p.R * 0.4 * k };
    ctx.globalAlpha = al; plume(ptsCercle(q.x, q.y, p.R, p.teinte + k), 1.2, T.crayon, p.teinte + k, 0.3); ctx.globalAlpha = 1;
  }
  corps(p); contour(p);
  for (const k of [1.35, 1.65]) plume(ovale(p.x, p.y, p.R * k, p.R * k, 0, -1.4, 0.2, 24), 1.1, T.ombre, p.teinte + k * 5, 0.1); // l'onde
}

// La Coupée (Dédale) : tranchée net en deux, les moitiés glissées l'une contre l'autre ; la coupe est hachurée.
function coupee(p) {
  const { ctx, s } = P, d = p.R * 0.22, a = 0.35, ux = Math.cos(a), uy = Math.sin(a); // le plan de coupe, presque vertical
  for (const g of [-1, 1]) {
    const q = { ...p, x: p.x - uy * g * d * 0.3 + ux * g * d, y: p.y + ux * g * d * 0.3 + uy * g * d };
    ctx.save(); ctx.beginPath(); // demi-plan du côté g de la coupe
    ctx.moveTo(p.x - ux * 3 * p.R, p.y - uy * 3 * p.R); ctx.lineTo(p.x + ux * 3 * p.R, p.y + uy * 3 * p.R);
    ctx.lineTo(p.x + ux * 3 * p.R - uy * g * 3 * p.R, p.y + uy * 3 * p.R + ux * g * 3 * p.R); ctx.lineTo(p.x - ux * 3 * p.R - uy * g * 3 * p.R, p.y - uy * 3 * p.R + ux * g * 3 * p.R);
    ctx.closePath(); ctx.translate(q.x - p.x, q.y - p.y); ctx.clip();
    corps(p); contour(p); plume([p.x - ux * p.R, p.y - uy * p.R, p.x + ux * p.R, p.y + uy * p.R], 2.6, T.ink, p.teinte + g, 0.05, plein); // le bord de la coupe (à moitié dans le clip)
    ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath(); // la face tranchée, en mince bande hachurée
    for (let k = -p.R; k <= p.R; k += 3 / s) { const x = p.x + ux * k, y = p.y + uy * k; ctx.moveTo(x, y); ctx.lineTo(x - uy * g * 4 / s, y + ux * g * 4 / s); }
    ctx.stroke(); ctx.restore();
  }
}

export const MOTIFS = { oeil, naine, couronnee, sentinelle, vigie, taillee, frileuse, craquelee, echo, coupee };
export function remarquable(p, motif) { MOTIFS[motif](p); }

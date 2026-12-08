// Icône de l'appli (uv run icons) : une planète à anneau avec son ombre, tracée par le code du jeu sur le papier
// du carnet. Le dessin tient dans les 80 % du centre (zone sûre des icônes masquables).
import { anneau, corps } from "./atlas.js";
import { P, T, plume, ptsCercle } from "./plume.js";

export function dessinerIcone(ctx, taille) {
  const W = 100, k = taille / W;
  P.ctx = ctx; P.s = 1.3; // l'échelle du trait est fixe dans le carré de 100 : il grossit avec l'icône
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, W);
  ctx.strokeStyle = T.g1; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let x = 12.5; x < W; x += 12.5) { ctx.moveTo(x, 0); ctx.lineTo(x, W); ctx.moveTo(0, x); ctx.lineTo(W, x); }
  ctx.stroke();
  const p = { x: 50, y: 51, R: 21, teinte: 100 };
  rouge(p, Math.PI, 2 * Math.PI);
  anneau(p, Math.PI, 2 * Math.PI, 3);
  corps(p);
  P.s = 8; const bord = ptsCercle(p.x, p.y, p.R, p.teinte, 1.04); P.s = 1.3; // assez de points pour un cercle lisse
  plume(bord, 3, T.ink, p.teinte, 0.3);
  anneau(p, 0, Math.PI, 3);
  rouge(p, 0, Math.PI);
}

// Second anneau, au stylo rouge, incliné dans l'autre sens : moitié arrière (π → 2π) avant la planète.
function rouge(p, de, a) {
  const pts = [], rot = 0.15;
  for (let i = 0; i <= 60; i++) {
    const t = de + ((a - de) * i) / 60, x = 1.7 * p.R * Math.cos(t), y = 0.38 * p.R * Math.sin(t);
    pts.push(p.x + x * Math.cos(rot) - y * Math.sin(rot), p.y + x * Math.sin(rot) + y * Math.cos(rot));
  }
  plume(pts, 2.6, T.rouge, 9 + de, 0.2, (t) => 0.6 + 0.4 * Math.sin(Math.PI * t));
}

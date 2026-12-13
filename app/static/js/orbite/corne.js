// Trous de ver en corne (galaxie du Dédale, décidé avec gacarrere le 13 déc.) : fixes, sans gravité, sans contact.
// On entre par le pavillon (la grande bouche) : on ressort par le col, dans la direction de la corne, toujours à
// CORNE.v, quelles que soient la vitesse et la direction d'arrivée. À contresens (par le col), on la traverse sans
// effet. Une orbite tenue qui passe par le pavillon est cassée : on est éjecté pareil.
// physique.js l'applique à chaque pas, donc la trajectoire prévue (prediction) montre l'éjection d'avance.
export const CORNE = { v: 1200, L: 220, R: 96, col: 16 }; // v : 120 km/s ; L : longueur ; R : rayon du pavillon ; col : rayon du col

// [x, y, angle de sortie en degrés] : le centre de la corne et la direction où elle envoie.
export function corne([x, y, angle], L = CORNE.L) {
  const a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a);
  return { x, y, ux, uy, bx: x - (ux * L) / 2, by: y - (uy * L) / 2, sx: x + (ux * L) / 2, sy: y + (uy * L) / 2 };
}

// Le pas qui va de (x0, y0) à (x1, y1) franchit-il la bouche du pavillon dans le sens de la corne ?
export function entre(c, x0, y0, x1, y1) {
  const a0 = (x0 - c.bx) * c.ux + (y0 - c.by) * c.uy, a1 = (x1 - c.bx) * c.ux + (y1 - c.by) * c.uy;
  if (!(a0 < 0 && a1 >= 0)) return false;
  const t = a0 / (a0 - a1), px = x0 + (x1 - x0) * t - c.bx, py = y0 + (y1 - y0) * t - c.by;
  return Math.abs(px * -c.uy + py * c.ux) <= CORNE.R;
}

// Après un pas : si le joueur est entré dans un pavillon, il ressort du col, éjecté. Renvoie la corne, ou null.
export function aspirer(m, x0, y0) {
  const j = m.joueur;
  for (const c of m.cornes) {
    if (!entre(c, x0, y0, j.x, j.y)) continue;
    j.x = c.sx + c.ux * CORNE.col; j.y = c.sy + c.uy * CORNE.col; j.vx = c.ux * CORNE.v; j.vy = c.uy * CORNE.v;
    return c;
  }
  return null;
}

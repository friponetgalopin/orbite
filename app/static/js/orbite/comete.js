// Comètes (galaxie du Givre, décidé avec gacarrere le 10 déc.) : elles traversent la galaxie en ligne droite, à
// vitesse fixe, puis repartent du bord opposé, sur la même ligne. Pas de gravité, pas d'accroche. Deux effets :
//   - la queue pousse : en vol libre, y être accélère dans le sens de la comète, jusqu'à COMETE.courant ;
//   - la tête casse l'orbite : si elle entre dans l'ovale qu'on tient, on repart en vol libre.
// La position ne dépend que du temps du monde (m.t) : la trajectoire prévue (prediction) les voit bouger juste.
export const COMETE = { R: 16, queue: 1100, largeur: [70, 320], pousse: 900, courant: 520 };

// [x, y, angle en degrés, vitesse px/s] : position à t = 0, direction, vitesse. La ligne coupe le disque de rayon
// `rayon` sur une corde [−h, h] (h : demi-corde), le long de laquelle la tête avance et revient au début.
export function comete([x, y, angle, v], rayon) {
  const a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), s0 = x * ux + y * uy, dx = x - s0 * ux, dy = y - s0 * uy;
  return { ux, uy, v, dx, dy, s0, h: Math.sqrt(Math.max(0, rayon * rayon - dx * dx - dy * dy)) };
}
// Tête au temps t, et longueur de queue visible (la queue naît avec la comète au bord d'entrée).
export function tete(c, t) {
  const L = 2 * c.h, s = -c.h + ((((c.s0 + c.h + c.v * t) % L) + L) % L);
  return { x: c.dx + s * c.ux, y: c.dy + s * c.uy, queue: Math.min(COMETE.queue, s + c.h) };
}
// Le point (x, y) est-il dans la queue ? Elle s'élargit de largeur[0] à largeur[1] derrière la tête.
export function dansQueue(c, q, x, y) {
  const rx = x - q.x, ry = y - q.y, arriere = -(rx * c.ux + ry * c.uy), cote = Math.abs(rx * c.uy - ry * c.ux);
  if (arriere < 0 || arriere > q.queue) return false;
  const [w0, w1] = COMETE.largeur;
  return cote <= (w0 + ((w1 - w0) * arriere) / COMETE.queue) / 2;
}
// Vol libre : la queue pousse dans le sens de la comète tant qu'on y va moins vite que le courant.
export function pousser(m, dt) {
  const j = m.joueur;
  for (const c of m.cometes) {
    const q = tete(c, m.t); if (!dansQueue(c, q, j.x, j.y)) continue;
    const dv = Math.min(COMETE.pousse * dt, COMETE.courant - (j.vx * c.ux + j.vy * c.uy));
    if (dv > 0) { j.vx += dv * c.ux; j.vy += dv * c.uy; }
  }
}
// Orbite tenue : une tête dans l'ovale (somme des distances aux deux foyers < 2a, avec la marge de la tête) la casse.
export function teteDansOrbite(m) {
  const o = m.prise, fx = o.p.x - 2 * o.a * o.e * Math.cos(o.w), fy = o.p.y - 2 * o.a * o.e * o.sens * Math.sin(o.w);
  return m.cometes.some((c) => { const q = tete(c, m.t); return Math.hypot(q.x - o.p.x, q.y - o.p.y) + Math.hypot(q.x - fx, q.y - fy) < 2 * (o.a + COMETE.R); });
}

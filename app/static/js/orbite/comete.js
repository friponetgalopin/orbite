// Comètes (galaxie du Givre, décidé avec gacarrere le 10 déc.) : elles traversent la galaxie en ligne droite, à
// vitesse fixe, sortent entièrement, puis reviennent par le bord opposé, sur la même ligne. Pas de gravité, pas d'accroche. Deux effets :
//   - la queue pousse : en vol libre, elle souffle en s'éloignant de la tête (sens de la matière de la queue et du
//     dessin, gacarrere 10 déc.), jusqu'à COMETE.courant ;
//   - la tête casse l'orbite : si elle entre dans l'ovale qu'on tient, on repart en vol libre.
// La position ne dépend que du temps du monde (m.t) : la trajectoire prévue (prediction) les voit bouger juste.
// hors : la tête ne revient au bord opposé qu'une fois si loin que sa queue est sortie entière et hors de vue, même en dérive.
export const COMETE = { R: 16, queue: 1100, largeur: [40, 320], pousse: 900, courant: 520, hors: 1600 };

// [x, y, angle en degrés, vitesse px/s] : position à t = 0, direction, vitesse. La ligne coupe le disque de la galaxie,
// agrandi de la queue et de `hors`, sur une corde [−h, h] (h : demi-corde), que la tête parcourt puis recommence.
export function comete([x, y, angle, v], galaxie) {
  const rayon = galaxie + COMETE.queue + COMETE.hors, a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), s0 = x * ux + y * uy, dx = x - s0 * ux, dy = y - s0 * uy;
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
// Vol libre : la queue souffle vers l'arrière de la comète tant qu'on y va moins vite que le courant.
export function pousser(m, dt) {
  const j = m.joueur;
  for (const c of m.cometes) {
    const q = tete(c, m.t); if (!dansQueue(c, q, j.x, j.y)) continue;
    const dv = Math.min(COMETE.pousse * dt, COMETE.courant + (j.vx * c.ux + j.vy * c.uy));
    if (dv > 0) { j.vx -= dv * c.ux; j.vy -= dv * c.uy; m.pousse = true; } // m.pousse : l'album (niveau.js)
  }
}
// Orbite tenue : elle casse quand une tête entre dans l'ovale (somme des distances aux deux foyers < 2a, sans marge :
// pas avant que la tête touche la ligne). Une tête déjà dedans à l'accroche ne casse rien : on peut toujours s'accrocher.
export function teteEntre(m) {
  const o = m.prise, fx = o.p.x - 2 * o.a * o.e * Math.cos(o.w), fy = o.p.y - 2 * o.a * o.e * o.sens * Math.sin(o.w);
  const dans = m.cometes.map((c) => { const q = tete(c, m.t); return Math.hypot(q.x - o.p.x, q.y - o.p.y) + Math.hypot(q.x - fx, q.y - fy) < 2 * o.a; });
  const avant = o.cometes || dans; o.cometes = dans;
  return dans.some((d, i) => d && !avant[i]);
}

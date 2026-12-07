// Un pas de simulation, l'accroche (appuyer / lâcher), les contacts, l'énergie et la trajectoire prédite.
import { PHYS, attenuation, potentiel } from "./gravite.js";
import { actualiserMonde, verifierCible } from "./monde.js";
import { orbiteImposee, suivreOrbite } from "./orbite.js";

export { creerMonde } from "./monde.js";

export function facteur(m, p) { return m.prise && m.prise.mode !== 'corde' && m.prise.p === p ? m.cfg.k : 1; }

export function acceleration(m, x, y) {
  let ax = 0, ay = 0;
  for (const p of m.planetes) {
    const dx = p.x - x, dy = p.y - y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), u = r / p.R;
    if (u >= PHYS.portee2) continue;
    const a = (facteur(m, p) * p.mu * attenuation(u)) / r2;
    ax += (a * dx) / r; ay += (a * dy) / r;
  }
  return [ax, ay];
}

// Corde : la tension est dirigée vers la planète, donc le moment cinétique se conserve.
// Quand le treuil raccourcit la corde, la vitesse tangentielle augmente en 1/longueur.
export function tendreCorde(m, dt) {
  const c = m.prise, p = c.p, j = m.joueur;
  const Lmin = p.R + PHYS.rJoueur + 6;
  const Ldot = c.L > Lmin ? -m.cfg.treuil : 0;
  c.L = Math.max(Lmin, c.L + Ldot * dt);
  const dx = j.x - p.x, dy = j.y - p.y, r = Math.hypot(dx, dy);
  if (r <= c.L) return; // corde détendue : vol libre
  const ux = dx / r, uy = dy / r, tx = -uy, ty = ux;
  const vr = j.vx * ux + j.vy * uy, vt = j.vx * tx + j.vy * ty;
  const vtN = (vt * r) / c.L, vrN = Math.min(vr, Ldot);
  j.x = p.x + ux * c.L; j.y = p.y + uy * c.L;
  j.vx = vrN * ux + vtN * tx; j.vy = vrN * uy + vtN * ty;
}

// Contact : rebond élastique ou glissade, les deux gardent la norme de la vitesse.
export function collisions(m) {
  const j = m.joueur;
  for (const p of m.planetes) {
    const dx = j.x - p.x, dy = j.y - p.y, r = Math.hypot(dx, dy), rmin = p.R + PHYS.rJoueur;
    if (r >= rmin) continue;
    const ux = dx / r, uy = dy / r;
    j.x = p.x + ux * rmin; j.y = p.y + uy * rmin;
    const vr = j.vx * ux + j.vy * uy;
    if (vr >= 0) continue;
    m.chocs++;
    if (m.cfg.choc === 'rebond') { j.vx -= 2 * vr * ux; j.vy -= 2 * vr * uy; }
    else {
      const v = Math.hypot(j.vx, j.vy);
      let tx = j.vx - vr * ux, ty = j.vy - vr * uy, t = Math.hypot(tx, ty);
      if (t < 1e-6) { tx = -uy; ty = ux; t = 1; }
      j.vx = (tx / t) * v; j.vy = (ty / t) * v;
    }
  }
}

// Verlet vitesse : l'énergie dérive très peu, même sur de longues orbites.
// Bornes de vitesse : jamais au ralenti, jamais hallucinant. La direction est gardée, seule la norme est ramenée.
function borner(m) {
  const j = m.joueur, v = Math.hypot(j.vx, j.vy);
  if (v < 1e-9) return;
  const f = Math.min(Math.max(v, m.cfg.vmin), m.cfg.vmax) / v;
  j.vx *= f; j.vy *= f;
}
export function pas(m, dt = PHYS.dt) {
  actualiserMonde(m);
  if (m.prise && m.prise.mode === 'orbite') {
    m.prise.tau += dt; suivreOrbite(m, dt);
    // Si l'orbite traverse une autre planète, elle se casse : on repart en vol libre.
    for (const q of m.planetes) if (q !== m.prise.p && distance(m, q) < q.R + PHYS.rJoueur) { m.prise = null; m.casse = true; collisions(m); break; }
    m.t += dt;
    return;
  }
  const j = m.joueur;
  let [ax, ay] = acceleration(m, j.x, j.y);
  j.vx += (ax * dt) / 2; j.vy += (ay * dt) / 2;
  j.x += j.vx * dt; j.y += j.vy * dt;
  [ax, ay] = acceleration(m, j.x, j.y);
  j.vx += (ax * dt) / 2; j.vy += (ay * dt) / 2;
  if (m.prise && m.prise.mode === 'corde') tendreCorde(m, dt);
  collisions(m);
  borner(m);
  m.t += dt;
}

export function distance(m, p) { return Math.hypot(m.joueur.x - p.x, m.joueur.y - p.y); }
export function vitesse(m) { return Math.hypot(m.joueur.vx, m.joueur.vy); }

// Planète dont la surface est la plus proche, parmi celles que la corde atteint (« portee » rayons ;
// la gravité, elle, porte toujours à 9 rayons).
export function planeteProche(m) {
  let best = null, bd = Infinity;
  for (const p of m.planetes) {
    const r = distance(m, p);
    if (r / p.R >= m.cfg.portee) continue;
    if (r - p.R < bd) { bd = r - p.R; best = p; }
  }
  return best;
}

export function appuyer(m) {
  if (m.prise) return false;
  const p = planeteProche(m);
  if (!p) return false;
  if (m.cfg.action === 'orbite') { m.prise = orbiteImposee(m, p); suivreOrbite(m); }
  else m.prise = m.cfg.action === 'corde'
    ? { mode: 'corde', p, L: distance(m, p), L0: distance(m, p), v0: vitesse(m) }
    : { mode: 'gravite', p, v0: vitesse(m) };
  verifierCible(m);
  return true;
}

// Vitesse qu'on aura une fois sorti de l'attraction de la planète p (NaN si on reste captif).
export function vitesseSortie(m, p) {
  const v2 = vitesse(m) ** 2 + 2 * potentiel(p, distance(m, p));
  return v2 > 0 ? Math.sqrt(v2) : NaN;
}

export function lacher(m) {
  if (!m.prise) return null;
  const { p, mode, v0, L0, e } = m.prise;
  m.prise = null; m.sauts++;
  const j = m.joueur, r = distance(m, p);
  const vt = Math.abs((j.x - p.x) * j.vy - (j.y - p.y) * j.vx) / r; // vitesse de rotation autour de p
  return { mode, v0, v: vitesse(m), vt, e, sortie: vitesseSortie(m, p), hauteur: (r - p.R) / p.R, L0, L: r };
}

export function energie(m) {
  const j = m.joueur;
  let E = 0.5 * (j.vx * j.vx + j.vy * j.vy);
  for (const p of m.planetes) E += facteur(m, p) * potentiel(p, distance(m, p));
  return E;
}

export function revenir(m) { Object.assign(m.joueur, m.depart); m.prise = null; actualiserMonde(m); }

// Trajectoire en vol libre si l'on lâchait maintenant (s'arrête au premier contact).
export function prediction(m, duree = 1.6, dt = PHYS.dt) {
  const sauve = { j: { ...m.joueur }, prise: m.prise, t: m.t, chocs: m.chocs };
  m.prise = null;
  const pts = [];
  for (let t = 0; t < duree; t += dt) {
    pas(m, dt);
    if (m.chocs !== sauve.chocs) break;
    pts.push(m.joueur.x, m.joueur.y);
  }
  Object.assign(m.joueur, sauve.j); m.prise = sauve.prise; m.t = sauve.t; m.chocs = sauve.chocs;
  actualiserMonde(m);
  return pts;
}

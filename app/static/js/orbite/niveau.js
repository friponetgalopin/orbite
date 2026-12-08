// Règles d'un niveau : lancement (posé au décollage), objectif, stats, mort au bord, réussite.
// L'état e (voir lancerNiveau) est lu par main.js (textes, fiche) et rendu.js (cible, anneaux) ; rien ne part
// vers le serveur. Objectifs (n.objectif.type) :
//   cible    : s'accrocher à la planète cible, à moins de `distance` px de son centre si elle est donnée ;
//   explorer : s'accrocher à `n` planètes différentes (la planète de départ ne compte pas) ;
//   anneaux  : traverser tous les anneaux [x, y, rayon, angle, vitesse minimale ?], dans n'importe quel ordre.
import { trouNoir } from "./gravite.js";
import { planeteVers } from "./monde.js";
import { creerMonde, poser, vitesse } from "./physique.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { kms, ua } from "./unites.js";

// Un anneau est vu en perspective (aplati de INCL, son grand axe tourné de a.rot) : on le passe dans l'ellipse
// dessinée. On y entre le plus facilement à travers le grand axe ; par la tranche, l'ellipse est étroite.
export const INCL = 0.42;
export function dansAnneau(a, x, y) {
  const c = Math.cos(a.rot), s = Math.sin(a.rot), dx = x - a.x, dy = y - a.y, u = dx * c + dy * s, w = -dx * s + dy * c;
  return (u / a.r) ** 2 + (w / (a.r * INCL)) ** 2 <= 1;
}

// Hors du disque de la galaxie (la dérive), on a BORD.delai s pour revenir ; sinon retour au décollage.
export const BORD = { delai: 3 };

// Fiche de départ d'un niveau : le but, ses contraintes, ce qui fait perdre (dans cette galaxie).
export function consigne(n) {
  const o = n.objectif, g = GALAXIES[n.galaxie], portes = (o.anneaux || []).filter((a) => a[4]).map((a) => a[4]);
  const but = o.type === 'explorer' ? `Accroche-toi à ${o.n} planètes différentes.`
    : o.type === 'anneaux' ? (o.anneaux.length > 1 ? `Traverse les ${o.anneaux.length} anneaux, dans l'ordre que tu veux.` : "Traverse l'anneau.")
    : "Accroche-toi à la planète entourée de rouge.";
  const contraintes = [];
  if (o.distance) contraintes.push(`Accroche-toi à moins de ${ua(o.distance)} de son centre, dans le cercle pointillé.`);
  if (n.decollage) contraintes.push(`Ton décollage est limité à ${kms(n.decollage)}.`);
  if (portes.length) contraintes.push(`Une porte ne compte qu'à ${kms(Math.min(...portes))} au moins.`);
  const perdre = [`rester ${BORD.delai} s hors de la galaxie`];
  if (g.trous && g.trous.length) perdre.push('toucher un trou noir');
  return { but, contraintes, perdre: `Ce qui fait perdre : ${perdre.join(', ')}.` };
}

// Pourquoi un niveau est raté (e.fin.raison), et comment s'en sortir la prochaine fois.
export const ECHECS = {
  bord: { titre: 'Parti à la dérive', texte: `Tu es resté plus de ${BORD.delai} s hors du cercle de la galaxie. Quand le compte à rebours s'affiche, fais demi-tour : accroche-toi à une planète du bord pour tourner.` },
  trou: { titre: 'Aspiré par un trou noir', texte: "Tu as touché le bord d'un trou noir. Passe plus loin : au départ et quand tu es accroché, les tirets rouges montrent où tu iras, et ils s'arrêtent là où tu serais aspiré." },
};

export function lancerNiveau(i, cfg = {}) {
  const n = NIVEAUX[i], o = n.objectif, g = GALAXIES[n.galaxie];
  const m = creerMonde(g.graine, cfg, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y)));
  poser(m);
  m.cible = null; // la chaîne de cibles du monde sans bord (monde.js) ne joue pas dans les niveaux
  if (n.decollage) m.forceMax = n.decollage;
  return { i, n, o, g, m, temps: 0, vmax: 0, vmin: Infinity, dehors: 0, fin: null, sauts: 1, prise: null,
    message: '', visitees: new Set(), cible: o.type === 'cible' ? planeteVers(m, ...o.cible) : null,
    anneaux: (o.anneaux || []).map(([x, y, r, angle, vmin = 0]) => ({ x, y, r, rot: (angle * Math.PI) / 180, vmin, passe: false }))
  };
}

// 3 étoiles jusqu'à etoiles[0] sauts, 2 jusqu'à etoiles[1], sinon 1 : finir donne toujours une étoile.
export function etoiles(n, sauts) { return sauts <= n.etoiles[0] ? 3 : sauts <= n.etoiles[1] ? 2 : 1; }

// Où en est l'objectif, en une phrase pour l'écran.
export function texteObjectif(e) {
  const o = e.o;
  if (o.type === 'explorer') return `Accroche-toi à ${o.n} planètes différentes : ${e.visitees.size} sur ${o.n}.`;
  if (o.type === 'anneaux') {
    const portes = e.anneaux.filter((a) => a.vmin).map((a) => a.vmin);
    return `Traverse les anneaux : ${e.anneaux.filter((a) => a.passe).length} sur ${e.anneaux.length}.`
      + (portes.length ? ` Les portes rouges demandent au moins ${kms(Math.min(...portes))}.` : '');
  }
  return o.distance ? 'Accroche-toi à la cible depuis son cercle pointillé rouge.' : 'Accroche-toi à la planète entourée de rouge.';
}


function accroche(e, p) {
  const m = e.m, o = e.o;
  if (p !== m.p0 && !p.trou) e.visitees.add(p);
  if (o.type === 'cible' && p === e.cible) {
    if (!o.distance || Math.hypot(m.joueur.x - p.x, m.joueur.y - p.y) <= o.distance) return true;
    e.message = 'Trop loin de la cible : entre dans son cercle pointillé avant de t\'accrocher.';
  }
  return o.type === 'explorer' && e.visitees.size >= o.n;
}

// À appeler après chaque pas de simulation. Le décollage compte pour un saut, chaque lâcher pour un autre.
export function suivreNiveau(e, dt) {
  const m = e.m;
  if (e.fin || m.decollage) return;
  const v = vitesse(m);
  e.temps += dt; e.vmax = Math.max(e.vmax, v); e.vmin = Math.min(e.vmin, v);
  e.dehors = Math.hypot(m.joueur.x, m.joueur.y) > e.g.rayon ? e.dehors + dt : 0;
  let reussi = false;
  if (m.prise !== e.prise) { // une accroche, un lâcher (ou une orbite cassée, qui compte comme un lâcher)
    if (e.prise && !m.prise) e.sauts++;
    if (m.prise) reussi = accroche(e, m.prise.p);
    e.prise = m.prise;
  }
  for (const a of e.anneaux) {
    if (a.passe || !dansAnneau(a, m.joueur.x, m.joueur.y)) continue;
    if (v >= a.vmin) a.passe = true;
    else if (!a.lent) { a.lent = true; e.message = `Trop lent pour cette porte : il faut ${kms(a.vmin)}, tu passes à ${kms(v)}.`; }
  }
  if (e.anneaux.length && e.anneaux.every((a) => a.passe)) reussi = true;
  if (m.aspire) e.fin = { reussi: false, raison: 'trou' };
  else if (reussi) e.fin = { reussi: true, sauts: e.sauts, etoiles: etoiles(e.n, e.sauts) };
  else if (e.dehors >= BORD.delai) e.fin = { reussi: false, raison: 'bord' };
}

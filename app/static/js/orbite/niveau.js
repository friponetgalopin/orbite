// Règles d'un niveau : lancement (posé au décollage), objectif, stats, mort au bord, réussite.
// L'état e (voir lancerNiveau) est lu par main.js (textes, fiche) et rendu.js (cible, anneaux) ; rien ne part
// vers le serveur. Objectifs (n.objectif.type) :
//   cible    : s'accrocher à la planète cible, à moins de `distance` px de son centre si elle est donnée ;
//   explorer : s'accrocher à `n` planètes différentes (la planète de départ ne compte pas) ;
//   anneaux  : traverser tous les anneaux [x, y, rayon, vitesse minimale ?], dans n'importe quel ordre.
// Contrainte combinable avec tout objectif : n.interdites, des planètes (désignées par un point de la carte)
// où s'accrocher ramène au décollage.
import { planeteVers } from "./monde.js";
import { creerMonde, poser, vitesse } from "./physique.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";

// Hors du disque de la galaxie (dans la brume), on a BORD.delai s pour revenir ; sinon retour au décollage.
export const BORD = { delai: 3 };

export function lancerNiveau(i, cfg = {}) {
  const n = NIVEAUX[i], o = n.objectif, g = GALAXIES[n.galaxie], m = creerMonde(g.graine, cfg, null, g.rayon);
  poser(m);
  m.cible = null; // la chaîne de cibles du monde sans bord (monde.js) ne joue pas dans les niveaux
  if (n.decollage) m.forceMax = n.decollage;
  return { i, n, o, g, m, temps: 0, vmax: 0, vmin: Infinity, dehors: 0, fin: null, sauts: 1, prise: null,
    message: '', visitees: new Set(), cible: o.type === 'cible' ? planeteVers(m, ...o.cible) : null,
    anneaux: (o.anneaux || []).map(([x, y, r, vmin = 0]) => ({ x, y, r, vmin, passe: false })),
    interdites: new Set((n.interdites || []).map((pt) => planeteVers(m, ...pt))) };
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
      + (portes.length ? ` Les portes vertes demandent ${Math.min(...portes)} px/s.` : '');
  }
  return o.distance ? 'Accroche-toi à la planète jaune depuis son cercle pointillé.' : 'Accroche-toi à la planète entourée de jaune.';
}
// Texte complet pour l'écran : l'objectif, puis la contrainte s'il y en a une.
export function texteNiveau(e) { return texteObjectif(e) + (e.interdites.size ? ' Évite les planètes barrées de rouge.' : ''); }

// Renvoie true si l'objectif est rempli, 'interdite' si p est interdite, sinon false.
function accroche(e, p) {
  const m = e.m, o = e.o;
  if (e.interdites.has(p)) return 'interdite';
  if (p !== m.p0) e.visitees.add(p);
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
    if (reussi === 'interdite') { e.fin = { reussi: false, raison: 'interdite' }; return; }
    e.prise = m.prise;
  }
  for (const a of e.anneaux) {
    if (a.passe || Math.hypot(m.joueur.x - a.x, m.joueur.y - a.y) > a.r) continue;
    if (v >= a.vmin) a.passe = true;
    else if (!a.lent) { a.lent = true; e.message = `Trop lent pour cette porte : il faut ${a.vmin} px/s, tu passes à ${Math.round(v)}.`; }
  }
  if (e.anneaux.length && e.anneaux.every((a) => a.passe)) reussi = true;
  if (reussi) e.fin = { reussi: true, sauts: e.sauts, etoiles: etoiles(e.n, e.sauts) };
  else if (e.dehors >= BORD.delai) e.fin = { reussi: false, raison: 'bord' };
}

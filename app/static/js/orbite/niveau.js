// Règles d'un niveau : lancement (posé au décollage), objectif, stats, mort au bord, réussite.
// L'état e (voir lancerNiveau) est lu par main.js (textes, fiche) et rendu.js (cible, anneaux) ; rien ne part
// vers le serveur. Objectifs (n.objectif.type) :
//   cible    : s'accrocher à la planète cible (`cible`), ou à chacune des `cibles` dans l'ordre qu'on veut, à moins
//              de `distance` px de leur centre si elle est donnée (photo : la précision est le plus grand écart) ;
//   orbite   : faire un tour complet accroché à la planète cible ; lâcher remet le tour à zéro (niveau 1) ;
//   explorer : s'accrocher à `n` planètes différentes (la planète de départ ne compte pas) ;
//   anneaux  : traverser tous les anneaux [x, y, rayon, angle, vitesse minimale ?], dans n'importe quel ordre ;
//   etapes   : une suite d'objectifs des types ci-dessus, enchaînés en vol : l'étape réussie, la suivante
//              s'allume, sans menu. Rater, c'est recommencer le niveau au début.
// Photo (gacarrere, 10 déc.) : s'accrocher à moins de PHOTO rayons du centre d'une planète la photographie ;
// seules les planètes photographiées entrent dans l'album (sa famille, ou la remarquable elle-même) ; main.js les garde dans
// l'album (carnet.js), comme toutes les planètes où l'on s'accroche (e.nouvelles), sur la carte.
export const PHOTO = 2.5, ALBUM_TROU = 100; // ALBUM_TROU : px de l'horizon pour que le trou noir entre dans l'album
// Planètes friables (galaxie) : une accroche, puis elles éclatent en astéroïdes au lâcher (plus de gravité, plus d'accroche,
// un tas de cailloux où l'on rebondit). Elles sont neuves à chaque niveau, puisque chaque niveau recrée le monde.
import { comete } from "./comete.js";
import { corne } from "./corne.js";
import { PHYS, amas, trouNoir } from "./gravite.js";
import { actualiserMonde, planeteVers } from "./monde.js";
import { creerMonde, poser, vitesse } from "./physique.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { km, kms } from "./unites.js";

// Un anneau est vu en perspective (aplati de INCL, son grand axe tourné de a.rot) : on le passe dans l'ellipse
// dessinée. On y entre le plus facilement à travers le grand axe ; par la tranche, l'ellipse est étroite.
export const INCL = 0.42;
const plan = (a, x, y) => { const c = Math.cos(a.rot), s = Math.sin(a.rot); return [(x * c + y * s) / a.r, (-x * s + y * c) / (a.r * INCL)]; };
export function dansAnneau(a, x, y) { const [u, w] = plan(a, x - a.x, y - a.y); return u * u + w * w <= 1; }
// Écart au centre d'un passage, de 0 (au centre) à 1 (au bord) : la corde que trace le joueur, au plus près du
// centre, en ligne droite depuis son entrée (l'anneau compte dès qu'on y entre, avant de l'avoir traversé).
export function ecartPassage(a, j) {
  const [u, w] = plan(a, j.x - a.x, j.y - a.y), [du, dw] = plan(a, j.vx, j.vy);
  return Math.min(1, Math.abs(u * dw - w * du) / (Math.hypot(du, dw) || 1));
}

// Hors du disque de la galaxie (la dérive), on a BORD.delai s pour revenir ; sinon retour au décollage.
export const BORD = { delai: 3 };

// Fiche de départ : la consigne de journal de bord, et la contrainte s'il y en a une.
export function consigne(n) {
  return { but: n.but, contrainte: n.decollage ? `Moteur bridé : décollage limité à ${kms(n.decollage)}.` : '' };
}

// Pourquoi un niveau est raté (e.fin.raison), au journal de bord.
export const ECHECS = {
  bord: { titre: 'Hors carte', texte: 'Sortis de la galaxie. Retour à la base.' },
  trou: { titre: 'Aspirés', texte: 'Les trous noirs aspirent… on perd du temps.' },
};

// Étoiles : chaque niveau mesure ce qui compte pour lui (n.etoiles = [critère, seuil 3 étoiles, seuil 2]).
// `plus` : plus grand vaut mieux. Finir donne toujours une étoile.
const sec = (x) => `${x.toFixed(1).replace('.', ',')} s`;
export const CRITERES = {
  temps: { mesure: (e) => e.temps, dire: sec, avant: 'vol' },
  sauts: { mesure: (e) => e.sauts, dire: (x) => `${x} saut${x > 1 ? 's' : ''}` },
  precision: { mesure: (e) => e.precision, dire: km, apres: 'du centre' },
  centre: { mesure: (e) => Math.max(e.ecartMax, ...e.anneaux.map((a) => a.ecart)), dire: (x) => `${Math.round(x * 100)} %`, apres: "d'écart au centre" },
  frole: { mesure: (e) => e.frole, dire: km, apres: 'du trou noir' },
  vitesse: { mesure: (e) => e.vmax, dire: kms, avant: 'pointe', plus: true },
};
// « vol ≤ 4,0 s », « pointe ≥ 130 km/s » ; sans comparaison : la mesure faite (« vol 3,2 s »).
export function texteCritere(cle, x, comparer = true) {
  const c = CRITERES[cle];
  return [c.avant, comparer && (c.plus ? '≥' : '≤'), c.dire(x), c.apres].filter(Boolean).join(' ');
}
export function etoiles(n, e) {
  const [cle, a, b] = n.etoiles, c = CRITERES[cle], x = c.mesure(e), ok = (seuil) => (c.plus ? x >= seuil : x <= seuil);
  return ok(a) ? 3 : ok(b) ? 2 : 1;
}

export function lancerNiveau(i, cfg = {}) {
  const n = NIVEAUX[i], o = n.objectif, g = GALAXIES[n.galaxie];
  const m = creerMonde(g.graine, cfg, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y)), (g.amas || []).flatMap(amas));
  for (const [x, y] of g.friables || []) planeteVers(m, x, y).friable = true;
  m.cometes = (g.cometes || []).map((c, k) => { // tête au départ du niveau : n.tetes[k], ramené sur la ligne de la comète
    const q = comete(c, g.rayon), t = n.tetes && n.tetes[k]; if (t) q.s0 = t[0] * q.ux + t[1] * q.uy; return q; });
  m.cornes = (g.cornes || []).map(corne);
  const remarquables = (g.remarquables || []).map(({ nom, ou, motif }) => Object.assign(planeteVers(m, ...ou), { remarquable: nom, motif }));
  poser(m);
  m.theme = g.theme || {}; // décor de la galaxie (rendu.js, atlas.js)
  m.cible = null; // la chaîne de cibles du monde sans bord (monde.js) ne joue pas dans les niveaux
  if (n.decollage) m.forceMax = n.decollage;
  const e = { i, n, g, m, temps: 0, vmax: 0, vmin: Infinity, dehors: 0, frole: Infinity, precision: Infinity, fin: null, sauts: 1, prise: null,
    message: '', eclats: [], etapes: o.type === 'etapes' ? o.etapes : [o], etape: 0, ecartMax: 0,
    remarquables, accrochees: [], photos: [], objets: [], chocs: 0 }; // accrochees, photos, objets : à lire et vider par main.js
  return charger(e, e.etapes[0]);
}
// Objectif en cours (le seul, ou l'étape en cours) : sa cible, ses anneaux, les planètes visitées depuis son début.
function charger(e, o) {
  e.o = o; e.visitees = new Set(); e.tour = 0; e.a0 = null;
  e.cibles = (o.cibles || (o.cible ? [o.cible] : [])).map((c) => planeteVers(e.m, ...c)); e.faites = new Set(); e.cible = e.cibles[0] || null;
  e.anneaux = (o.anneaux || []).map(([x, y, r, angle, vmin = 0]) => ({ x, y, r, rot: (angle * Math.PI) / 180, vmin, passe: false, ecart: 1 }));
  return e;
}


// Où en est l'objectif, en note courte pour l'écran.
export function texteObjectif(e) {
  const o = e.o, k = e.etapes.length, avant = k > 1 ? `étape ${e.etape + 1} sur ${k} : ` : '';
  return avant + texteEtape(e, o);
}
function texteEtape(e, o) {
  if (o.type === 'explorer') return `planètes : ${e.visitees.size}/${o.n}`;
  if (o.type === 'orbite') return `tour complet : ${Math.round((Math.min(1, Math.abs(e.tour) / (2 * Math.PI))) * 100)} %`;
  if (o.type === 'anneaux') return `anneaux : ${e.anneaux.filter((a) => a.passe).length}/${e.anneaux.length}`;
  const k = e.cibles.length > 1 ? `planètes entourées : ${e.faites.size}/${e.cibles.length}` : 'planète entourée';
  return o.distance ? `${k}, à moins de ${km(o.distance)}` : k;
}


// Une friable lâchée éclate en cailloux d'amas sur 2 R, une fois le joueur hors de leur portée (gacarrere, 9 déc.).
function eclater(e) {
  const m = e.m, j = m.joueur;
  for (const p of e.eclats) {
    if (p.eclatee !== undefined || Math.hypot(j.x - p.x, j.y - p.y) < 2 * p.R + 22 + PHYS.rJoueur) continue; // 22 : rayon max d'un caillou
    p.eclatee = e.temps; m.cailloux.push(...amas([p.x, p.y, 2 * p.R, 8])); m.ci = NaN; actualiserMonde(m);
  }
}

function accroche(e, p) {
  const m = e.m, o = e.o;
  if (p !== m.p0 && !p.trou) e.visitees.add(p);
  e.accrochees.push(p); // la carte
  if (Math.hypot(m.joueur.x - p.x, m.joueur.y - p.y) <= PHOTO * p.R) { e.photos.push(p); if (p.friable) e.objets.push('friable'); } // l'album
  if (o.type === 'cible' && e.cibles.includes(p) && !e.faites.has(p)) {
    const d = Math.hypot(m.joueur.x - p.x, m.joueur.y - p.y);
    if (!o.distance || d <= o.distance) {
      e.faites.add(p); e.precision = e.faites.size > 1 ? Math.max(e.precision, d) : d; e.cible = e.cibles.find((c) => !e.faites.has(c)) || null;
      return e.faites.size === e.cibles.length;
    }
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
  for (const t of m.trous) e.frole = Math.min(e.frole, Math.hypot(m.joueur.x - t.x, m.joueur.y - t.y) - t.horizon);
  if (e.frole < ALBUM_TROU && !e.objets.includes('trou')) e.objets.push('trou'); // album (carnet.js)
  if (m.chocs !== e.chocs) { e.chocs = m.chocs; if (m.heurte && m.heurte.caillou) e.objets.push('caillou'); }
  let reussi = false;
  if (m.prise !== e.prise) { // une accroche, un lâcher (ou une orbite cassée, qui compte comme un lâcher)
    if (e.prise && !m.prise) { e.sauts++; if (e.prise.p.friable) { e.prise.p.mu = 0; e.eclats.push(e.prise.p); } } // friable : éclatera
    if (m.prise) reussi = accroche(e, m.prise.p);
    e.prise = m.prise;
  }
  eclater(e);
  if (m.ejecte) { m.ejecte = false; e.objets.push('corne'); } // passé par un trou de ver
  if (m.pousse) { m.pousse = false; if (!e.objets.includes('comete')) e.objets.push('comete'); } // poussé par une queue de comète
  if (e.o.type === 'orbite') { // angle parcouru autour de la cible depuis l'accroche
    const j = m.joueur, a = m.prise && m.prise.p === e.cible ? Math.atan2(j.y - e.cible.y, j.x - e.cible.x) : null;
    if (a === null) { e.tour = 0; e.a0 = null; }
    else if (e.a0 === null) { e.a0 = e.ap = a; }
    else { e.tour += ((a - e.ap + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; e.ap = a; if (Math.abs(e.tour) >= 2 * Math.PI) reussi = true; }
  }
  for (const a of e.anneaux) {
    if (a.passe || !dansAnneau(a, m.joueur.x, m.joueur.y)) continue;
    if (v >= a.vmin) { a.passe = true; a.ecart = ecartPassage(a, m.joueur); e.objets.push('anneau'); }
    else if (!a.lent) { a.lent = true; e.message = `Trop lent : ${kms(v)} pour ${kms(a.vmin)}.`; }
  }
  if (e.anneaux.length && e.anneaux.every((a) => a.passe)) reussi = true;
  if (reussi && e.etape < e.etapes.length - 1) { // étape suivante, en vol
    e.ecartMax = Math.max(e.ecartMax, ...e.anneaux.map((a) => a.ecart));
    charger(e, e.etapes[++e.etape]); e.message = `Étape ${e.etape} réussie. ${e.o.but}`; reussi = false;
  }
  if (m.aspire) e.fin = { reussi: false, raison: 'trou' };
  else if (reussi) e.fin = { reussi: true, sauts: e.sauts, etoiles: etoiles(e.n, e), mesure: CRITERES[e.n.etoiles[0]].mesure(e) };
  else if (e.dehors >= BORD.delai) e.fin = { reussi: false, raison: 'bord' };
}

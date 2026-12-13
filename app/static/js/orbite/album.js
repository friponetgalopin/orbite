// Album : page de garde (dialog #garde), puis la page d'une galaxie (dialog #album) : ses entrées (carnet.js), dessinées au trait
// du jeu avec les couleurs de la galaxie ; celles qui manquent, en pointillé au crayon, nommées « ??? » (gacarrere, 10 déc.).
// Lit le carnet ; n'écrit rien.
import { FAMILLES, anneau, caillou, cometeJeu, corneJeu, corps, fissures, viseur } from "./atlas.js";
import { corne } from "./corne.js";
import { OBJETS, PROPRES, dansAlbum, nbAlbum, nbPlanetes, nbReleves, objetVu, propres, tailleAlbum } from "./carnet.js";
import { debloque } from "./menus.js";
import { trouNoir } from "./gravite.js";
import { creerMonde, planeteVers } from "./monde.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { P, T, habiller, plume, ptsCercle } from "./plume.js";
import { remarquable } from "./remarquables.js";
import { bague, trou } from "./rendu.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, texte = '') => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = texte; return x; };
const COTE = 112, R = 24; // vignette carrée, en px CSS ; rayon de la planète dessinée

// La planche : une vignette et un nom par entrée, en gris ce qui manque.
function planche(items) {
  $('a-grille').replaceChildren(...items.map(([c, nom, eu]) => { const li = el('li', eu ? '' : 'manque'); li.append(c, el('b', '', eu ? nom : '???')); return li; }));
}

// Une vignette : la planète ou l'objet s'il est dans l'album ; sinon un emplacement en pointillé, et le cadre de
// visée pour une remarquable. objet : clé d'OBJETS (carnet.js), ou rien pour une planète ; motif : le dessin
// d'une remarquable (remarquables.js).
function vignette(teinte, eu, aViser, objet, motif) {
  const c = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2), ctx = c.getContext('2d');
  c.width = c.height = COTE * d; c.style.width = c.style.height = `${COTE}px`; c.setAttribute('aria-hidden', 'true');
  ctx.scale(d, d); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const avant = { ctx: P.ctx, s: P.s }, p = { x: COTE / 2, y: COTE / 2, R, teinte }, aAnneau = Math.floor(teinte / 90) === 1;
  P.ctx = ctx; P.s = 1;
  if (eu && objet === 'anneau') bague({ x: p.x, y: p.y, r: 44, rot: -0.25, passe: false }, 1, 1);
  else if (eu && objet === 'trou') trou({ x: p.x, y: p.y, horizon: 14 });
  else if (eu && objet === 'comete') cometeJeu({ ux: 0.6, uy: -0.8 }, { x: p.x + 20, y: p.y - 26, queue: 70 }, 10, [6, 46], 70);
  else if (eu && objet === 'corne') corneJeu(corne([p.x - 4, p.y + 4, -45], 66), 30, 66, 6, 0);
  else if (eu && objet === 'caillou') for (const [dx, dy, r, g] of [[-14, 6, 15, 7], [14, -10, 11, 40], [12, 18, 8, 90]]) caillou(p, r, p.x + dx, p.y + dy, g);
  else if (eu && motif) remarquable({ ...p, R: motif === 'naine' ? 13 : motif === 'couronnee' ? 20 : motif === 'echo' ? 17 : R }, motif); // anneaux et lunes dans la vignette
  else if (eu) {
    if (aAnneau) anneau(p, Math.PI, 2 * Math.PI);
    corps(p); plume(ptsCercle(p.x, p.y, R, teinte), 1.9, T.ink, teinte, 0.4);
    if (aAnneau) anneau(p, 0, Math.PI);
    if (objet === 'friable') fissures(p);
  } else {
    ctx.strokeStyle = T.crayon; ctx.lineWidth = 1.2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (aViser) viseur(p, 1.9);
  }
  Object.assign(P, avant);
  return c;
}

// Remplit la page de la galaxie gi. theme : celui du niveau en cours, remis une fois les vignettes dessinées.
export function remplirAlbum(gi, theme) {
  const g = GALAXIES[gi], items = [];
  habiller(g.theme);
  FAMILLES.forEach((nom, f) => {
    const eu = dansAlbum(gi, `famille-${f}`);
    items.push([vignette(f * 90 + 45, eu, false), nom, eu]);
  });
  for (const k of propres(gi)) items.push([vignette(45, dansAlbum(gi, `objet-${k}`), false, k), PROPRES[k], dansAlbum(gi, `objet-${k}`)]);
  const m = creerMonde(g.graine, {}, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y)));
  for (const { nom, ou, motif } of g.remarquables || []) {
    const p = planeteVers(m, ...ou), eu = dansAlbum(gi, nom);
    items.push([vignette(p.teinte, eu, !eu, undefined, motif), nom, eu]);
  }
  habiller(theme);
  $('a-titre').textContent = g.nom;
  $('a-compte').replaceChildren(el('b', '', nbReleves(gi)), ` planètes visitées sur ${nbPlanetes(gi)}`);
  planche(items);
}

// Objets du ciel (même dialog) : une page pour tout le jeu, aux couleurs du carnet de base, sans compteur.
export function remplirObjets(theme) {
  habiller();
  const items = Object.entries(OBJETS).map(([k, nom]) => [vignette(0, objetVu(k), false, k), nom, objetVu(k)]);
  habiller(theme);
  $('a-titre').textContent = 'Objets du ciel';
  $('a-compte').replaceChildren();
  planche(items);
}

// Page de garde : les objets du ciel en premier, puis une entrée par galaxie atteinte (planète à anneau aux couleurs de la galaxie, entrées de son
// album, planètes visitées), un « ? » pour les autres. Ouvre la page choisie.
export function remplirGarde(theme, prog, voirGalaxie, voirObjets) {
  const entree = (canvas, nom, lignes, ouvrir) => {
    const li = el('li', ouvrir ? '' : 'manque'), b = el('button', 'page'); b.type = 'button';
    b.disabled = !ouvrir; if (ouvrir) b.onclick = ouvrir;
    b.append(canvas, el('b', '', nom), ...lignes.map((t) => el('span', 'note', t))); li.append(b); return li;
  };
  const items = GALAXIES.map((g, gi) => {
    if (!debloque(prog, NIVEAUX.findIndex((n) => n.galaxie === gi))) return entree(vignette(0, false), '?', [], null);
    habiller(g.theme);
    const c = vignette(135, true);
    return entree(c, g.nom, [`${nbAlbum(gi)} sur ${tailleAlbum(gi)}`, `${nbReleves(gi)} planètes visitées sur ${nbPlanetes(gi)}`], () => voirGalaxie(gi));
  });
  habiller();
  const k = Object.keys(OBJETS), vus = k.filter(objetVu).length;
  items.unshift(entree(vignette(0, true, false, 'anneau'), 'Objets du ciel', [`${vus} sur ${k.length}`], voirObjets));
  habiller(theme);
  $('g-grille').replaceChildren(...items);
}

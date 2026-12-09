// Album d'une galaxie (dialog #album, ouvert depuis le sommaire) : ses entrées (carnet.js), dessinées au trait
// du jeu avec les couleurs de la galaxie ; celles qui manquent, en pointillé au crayon, avec un indice. Lit le
// carnet ; n'écrit rien.
import { FAMILLES, anneau, corps, viseur } from "./atlas.js";
import { dansAlbum, nbAlbum, tailleAlbum } from "./carnet.js";
import { trouNoir } from "./gravite.js";
import { creerMonde, planeteVers } from "./monde.js";
import { GALAXIES } from "./niveaux.js";
import { P, T, habiller, plume, ptsCercle } from "./plume.js";
import { ua } from "./unites.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, texte = '') => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = texte; return x; };
const COTE = 112, R = 24; // vignette carrée, en px CSS ; rayon de la planète dessinée
// Direction depuis la planète de départ (l'axe y descend : le sud est en bas).
const CAPS = ["à l'est", 'au sud-est', 'au sud', 'au sud-ouest', "à l'ouest", 'au nord-ouest', 'au nord', 'au nord-est'];
const cap = (x, y) => CAPS[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8];

// Une vignette : la planète si elle est dans l'album ; sinon son emplacement en pointillé, et le cadre de visée
// pour une remarquable.
function vignette(teinte, eu, aViser) {
  const c = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2), ctx = c.getContext('2d');
  c.width = c.height = COTE * d; c.style.width = c.style.height = `${COTE}px`; c.setAttribute('aria-hidden', 'true');
  ctx.scale(d, d); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const avant = { ctx: P.ctx, s: P.s }, p = { x: COTE / 2, y: COTE / 2, R, teinte }, bague = Math.floor(teinte / 90) === 1;
  P.ctx = ctx; P.s = 1;
  if (eu) {
    if (bague) anneau(p, Math.PI, 2 * Math.PI);
    corps(p); plume(ptsCercle(p.x, p.y, R, teinte), 1.9, T.ink, teinte, 0.4);
    if (bague) anneau(p, 0, Math.PI);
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
    items.push([vignette(f * 90 + 45, eu, false), nom, eu ? 'relevée' : "à trouver : s'y accrocher", eu]);
  });
  const m = creerMonde(g.graine, {}, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y)));
  for (const { nom, ou } of g.remarquables || []) {
    const p = planeteVers(m, ...ou), eu = dansAlbum(gi, nom);
    items.push([vignette(p.teinte, eu, !eu), nom, eu ? 'photographiée' : `à photographier : ${cap(p.x, p.y)}, à ${ua(Math.hypot(p.x, p.y))} du départ`, eu]);
  }
  habiller(theme);
  $('a-titre').textContent = `Album : ${g.nom}`;
  $('a-compte').textContent = `${nbAlbum(gi)} sur ${tailleAlbum(gi)}.`;
  $('a-grille').replaceChildren(...items.map(([c, nom, etat, eu]) => {
    const li = el('li', eu ? '' : 'manque'); li.append(c, el('b', '', nom), el('span', '', etat)); return li;
  }));
}

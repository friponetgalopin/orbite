// Menus du jeu, dans des <dialog> (index.html) ouverts en modal : le jeu derrière est inerte et en pause
// (main.js). Sommaire à l'entrée, fiche de départ d'un niveau, niveau raté et pourquoi. Lit la progression
// (étoiles par id de niveau, gardée par main.js) et le carnet (carte et album, carnet.js) ; n'écrit rien.
import { nbAlbum, nbPlanetes, nbReleves, tailleAlbum } from "./carnet.js";
import { ECHECS, consigne, texteCritere } from "./niveau.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, texte = '') => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = texte; return x; };
const plural = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;

// Rang du niveau dans sa galaxie, et nombre de niveaux de la galaxie.
export const rang = (n) => { const L = NIVEAUX.filter((q) => q.galaxie === n.galaxie); return [L.indexOf(n) + 1, L.length]; };

export function ouvrir(id) { for (const d of document.querySelectorAll('dialog[open]')) d.close(); $(id).showModal(); }
export const ouvert = () => !!document.querySelector('dialog[open]');

// Sommaire : reprendre au premier niveau sans étoile, ou choisir un niveau, galaxie par galaxie.
export function remplirSommaire(prog, choisir, voirAlbum) {
  const i = NIVEAUX.findIndex((n) => !prog[n.id]), suite = Math.max(0, i);
  $('m-continuer').textContent = NIVEAUX.some((n) => prog[n.id]) ? `Reprendre la route : ${NIVEAUX[suite].nom}` : 'Paré au décollage';
  $('m-continuer').onclick = () => choisir(suite);
  const sections = GALAXIES.map((g, gi) => {
    const L = NIVEAUX.map((n, k) => [n, k]).filter(([n]) => n.galaxie === gi);
    const total = L.reduce((s, [n]) => s + (prog[n.id] || 0), 0), h = el('h3', '', g.nom), ol = el('ol');
    h.append(' ', el('span', 'note', `${total}/${3 * L.length} ★`));
    for (const [n, k] of L) {
      const e = prog[n.id] || 0, b = el('button', 'ligne'), li = el('li');
      b.type = 'button'; b.onclick = () => choisir(k);
      b.setAttribute('aria-label', `${n.nom} : ${e ? `${plural(e, 'étoile')} sur 3` : 'pas encore réussi'}`);
      b.append(el('span', '', n.nom), el('span', 'points'), el('span', e ? 'etoiles' : 'etoiles vide', e ? '★'.repeat(e) + '☆'.repeat(3 - e) : '—'));
      li.append(b); ol.append(li);
    }
    const carnet = el('p', 'note carnet', `Carte : ${nbReleves(gi)} planètes relevées sur ${nbPlanetes(gi)}.`), album = el('button', 'lien', `Album : ${nbAlbum(gi)} sur ${tailleAlbum(gi)}`);
    album.type = 'button'; album.onclick = () => voirAlbum(gi); carnet.append(' ', album);
    const s = el('section', 'toc'); s.append(h, carnet, ol); return s;
  });
  $('m-galaxies').replaceChildren(...sections);
}

// Les deux paliers d'étoiles d'un niveau, une ligne chacun.
export function paliers(box, n) {
  const [cle, a, b] = n.etoiles;
  box.replaceChildren(el('span', '', `★★★ ${texteCritere(cle, a)}`), el('span', '', `★★ ${texteCritere(cle, b)}`));
}

// Fiche de départ : où l'on est, la consigne, la contrainte s'il y en a une.
export function remplirDepart(n) {
  const c = consigne(n);
  $('d-titre').textContent = `Galaxie ${n.galaxie + 1} : niveau ${rang(n)[0]}`;
  $('d-but').textContent = c.but;
  $('d-contraintes').textContent = c.contrainte;
}

// Niveau raté : la cause, en une note.
export function remplirRate(raison) {
  $('r-titre').textContent = ECHECS[raison].titre;
  $('r-texte').textContent = ECHECS[raison].texte;
}

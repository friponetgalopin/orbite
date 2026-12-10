// Menus du jeu, dans des <dialog> (index.html) ouverts en modal : le jeu derrière est inerte et en pause
// (main.js). Sommaire à l'entrée, liste des niveaux, fiche de départ d'un niveau, niveau raté et pourquoi. Lit la progression
// (étoiles par id de niveau, gardée par main.js) et le carnet (carte et album, carnet.js) ; n'écrit rien.
import { ECHECS, consigne, texteCritere } from "./niveau.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, texte = '') => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = texte; return x; };
const plural = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;

// Rang du niveau dans sa galaxie, et nombre de niveaux de la galaxie.
// Ce que le joueur lit d'un niveau : le nom de sa galaxie et le sien (gacarrere, 10 déc. : plus de numéros).
export const titre = (n) => `${GALAXIES[n.galaxie].nom} : ${n.nom}`;
export const rang = (n) => { const L = NIVEAUX.filter((q) => q.galaxie === n.galaxie); return [L.indexOf(n) + 1, L.length]; };

export function ouvrir(id) { for (const d of document.querySelectorAll('dialog[open]')) d.close(); $(id).showModal(); }
export const ouvert = () => !!document.querySelector('dialog[open]');

// Un niveau s'ouvre quand le précédent est réussi (une étoile au moins). « ?tout » dans l'adresse ouvre tout,
// pour nos tests : rien n'est écrit dans la progression.
const TOUT = new URLSearchParams(location.search).has('tout');
export const debloque = (prog, k) => TOUT || k === 0 || !!prog[NIVEAUX[k - 1].id];

// Sommaire : un seul bouton en avant, reprendre au premier niveau sans étoile ; la liste des niveaux et l'album
// sont derrière leurs boutons (main.js).
export function remplirSommaire(prog, choisir) {
  const i = NIVEAUX.findIndex((n) => !prog[n.id]), suite = Math.max(0, i), n = NIVEAUX[suite];
  const verbe = NIVEAUX.some((q) => prog[q.id]) ? 'Reprendre' : 'Paré au décollage';
  $('m-continuer').replaceChildren(el('span', '', verbe), el('small', '', titre(n)));
  $('m-continuer').onclick = () => choisir(suite);
}

// Liste des niveaux, galaxie par galaxie. Un niveau verrouillé est grisé et inactif ; une galaxie pas encore
// atteinte reste pliée, sans son nom.
export function remplirNiveaux(prog, choisir) {
  const sections = GALAXIES.map((g, gi) => {
    const L = NIVEAUX.map((n, k) => [n, k]).filter(([n]) => n.galaxie === gi), s = el('section', 'toc');
    if (!debloque(prog, L[0][1])) {
      const h = el('h3', 'ferme', '???'); h.append(' ', el('span', 'note', 'verrouillée')); s.append(h); return s;
    }
    const total = L.reduce((t, [n]) => t + (prog[n.id] || 0), 0), h = el('h3', '', g.nom), ol = el('ol');
    h.append(' ', el('span', 'note', `${total}/${3 * L.length} ★`));
    for (const [n, k] of L) {
      const e = prog[n.id] || 0, ok = debloque(prog, k), b = el('button', 'ligne'), li = el('li');
      b.type = 'button'; b.disabled = !ok; b.onclick = () => choisir(k);
      b.setAttribute('aria-label', `${n.nom} : ${!ok ? 'verrouillé' : e ? `${plural(e, 'étoile')} sur 3` : 'pas encore réussi'}`);
      const fin = !ok ? el('span', 'vide', 'verrouillé') : el('span', e ? 'etoiles' : 'etoiles vide', e ? '★'.repeat(e) + '☆'.repeat(3 - e) : '—');
      b.append(el('span', '', n.nom), el('span', 'points'), fin);
      li.append(b); ol.append(li);
    }
    s.append(h, ol); return s;
  });
  $('n-galaxies').replaceChildren(...sections);
}

// Les deux paliers d'étoiles d'un niveau, une ligne chacun.
export function paliers(box, n) {
  const [cle, a, b] = n.etoiles;
  box.replaceChildren(el('span', '', `★★★ ${texteCritere(cle, a)}`), el('span', '', `★★ ${texteCritere(cle, b)}`));
}

// Fiche de départ : où l'on est, la consigne, la contrainte s'il y en a une.
export function remplirDepart(n) {
  const c = consigne(n);
  $('d-titre').textContent = titre(n);
  $('d-but').textContent = c.but;
  $('d-contraintes').textContent = c.contrainte;
}

// Niveau raté : la cause, en une note.
export function remplirRate(raison) {
  $('r-titre').textContent = ECHECS[raison].titre;
  $('r-texte').textContent = ECHECS[raison].texte;
}

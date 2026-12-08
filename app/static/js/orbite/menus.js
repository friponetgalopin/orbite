// Menus du jeu, dans des <dialog> (index.html) ouverts en modal : le jeu derrière est inerte et en pause
// (main.js). Sommaire à l'entrée, fiche de départ d'un niveau, niveau raté et pourquoi. Lit la progression
// (étoiles par id de niveau, gardée par main.js) ; n'écrit rien.
import { ECHECS, consigne } from "./niveau.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, texte = '') => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = texte; return x; };
const plural = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;

// Rang du niveau dans sa galaxie, et nombre de niveaux de la galaxie.
export const rang = (n) => { const L = NIVEAUX.filter((q) => q.galaxie === n.galaxie); return [L.indexOf(n) + 1, L.length]; };

export function ouvrir(id) { for (const d of document.querySelectorAll('dialog[open]')) d.close(); $(id).showModal(); }
export const ouvert = () => !!document.querySelector('dialog[open]');

// Sommaire : reprendre au premier niveau sans étoile, ou choisir un niveau, galaxie par galaxie.
export function remplirSommaire(prog, choisir) {
  const i = NIVEAUX.findIndex((n) => !prog[n.id]), suite = Math.max(0, i);
  const verbe = i < 0 ? 'Rejouer' : NIVEAUX.some((n) => prog[n.id]) ? 'Continuer' : 'Commencer';
  $('m-continuer').textContent = `${verbe} : ${NIVEAUX[suite].nom}`;
  $('m-continuer').onclick = () => choisir(suite);
  const sections = GALAXIES.map((g, gi) => {
    const L = NIVEAUX.map((n, k) => [n, k]).filter(([n]) => n.galaxie === gi);
    const total = L.reduce((s, [n]) => s + (prog[n.id] || 0), 0), h = el('h3', '', g.nom), ol = el('ol');
    h.append(' ', el('span', 'note', `${total} ★ sur ${3 * L.length}`));
    for (const [n, k] of L) {
      const e = prog[n.id] || 0, b = el('button', 'ligne'), li = el('li');
      b.type = 'button'; b.onclick = () => choisir(k);
      b.setAttribute('aria-label', `${n.nom} : ${e ? `${plural(e, 'étoile')} sur 3` : 'pas encore réussi'}`);
      b.append(el('span', '', n.nom), el('span', 'points'), el('span', e ? 'etoiles' : 'etoiles vide', e ? '★'.repeat(e) + '☆'.repeat(3 - e) : '—'));
      li.append(b); ol.append(li);
    }
    const s = el('section', 'toc'); s.append(h, ol); return s;
  });
  $('m-galaxies').replaceChildren(...sections);
}

// Fiche de départ : où l'on est, le but, les contraintes, la mécanique, ce qui fait perdre, les étoiles.
export function remplirDepart(n) {
  const [k, nb] = rang(n), c = consigne(n);
  $('d-rang').textContent = `${GALAXIES[n.galaxie].nom}, niveau ${k} sur ${nb}`;
  $('d-titre').textContent = n.nom;
  $('d-but').textContent = c.but;
  $('d-contraintes').replaceChildren(...c.contraintes.map((t) => el('li', '', t)));
  $('d-aide').textContent = n.aide || '';
  $('d-perdre').textContent = c.perdre;
  $('d-etoiles').textContent = `3 étoiles en ${plural(n.etoiles[0], 'saut')} au plus, 2 en ${n.etoiles[1]}.`;
}

// Niveau raté : la cause, comment faire mieux, et le temps tenu.
export function remplirRate(raison, temps) {
  const r = ECHECS[raison];
  $('r-titre').textContent = r.titre;
  $('r-texte').textContent = r.texte;
  $('r-temps').textContent = `Après ${temps.toFixed(1).replace('.', ',')} s de vol. Tu repars du décollage.`;
}

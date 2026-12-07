// Règles d'un niveau : lancement (posé au décollage, cible désignée), stats, mort au bord, réussite.
// L'état e = { i, n, g, m, temps, vmax, vmin, dehors, fin } ; main.js l'affiche, rien n'est envoyé au serveur.
import { planeteVers } from "./monde.js";
import { creerMonde, poser, vitesse } from "./physique.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";

// Hors du disque de la galaxie (dans la brume), on a BORD.delai s pour revenir ; sinon retour au décollage.
export const BORD = { delai: 3 };

export function lancerNiveau(i, cfg = {}) {
  const n = NIVEAUX[i], g = GALAXIES[n.galaxie], m = creerMonde(g.graine, cfg, null, g.rayon);
  poser(m); m.cible = planeteVers(m, ...n.cible);
  return { i, n, g, m, temps: 0, vmax: 0, vmin: Infinity, dehors: 0, fin: null };
}

// 3 étoiles jusqu'à etoiles[0] sauts, 2 jusqu'à etoiles[1], sinon 1 : finir donne toujours une étoile.
export function etoiles(n, sauts) { return sauts <= n.etoiles[0] ? 3 : sauts <= n.etoiles[1] ? 2 : 1; }

// À appeler après chaque pas de simulation. Le décollage compte pour un saut, chaque lâcher pour un autre.
// La réussite vient de verifierCible (monde.js), qui note l'accroche à la cible dans m.atteintes.
export function suivreNiveau(e, dt) {
  const m = e.m;
  if (e.fin || m.decollage) return;
  const v = vitesse(m);
  e.temps += dt; e.vmax = Math.max(e.vmax, v); e.vmin = Math.min(e.vmin, v);
  e.dehors = Math.hypot(m.joueur.x, m.joueur.y) > e.g.rayon ? e.dehors + dt : 0;
  if (m.atteintes.length) {
    const sauts = 1 + m.atteintes[0].sauts;
    e.fin = { reussi: true, sauts, etoiles: etoiles(e.n, sauts) };
  } else if (e.dehors >= BORD.delai) e.fin = { reussi: false };
}

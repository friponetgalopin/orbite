// Contenu du jeu : les galaxies et leurs niveaux. Que des données ; les règles sont dans niveau.js.
// Une galaxie est une carte fixe et finie : la graine donne toujours les mêmes planètes, dans un disque de
// `rayon` px centré sur la planète de départ. Un niveau désigne sa cible par un endroit de la carte (la
// planète la plus proche de ce point), et donne le nombre de sauts au plus pour 3 puis 2 étoiles.
// raccourci : seuils d'étoiles posés à l'estime, à régler en jouant (TODO.md).
export const GALAXIES = [{ nom: 'Première galaxie', graine: 1, rayon: 3500 }];

export const NIVEAUX = [
  { id: 'g1-1', galaxie: 0, nom: 'Premier envol', cible: [907, -368], etoiles: [1, 2] },
  { id: 'g1-2', galaxie: 0, nom: 'Demi-tour', cible: [-915, -326], etoiles: [1, 3] },
  { id: 'g1-3', galaxie: 0, nom: 'La grosse voisine', cible: [1127, 937], etoiles: [2, 4] },
  { id: 'g1-4', galaxie: 0, nom: "À l'ouest", cible: [-1685, 977], etoiles: [3, 5] },
  { id: 'g1-5', galaxie: 0, nom: 'Sud-est', cible: [1902, -1403], etoiles: [3, 6] },
  { id: 'g1-6', galaxie: 0, nom: 'Au bord', cible: [-2416, 1805], etoiles: [4, 7] },
];

// Contenu du jeu : les galaxies et leurs niveaux. Que des données ; les règles sont dans niveau.js.
// Une galaxie est une carte fixe et finie : la graine donne toujours les mêmes planètes, dans un disque de
// `rayon` px centré sur la planète de départ. Un niveau a un objectif (types dans niveau.js), le nombre de
// sauts au plus pour 3 puis 2 étoiles, et peut limiter la force du décollage (`decollage`, en px/s).
// Une planète cible est désignée par un endroit de la carte : la planète la plus proche de ce point.
// Un anneau : [x, y, rayon, vitesse minimale ?] ; avec une vitesse minimale, c'est une porte de vitesse.
// raccourci : seuils d'étoiles et placements posés à l'estime, à régler en jouant (TODO.md).
// Une galaxie peut avoir des trous noirs : [x, y, accrochable ?]. Les galaxies 1 et 2 sont des essais du 8 déc. :
// la première avec un trou noir non accrochable, la seconde accrochable, au même endroit.
export const GALAXIES = [
  { nom: 'Première galaxie', graine: 1, rayon: 3500 },
  { nom: 'Essai : trou noir', graine: 1, rayon: 3500, trous: [[600, 1400, false]] },
  { nom: 'Essai : trou noir accrochable', graine: 1, rayon: 3500, trous: [[600, 1400, true]] },
];

export const NIVEAUX = [
  { id: 'g1-1', galaxie: 0, nom: 'Premier envol', objectif: { type: 'cible', cible: [907, -368] }, etoiles: [1, 2] },
  { id: 'g1-2', galaxie: 0, nom: 'Demi-tour', objectif: { type: 'cible', cible: [-915, -326] }, etoiles: [1, 3] },
  { id: 'g1-3', galaxie: 0, nom: 'La grosse voisine', objectif: { type: 'cible', cible: [1127, 937] }, etoiles: [2, 4] },
  { id: 'g1-7', galaxie: 0, nom: 'Tournée des voisines', objectif: { type: 'explorer', n: 3 }, etoiles: [3, 5] },
  { id: 'g1-8', galaxie: 0, nom: 'Premiers anneaux',
    objectif: { type: 'anneaux', anneaux: [[450, -150, 100], [1150, -100, 100], [1450, 300, 100]] }, etoiles: [2, 4] },
  { id: 'g1-4', galaxie: 0, nom: "À l'ouest", objectif: { type: 'cible', cible: [-1685, 977] }, etoiles: [3, 5] },
  { id: 'g1-9', galaxie: 0, nom: 'Au plus près', objectif: { type: 'cible', cible: [632, -919], distance: 130 }, etoiles: [2, 4] },
  // Décollage limité à 300 px/s : la porte (450) ne se passe qu'en frôlant la grosse planète (R 44) qui la porte.
  { id: 'g1-10', galaxie: 0, nom: 'La fronde', decollage: 300,
    objectif: { type: 'anneaux', anneaux: [[907, -478, 55, 450]] }, etoiles: [1, 3] },
  { id: 'g1-11', galaxie: 0, nom: 'Grand tour', objectif: { type: 'explorer', n: 6 }, etoiles: [6, 8] },
  { id: 'g1-12', galaxie: 0, nom: 'Slalom',
    objectif: { type: 'anneaux', anneaux: [[-500, -150, 90], [-1100, -650, 90], [-1300, 500, 90, 500], [-600, 700, 90]] },
    etoiles: [4, 6] },
  { id: 'g1-5', galaxie: 0, nom: 'Sud-est', objectif: { type: 'cible', cible: [1902, -1403] }, etoiles: [3, 6] },
  { id: 'g1-6', galaxie: 0, nom: 'Au bord', objectif: { type: 'cible', cible: [-2416, 1805], distance: 150 }, etoiles: [4, 7] },
  // Essais du trou noir : la même porte, à 1 100 px/s (110 km/s) quand le décollage plafonne à 800 ; elle se passe
  // en plongeant près du trou noir, ou (accrochable) en s'y accrochant moins de 2,5 s.
  { id: 'essai-trou', galaxie: 1, nom: 'Essai : le trou noir', objectif: { type: 'anneaux', anneaux: [[600, 1290, 40, 1100]] }, etoiles: [1, 3] },
  { id: 'essai-trou-a', galaxie: 2, nom: 'Essai : trou noir accrochable', objectif: { type: 'anneaux', anneaux: [[600, 1290, 40, 1100]] }, etoiles: [1, 3] },
];

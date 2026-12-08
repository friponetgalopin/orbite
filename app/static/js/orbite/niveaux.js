// Contenu du jeu : les galaxies et leurs niveaux. Que des données ; les règles sont dans niveau.js.
// Une galaxie est une carte fixe et finie : la graine donne toujours les mêmes planètes, dans un disque de
// `rayon` px centré sur la planète de départ, avec ses trous noirs [x, y]. Un niveau a un objectif (types dans
// niveau.js), une note au crayon s'il introduit une mécanique (`aide`), son critère d'étoiles [critère, seuil pour 3, seuil pour 2]
// (CRITERES dans niveau.js), et peut limiter la force du décollage (`decollage`, en px/s).
// Une planète cible est désignée par un endroit de la carte : la planète la plus proche de ce point.
// Un anneau : [x, y, rayon, angle, vitesse minimale ?]. L'angle (en degrés, sens des aiguilles d'une montre à
// l'écran) tourne son grand axe : on y entre le mieux en le traversant, il choisit donc d'où l'on arrive. Avec une
// vitesse minimale, c'est une porte de vitesse.
// raccourci : seuils d'étoiles calés sur des lancers simulés (8 déc.), à régler en jouant (TODO.md).
// Thème (même carnet partout, seul le décor varie) : teinte du papier et du quadrillage, couleur d'accent des ombres
// et des bandes (jamais le rouge, réservé à ce qui va arriver), fusée, planètes en plus (lunes, doubles anneaux,
// planètes étirées par un trou noir), quadrillage plié près des trous noirs, annotations du ciel.
export const GALAXIES = [
  // Petite (23 planètes) : on y apprend toutes les mécaniques.
  { nom: 'Le Berceau', graine: 1, rayon: 2100, theme: {} },
  // Trois trous noirs : un au-dessus du départ (on part du haut de sa planète), deux qui se font face plus loin.
  { nom: 'Le Gouffre', graine: 2, rayon: 3000, trous: [[450, -600], [-900, -1000], [-1500, -500]],
    theme: { papier: '#e7eaee', g1: '#d4dae1', g2: '#bac3ce', fill: '#f4f6f8', accent: '#5b3f8e', fusee: 'navette',
      plis: true, lunes: true, doubles: true, etirees: true,
      formules: ['r_s = 2GM/c²', 'horizon : ne pas franchir', 'Φ = −μ / r', 'fronde : Δv ≈ 2u', "fronde, pas d'accroche",
        'la grille se plie', 'rayon de non-retour', 'F = μ / r²', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Puits', 'la Spirale', "l'Œil", 'le Siphon', 'la Lanterne', 'le Gouffre', 'la Toupie', 'le Remous',
        'la Meule', 'la Bonde'] } },
];

export const NIVEAUX = [
  { id: 'g1-1', galaxie: 0, nom: 'Premier envol', objectif: { type: 'cible', cible: [907, -368] }, etoiles: ['temps', 1.2, 2.5],
    aide: "Tirer, lâcher. Tenir près d'une planète : on s'accroche." },
  { id: 'g1-13', galaxie: 0, nom: 'Lâcher prise', objectif: { type: 'explorer', n: 2 }, etoiles: ['temps', 3, 6],
    aide: "Lâcher, c'est partir tout droit. Newton avait raison." },
  // La cible est sous le départ, et l'on part du haut de sa planète : il faut faire demi-tour.
  { id: 'g1-2', galaxie: 0, nom: 'Demi-tour', objectif: { type: 'cible', cible: [24, 1081] }, etoiles: ['sauts', 1, 2] },
  // Grand axe face au départ : on le traverse dans sa largeur.
  { id: 'g1-8', galaxie: 0, nom: 'Premier anneau', objectif: { type: 'anneaux', anneaux: [[450, -150, 100, 72]] }, etoiles: ['centre', 0.15, 0.5],
    aide: "On passe dans l'ellipse, pas dans le cercle." },
  // Grand axe à l'horizontale : depuis le départ, on arrive par la tranche ; mieux vaut tourner autour d'une
  // voisine pour arriver par-dessus ou par-dessous.
  { id: 'g1-15', galaxie: 0, nom: 'Le bon angle', objectif: { type: 'anneaux', anneaux: [[1150, -100, 90, 0]] }, etoiles: ['centre', 0.15, 0.5] },
  { id: 'g1-9', galaxie: 0, nom: 'Au plus près', objectif: { type: 'cible', cible: [632, -919], distance: 130 }, etoiles: ['precision', 50, 90] },
  { id: 'g1-14', galaxie: 0, nom: 'La dérive', objectif: { type: 'cible', cible: [346, -1944] }, etoiles: ['temps', 3, 5],
    aide: "Dérive : ne plus sortir de la galaxie. 3 s, montre en main." },
  { id: 'g1-12', galaxie: 0, nom: 'Slalom',
    objectif: { type: 'anneaux', anneaux: [[-500, -150, 90, 60], [-1100, -650, 90, -30], [-1300, 500, 90, 0], [-600, 700, 90, 100]] },
    etoiles: ['temps', 30, 50] },
  { id: 'g1-11', galaxie: 0, nom: 'Grand tour', objectif: { type: 'explorer', n: 6 }, etoiles: ['sauts', 6, 8] },

  { id: 'g2-1', galaxie: 1, nom: 'Le trou noir', objectif: { type: 'anneaux', anneaux: [[563, -487, 60, 45]] }, etoiles: ['frole', 30, 100],
    aide: "Trou noir : on ne s'y accroche pas. Jamais." },
  // Porte à 1 000 px/s quand le décollage plafonne à 800 : elle se passe en plongeant près du trou noir, par-dessus.
  { id: 'g2-2', galaxie: 1, nom: 'Coup de fouet', objectif: { type: 'anneaux', anneaux: [[450, -710, 45, 270, 1000]] }, etoiles: ['vitesse', 1600, 1350] },
  { id: 'g2-3', galaxie: 1, nom: "De l'autre côté", objectif: { type: 'cible', cible: [1033, -1170] }, etoiles: ['temps', 1.5, 3] },
  { id: 'g2-4', galaxie: 1, nom: 'Le couloir', objectif: { type: 'anneaux', anneaux: [[-1200, -750, 60, 140]] }, etoiles: ['centre', 0.15, 0.4] },
  { id: 'g2-5', galaxie: 1, nom: 'Derrière les trous', objectif: { type: 'cible', cible: [-1188, -1598], distance: 120 }, etoiles: ['precision', 50, 90] },
  { id: 'g2-6', galaxie: 1, nom: 'Tournée sombre', objectif: { type: 'explorer', n: 6 }, etoiles: ['sauts', 6, 7] },
];

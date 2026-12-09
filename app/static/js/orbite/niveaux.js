// Contenu du jeu : les galaxies et leurs niveaux. Que des données ; les règles sont dans niveau.js.
// Une galaxie est une carte fixe et finie : la graine donne toujours les mêmes planètes, dans un disque de
// `rayon` px centré sur la planète de départ, avec ses trous noirs [x, y]. Un niveau a un objectif (types dans
// niveau.js), sa consigne de journal de bord (`but`), son critère d'étoiles [critère, seuil pour 3, seuil pour 2]
// (CRITERES dans niveau.js), et peut limiter la force du décollage (`decollage`, en px/s).
// Une planète cible est désignée par un endroit de la carte : la planète la plus proche de ce point.
// Un anneau : [x, y, rayon, angle, vitesse minimale ?]. L'angle (en degrés, sens des aiguilles d'une montre à
// l'écran) tourne son grand axe : on y entre le mieux en le traversant, il choisit donc d'où l'on arrive. Avec une
// vitesse minimale, c'est une porte de vitesse.
// raccourci : seuils d'étoiles calés sur des lancers simulés (8 déc.), à régler en jouant (TODO.md).
// Album d'une galaxie (carnet.js) : une planète de chaque famille (atlas.js), en s'y accrochant, et une ou deux
// planètes remarquables { nom, ou: [x, y] } (la plus proche du point), loin des objectifs des niveaux (plus de
// 1 000 px de toute cible et de tout anneau) : on les photographie en passant tout près (PHOTO dans niveau.js).
// Thème (même carnet partout, seul le décor varie) : teinte du papier et du quadrillage, couleur d'accent des ombres
// et des bandes (jamais le rouge, réservé à ce qui va arriver), fusée, planètes en plus (lunes, doubles anneaux,
// planètes étirées par un trou noir), quadrillage plié près des trous noirs, annotations du ciel.
export const GALAXIES = [
  // Petite (23 planètes) : on y apprend toutes les mécaniques.
  { nom: 'Le Berceau', graine: 1, rayon: 2100, theme: {},
    remarquables: [{ nom: 'la Géante', ou: [1127, 937] }, { nom: 'la Naine du bord', ou: [-603, 1926] }] },
  // Trois trous noirs : un au-dessus du départ (on part du haut de sa planète), deux qui se font face plus loin.
  { nom: 'Le Gouffre', graine: 2,
    accroche: "Des trous noirs plient l'espace. Frôlons-les pour prendre de la vitesse, sans jamais passer leur horizon.", rayon: 3000, trous: [[450, -600], [-900, -1000], [-1500, -500]],
    remarquables: [{ nom: 'la Géante', ou: [-2398, -656] }, { nom: 'la Sentinelle', ou: [27, 2928] }],
    theme: { papier: '#e7eaee', g1: '#d4dae1', g2: '#bac3ce', fill: '#f4f6f8', accent: '#5b3f8e', fusee: 'navette',
      plis: true, lunes: true, doubles: true, etirees: true,
      formules: ['r_s = 2GM/c²', 'horizon : ne pas franchir', 'Φ = −μ / r', 'fronde : Δv ≈ 2u', "fronde, pas d'accroche",
        'la grille se plie', 'rayon de non-retour', 'F = μ / r²', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Puits', 'la Spirale', "l'Œil", 'le Siphon', 'la Lanterne', 'le Gouffre', 'la Toupie', 'le Remous',
        'la Meule', 'la Bonde'] } },
  // Carrière (graine 3) : des amas d'astéroïdes [x, y, rayon, nombre de cailloux] et des planètes friables [x, y]
  // (la plus proche de ce point). Le mur de trois amas coupe la ligne droite du départ vers l'est.
  { nom: 'La Carrière', graine: 3,
    accroche: "Des ceintures d'astéroïdes barrent la route, et certaines planètes se fissurent dès qu'on les quitte. Ici, chaque saut compte.", rayon: 3200,
    remarquables: [{ nom: 'la Vigie', ou: [738, -2844] }, { nom: 'la Solitaire', ou: [441, 2751] }],
    amas: [[850, -60, 150, 22], [950, 180, 150, 22], [1050, 420, 150, 22], [-350, -1300, 220, 30], [-1100, 1200, 250, 34],
      [1500, 2100, 220, 30], [2200, -1300, 220, 30]],
    friables: [[-1133, 83], [-1594, -310], [-1586, -843], [2375, 438], [2457, 738], [2542, 1189], [2933, 444], [3154, -46], [2595, -528]],
    theme: { papier: '#f1f2ec', g1: '#d9e4d5', g2: '#adc5a8', fill: '#fafaf6', accent: '#8a5a2e', fusee: 'sonde', millimetre: true,
      formules: ['rebond : i = r', 'amas B-7', 'n° 433, 12 km', "ne s'accroche pas", 'choc élastique', "angle d'arrivée",
        'friable : une fois', 'trier les blocs', 'F = μ / r²', 'à revoir !'],
      constellations: ['le Tas', 'la Grêle', 'le Caillou', 'la Pioche', 'le Gravier', 'la Meule', "l'Éboulis", 'le Ricochet',
        'le Galet', 'la Herse'] } },
];

export const NIVEAUX = [
  { id: 'g1-1', galaxie: 0, nom: 'Premier envol', objectif: { type: 'cible', cible: [907, -368] }, etoiles: ['temps', 1.2, 2.5],
    but: "Paré au décollage : mettons-nous en orbite autour de la planète entourée.", envol: "Maintenir pour se mettre en orbite." },
  { id: 'g1-13', galaxie: 0, nom: 'Lâcher prise', objectif: { type: 'explorer', n: 2 }, etoiles: ['temps', 3, 6],
    but: "Faisons escale sur deux planètes." },
  // La cible est sous le départ, et l'on part du haut de sa planète : il faut faire demi-tour.
  { id: 'g1-2', galaxie: 0, nom: 'Demi-tour', objectif: { type: 'cible', cible: [24, 1081] }, etoiles: ['sauts', 1, 2],
    but: "Cap sur la planète entourée." },
  // Grand axe face au départ : on le traverse dans sa largeur.
  { id: 'g1-8', galaxie: 0, nom: 'Premier anneau', objectif: { type: 'anneaux', anneaux: [[450, -150, 100, 72]] }, etoiles: ['centre', 0.15, 0.5],
    but: "Franchissons l'anneau." },
  // Sous le départ, grand axe à l'horizontale : on part du haut, et de côté on n'a que la tranche ; il faut
  // tourner autour d'une voisine du dessous pour remonter de face. Lancers directs qui passent : 6 sur 1 800 ; avec une accroche, bien plus.
  { id: 'g1-15', galaxie: 0, nom: 'Le bon angle', objectif: { type: 'anneaux', anneaux: [[0, 300, 70, 0]] }, etoiles: ['centre', 0.15, 0.5],
    but: "Franchissons l'anneau." },
  { id: 'g1-9', galaxie: 0, nom: 'Au plus près', objectif: { type: 'cible', cible: [632, -919], distance: 130 }, etoiles: ['precision', 50, 90],
    but: "Photographions la planète entourée : moins de 0,13 UA." },
  { id: 'g1-14', galaxie: 0, nom: 'La dérive', objectif: { type: 'cible', cible: [346, -1944] }, etoiles: ['temps', 3, 5],
    but: "Cap sur la planète du bord, sans quitter la galaxie." },
  { id: 'g1-12', galaxie: 0, nom: 'Slalom',
    objectif: { type: 'anneaux', anneaux: [[-500, -150, 90, 60], [-1100, -650, 90, -30], [-1300, 500, 90, 0], [-600, 700, 90, 100]] },
    etoiles: ['temps', 30, 50],
    but: "Franchissons les 4 anneaux." },
  { id: 'g1-11', galaxie: 0, nom: 'Grand tour', objectif: { type: 'explorer', n: 6 }, etoiles: ['sauts', 6, 8],
    but: "Tournée d'inspection : six planètes." },

  { id: 'g2-1', galaxie: 1, nom: 'Le trou noir', objectif: { type: 'anneaux', anneaux: [[563, -487, 60, 45]] }, etoiles: ['frole', 30, 100],
    but: "Trou noir en vue. Franchissons l'anneau sans y tomber." },
  // Porte à 1 000 px/s quand le décollage plafonne à 800 : elle se passe en plongeant près du trou noir, par-dessus.
  { id: 'g2-2', galaxie: 1, nom: 'Coup de fouet', objectif: { type: 'anneaux', anneaux: [[450, -710, 45, 270, 1000]] }, etoiles: ['vitesse', 1600, 1350],
    but: "Prenons de l'élan au trou noir : l'anneau exige 100 km/s." },
  { id: 'g2-3', galaxie: 1, nom: "De l'autre côté", objectif: { type: 'cible', cible: [1033, -1170] }, etoiles: ['temps', 1.5, 3],
    but: "Cap sur la planète entourée, de l'autre côté du trou noir." },
  { id: 'g2-4', galaxie: 1, nom: 'Le couloir', objectif: { type: 'anneaux', anneaux: [[-1200, -750, 60, 140]] }, etoiles: ['centre', 0.15, 0.4],
    but: "Filons entre les deux trous noirs, par l'anneau." },
  { id: 'g2-5', galaxie: 1, nom: 'Derrière les trous', objectif: { type: 'cible', cible: [-1188, -1598], distance: 120 }, etoiles: ['precision', 50, 90],
    but: "Orbite basse sur la planète cachée derrière les trous noirs : moins de 0,12 UA." },
  { id: 'g2-6', galaxie: 1, nom: 'Tournée sombre', objectif: { type: 'explorer', n: 6 }, etoiles: ['sauts', 6, 7],
    but: "Tournée d'inspection : six planètes, aucun trou noir." },

  // Carrière : un niveau pour chaque mécanique, puis trois expéditions (objectif « etapes », enchaînées en vol ;
  // chaque étape a sa consigne, annoncée en bas quand la précédente est réussie).
  { id: 'g3-1', galaxie: 2, nom: 'Le Mur', objectif: { type: 'cible', cible: [1877, 344] }, etoiles: ['temps', 4, 7],
    but: "Astéroïdes droit devant : on y rebondit, on ne s'y pose pas. Cap sur la planète entourée." },
  { id: 'g3-2', galaxie: 2, nom: 'Le Pont', objectif: { type: 'cible', cible: [-2559, -1200] }, etoiles: ['temps', 8, 14],
    but: "Planètes fissurées : une escale chacune, elles s'effondrent derrière nous. Cap sur la planète entourée." },
  { id: 'g3-3', galaxie: 2, nom: 'La Traversée', etoiles: ['temps', 60, 90], but: "Traversée de la Carrière : cinq étapes, d'ouest en est.",
    objectif: { type: 'etapes', etapes: [
      { type: 'cible', cible: [-2270, 197], but: "Cap sur la planète entourée, à l'ouest." },
      { type: 'anneaux', anneaux: [[-1100, 790, 90, 20]], but: "Franchissons l'anneau, au ras des astéroïdes." },
      { type: 'cible', cible: [-144, 1472], but: "Cap sur la planète entourée." },
      { type: 'anneaux', anneaux: [[1450, 1750, 90, 0]], but: "Franchissons l'anneau, au-dessus des astéroïdes." },
      { type: 'cible', cible: [2933, 444], but: "Dernière escale : la planète entourée, à l'est." }] } },
  { id: 'g3-4', galaxie: 2, nom: "L'Éboulis", etoiles: ['temps', 70, 110], but: "L'Éboulis : quatre étapes ; chaque planète fissurée s'effondre après l'escale.",
    objectif: { type: 'etapes', etapes: [
      { type: 'cible', cible: [1877, 344], but: "Passons le mur d'astéroïdes : cap sur la planète entourée." },
      { type: 'explorer', n: 4, but: "Faisons escale sur quatre planètes." },
      { type: 'cible', cible: [2228, 2247], but: "Cap sur la planète entourée, au sud." },
      { type: 'cible', cible: [0, 0], but: "Retour à la base." }] } },
  { id: 'g3-5', galaxie: 2, nom: 'Le Concasseur', etoiles: ['temps', 110, 170], but: "Le Concasseur : sept étapes, le tour complet de la Carrière.",
    objectif: { type: 'etapes', etapes: [
      { type: 'anneaux', anneaux: [[-350, -950, 90, 0]], but: "Franchissons l'anneau, sous les astéroïdes." },
      { type: 'cible', cible: [-252, -1777], but: "Cap sur la planète entourée, derrière les astéroïdes." },
      { type: 'anneaux', anneaux: [[2150, -950, 90, 30]], but: "Franchissons l'anneau, à l'est." },
      { type: 'cible', cible: [1960, -1802], but: "Cap sur la planète entourée, derrière les astéroïdes." },
      { type: 'explorer', n: 3, but: "Faisons escale sur trois planètes." },
      { type: 'cible', cible: [-2114, 2258], but: "Cap sur la planète entourée, à l'autre bout de la galaxie." },
      { type: 'cible', cible: [0, 0], but: "Retour à la base." }] } },
];

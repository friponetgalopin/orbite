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
// planètes remarquables { nom, ou: [x, y], motif } (la plus proche du point ; motif : son dessin, remarquables.js),
// loin des objectifs des niveaux (plus de 1 000 px de toute cible et de tout anneau) : on les photographie en
// s'accrochant tout près, en orbite basse (PHOTO dans niveau.js).
// Thème (même carnet partout, seul le décor varie) : teinte du papier et du quadrillage, couleur d'accent des ombres
// et des bandes (jamais le rouge, réservé à ce qui va arriver), fusée, planètes en plus (lunes, doubles anneaux,
// planètes étirées par un trou noir), quadrillage plié près des trous noirs, annotations du ciel.
export const GALAXIES = [
  // Petite (23 planètes) : on y apprend toutes les mécaniques.
  { nom: 'Le Berceau', graine: 1, rayon: 2100, theme: {},
    remarquables: [{ nom: "l'Œil", ou: [1127, 937], motif: 'oeil' }, { nom: 'la Naine aux anneaux', ou: [-603, 1926], motif: 'naine' }] },
  // Trois trous noirs : un au-dessus du départ (on part du haut de sa planète), deux qui se font face plus loin.
  { nom: 'Le Gouffre', graine: 2, rayon: 3000, trous: [[450, -600], [-900, -1000], [-1500, -500]],
    remarquables: [{ nom: 'la Couronnée', ou: [2464, -502], motif: 'couronnee' }, { nom: 'la Sentinelle', ou: [27, 2928], motif: 'sentinelle' }],
    theme: { papier: '#e7eaee', g1: '#d4dae1', g2: '#bac3ce', fill: '#f4f6f8', accent: '#5b3f8e', fusee: 'navette',
      plis: true, lunes: true, doubles: true, etirees: true,
      formules: ['r_s = 2GM/c²', 'horizon : ne pas franchir', 'Φ = −μ / r', 'fronde : Δv ≈ 2u', "fronde, pas d'accroche",
        'la grille se plie', 'rayon de non-retour', 'F = μ / r²', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Puits', 'la Spirale', "l'Œil", 'le Siphon', 'la Lanterne', 'le Gouffre', 'la Toupie', 'le Remous',
        'la Meule', 'la Bonde'] } },
  // Carrière (graine 3) : des amas d'astéroïdes [x, y, rayon, nombre de cailloux] et des planètes friables [x, y]
  // (la plus proche de ce point). Le mur de trois amas coupe la ligne droite du départ vers l'est.
  { nom: 'La Carrière', graine: 3, rayon: 3200,
    remarquables: [{ nom: 'la Vigie', ou: [738, -2844], motif: 'vigie' }, { nom: 'la Taillée', ou: [441, 2751], motif: 'taillee' }],
    amas: [[850, -60, 150, 22], [950, 180, 150, 22], [1050, 420, 150, 22], [-350, -1300, 220, 30], [-1100, 1200, 250, 34],
      [1500, 2100, 220, 30], [2200, -1300, 220, 30], [-144, 1192, 150, 18]],
    trous: [[1400, 1100]],
    friables: [[990, 1627], [1824, 1434], [-1133, 83], [-1594, -310], [-1586, -843], [2375, 438], [2457, 738], [2542, 1189], [2933, 444], [3154, -46], [2595, -528]],
    theme: { papier: '#f1f2ec', g1: '#d9e4d5', g2: '#adc5a8', fill: '#fafaf6', accent: '#8a5a2e', fusee: 'sonde', millimetre: true,
      formules: ['rebond : i = r', 'amas B-7', 'n° 433, 12 km', "ne s'accroche pas", 'choc élastique', "angle d'arrivée",
        'friable : une fois', 'trier les blocs', 'F = μ / r²', 'à revoir !'],
      constellations: ['le Tas', 'la Grêle', 'le Caillou', 'la Pioche', 'le Gravier', 'la Meule', "l'Éboulis", 'le Ricochet',
        'le Galet', 'la Herse'] } },
  // Givre (graine 4, agrandi le 10 déc. : 85 planètes) : cinq comètes [x, y, angle, vitesse] (comete.js) ; leur
  // queue souffle en s'éloignant de la tête, leur tête casse l'orbite qu'elle traverse. C1 file vers l'est (y = −900),
  // C2 vers le sud (à l'est du départ), C3 vers le nord-ouest (diagonale du sud-ouest), C4 vers l'ouest (y = −2700),
  // C5 vers le nord (x = 2900). Deux trous noirs (nord-est, sud-ouest) et deux amas (ouest, sud-est, sur la ligne de C3).
  // Un niveau place les têtes au départ (`tetes`, un point par comète, ramené sur sa ligne ; null : celle de la galaxie).
  // raccourci : planètes propres (calotte, cristal, flocons) pas encore dessinées (TODO.md).
  { nom: 'Le Givre', graine: 4, rayon: 4200,
    remarquables: [{ nom: 'la Frileuse', ou: [-331, 2530], motif: 'frileuse' }, { nom: 'la Crevassée', ou: [1091, -3829], motif: 'crevassee' }],
    trous: [[1800, -1600], [-2200, 1900]],
    amas: [[-2500, -500, 260, 34], [1800, 2100, 240, 30]],
    cometes: [[300, -900, 0, 180], [800, 0, 100, 140], [-700, 700, 215, 220], [0, -2700, 180, 160], [2900, 0, -90, 200]],
    theme: { papier: '#ebf0f2', g1: '#d5e0e6', g2: '#b3c7d2', fill: '#f6f9fa', accent: '#2e6b8a', fusee: 'atterrisseur',
      formules: ['C/2026 G1', 'glace + poussière', 'la queue pousse', "pas d'accroche", 'v = cste', 'tête : orbite cassée',
        'périhélie', 'F = μ / r²', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Glaçon', 'la Stalactite', 'le Traîneau', 'la Banquise', 'le Flocon', 'la Luge', 'la Congère',
        'le Phoque', 'la Moufle', 'le Grésil'] } },
];

export const NIVEAUX = [
  { id: 'g1-16', galaxie: 0, nom: 'Premier envol', objectif: { type: 'orbite', cible: [907, -368] }, etoiles: ['temps', 4, 7],
    but: "Paré au décollage : un tour complet autour de la planète entourée.", envol: "Maintenir pour se mettre en orbite." },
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
    but: "Photographions la planète entourée : moins de 26 000 km." },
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
  // Galaxie 2 refaite le 9 déc. (NIVEAUX.md) : le trou noir présenté, puis des niveaux qui le mettent sur la route.
  // Trous : T1 (450, -600) près du départ, T2 (-900, -1000) et T3 (-1500, -500) qui se font face.
  { id: 'g2-7', galaxie: 1, nom: 'Le Gouffre', objectif: { type: 'cible', cible: [-2399, -656] }, etoiles: ['temps', 6, 12],
    but: "Cap sur la planète entourée." }, // la ligne droite frôle T3 : le contourner ou s'en servir
  { id: 'g2-8', galaxie: 1, nom: 'La ronde', objectif: { type: 'anneaux', anneaux: [[-1200, -750, 90, 140], [-1150, -300, 90, 0]] },
    etoiles: ['temps', 6, 16], but: "Franchissons les deux anneaux." }, // entre T2 et T3, et au-dessus de la paire
  { id: 'g2-9', galaxie: 1, nom: 'Au bord du gouffre', objectif: { type: 'cible', cible: [-1277, -83], distance: 100 },
    etoiles: ['precision', 50, 80], but: "Photographions la planète entourée : moins de 20 000 km." }, // la plus proche d'un trou
  { id: 'g2-10', galaxie: 1, nom: 'Tournée sombre', objectif: { type: 'explorer', n: 6 }, etoiles: ['temps', 11.5, 18],
    but: "Tournée d'inspection : six planètes." },
  { id: 'g2-11', galaxie: 1, nom: 'La traversée', objectif: { type: 'cible', cible: [-2348, -1457] }, etoiles: ['temps', 8, 14],
    but: "Cap sur la planète entourée." }, // la ligne droite passe pile entre T2 et T3

  // Galaxie 3 (refaite le 9 déc., règles de CLAUDE.md) : des niveaux courts qui mêlent astéroïdes, planètes friables
  // (elles éclatent en astéroïdes derrière soi) et le trou noir de l'est. Plusieurs routes à chaque fois.
  { id: 'g3-1', galaxie: 2, nom: 'Le Mur', objectif: { type: 'cible', cible: [1877, 344] }, etoiles: ['temps', 4, 7],
    but: "Cap sur la planète entourée." }, // derrière le mur d'amas : le contourner ou rebondir dessus
  { id: 'g3-7', galaxie: 2, nom: 'La passerelle', objectif: { type: 'cible', cible: [-2559, -1200] }, etoiles: ['temps', 4, 12],
    but: "Cap sur la planète entourée." }, // route courte par trois friables, qui éclatent derrière soi
  { id: 'g3-8', galaxie: 2, nom: 'Tournée de la Carrière', objectif: { type: 'explorer', n: 5 }, etoiles: ['temps', 8, 14],
    but: "Tournée d'inspection : cinq planètes." },
  { id: 'g3-9', galaxie: 2, nom: 'Le Gravier', objectif: { type: 'anneaux', anneaux: [[-350, -950, 90, 0], [-750, -1300, 90, 90]] },
    etoiles: ['temps', 6, 14], but: "Franchissons les deux anneaux." }, // de part et d'autre d'un amas, dans l'ordre qu'on veut
  { id: 'g3-10', galaxie: 2, nom: 'Au ras du Tas', objectif: { type: 'cible', cible: [-144, 1472], distance: 100 },
    etoiles: ['precision', 50, 80], but: "Photographions la planète entourée : moins de 20 000 km." }, // un amas devant elle
  { id: 'g3-6', galaxie: 2, nom: 'La Carrière', objectif: { type: 'cible', cible: [2228, 2247] }, etoiles: ['temps', 10, 20],
    but: "Cap sur la planète entourée." }, // trou noir, friables et amas sur la route

  // Givre (10 déc.) : des cibles plus loin (2 600 à 3 700 px), jusqu'à 3 minutes, la comète sur toutes les routes.
  { id: 'g4-2', galaxie: 3, nom: 'Le Sillage', objectif: { type: 'cible', cible: [-2607, -883] }, etoiles: ['temps', 6, 12],
    tetes: [[-300, -900]], but: "Cap sur la planète entourée." }, // la queue de C1 souffle vers elle ; ou d'escale en escale
  { id: 'g4-3', galaxie: 3, nom: 'Le Passage', objectif: { type: 'explorer', n: 5 }, etoiles: ['temps', 6, 12],
    tetes: [null, null, [300, 1400]], but: "Tournée d'inspection : cinq planètes." }, // la tête de C3 fauche les orbites du sud-ouest
  { id: 'g4-4', galaxie: 3, nom: 'Le Carrefour', objectif: { type: 'cible', cible: [1493, -1304], distance: 100 }, etoiles: ['precision', 50, 80],
    tetes: [[-400, -900], [1000, -1500]], but: "Photographions la planète entourée : moins de 20 000 km." }, // entre C1, C2 et le trou noir du nord-est
  { id: 'g4-5', galaxie: 3, nom: 'Contre-vent', objectif: { type: 'anneaux', anneaux: [[950, -1750, 90, 0], [-1600, 300, 90, 90]] },
    etoiles: ['temps', 15, 30], tetes: [null, [700, 700]], but: "Franchissons les deux anneaux." }, // le nord porté par C2, l'ouest sans aide
  { id: 'g4-6', galaxie: 3, nom: 'Le Champ de glace', objectif: { type: 'cible', cible: [-2230, -484], distance: 100 },
    etoiles: ['precision', 50, 80], tetes: [[-1200, -900], null, [-1500, 150]], but: "Photographions la planète entourée : moins de 20 000 km." }, // au bord de l'amas de l'ouest
  { id: 'g4-7', galaxie: 3, nom: 'Le Puits de glace', objectif: { type: 'cible', cible: [2358, -2043] }, etoiles: ['temps', 6, 12],
    tetes: [null, [1150, -2000]], but: "Cap sur la planète entourée." }, // derrière le trou noir : fronde, queue de C2 ou détour par le nord
  { id: 'g4-8', galaxie: 3, nom: 'La Moraine', objectif: { type: 'anneaux', anneaux: [[1450, 1800, 90, 125], [2150, 2450, 90, 125]] },
    etoiles: ['temps', 25, 45], tetes: [null, null, [1700, 2400]], but: "Franchissons les deux anneaux." }, // la queue de C3 pousse vers l'amas
  { id: 'g4-9', galaxie: 3, nom: 'Contre-courant', objectif: { type: 'cible', cible: [3059, -2108] }, etoiles: ['temps', 9, 18],
    tetes: [null, null, null, null, [2900, -600]], but: "Cap sur la planète entourée." }, // remonter l'est contre la queue de C5
  { id: 'g4-10', galaxie: 3, nom: 'Le Grand Nord', objectif: { type: 'cible', cible: [-773, -3324] }, etoiles: ['temps', 9, 18],
    tetes: [[-200, -900], null, null, [200, -2700]], but: "Cap sur la planète entourée." }, // croiser C1 puis C4, qui souffle vers l'est
  { id: 'g4-11', galaxie: 3, nom: 'La Banquise', etoiles: ['temps', 30, 60], but: "Photographions la planète entourée : moins de 20 000 km.",
    tetes: [null, [800, -600], [-500, 560], null, [2900, 300]],
    objectif: { type: 'etapes', etapes: [
      { type: 'cible', cible: [-1946, 1407], distance: 100, but: "Photographions la planète entourée : moins de 20 000 km." },
      { type: 'cible', cible: [3429, 992], but: "Cap sur la planète entourée, à l'autre bout du Givre." }] } }, // trou noir, puis C3, C2, C5
];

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
// Un enclos : un mur d'amas en cercle de rayon r autour de (x, y), sauf aux angles [angle, demi-largeur] donnés
// (en degrés : l'ouverture, et la place des cornes qui le traversent).
const enclos = (x, y, r, sauf = []) => {
  const n = Math.round((2 * Math.PI * r) / 190), L = [];
  for (let k = 0; k < n; k++) {
    const a = (360 * k) / n; if (sauf.some(([b, w]) => Math.abs(((a - b + 540) % 360) - 180) < w)) continue;
    L.push([x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180), 85, 7]);
  }
  return L;
};
export const GALAXIES = [
  // Petite (23 planètes) : on y apprend toutes les mécaniques.
  { nom: 'Le Berceau', graine: 1, rayon: 2100, theme: {},
    remarquables: [{ nom: "l'Œil", ou: [1127, 937], motif: 'oeil' }, { nom: 'la Naine aux anneaux', ou: [-603, 1926], motif: 'naine' }] },
  // Quatre trous noirs : un au-dessus du départ (on part du haut de sa planète), deux qui se font face plus loin, un au sud-est.
  { nom: 'Le Gouffre', graine: 2, rayon: 3000, trous: [[450, -600], [-900, -1000], [-1500, -500], [1300, 1400]],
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
  // C5 vers le nord (x = 2900). Trois trous noirs (nord-est, sud-ouest, est) et trois amas (ouest, sud-est sur la ligne de C3, nord).
  // Un niveau place les têtes au départ (`tetes`, un point par comète, ramené sur sa ligne ; null : celle de la galaxie).
  // raccourci : planètes propres (calotte, cristal, flocons) pas encore dessinées (TODO.md).
  { nom: 'Le Givre', graine: 4, rayon: 4200,
    remarquables: [{ nom: 'la Frileuse', ou: [-1626, -2036], motif: 'frileuse' }, { nom: 'la Craquelée', ou: [3672, -568], motif: 'craquelee' }],
    trous: [[1800, -1600], [-2200, 1900], [2500, 700]],
    amas: [[-2500, -500, 260, 34], [1800, 2100, 240, 30], [-300, -3000, 260, 34]],
    cometes: [[300, -900, 0, 180], [800, 0, 100, 140], [-700, 700, 215, 220], [0, -2700, 180, 160], [2900, 0, -90, 200]],
    theme: { papier: '#ebf0f2', g1: '#d5e0e6', g2: '#b3c7d2', fill: '#f6f9fa', accent: '#2e6b8a', fusee: 'atterrisseur',
      formules: ['C/2026 G1', 'glace + poussière', 'la queue pousse', "pas d'accroche", 'v = cste', 'tête : orbite cassée',
        'périhélie', 'F = μ / r²', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Glaçon', 'la Stalactite', 'le Traîneau', 'la Banquise', 'le Flocon', 'la Luge', 'la Congère',
        'le Phoque', 'la Moufle', 'le Grésil'] } },
  // Dédale (graine 5, 13 déc.) : des enclos, murs d'amas en cercle (enclos()), et des trous de ver en corne
  // [x, y, angle de sortie] (corne.js) : on entre par le pavillon, on ressort du col à 120 km/s, toujours pareil.
  // Le départ est dans un enclos ouvert au nord (on décolle vers le haut) ; trois cornes en sortent : est, sud-ouest,
  // nord-ouest. Trois petits enclos ouverts vers l'extérieur, une corne chacun ; deux trous noirs ; quatre cornes
  // en plein champ, dont deux qui crachent à côté d'un trou noir.
  { nom: 'Le Dédale', graine: 5, rayon: 4600,
    remarquables: [{ nom: "l'Écho", ou: [-1534, -1405], motif: 'echo' }, { nom: 'la Coupée', ou: [2314, 3920], motif: 'coupee' }],
    trous: [[1600, -1050], [-1900, 1200]],
    amas: [...enclos(0, 0, 600, [[-90, 16], [0, 12], [135, 12], [-135, 12]]),
      ...enclos(-10, -2451, 450, [[-90, 50], [30, 14]]), ...enclos(2240, 2078, 450, [[45, 50], [180, 14]]),
      ...enclos(-2793, -962, 450, [[180, 50], [-45, 14]])],
    cornes: [[600, 0, 0], [-424, 424, 135], [-424, -424, -135], [380, -2226, 30], [1790, 2078, 180], [-2475, -1280, -45],
      [1850, 500, -90], [-1450, 250, 90], [-900, 2500, 0], [2800, -200, 180]],
    theme: { papier: '#e9efed', g1: '#d3e0dc', g2: '#adc6bf', fill: '#f5f8f7', accent: '#1d6e66', fusee: 'soucoupe',
      formules: ['entrée : le pavillon', 'sortie : 120 km/s', 'sens unique', "pas d'accroche", 'à contresens : rien',
        'enclos n° 3', 'F = μ / r²', 'raccourci ?', 'portée : 9 R', 'à revoir !'],
      constellations: ['le Labyrinthe', 'la Corne', "l'Enclos", 'le Couloir', 'la Trompe', 'le Cornet', 'la Nasse',
        'le Fil', 'la Volute', 'le Minotaure'] } },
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
  // Galaxies 2 à 4 refaites le 10 déc. (NIVEAUX.md, « Placer les objectifs ») : un seul type d'objectif par niveau,
  // plusieurs fois (cibles, photos ou anneaux, dans l'ordre qu'on veut), loin l'un de l'autre, un obstacle entre eux,
  // le premier souvent sous le départ (on part du haut de sa planète). Plus de niveaux « s'accrocher à x planètes ».
  // Gouffre : T1 (450, -600) près du départ, T2 (-900, -1000) et T3 (-1500, -500) qui se font face, T4 (1300, 1400) au sud-est.
  { id: 'g2-12', galaxie: 1, nom: 'Le détour', objectif: { type: 'cible', cible: [-1188, -1598] }, etoiles: ['temps', 4, 8],
    but: "Cap sur la planète entourée." }, // facile : la ligne droite passe dans T2, on le contourne
  { id: 'g2-13', galaxie: 1, nom: 'La fronde', objectif: { type: 'anneaux', anneaux: [[1150, -1000, 80, 30]] }, etoiles: ['temps', 12, 25],
    but: "Franchissons l'anneau." }, // facile : derrière T1, on tourne autour du trou pour y arriver
  { id: 'g2-14', galaxie: 1, nom: 'Le Gouffre', objectif: { type: 'cible', cibles: [[873, 1707], [-1746, -2186]] }, etoiles: ['temps', 30, 60],
    but: "Cap sur les planètes entourées." }, // T2 pile sur la ligne entre elles
  { id: 'g2-15', galaxie: 1, nom: 'La ronde', objectif: { type: 'anneaux', anneaux: [[-2200, 1100, 90, 40], [2000, -1900, 90, 40]] },
    etoiles: ['temps', 18, 35], but: "Franchissons les deux anneaux." }, // aux coins opposés, la ligne frôle T1
  { id: 'g2-16', galaxie: 1, nom: 'Au bord du gouffre', objectif: { type: 'cible', cibles: [[873, 1707], [-1277, -83], [1033, -1170]], distance: 100 },
    etoiles: ['precision', 60, 90], but: "Photographions les planètes entourées : moins de 20 000 km." }, // chacune au bord d'un trou (T4, T3, T1)
  { id: 'g2-17', galaxie: 1, nom: 'La traversée', objectif: { type: 'cible', cibles: [[1995, -1384], [-2844, 466]] }, etoiles: ['temps', 13, 26],
    but: "Cap sur les planètes entourées." }, // d'un bord à l'autre : la ligne frôle T1 puis T3
  { id: 'g2-18', galaxie: 1, nom: "L'échelle", objectif: { type: 'anneaux', anneaux: [[-1800, 1500, 90, 0], [500, 2000, 90, 90], [2150, 600, 90, 0]] },
    etoiles: ['temps', 25, 50], but: "Franchissons les trois anneaux." }, // tout le sud, T4 au milieu
  { id: 'g2-19', galaxie: 1, nom: 'Le Siphon', objectif: { type: 'cible', cibles: [[-1188, -1598], [-2399, -656], [-1277, -83]] }, etoiles: ['temps', 6, 12],
    but: "Cap sur les planètes entourées." }, // en triangle autour de la paire T2-T3

  // Carrière : mur d'amas à l'est du départ, amas au nord, au sud, au sud-ouest, au nord-est et au sud-est, trou noir (1400, 1100).
  { id: 'g3-11', galaxie: 2, nom: 'Le Mur', objectif: { type: 'cible', cibles: [[1824, 1434], [1847, -852]] }, etoiles: ['temps', 10, 20],
    but: "Cap sur les planètes entourées." }, // derrière le mur, le trou noir entre elles
  { id: 'g3-12', galaxie: 2, nom: 'La passerelle', objectif: { type: 'cible', cibles: [[-2114, 2258], [-2559, -1200]] }, etoiles: ['temps', 15, 30],
    but: "Cap sur les planètes entourées." }, // les friables de l'ouest entre elles
  { id: 'g3-13', galaxie: 2, nom: 'Le Gravier', objectif: { type: 'anneaux', anneaux: [[-1300, 2600, 90, 0], [-900, -2400, 90, 0]] },
    etoiles: ['temps', 50, 90], but: "Franchissons les deux anneaux." }, // chacun derrière un amas
  { id: 'g3-14', galaxie: 2, nom: 'Au ras du Tas', objectif: { type: 'cible', cibles: [[-144, 1472], [-806, -964], [1960, -1802]], distance: 100 },
    etoiles: ['precision', 75, 95], but: "Photographions les planètes entourées : moins de 20 000 km." }, // chacune au ras d'un amas
  { id: 'g3-15', galaxie: 2, nom: "L'éboulis", objectif: { type: 'cible', cibles: [[990, 1627], [2457, 738], [2542, 1189]] }, etoiles: ['temps', 15, 30],
    but: "Cap sur les planètes entourées." }, // autour du trou noir ; deux sont friables
  { id: 'g3-16', galaxie: 2, nom: 'Le Ricochet', objectif: { type: 'anneaux', anneaux: [[2400, -1900, 90, 90], [1900, 2450, 90, 0]] },
    etoiles: ['temps', 60, 100], but: "Franchissons les deux anneaux." }, // chacun derrière un amas, tout l'est entre eux
  { id: 'g3-17', galaxie: 2, nom: 'La Carrière', objectif: { type: 'cible', cibles: [[2228, 2247], [-2156, -1812]] }, etoiles: ['temps', 25, 50],
    but: "Cap sur les planètes entourées." }, // aux deux coins : trou noir, amas et friables entre elles

  // Givre : trois trous (nord-est, sud-ouest, est), trois amas (ouest, sud-est, nord), cinq comètes.
  { id: 'g4-12', galaxie: 3, nom: 'Le Sillage', objectif: { type: 'cible', cibles: [[-1946, 1407], [-2607, -883]] }, etoiles: ['temps', 30, 60],
    but: "Cap sur les planètes entourées." }, // l'amas de l'ouest et la ligne de C3 entre elles
  { id: 'g4-13', galaxie: 3, nom: 'Le Carrefour', objectif: { type: 'cible', cibles: [[830, 1655], [2358, -2043]], distance: 100 },
    etoiles: ['precision', 60, 90], but: "Photographions les planètes entourées : moins de 20 000 km." }, // le départ et C2 entre elles, T1 devant la seconde
  { id: 'g4-14', galaxie: 3, nom: 'Contre-vent', objectif: { type: 'anneaux', anneaux: [[-1300, 3300, 90, 0], [1300, -3400, 90, 0]] },
    etoiles: ['temps', 50, 90], but: "Franchissons les deux anneaux." }, // toute la carte : C3, C1, C4
  { id: 'g4-15', galaxie: 3, nom: 'Le Champ de glace', objectif: { type: 'cible', cibles: [[-3357, -13], [-2468, 2395], [-1207, 2925]] },
    etoiles: ['temps', 30, 60], but: "Cap sur les planètes entourées." }, // autour du trou du sud-ouest
  { id: 'g4-16', galaxie: 3, nom: 'Le Puits de glace', objectif: { type: 'cible', cibles: [[2645, 2651], [3059, -2108]] }, etoiles: ['temps', 30, 60],
    but: "Cap sur les planètes entourées." }, // le trou de l'est et la ligne de C5 entre elles
  { id: 'g4-17', galaxie: 3, nom: 'La Moraine', objectif: { type: 'anneaux', anneaux: [[1100, 2800, 90, 45], [2900, 1400, 90, 45]] },
    etoiles: ['temps', 38, 70], but: "Franchissons les deux anneaux." }, // l'amas du sud-est pile entre eux
  { id: 'g4-18', galaxie: 3, nom: 'Contre-courant', objectif: { type: 'cible', cibles: [[424, 3163], [-773, -3324]] }, etoiles: ['temps', 45, 90],
    but: "Cap sur les planètes entourées." }, // tout au sud, tout au nord : C1, C4 et l'amas du nord
  { id: 'g4-19', galaxie: 3, nom: 'Le Grand Nord', objectif: { type: 'cible', cibles: [[-1874, -3409], [1561, -3217]] }, etoiles: ['temps', 15, 30],
    but: "Cap sur les planètes entourées." }, // l'amas du nord et la ligne de C4 entre elles
  { id: 'g4-20', galaxie: 3, nom: 'La Banquise', objectif: { type: 'cible', cibles: [[-2310, 722], [3429, 992]], distance: 100 },
    etoiles: ['precision', 70, 95], but: "Photographions les planètes entourées : moins de 20 000 km." }, // toute la largeur : le départ et le trou de l'est entre elles

  // Dédale : enclos du départ (r 600, ouvert au nord) et ses cornes E (600, 0), SO (-424, 424), NO (-424, -424) ;
  // enclos N (-10, -2451), SE (2240, 2078), O (-2793, -962) ; trous T1 (1600, -1050), T2 (-1900, 1200) ;
  // cornes en champ : F1 (1850, 500) vers le nord, à côté de T1 ; F2 (-1450, 250) vers le sud ; F3 (-900, 2500) vers l'est ;
  // F4 (2800, -200) vers l'ouest, qui ramène au départ.
  { id: 'g5-1', galaxie: 4, nom: 'Le Sas', objectif: { type: 'anneaux', anneaux: [[1700, -150, 90, 90]] }, etoiles: ['temps', 6, 20],
    but: "Franchissons l'anneau." }, // facile : la corne de l'est crache droit dessus
  { id: 'g5-2', galaxie: 4, nom: 'Aller simple', objectif: { type: 'cible', cibles: [[3440, -254], [-3719, 565]] }, etoiles: ['temps', 14, 35],
    but: "Cap sur les planètes entourées." }, // facile : une par corne (est, puis sud-ouest au retour)
  { id: 'g5-6', galaxie: 4, nom: 'Les Bergeries', objectif: { type: 'cible', cibles: [[-10, -2451], [2240, 2078]] }, etoiles: ['temps', 18, 37],
    but: "Cap sur les planètes entourées." }, // au fond de deux enclos ; leur corne aide à repartir
  { id: 'g5-4', galaxie: 4, nom: 'Le Relais', objectif: { type: 'cible', cibles: [[2841, 2452], [-2884, 2334]] }, etoiles: ['temps', 12, 25],
    but: "Cap sur les planètes entourées." }, // F3 file de l'une vers l'autre, mais à l'envers ; T2 entre elles
  { id: 'g5-14', galaxie: 4, nom: 'Le Grand Huit', objectif: { type: 'cible', cibles: [[460, -4323], [254, 4218]] }, etoiles: ['temps', 21, 40],
    but: "Cap sur les planètes entourées." }, // d'un bord à l'autre, l'enclos du départ entre elles
  { id: 'g5-9', galaxie: 4, nom: 'Le Rebours', objectif: { type: 'cible', cibles: [[3020, -3263], [-2607, -2741]] }, etoiles: ['temps', 17, 30],
    but: "Cap sur les planètes entourées." }, // au nord, où aucune corne ne mène ; F4 ramène au départ
  { id: 'g5-11', galaxie: 4, nom: 'La Volute', objectif: { type: 'cible', cibles: [[523, 3534], [3982, -797], [-305, -3887]] }, etoiles: ['temps', 24, 44],
    but: "Cap sur les planètes entourées." }, // sud, est, nord : un tour de la galaxie
  { id: 'g5-8', galaxie: 4, nom: 'Les Cloisons', objectif: { type: 'cible', cibles: [[-10, -2451], [2240, 2078], [-2793, -962]], distance: 100 },
    etoiles: ['precision', 50, 80], but: "Photographions les planètes entourées : moins de 20 000 km." }, // le fond des trois enclos
  { id: 'g5-7', galaxie: 4, nom: 'La Fronde noire', objectif: { type: 'anneaux', anneaux: [[2700, -2500, 90, 45], [-2700, 2400, 90, 135]] },
    etoiles: ['temps', 29, 46], but: "Franchissons les deux anneaux." }, // derrière T1 et T2 : F1 et la corne SO frôlent les trous
  { id: 'g5-5', galaxie: 4, nom: 'Contre-courant', objectif: { type: 'cible', cibles: [[1553, 430], [-1796, 402]], distance: 100 },
    etoiles: ['precision', 60, 85], but: "Photographions les planètes entourées : moins de 20 000 km." }, // chacune près d'un pavillon (F1, F2)
  { id: 'g5-3', galaxie: 4, nom: 'Le Canon', objectif: { type: 'anneaux', anneaux: [[-1700, 1900, 90, 45], [1850, -2300, 90, 0]] },
    etoiles: ['temps', 18, 30], but: "Franchissons les deux anneaux." }, // sur la ligne de la corne SO, puis de F1 (T1 dévie)
  { id: 'g5-10', galaxie: 4, nom: 'La Ronde des cornes', objectif: { type: 'anneaux', anneaux: [[0, -4000, 90, 90], [3600, 1700, 90, 45], [-3400, 1800, 90, 135]] },
    etoiles: ['temps', 40, 60], but: "Franchissons les trois anneaux." }, // tout autour, près du bord
  { id: 'g5-13', galaxie: 4, nom: 'Les Trois Portes', objectif: { type: 'anneaux', anneaux: [[-200, -3000, 90, 0], [3100, 2600, 90, 45], [-3300, -1300, 90, 90]] },
    etoiles: ['temps', 60, 80], but: "Franchissons les trois anneaux." }, // derrière les trois petits enclos
  { id: 'g5-12', galaxie: 4, nom: 'Le Col', objectif: { type: 'cible', cibles: [[1985, -1402], [-2448, 1615]], distance: 100 },
    etoiles: ['precision', 60, 85], but: "Photographions les planètes entourées : moins de 20 000 km." }, // chacune au bord d'un trou
  { id: 'g5-15', galaxie: 4, nom: 'Le Dédale', objectif: { type: 'cible', cibles: [[3982, -797], [-2884, 2334], [-1241, -3481]] }, etoiles: ['temps', 29, 40],
    but: "Cap sur les planètes entourées." }, // la synthèse : trois bouts de la carte
];

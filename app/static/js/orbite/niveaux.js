// Contenu du jeu : les galaxies et leurs niveaux. Que des données ; les règles sont dans niveau.js.
// Une galaxie est une carte fixe et finie : la graine donne toujours les mêmes planètes, dans un disque de
// `rayon` px centré sur la planète de départ, avec ses trous noirs [x, y]. Un niveau a un objectif (types dans
// niveau.js), une consigne qui explique ce qu'il apprend (`aide`), le nombre de sauts au plus pour 3 puis
// 2 étoiles, et peut limiter la force du décollage (`decollage`, en px/s).
// Une planète cible est désignée par un endroit de la carte : la planète la plus proche de ce point.
// Un anneau : [x, y, rayon, vitesse minimale ?] ; avec une vitesse minimale, c'est une porte de vitesse.
// raccourci : seuils d'étoiles posés à l'estime, à régler en jouant (TODO.md).
export const GALAXIES = [
  // Petite (23 planètes) : on y apprend toutes les mécaniques.
  { nom: 'Première galaxie', graine: 1, rayon: 2100 },
  // Trois trous noirs : un près du départ, deux qui se font face au sud-ouest.
  { nom: 'Deuxième galaxie', graine: 2, rayon: 3000, trous: [[600, 450], [-900, -1000], [-1500, -500]] },
];

export const NIVEAUX = [
  { id: 'g1-1', galaxie: 0, nom: 'Premier envol', objectif: { type: 'cible', cible: [907, -368] }, etoiles: [1, 2],
    aide: "Tire vers l'arrière puis relâche pour décoller : plus tu tires, plus tu pars vite. Près de la planète entourée de rouge, maintiens appuyé pour t'y accrocher." },
  { id: 'g1-13', galaxie: 0, nom: 'Lâcher prise', objectif: { type: 'explorer', n: 2 }, etoiles: [2, 3],
    aide: "Accroché, tu tournes autour de la planète. Relâche pour repartir : tu files tout droit, dans le sens où tu tournais. Accroche-toi à deux planètes." },
  { id: 'g1-8', galaxie: 0, nom: 'Premiers anneaux',
    objectif: { type: 'anneaux', anneaux: [[450, -150, 100], [1150, -100, 100], [1450, 300, 100]] }, etoiles: [2, 4],
    aide: "Traverse les anneaux, dans l'ordre que tu veux. L'attraction des planètes courbe ta route : la ligne pointillée montre où tu vas." },
  // Décollage limité à 300 px/s : la porte (450) ne se passe qu'en tombant vers la grosse planète (R 44) qui la
  // porte, en la frôlant ou en s'y accrochant au ras.
  { id: 'g1-10', galaxie: 0, nom: 'La fronde', decollage: 300,
    objectif: { type: 'anneaux', anneaux: [[907, -478, 55, 450]] }, etoiles: [1, 3],
    aide: "Une porte rouge ne s'ouvre qu'au-dessus d'une vitesse, et ton décollage est limité. Près d'une planète, on va plus vite : frôle la grosse planète, ou accroche-toi au ras de sa surface, et passe la porte à ce moment-là." },
  { id: 'g1-9', galaxie: 0, nom: 'Au plus près', objectif: { type: 'cible', cible: [632, -919], distance: 130 }, etoiles: [2, 4],
    aide: "Il faut être dans le cercle pointillé au moment où tu t'accroches : passe près de la cible avant d'appuyer." },
  { id: 'g1-14', galaxie: 0, nom: 'La dérive', objectif: { type: 'cible', cible: [346, -1944] }, etoiles: [2, 4],
    aide: "La cible est au bord de la galaxie. Au-delà, c'est la dérive : tu as 3 secondes pour revenir, sinon retour au décollage." },
  { id: 'g1-12', galaxie: 0, nom: 'Slalom',
    objectif: { type: 'anneaux', anneaux: [[-500, -150, 90], [-1100, -650, 90], [-1300, 500, 90, 500], [-600, 700, 90]] },
    etoiles: [4, 6], aide: "Quatre anneaux, dont une porte rouge. Enchaîne-les en t'accrochant aux planètes pour tourner." },
  { id: 'g1-11', galaxie: 0, nom: 'Grand tour', objectif: { type: 'explorer', n: 6 }, etoiles: [6, 8],
    aide: "Six planètes différentes, en le moins de sauts possible." },

  { id: 'g2-1', galaxie: 1, nom: 'Le trou noir', objectif: { type: 'anneaux', anneaux: [[600, 600, 60]] }, etoiles: [1, 2],
    aide: "Cette galaxie a des trous noirs : des disques d'encre entourés de spirales. On ne s'y accroche pas, et toucher leur bord, c'est être aspiré. Traverse l'anneau, à côté du premier, pour sentir comme il attire." },
  // Porte à 1 100 px/s quand le décollage plafonne à 800 : elle se passe en plongeant près du trou noir.
  { id: 'g2-2', galaxie: 1, nom: 'Coup de fouet', objectif: { type: 'anneaux', anneaux: [[600, 340, 40, 1100]] }, etoiles: [1, 3],
    aide: "Près d'un trou noir, on va beaucoup plus vite : cette porte demande plus que ton décollage le plus fort. Plonge vers lui sans toucher son bord." },
  { id: 'g2-3', galaxie: 1, nom: "De l'autre côté", objectif: { type: 'cible', cible: [757, 1163] }, etoiles: [1, 3],
    aide: "Le trou noir dévie ta route : vise à côté de la cible et laisse-le te courber." },
  { id: 'g2-4', galaxie: 1, nom: 'Le couloir', objectif: { type: 'anneaux', anneaux: [[-1200, -750, 60]] }, etoiles: [2, 4],
    aide: "L'anneau est entre deux trous noirs. Chacun tire de son côté : entre au milieu, bien droit." },
  { id: 'g2-5', galaxie: 1, nom: 'Derrière les trous', objectif: { type: 'cible', cible: [-1188, -1598], distance: 120 }, etoiles: [2, 4],
    aide: "La cible est cachée derrière les deux trous noirs. Contourne-les, et entre dans le cercle pointillé avant de t'accrocher." },
  { id: 'g2-6', galaxie: 1, nom: 'Tournée sombre', objectif: { type: 'explorer', n: 6 }, etoiles: [6, 8],
    aide: "Six planètes différentes, sans te faire aspirer." },
];

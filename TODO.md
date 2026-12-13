# TODO

Tailles (charge estimée, temps de travail effectif) :
**XS** < 1 h · **S** ≈ une demi-journée · **M** ≈ une journée · **L** 2 à 3 jours · **XL** plus de 3 jours (à découper).

Une ligne par tâche : `- [ ] [S] Verbe + objet — précision (origine : REVIEW 2026-12-11, raccourci, idée…)`.
Cocher quand c'est fait **et** en ligne, puis déplacer la ligne dans « Fait ». Dans chaque rubrique, du plus
urgent au moins urgent.

## Bugs


## Prototype en cours (jusqu'au critère « Fini quand » de PITCH.md)

Méthode décidée le 7 déc. : un document court par chantier (règles, chiffres visés, mesures), tranché par
gacarrere, puis le code et la mesure. Règles des galaxies et des niveaux : CLAUDE.md et NIVEAUX.md.

### À jouer à la main

Tous les seuils d'étoiles sont calés sur un joueur simulé ; seul un humain dit si c'est dur, long ou injuste.

- [ ] [S] Jouer le Berceau : « Slalom » n'a aucune solution trouvée par la recherche automatique (une seule
  accroche) ; « Le bon angle » se réussit encore d'un lancer (6 sur 1 800)
- [ ] [S] Jouer le Gouffre, la Carrière et le Givre refaits le 10 déc. (objectifs éloignés) : assez durs ? trop longs ?
- [ ] [S] Le banc (joueur au hasard, 25 s) ne mesure plus les galaxies 2 à 4 : y porter le joueur qui vise
  (scratchpad du 10 déc.) ?
- [ ] [S] Régler la comète : queue (longueur, largeur, poussée, courant) et vitesse (10 déc.)
- [ ] [S] Régler les seuils d'étoiles d'après ces parties (raccourci dans niveaux.js)
- [ ] [S] Régler la portée de la photo (2,5 rayons, à l'estime le 10 déc.) : l'album se remplit-il trop lentement ?

### Décidé, à coder

- [ ] [S] Trous noirs visibles sur téléphone (option D, 13 déc.) : pli partout, croix au bout de l'aperçu, flèche au
  bord de l'écran. Codé puis retiré (commits 716d526 et 68400b8, sur la branche claude) : les plis ne sont pas centrés
  sur les trous quand il y en a plusieurs (un trou à 1 300 px décale celui d'à côté d'environ 190 px), et le coût du
  pli sur téléphone n'est pas mesuré. À reprendre après les performances.
- [ ] [S] Jouer le Dédale à la main et recaler ses seuils d'étoiles (calés sur un joueur simulé, 13 déc.)
- [ ] [S] Dédale : dessiner ses deux planètes remarquables (planète-écho, planète coupée de la planche) ; aujourd'hui
  `remarquables: []` (raccourci du 13 déc.)
- [ ] [M] Objectif poursuite : rester près d'un objet qui s'enfuit pendant X secondes, ou le rattraper
  (gacarrere, 7 déc. : « dur mais ça forme ») ; candidat pour la nouveauté d'une galaxie
- [ ] [S] Portes de vitesse : un dessin propre, pour la galaxie qui les introduira (aucune porte en jeu depuis le
  9 déc. ; aujourd'hui seule l'étiquette les distingue des anneaux) ; corriger alors l'étiquette de la porte qui
  chevauche celle de la vitesse quand on passe dessous
- [ ] [M] Mode « sans objectif » dans chaque galaxie, pour la parcourir librement
- [ ] [M] Album, la suite : planètes de départ à débloquer ; un niveau « photographions » qui vise une
  planète remarquable
- [ ] [S] Givre : planètes propres de la planche (calotte de glace, planète de cristal, planète aux flocons)
  (raccourci du 10 déc.)
- [ ] [XS] Album : la comète comme objet du ciel (carnet.js, OBJETS)
- [ ] [S] Écran raté « contrainte non respectée » : à ajouter avec la première contrainte qui fait perdre
  (chrono, planètes interdites) ; aujourd'hui seuls la dérive et le trou noir font perdre

### Chantiers à documenter avant de coder

- [ ] [M] Sensations : particules et « +10 », sons Web Audio (hauteur liée à la vitesse, gamme pour les
  étoiles), vibration. Règle : chaque effet répond à un événement physique et sa force suit sa valeur ;
  commencer par le lâcher, l'accroche et l'objectif atteint (revue du 1er déc.)
- [ ] [L] Score et récompense au-delà des étoiles : combo de planètes, frôlements, multiplicateur de vitesse
  (revue du 1er déc.)
- [ ] [M] Gravité : questions ouvertes de la passation d'orbit-hopper (§9, 7 déc.), une seule à la fois,
  comparée à l'état précédent :
  1. vitesse trop variable : ×1,47 en lâchant au point proche d'un ovale, ×0,64 au point lointain. 9 déc. :
     `loin` 0,5 → 0,25 (environ ×1,21 et ×0,80), validé sur téléphone. Si ça ne suffit plus : compresser la
     vitesse de sortie vers une cible au lâcher ;
  2. orbites longues : accroche à 20 rayons, tour de 17 à 20 s (plafonner la durée du tour : refusé) ;
  3. 96 % d'orbites ovales ; fréquence des orbites cassées jamais mesurée.
- [ ] [S] Pause, et délai avant relance (revue du 1er déc.)
- [ ] [M] Contrôle au clavier et accessibilité : jouer, relancer, naviguer dans les menus sans souris (7 déc.)

### Mesures sur un vrai téléphone

- [ ] [S] Fluidité du carnet : beaucoup de tracés à la plume par image
- [ ] [S] Fluidité de la grille pliée du Gouffre ; sinon, élargir le pas des polylignes
- [ ] [S] Fluidité de la trajectoire prédite : 1,6 s de physique rejouée à chaque image (768 pas)

### Administratif

- [ ] [XS] Confirmer le public dans PITCH.md — brouillon de Claude (init)
- [ ] [XS] Repasser le site en `public = true` dans stack.toml quand le jeu sera montrable (init)

## Pistes (à discuter avant d'approfondir)

- [ ] Objectifs du catalogue du 7 déc. pas encore faits : aller-retour ; ramasser des étoiles ; atteindre une
  vitesse ou la tenir un temps donné ; frôler une planète sans s'y accrocher ; contraintes (planètes interdites,
  planètes instables, trou en un) ; tenir une minute face à l'onde de supernova
- [ ] Trouver une planète cachée, signalée de loin
- [ ] Se poser sur une planète si on y arrive très lentement, au lieu de rebondir, et redécoller (7 déc., jugée
  difficile et presque cachée) (L)
- [ ] Repère du bon moment pour lâcher : point proche, jauge d'élan
- [ ] Berceau qui apprend sans texte
- [ ] Ombre portée des planètes sur le papier, côté opposé à la lumière (gacarrere, 8 déc. : l'ancien débord
  hachuré lui plaisait) (S)
- [ ] Planètes qui bougent
- [ ] Banc : mesurer depuis le décollage, il part encore de l'ancienne orbite de départ (S)

## Améliorations

- [ ] [XS] Versionner les imports des modules du jeu — `main.js` a une empreinte, les autres modules sont importés
  sans `?v=` : après un déploiement, un navigateur peut mélanger ancienne et nouvelle version un moment
  (raccourci)

## Fait

Abandonné
- [x] ~~Distinguer visuellement la planète de départ~~ (gacarrere, 11 déc. : pas utile)
- [x] ~~Objectif « anneaux dans l'ordre »~~ (gacarrere, 11 déc. : n'aime pas l'idée)
- [x] ~~Carte dessinée de chaque galaxie dans l'album~~ : maquette faite le 10 déc., écartée par gacarrere (visiter une
  planète ne rapporte rien, la carte ne servait que de décor ; le compte « 16 sur 40 » suffit). À reprendre seulement
  si visiter prend un enjeu (planète cachée, mode sans objectif).


Galaxies et niveaux
- [x] [L] Galaxie V, le Dédale : trous de ver en corne (sens unique, éjection à 120 km/s, contresens sans effet,
  orbite cassée), enclos d'astéroïdes, quinze niveaux (13 déc.)
- [x] [M] Galaxie IV, le Givre : comètes (la queue pousse, la tête casse l'orbite), dix niveaux vérifiés en
  simulation, la Frileuse et la Craquelée (10 déc.)
- [x] [L] Galaxie 3 refaite : six niveaux, la planète friable explose en astéroïdes, un trou noir sur la finale (9 déc.)
- [x] [L] Galaxie 2 refaite selon les règles de CLAUDE.md (jouer, pas apprendre), six niveaux (9 déc.)
- [x] [S] Règles de conception et de vérification des galaxies : CLAUDE.md et NIVEAUX.md (9 déc.)
- [x] [S] Niveau 1 : un tour complet accroché à la planète (10 déc.)
- [x] [XS] Berceau plus petit : 2 100 px de rayon, 23 planètes, neuf niveaux d'apprentissage (8 déc.)
- [x] [M] Trous noirs non accrochables, mortels à l'horizon (8 déc.)
- [x] [M] Objectifs : explorer N planètes, anneaux orientés, cible « à moins de X », étapes, tour complet ;
  décollage limitable par niveau (8-10 déc.)
- [x] [S] Étoiles : un critère par niveau (temps, sauts, précision, centre de l'anneau, frôler, vitesse) (8 déc.)
- [x] [XS] Niveaux verrouillés tant que le précédent n'est pas réussi (`?tout` ouvre tout pour nos tests) (9 déc.)
- [x] [L] Squelette des niveaux : galaxie finie, décollage → objectif → fiche de fin → niveau suivant, mort dans
  la dérive du bord (3 s), progression dans le navigateur (7 déc.)

Menus et interface
- [x] [L] Menus : sommaire, fiche de départ en une consigne de journal de bord, écran raté avec la cause
  (« Hors carte », « Aspirés »), fiche de fin avec le barème replié (8-10 déc.)
- [x] [S] Noms de galaxies et de niveaux au lieu des numéros ; km au lieu des UA ; bandeau du bas réduit au
  décollage, au bord de la galaxie et à « Nouvelle photo : … » ; bandeau du haut sur une ligne au téléphone (10 déc.)
- [x] [M] Carte de chaque galaxie au menu : planètes relevées comptées, fanions gardés d'un niveau à l'autre (9 déc.)
- [x] [L] Album : une planète de chaque famille et des remarquables dessinées par galaxie, « ??? » tant qu'elles
  ne sont pas photographiées ; la photo, c'est s'accrocher à moins de 2,5 rayons (9-10 déc.)
- [x] [M] Identité visuelle de chaque galaxie : thèmes I à IV (planches dans docs/galaxies/)
- [x] [S] Charte carnet de mécanique céleste, icônes au papier du carnet (8 déc.)
- [x] [XS] HUD lisible sur la dérive du bord : cadre papier derrière l'état du niveau (8 déc.)

Socle
- [x] [S] Le jeu rame : densité de pixels qui baisse d'elle-même sur téléphone lent, calculs allégés (13 déc.)
- [x] [XS] « Version minimale » de PITCH.md mise à jour d'après le jeu en ligne (13 déc.)
- [x] [M] Banc `uv run banc` : ressenti, cible, et par niveau réussites, lancers directs, 3 étoiles
- [x] [M] Décollage à l'élastique depuis le haut de la planète de départ, 800 px/s au plus (7 déc.)
- [x] [S] Initialiser le projet et porter le bac à sable d'orbit-hopper ; en ligne sur https://orbite.ebgn.fr

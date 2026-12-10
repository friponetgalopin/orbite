# TODO

Tailles (charge estimée, temps de travail effectif) :
**XS** < 1 h · **S** ≈ une demi-journée · **M** ≈ une journée · **L** 2 à 3 jours · **XL** plus de 3 jours (à découper).

Une ligne par tâche : `- [ ] [S] Verbe + objet — précision (origine : REVIEW 2026-12-11, raccourci, idée…)`.
Cocher quand c'est fait **et** en ligne. Dans chaque rubrique, du plus urgent au moins urgent.

## Bugs


## Prototype en cours (jusqu'au critère « Fini quand » de PITCH.md)

Méthode décidée le 7 déc. : un document court par chantier (règles, chiffres visés, mesures), tranché par
gacarrere, puis le code et la mesure.

Demandés par gacarrere le 8 déc. :

- [x] [L] Menus : sommaire d'entrée (galaxies, niveaux, étoiles), fiche de départ de chaque niveau (but,
  contraintes, mécanique, ce qui fait perdre, étoiles), écran de niveau raté avec la cause ; « dérive » au lieu
  de « brume » (8 déc.)
- [ ] [S] Échec « contrainte non respectée » : à ajouter avec la première contrainte qui fait perdre (planètes
  à usage unique, chrono) ; aujourd'hui seules la dérive et le trou noir font perdre
- [x] [XS] Niveaux verrouillés tant que le précédent n'est pas réussi (9 déc. : oui, `?tout` ouvre tout pour nos tests)
- [ ] [S] Distinguer visuellement la planète de départ
- [x] [XS] « Coup de fouet » : seuils d'étoiles de vitesse hors d'atteinte depuis `loin` = 0,25 (9 déc.) : niveau
  retiré avec la refonte de la galaxie 2 ; à reprendre avec les portes de vitesse
- [ ] [S] Dessin propre aux portes de vitesse, pour la galaxie qui les introduit ; aujourd'hui seule l'étiquette
  les distingue des anneaux (aucune porte en jeu depuis le 9 déc.)
- [ ] [M] Objectif « anneaux dans l'ordre » : numéroter les anneaux, seul le suivant compte (gacarrere, 8 déc.)
- [x] [S] (10 déc. : la photo, c'est s'accrocher en orbite basse, à moins de 2,5 rayons ; seules les planètes
  photographiées entrent dans l'album) Justifier dans l'univers le « s'accrocher à moins de X » : piste retenue le 8 déc., la photo d'une
  planète remarquable (voir l'album ci-dessous) ; reste à décider ce qu'on fait des niveaux « à moins de X »
  sur des planètes ordinaires
- [ ] [S] Niveaux à jouer à la main (8 déc.) : « Slalom » (aucune solution trouvée par la recherche
  automatique, qui ne sait faire qu'une accroche) ; « Derrière les trous » retiré le 9 déc. ; la consigne
  d'un niveau tient aujourd'hui dans la ligne d'info du bas, en attendant l'écran de début de niveau
- [x] [S] Planètes visitées plus visibles et gardées d'un niveau à l'autre : un fanion (9 déc., branche collection)
- [x] [M] Carte de chaque galaxie au menu : planètes relevées comptées (« 3 sur 23 ») (9 déc., branche collection)
- [ ] [M] Carte dessinée de chaque galaxie au menu, avec ses fanions (aujourd'hui seulement le compte)
- [ ] [L] Album (décidé avec gacarrere le 8 déc.) : pas toutes les planètes, seulement 3 à 5 planètes
  remarquables par galaxie, avec un dessin à elles (géante à anneaux, jumelles, planète au ras d'un trou noir,
  naine au bord…) ; on les photographie en passant à moins de X, ce qui peut servir d'objectif de niveau
  (« photographie la géante »). Plus les planètes de départ à débloquer. Fait le 9 déc. (branche collection) :
  une planète de chaque famille + 2 remarquables loin des objectifs par galaxie, photo à moins de 4 R, compte au sommaire. Page album faite. Dessins des remarquables faits le 10 déc. Reste :
  les départs à débloquer, un niveau « photographie la… »
- [ ] [M] Mode « sans objectif » dans chaque galaxie, pour la parcourir librement
- [x] [M] Identité visuelle de chaque galaxie : thème « Le Gouffre » en jeu pour la galaxie 2 (objet `theme` de niveaux.js)
- [ ] [S] Jouer la galaxie 3 : faisabilité des expéditions et seuils d'étoiles (à l'estime, 8 déc.)
- [ ] [S] Mesurer la fluidité de la grille pliée (Le Gouffre) sur un vrai téléphone ; sinon, élargir le pas des polylignes
  (8 déc. : trois carnets, grille pliée par les trous noirs, page de garde), à trancher par gacarrere

- [x] [M] Porter les parties « Ressenti » et « Cible » du banc : `uv run banc`, ~40 s (origine : raccourci du
  portage)
- [ ] [M] Gravité : traiter les questions ouvertes de la passation, une seule à la fois, comparée à l'état précédent
  (origine : passation d'orbit-hopper, §9, 7 déc.) :
  1. vitesse ressentie comme trop variable (trop lent : chiant ; trop rapide : injouable, surtout sur téléphone) :
     ×1,47 en lâchant au point proche d'un ovale, ×0,64 au point lointain. 9 déc. : `loin` 0,5 → 0,25 (environ
     ×1,21 et ×0,80), validé sur téléphone par gacarrere. Si ça ne suffit plus : compresser la vitesse de sortie vers une cible au lâcher ;
  2. orbites longues : accroche à 20 rayons, tour de 17 à 20 s (plafonner la durée du tour : refusé) ;
  3. 96 % d'orbites ovales ; fréquence des orbites cassées jamais mesurée ;
  4. ~~banc de ~4 min~~ : 38 s une fois porté dans Chromium, réglé.
- [x] [L] Squelette des niveaux : galaxie finie (graine 1, rayon 3 500 px, 50 planètes), 6 niveaux « atteindre
  la cible », décollage → objectif → fiche de fin → niveau suivant, mort dans la brume du bord (3 s),
  progression dans le navigateur (7 déc.)
- [ ] [S] Régler les seuils d'étoiles en jouant (calés le 8 déc. sur des lancers simulés, raccourci dans niveaux.js)
- [x] [S] Niveaux trop faciles (retour de gacarrere, 8 déc.) : objectif « s'accrocher à moins de X de la cible »,
  avec un cercle pointillé autour (niveaux « Au plus près », « Au bord »)
- [x] [XS] HUD peu lisible sur la brume du bord (texte gris sur gris) : cadre papier derrière l'état du niveau (8 déc.)
- [x] [M] Objectifs explorer N planètes, anneaux, porte de vitesse (anneau à vitesse minimale), cible « à moins
  de X » ; décollage limitable par niveau ; 12 niveaux (8 déc.)
- [ ] [M] Objectif poursuite, puis les autres du catalogue (tournée, aller-retour, vitesse à atteindre ou à
  tenir, 3 tours, frôler, contraintes)
- [ ] [M] Game design de la difficulté : détailler ce qui rend un niveau « un peu complexe ». Constat (gacarrere,
  8 déc.) : chaque niveau réussi du premier coup, 3 étoiles en quelques essais, la moitié se fait en gérant le
  premier lancer. Règle : la galaxie ne change pas d'un niveau à l'autre ; la difficulté vient de l'endroit où
  l'on place l'objectif et de règles propres au niveau. Pistes : objectif près d'un trou noir, chrono sur un
  parcours, planètes à usage unique (réinitialisées à chaque niveau)
- [x] [S] Revoir le nombre d'étoiles et leur attribution : un critère par niveau (8 déc.)
- [x] [S] Écran avant chaque niveau : le but et la contrainte s'il y en a une, expliqués (gacarrere, 8 déc.)
- [x] [M] Trous noirs : choisir entre accrochable et non accrochable après essai → non accrochable (8 déc.)
- [x] [M] Placer les trous noirs dans la galaxie 2 : trois trous noirs, six niveaux (8 déc.)
- [ ] [L] Progression par galaxie (gacarrere, 8 déc.) : galaxie 1 simple et petite, pour apprendre ; galaxie 2
  introduit le trou noir ; galaxie 3 un autre mécanisme (amas d'astéroïdes : on rebondit dessus, on ne s'y
  accroche pas) ; et ainsi de suite, pour monter la difficulté et ne pas lasser
- [ ] [M] Idée d'élément (gacarrere, 8 déc.) : trou de ver. Un anneau qu'on ne traverse que dans un sens et qui
  renvoie dans une direction donnée à une vitesse donnée, quelles que soient la vitesse et la direction d'entrée
- [x] [XS] Galaxie 1 plus petite : 2 100 px de rayon, 23 planètes, 8 niveaux d'apprentissage (8 déc.)
- [ ] [XS] Étiquette de la porte qui chevauche celle de la vitesse quand on passe dessous
- [ ] [M] Niveaux encore trop faciles (gacarrere, 8 déc. : « le concept est bien ») : rendre la difficulté
  progressive (zones plus petites, portes plus exigeantes, décollage limité plus souvent, contraintes)
- [ ] [S] Faire jouer les 12 niveaux : seul « La fronde » est vérifié faisable par un test ; anneaux et explorer
  sont vérifiés en logique, pas en jouabilité
- [ ] [L] Boucle de jeu : document puis prototype — objectif d'une partie, défaite ou pression (onde de supernova,
  trous noirs), durée visée, tenir 10 minutes (origine : 7 déc., plan du 2 déc.)
- [ ] [L] Score et récompense : document puis prototype — combo de planètes, frôlements, étoiles, multiplicateur
  de vitesse, missions courtes (origine : revue du 1er déc.)
- [ ] [M] Sensations : document puis prototype — particules et « +10 », sons Web Audio, vibration, écran de fin
  avec le trajet (origine : revue du 1er déc.)
- [x] [S] Plan de design : couleurs (sortir du fond noir + vert acide), polices, interface du jeu et du menu — charte carnet
  (origine : 7 déc.)
- [ ] [XS] Mettre à jour « Version minimale » dans PITCH.md une fois la boucle de jeu décidée (origine : 7 déc.)
- [ ] [XS] Confirmer le public dans PITCH.md — brouillon de Claude (origine : init)
- [ ] [XS] Repasser le site en `public = true` dans stack.toml quand le jeu sera montrable (origine : init)
- [x] [S] Initialiser le projet et porter le bac à sable d'orbit-hopper (origine : init)
- [x] [XS] Mettre en ligne sur https://orbite.ebgn.fr : dépôt renommé `orbite` et public, /healthz vérifié depuis
  Internet par le workflow (origine : init)

- [x] [M] Galaxie IV, le Givre : dix niveaux g4-2 à g4-11, carte agrandie, vérifiés en simulation (10 déc.)
- [x] [S] Givre : deux remarquables, la Frileuse et la Craquelée (10 déc.)
- [ ] [S] Jouer la galaxie 4 à la main et recaler ses seuils d'étoiles (provisoires, calés sur un joueur simulé)
- [ ] [S] Givre : planètes propres de la planche (calotte de glace, planète de cristal, planète aux flocons)
  (origine : raccourci du 10 déc.)
- [x] [S] Comète : dessin de la queue (maquette A, mèches qui partent de la boule) ; poussée en s'éloignant de la tête
- [x] [XS] Comète : tête « noyau givré » (maquette d, choisie par gacarrere le 10 déc.)
- [ ] [XS] Givre : régler en jouant la queue (longueur, largeur, poussée, courant) et la vitesse des comètes
- [ ] [XS] Album : la comète comme objet du ciel (carnet.js, OBJETS)

## Pistes de conception (à discuter avant d'approfondir)

- [x] [L] Refaire la galaxie 2 selon les règles de CLAUDE.md (jouer, pas apprendre) (9 déc.)
- [ ] [S] Jouer la galaxie 2 à la main : seuils d'étoiles calés sur un joueur simulé (9 déc.)
- [x] [L] Refaire la galaxie 3 selon les mêmes règles ; la planète friable explose en astéroïdes après l'escale
  (un seul moment visuel marquant), au lieu de s'effondrer en éboulis sur place (9 déc.)
- [ ] [S] Jouer la galaxie 3 à la main : seuils d'étoiles calés sur un joueur simulé au hasard (9 déc.)

- [ ] Galaxies : chaque galaxie est une carte fixe, finie et limitée, partagée par plusieurs niveaux, pour que le
  joueur apprenne à la connaître ; on change de galaxie tous les X niveaux. Une galaxie a son caractère
  (planètes, densité, ce qui se passe au bord : on meurt, on dérive…), et son bord se justifie à l'écran et
  dans le jeu (origine : gacarrere, 7 déc.)
- [ ] Carte de la galaxie au menu principal, découverte au fil des niveaux : planètes déjà accrochées sur le
  total ; plus tard, des planètes rares à collectionner (secondaire)
- [ ] Niveau = un objectif dans une galaxie, après le décollage. Catalogue retenu le 7 déc. :
  - atteindre : la planète cible (codé) ; une tournée de cibles dans l'ordre ; un aller-retour
  - explorer : s'accrocher à N planètes différentes
  - parcours : passer dans des anneaux ; ramasser des étoiles
  - vitesse : franchir une porte au-dessus d'une vitesse ; atteindre une vitesse ; la tenir un temps donné
  - orbites : 3 tours accroché sans lâcher ; frôler une planète sans s'y accrocher
  - contraintes, combinables avec tout objectif : planètes interdites ; planètes instables (3 s accroché au
    plus) ; trou en un (un seul décollage)
  - menaces : tenir une minute face à l'onde de supernova ; X sauts parmi des trous noirs mortels
  - poursuite : rester près d'un objet qui s'enfuit pendant X secondes (origine : gacarrere, 7 déc. : « dur mais
    ça forme »)
- [ ] À discuter : trouver une planète cachée (signalée de loin) ; arriver doucement sur une planète (il faut
  pouvoir se poser)
- [x] Fiche de fin de niveau : sauts, temps, vitesse max et min, étoiles selon les sauts (7 déc.)
- [ ] Étoiles calculées à partir d'autres stats que les sauts (temps, vitesse), selon le type d'objectif
- [ ] Mort selon le niveau : certains niveaux en ont (menaces, bord de galaxie) ; retour au décollage = mort de
  fait, on recommence le niveau
- [ ] Critère de jouabilité mesuré pour chaque niveau : fenêtre de lâcher assez large (repère du banc : sous
  150 ms, viser devient de la chance), plusieurs chemins possibles, réussite facile et précision pour la note
  seulement (origine : gacarrere, 7 déc. : « la mécanique est TRÈS difficile »)
- [ ] Progression : niveaux à débloquer, ou tous ouverts pendant la revue
- [x] Départ : décollage à l'élastique depuis la planète de départ, direction et force choisies (au plus
  800 px/s hors attraction depuis le 7 déc. au soir, 500 avant), seulement au départ (M)
- [x] Décollage : force max réglée en jouant (800 px/s validé le 7 déc.) (XS)
- [ ] Banc : mesurer depuis le décollage, il part encore de l'ancienne orbite de départ (S)
- [ ] Se poser sur une planète si on y arrive très lentement, au lieu de rebondir, et pouvoir redécoller (piste
  évoquée le 7 déc., jugée difficile et presque cachée) (L)
- [ ] Dopamine : chaque effet répond à un événement physique, sa force suit sa valeur (éclair et « +120 px/s » au
  lâcher, anneau à l'accroche, étincelles au frôlement, ralenti et particules à l'objectif) ; commencer par le
  lâcher, l'accroche et l'objectif atteint
- [x] Direction graphique, sortir du fond noir + vert acide : carnet de mécanique céleste retenu (2026-12-08)
- [x] Icônes refaites au papier du carnet : planète à anneau et son ombre, dessinée par le code du jeu (8 déc.)
- [ ] Ombre portée des planètes sur le papier, comme si elles étaient « posées » (gacarrere, 8 déc. : l'ancien débord
  hachuré en haut à gauche lui plaisait ; le refaire voulu, côté opposé à la lumière, plus tard si besoin) (S)
- [ ] Mesurer la fluidité du carnet sur un vrai téléphone (beaucoup de tracés à la plume par image) (S)
- [ ] Premiers niveaux qui apprennent sans texte
- [ ] Repère du bon moment pour lâcher : point proche, jauge d'élan
- [ ] Caméra face à des niveaux plus grands que l'écran
- [ ] Écrans hors jeu : liste des niveaux, pause (la fin de niveau existe)
- [ ] Niveaux à menace, parmi les autres : tenir une minute face à l'onde de supernova ; faire X sauts sur une
  carte semée de trous noirs, mortels, à vraies trajectoires (origine : gacarrere, 7 déc.)
- [ ] Variété des planètes : tailles, planètes qui bougent… (origine : 7 déc.)
- [ ] Son : Web Audio généré, hauteur liée à la vitesse, gamme pour les étoiles (origine : 7 déc.)
- [ ] Contrôle au clavier et accessibilité : jouer, relancer, naviguer dans les menus sans souris (origine : 7 déc.)

## Améliorations

- [ ] [S] Mesurer la fluidité sur un vrai téléphone : la trajectoire prédite rejoue 1,6 s de physique à chaque
  image (768 pas) (origine : portage)
- [ ] [XS] Versionner les imports des modules du jeu — `main.js` a une empreinte, les autres modules sont importés
  sans `?v=` : après un déploiement, un navigateur peut mélanger ancienne et nouvelle version un moment
  (origine : raccourci)

## Pistes long terme

- [ ] [S] Pause, délai avant relance (origine : revue du 1er déc.)

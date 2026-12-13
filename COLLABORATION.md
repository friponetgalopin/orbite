# COLLABORATION

Journal de tout ce qui est fait sur le projet, en particulier les décisions techniques. Il sert à ne jamais se
poser deux fois la même question : le lire avant de commencer une session, ajouter une entrée en haut, sous le
modèle (la plus récente en haut). Une décision qui s'écarte d'un défaut de STACK.md (§5) est obligatoirement notée
ici.

Format d'une entrée :

```
## AAAA-MM-JJ — sujet (qui)

- Fait : ce qui a changé, du point de vue de l'utilisateur puis des données (tables, routes, tâches).
- Décision : ce qui a été choisi — pourquoi — ce qui a été écarté.
- Question ouverte : ce qui reste à trancher, et par qui.
- À suivre : → TODO.md
```

<!-- entrées -->

## 2026-12-13 — Bilan de clôture (gacarrere + Claude)

- Livré : 49 niveaux en cinq galaxies (Berceau 9, Gouffre 9, Carrière 7, Givre 9, Dédale 15), chacune avec sa
  nouveauté, son thème et son album ; progression gardée dans le navigateur. Les retours de gacarrere viennent de ses
  parties, sur ordinateur et sur téléphone : c'est la vérification à la main du projet.
- Derniers réglages du 13 déc. : « Reprendre » du sommaire rend le niveau en cours (ou le suivant s'il vient d'être
  réussi) au lieu du premier niveau sans étoile ; plus de ralenti sous 20 images/s ; densité de pixels qui baisse si
  le téléphone peine ; cailloux testés dans le voisinage seulement.
- Documentation remise d'aplomb : ce journal (modèle réparé, entrées remises dans l'ordre), NIVEAUX.md (la
  vérification passe par le joueur qui vise, plus par le banc au hasard), TODO.md (lignes « à jouer à la main »,
  mesures et administratif retirées), CLAUDE.md et README.md.
- Si le projet reprend : la ligne des trous noirs sur téléphone dans TODO.md (code dans les commits 716d526 et
  68400b8 de la branche claude/hopeful-davinci-f6c7bq), les galaxies V, VII et VIII des planches, et les pistes.
- Connu, pas corrigé : Échap ou le geste retour du téléphone ferme un menu sans passer par « Retour » et laisse
  voir le niveau chargé derrière.

## 2026-12-13 — Fin du projet

Avec gacarrere : le prototype est clos. Cinq galaxies en ligne (Berceau, Gouffre, Carrière, Givre, Dédale),
album à jour, tests verts. PITCH.md n'est pas retouché (le pitch est le contrat de départ, pas un bilan), le site
reste en `public = false`, les branches déjà fusionnées restent sur GitHub. REVIEW.md vide : pas de semaine de
revue. Les lignes ouvertes de TODO.md restent comme pistes si le projet reprend.

## 2026-12-13 — Plus de ralenti sur téléphone lent

- Retour de gacarrere : la vitesse semble tendre vers le bas. Cause trouvée : chaque image n'avançait le jeu que de
  0,05 s au plus ; sous 20 images/s, le jeu tournait au ralenti (temps du jeu / temps réel = 0,52 mesuré, processeur
  ralenti 8 fois), alors que la vitesse affichée en km/s ne bougeait pas. Le réglage `loin` n'y est pour rien (au
  banc, médiane en vol 227 → 242 px/s avec loin 0,25).
- Plafond passé à 0,1 s (main.js) : 0,86 à 0,98 au même essai. Jusqu'à 48 pas de physique par image au lieu de 24.

## 2026-12-13 — Performances sur téléphone : cailloux du voisinage

- Mesuré dans la vraie page, processeur ralenti 4 fois : rien ne s'accumule au fil des sauts (trace, notes, mémoire
  stables) ; la lenteur dépend de ce qu'il y a autour (amas de cailloux), et un téléphone qui chauffe ralentit de
  lui-même au bout de quelques minutes. Plus de la moitié du temps est le dessin des pixels du canevas.
- La même correction (densité qui baisse si ça rame, contacts sans racine, grille et plume allégées) est arrivée
  sur main en parallèle (4f266c9) : gardée telle quelle. En plus : seuls les cailloux du voisinage (±2 500 px, comme
  les planètes) entrent dans les contacts, au lieu de tous ceux de la galaxie à chaque pas.

## 2026-12-13 — Documentation remise à jour (gacarrere + Claude)

- PITCH.md : cinq galaxies avec le Dédale. CLAUDE.md et docs/galaxies : IV (Givre) et VI (Dédale) sont en jeu ;
  la planche des remarquables, validée le 10 déc., devient `remarquables-1-3.png` (ancien nom : « proposition »).

## 2026-12-13 — Album à jour : remarquables du Dédale, comète et trou de ver

- Le Dédale a ses deux remarquables, d'après la planche : l'Écho (la planète et deux reprises d'elle au crayon, une
  onde à l'accent ; (-1534, -1405)) et la Coupée (tranchée en deux moitiés glissées ; (2314, 3920)), loin de tous
  les objectifs. Capture montrée et validée par gacarrere avant la mise en ligne.
- Objets du ciel : la comète entre dans l'album quand sa queue nous pousse (m.pousse, comete.js), le trou de ver
  quand on ressort d'une corne. Les cinq galaxies ont maintenant leurs deux remarquables.

## 2026-12-13 — Galaxie 5, le Dédale : trous de ver en corne

Décidé avec gacarrere : la galaxie VI de la planche (le Dédale) passe en 5e, avec SON idée du trou de ver (8 déc.) et
pas le téléporteur par paires de la planche, jugé peu lisible. Dessin : la maquette B (corne au pavillon en spirale),
après une première maquette en ovale refusée (« je veux que ça se voie dès le premier coup d'œil »).

Règles (corne.js, appliquées par physique.js à chaque pas, donc visibles dans la trajectoire prévue) : on entre par le
pavillon, on ressort du col dans la direction de la corne, toujours à 120 km/s ; à contresens, rien ; une orbite tenue
qui passe par le pavillon est cassée et éjectée pareil. Ni gravité ni contact. Album : objet du ciel « trou de ver ».

Carte (graine 5, rayon 4 600) : enclos du départ (mur d'amas, rayon 600, ouvert au nord) d'où sortent trois cornes ;
trois petits enclos ouverts vers l'extérieur, une corne chacun ; deux trous noirs ; quatre cornes en plein champ.
Quinze niveaux g5-1 à g5-15 (cibles, photos ou anneaux, 2 ou 3 par niveau sauf le premier), rangés du plus ouvert
au plus exigeant d'après la simulation. Vaisseau : la soucoupe. Remarquables pas encore dessinées (TODO).

Vérification : un « joueur malin » (vise l'objectif le plus proche, lâche quand sa vitesse pointe vers lui, décollage
au hasard ; 40 essais par niveau, 120 s au plus) réussit chaque niveau, jamais d'un seul lancer, 3★ obtenues partout.
Réussites sur 40 : Sas 37, Bergeries 33, Grand Huit 30, Relais 28, Aller simple 27, Rebours 27, Volute 24,
Dédale 20, Cloisons 19, Fronde noire 14, Contre-courant 13, Canon 8, Ronde 7, Trois Portes 7, Col 3. Seuils : 3★
vers les 10 % meilleurs, 2★ vers la médiane. Sur un 2e passage (25 essais), un tiers à deux tiers des réussites
passent par une corne, sauf le Col (aucune : c'est un niveau de trous noirs).

## 2026-12-13 — Le jeu rame sur téléphone (gacarrere + Claude)

- Mesuré (navigateur du conteneur, téléphone simulé, processeur ×4) : le calcul du dessin coûte 2 à 6 ms par image
  sur ordinateur ; ce qui coûte, c'est de peindre les pixels (densité 1 au lieu de 2 : images de 50-80 ms à 17-33 ms).
- Fait : la densité de pixels baisse d'elle-même par paliers (2 → 1,5 → 1) si plus d'une image sur deux dépasse
  25 ms sur 90 images de jeu ; elle ne remonte pas. Un ordinateur rapide reste à 2.
- Fait aussi (calcul, de 25 à 35 % en moins) : collisions sans racine carrée, forme des cailloux tirée une fois,
  grille pliée sans les trous noirs lointains, `plume` sans `Math.hypot`. Dessin identique au pixel près.
- Pas vérifié : un vrai téléphone. Le rendu logiciel du conteneur exagère sans doute le coût des pixels.

## 2026-12-13 — PITCH.md : version minimale à jour (gacarrere + Claude)

- Fait : « Version minimale » réécrite d'après le jeu en ligne (décollage, galaxie finie, objectifs et étoiles,
  quatre galaxies, album). « Pour qui » reste à confirmer par gacarrere ; « Fini quand » inchangé.

## 2026-12-11 — Carte de la galaxie abandonnée

Maquette faite (page de la galaxie dans l'album : planètes visitées à fanion, bord, trous noirs, amas), montrée à
gacarrere, écartée : visiter une planète ne rapporte rien aujourd'hui, la carte n'était qu'un décor. Jamais mise en
ligne, retirée de la branche (revert). Ne pas la refaire sans un enjeu à la visite.

## 2026-12-10 — TODO rangée

Avec gacarrere : TODO.md réorganisée sans rien perdre. Lignes périmées retirées (« Faire jouer les 12 niveaux »,
expéditions de la galaxie 3, « La fronde », étoiles autres que les sauts, mort selon le niveau, galaxies en carte
fixe, niveaux à débloquer : déjà faits ou abandonnés). Doublons fusionnés (carte au menu, sons, pause). Le reste
est rangé en « À jouer à la main », « Décidé, à coder », « Chantiers à documenter », « Mesures sur un vrai
téléphone », « Administratif », puis « Pistes ». Les lignes cochées vont dans une rubrique « Fait » en bas.

## 2026-12-11 — Photos sans friables, dessin allégé sur téléphone (gacarrere + Claude)

- Retour (gacarrere) : une photo sur une planète friable ne laisse qu'un essai (elle éclate au lâcher) ; c'est
  frustrant. Fait : Au ras du Tas photographie (1960, −1802) au lieu de la friable (2595, −528) ; le test de la
  carte refuse désormais toute photo sur une friable.
- Retour (gacarrere) : ça rame sur téléphone au bout de deux ou trois sauts. Mesuré (Chromium sans écran, 390×844,
  densité 2, la Carrière) : le dessin d'une image prenait 15 à 30 ms ; la moitié venait de la trajectoire prévue,
  recalculée à chaque image avec le pas de la physique (768 pas × 230 corps, cailloux compris). Fait : l'aperçu
  prend un pas 4 fois plus long ; l'attraction saute les corps sans gravité avant tout calcul ; étoiles du ciel,
  points des nébuleuses et ombres des cailloux en un seul tracé chacun. Après : 10 à 19 ms. Pas mesuré sur un vrai
  téléphone.

## 2026-12-10 — Galaxies 2 à 4 refaites : objectifs éloignés, obstacles entre eux (gacarrere + Claude)

- Constat (gacarrere, en jouant) : trop court, trop facile, zéro échec ; presque tout se faisait d'un seul tir.
  Mesuré : 2 à 15 % des tirs directs (90 directions × 4 forces) réussissaient les niveaux à cible des galaxies 2,
  3 et 4. Correction : ma vérification précédente s'accrochait à tout et ne tentait jamais le tir direct.
- Décision (gacarrere) : la solution est dans le placement, pas dans les comètes. Un seul type d'objectif par
  niveau, plusieurs fois (cibles, photos ou anneaux, ordre libre) ; objectifs loin l'un de l'autre, un obstacle
  entre eux, le premier souvent sous le départ ; plus de niveaux « s'accrocher à x planètes ». NIVEAUX.md, règles 4 et 7.
- Fait : objectif `cibles` (niveau.js : plusieurs planètes entourées, chacune une fois ; photo : la précision est le
  plus grand écart ; rendu.js : toutes entourées, la flèche vers la plus proche). Gouffre : 4e trou noir
  (1300, 1400), 8 niveaux g2-12 à g2-19 dont 2 faciles d'ouverture (le Détour, la Fronde) après le Trou noir.
  Carrière : 7 niveaux g3-11 à g3-17. Givre : 3e trou noir (2500, 700), 3e amas (−300, −3000), 9 niveaux g4-12 à
  g4-20 ; la Frileuse et la Craquelée déplacées, loin des nouveaux objectifs. Anciens niveaux retirés.
- Vérifié (joueur qui vise, 3 à 4 essais par niveau, avec en plus « l'orbite choisie survit un tour ») : tous
  faisables ; durées de 12 à 96 s (le Détour 2 à 3 s, la Fronde 10 à 26 s). Tir direct : 0 % pour tous les niveaux
  à anneaux, impossible pour ceux à plusieurs cibles ; le Détour 13 % et la Fronde 1 % (ouverture, voulu).
  Ce joueur échoue parfois (impasse, trou) : Ricochet 1 sur 4, Au ras du Tas 2 sur 4.
- Banc (joueur au hasard, 25 s au plus) : 0 % presque partout, il ne mesure plus ces niveaux.
- Seuils provisoires, calés sur le joueur qui vise.

## 2026-12-10 — Le Givre agrandi : dix niveaux, deux remarquables (gacarrere + Claude)

- Décision (gacarrere) : une galaxie plus grande et plus ambitieuse ; plus de nombre fixe de niveaux par galaxie ;
  un niveau peut durer jusqu'à 3 minutes, avec un ou deux objectifs au plus (avant : moins d'une minute).
  NIVEAUX.md et CLAUDE.md mis à jour.
- Fait : carte de rayon 4 200 (85 planètes), deux trous noirs (1800, −1600) et (−2200, 1900), deux amas (ouest,
  sud-est), cinq comètes. Chaque niveau place les têtes au départ (`tetes`, niveau.js). Dix niveaux g4-2 à g4-11 :
  le Sillage, le Passage, le Carrefour, Contre-vent, le Champ de glace, le Puits de glace, la Moraine,
  Contre-courant, le Grand Nord, la Banquise (deux étapes). Le niveau provisoire g4-1 est retiré.
- Fait : deux remarquables, dessinées dans remarquables.js : la Frileuse (−331, 2530 : calotte de neige, glaçons
  pendus dessous) et la Craquelée (1091, −3829 : glace fendue en plaques, chenaux hachurés à l'accent ; choisie par gacarrere parmi trois pistes, avant : une crevasse en zigzag). Toutes deux à plus de 1 000 px de
  tout objectif.
- Vérifié : joueur qui vise (à chaque saut, 28 instants de lâcher essayés, ou 480 décollages, et un des trois
  meilleurs gardé) : 6 réussites sur 6 pour chaque niveau, aucun d'un seul lancer (au moins 2 sauts). Durées :
  Sillage 3 à 9 s, Passage 2 à 3 s, Contre-vent 11 à 47 s, Puits 3 à 5 s, Moraine 22 à 40 s, Contre-courant 6 à
  9 s, Grand Nord 5 à 12 s, Banquise 22 à 49 s ; photos du Carrefour à 47–70 px, du Champ de glace à 42–80 px.
  Le Carrefour visait d'abord (740, −772), faisable d'un seul lancer : la cible passe en (1493, −1304).
- Banc (joueur au hasard, 25 s au plus) : Passage 55 %, Sillage et Champ de glace 1 %, les autres 0 % (trop loin
  pour lui, comme la Carrière) ; aucune réussite d'un seul lancer.
- Seuils provisoires, calés sur le joueur qui vise (3★ vers ses meilleures, 2★ largement au-dessus) : à revoir en
  jouant à la main.

## 2026-12-10 — Comètes : la queue souffle vers l'arrière, mèches à la plume (gacarrere + Claude)

- Décision (gacarrere) : la queue pousse en s'éloignant de la tête, comme la matière d'une vraie queue et comme le
  montre le dessin (avant : dans le sens de la comète). Dessin de la queue : maquette A, des mèches à la plume, qui
  partent de la boule elle-même (pas d'un trait perpendiculaire comme sur la maquette). Lavis retiré.
- Fait : `pousser` (comete.js) souffle selon −u jusqu'à 520 px/s ; queue de 40 à 320 px de large (40 : la largeur de
  la boule, pour que la zone colle au dessin) ; `cometeJeu` (atlas.js) dessine huit mèches qui partent du pourtour
  arrière de la boule.
- Décision (gacarrere) : tête « noyau givré » (maquette d) : boule cabossée, aiguilles de givre sur l'avant,
  tournées dans le sens de la comète. Écartés : bloc à facettes, boule givrée, flocon.

## 2026-12-10 — Comètes : deux corrections après essai sur téléphone (gacarrere + Claude)

- Retour (gacarrere) : vitesse des comètes bonne ; orbite qui casse « parfaite » ; queue et tête jugées très
  moches (quatre maquettes proposées, pas encore codées) ; doute sur le sens de la poussée.
- Corrigé : une tête déjà dans l'ovale au moment de l'accroche cassait l'orbite aussitôt, donc empêchait de
  s'accrocher. L'orbite ne casse plus que quand une tête *entre* dans l'ovale (`teteEntre`, état gardé dans la
  prise), et sans marge : pas avant que la tête touche la ligne.
- Corrigé : les comètes disparaissaient d'un coup au bord, en dérive. La corde parcourue est maintenant celle du
  disque agrandi de la queue et de 1 600 px (`COMETE.hors`) : la comète sort entière, hors de vue, avant de
  revenir. Conséquence : un passage toutes les 50 à 80 s environ au lieu de 30 à 45.
- À suivre : → TODO.md (choix du visuel, sens de la poussée, nombre de comètes)

## 2026-12-10 — Comètes et galaxie du Givre, mécanique seule (gacarrere + Claude)

- Décision (gacarrere) : la nouveauté de la galaxie IV, le Givre, est la comète, d'après la planche validée
  (docs/galaxies). On ne s'y accroche pas (« sinon on va péter la mécanique ») et elle n'a pas de gravité ; elle a
  deux effets : sa queue pousse, sa tête casse l'orbite. Queue longue et épaisse : un vrai élément de jeu.
- Écarté : rebond « raquette » sur la tête (pics de vitesse, ceux qu'on vient de lisser) ; simple attraction
  (anecdotique).
- Fait : `comete.js` (nouveau). Une comète [x, y, angle, vitesse] file en ligne droite sur une corde de la galaxie
  et repart du bord opposé ; sa position ne dépend que de `m.t`, donc la trajectoire prévue la voit bouger. Queue :
  1 100 px, de 70 à 320 px de large ; en vol libre, elle pousse dans le sens de la comète (900 px/s²) jusqu'à
  520 px/s le long de la comète. Tête (rayon 16) : si elle entre dans l'ovale tenu (somme des distances aux foyers),
  l'orbite casse (sans message : le bandeau du bas a été allégé sur main). `physique.js` (`pas`) appelle les deux
  effets ; `niveau.js` crée les comètes de la galaxie ; `atlas.js` dessine la comète (lavis de l'accent, traits de
  bord, tête à l'encre) et l'atterrisseur ; les comètes de décor du ciel ne sont plus semées là où il y a des vraies.
- Fait : galaxie « Le Givre » dans `niveaux.js` (graine 4, rayon 3 000, trois comètes, thème bleu glacier
  `#2e6b8a`, atterrisseur, formules et constellations). Un seul niveau, provisoire (`g4-1`, quatre planètes), pour
  essayer ; la liste des niveaux reste à valider. Rien n'est enregistré de nouveau ; tout se passe dans le navigateur.
- Test : `test_cometes` (corde, poussée jusqu'au courant, rien hors queue, orbite cassée ou non).
- Question ouverte (gacarrere) : valeurs de la queue et vitesses des comètes, à régler en jouant ; liste des niveaux.
- À suivre : → TODO.md

## 2026-12-10 — Tour complet au niveau 1, photo en orbite basse, bandeau du bas allégé (gacarrere + Claude)

- Fait : niveau 1 (nouvel id g1-16) : objectif `orbite`, un tour complet accroché à la cible, dessiné au trait
  rouge sur l'orbite du joueur (retiré le même jour, gacarrere : pas nécessaire) ; lâcher remet le tour à zéro. Recherche de lancers : 214 réussites sur 840, de
  3,6 s à 12,8 s ; étoiles 4 s / 7 s.
- Fait : la photo, c'est s'accrocher à moins de PHOTO = 2,5 rayons du centre (niveau.js, `e.photos`). Seules les
  planètes photographiées entrent dans l'album : leur famille (`photographierFamille`, carnet.js), la remarquable
  elle-même, la planète fissurée. Passer près ne suffit plus. Toute accroche reste relevée sur la carte. Un cadre
  de visée marque chaque planète dont la photo manque (famille absente de l'album, ou remarquable).
- Fait : bandeau du bas : seulement l'aide au décollage (et l'envol du niveau 1), le compte à rebours du bord et
  une ligne brève « Nouvelle photo : … » (2,5 s). Retirés : la mesure après chaque lâcher, « Trop loin », « Trop lent »,
  « Orbite cassée », les étapes. Téléphone : « (R) » masqué et boutons qui passent à la ligne, vérifié de 280 à
  430 px de large.

## 2026-12-10 — Dessins des planètes remarquables (gacarrere + Claude)

- Fait : chaque remarquable a son propre dessin, en jeu et dans l'album, au trait du carnet et à l'accent de sa
  galaxie (planche validée par gacarrere : docs/galaxies/remarquables-1-3.png). Berceau : l'Œil (géante à
  bandes et sa tempête en spirale), la Naine aux anneaux (trois anneaux trop grands) ; Gouffre : la Couronnée
  (trois lunes en diadème), la Sentinelle (presque toute dans la nuit) ; Carrière : la Vigie (deux aiguilles et
  un fanion), la Taillée (pierre à facettes).
- Renommées : la Géante → l'Œil et la Couronnée (il y en avait deux), la Naine du bord → la Naine aux anneaux
  (le nom disait où la trouver), la Solitaire → la Taillée.
- Données : `motif` dans les `remarquables` de niveaux.js → `p.motif` (niveau.js) → `remarquable()` de
  remarquables.js, appelé par rendu.js (à la place du dessin de famille, sans lune ni étirement du thème) et par
  album.js. Une photo prise sous un ancien nom (orbite-carnet) ne compte plus : seuls nos tests sont touchés.

## 2026-12-10 — Noms à la place des numéros, km à la place des UA, barème replié (gacarrere + Claude)

- Fait : en jeu, sur la fiche de départ et au sommaire, un niveau s'appelle « Le Berceau : Premier envol » (nom de
  la galaxie, nom du niveau) ; fin de galaxie : « Le Gouffre : galaxie cartographiée » ; galaxie verrouillée :
  « ??? ». Toutes les distances en km (1 px = 200 km, `km` remplace `ua` dans unites.js) : consignes photo
  « moins de 20 000 km », flèches, cotes, graduations. Le barème des étoiles est replié sous la fiche de fin
  (`<details>`). Album : une entrée manquante s'appelle « ??? ». Téléphone : l'état du niveau tient sur une ligne
  (objectif et vitesse, le nom est sur la fiche de départ) et la flèche hors écran se pose sous lui (`v.haut`).
- Question ouverte : niveau 1 en tour complet, photo pour entrer dans l'album, messages du bandeau du bas.

## 2026-12-09 — Galaxie 2 refaite ; NIVEAUX.md (gacarrere + Claude)

- Fait : NIVEAUX.md rassemble les principes de conception, de vérification et de documentation des galaxies ;
  `uv run banc` donne en plus, par niveau, les réussites d'un lancer, les 3★ et la meilleure mesure.
- Fait : galaxie 2 = Le trou noir (g2-1, gardé), puis cinq niveaux aux nouveaux ids : Le Gouffre (g2-7, cible
  au bout, la ligne droite frôle T3), La ronde (g2-8, deux anneaux : entre T2 et T3, et au-dessus), Au bord du
  gouffre (g2-9, photo de la planète la plus proche d'un trou), Tournée sombre (g2-10, six escales, au temps),
  La traversée (g2-11, la ligne droite passe entre T2 et T3). Retirés : Coup de fouet (porte de vitesse, à
  reprendre avec son visuel), De l'autre côté, Le couloir, Derrière les trous, l'ancienne Tournée sombre.
  Données : `niveaux.js` ; les anciennes étoiles g2-2 à g2-6 restent stockées sans être affichées.
- Vérifié (joueur au hasard, 250 parties) : Gouffre 17 réussites dont 5 d'un lancer ; photo 14 dont 7 d'un
  lancer (le plus facile en lancer direct, 2,8 %) ; Tournée 39 ; Traversée 19 dont 1 ; 3★ obtenues partout.
- Décision : La ronde passe de trois à deux anneaux. À trois, 1 réussite sur 800 parties au hasard et 1 sur
  2 808 en recherche ciblée (une accroche au plus) ; à deux, 11 solutions sur 2 808, par plusieurs routes, la
  meilleure en 4,5 s.

## 2026-12-09 — Planches des thèmes de galaxie dans le dépôt (gacarrere + Claude)

- Fait : les deux planches des 8 thèmes validées le 8 déc. (I à III en jeu, IV à VIII à faire) sont dans
  `docs/galaxies/`, avec les règles du thème, les couleurs d'accent, les planètes, les vaisseaux et la mécanique
  envisagée de chaque galaxie. Référencées dans CLAUDE.md et NIVEAUX.md.
- Pourquoi : qu'un autre agent qui crée ou habille une galaxie parte de ce qui a été validé, pas de zéro.

## 2026-12-09 — Galaxie 3 refaite : six niveaux courts (gacarrere + Claude)

- Fait : les cinq expéditions (jusqu'à 7 étapes) sont remplacées par six niveaux d'une étape : Le Mur (cible
  derrière le mur d'amas), La passerelle (route courte par trois friables), Tournée de la Carrière (5 escales),
  Le Gravier (deux anneaux autour d'un amas), Au ras du Tas (photo à moins de 0,10 UA, un amas ajouté devant la
  planète), La Carrière (finale : trou noir ajouté en (1400, 1100), deux friables de plus, un amas). Consignes
  sans indication méta (ni direction, ni mode d'emploi). Données : `niveaux.js` seulement. Corrigé le 10 déc. :
  les nouveaux niveaux avaient repris les ids g3-2 à g3-5 des anciennes expéditions (leurs étoiles s'affichaient
  sur d'autres niveaux) ; ils sont devenus g3-7 à g3-10. Le Mur garde g3-1 (même cible qu'avant).
- Vérifié en simulation (joueur au hasard, 250 parties par niveau) : tous faisables, lancers directs rares
  (0 à 8 sur 250), 3 étoiles obtenues dans chacun. Seuils calés sur ces parties, refaites après le passage de
  `loin` à 0,25.

## 2026-12-09 — Vitesse moins variable sur l'orbite : `loin` 0,5 → 0,25 (gacarrere + Claude)

- Fait : réglage par défaut `loin` (ralentissement au loin, `CFG_DEF` dans gravite.js) passé de 0,5 à 0,25 : sur
  l'ovale, la vitesse varie moins entre le point proche et le point lointain (environ ×1,21 et ×0,80 au lieu de
  ×1,47 et ×0,64). Rien d'autre ne change : même ovale, même accroche, tout dans le navigateur.
- Pourquoi (gacarrere) : la vitesse n'est pas aléatoire mais trop variable ; trop lent, c'est pénible, trop rapide,
  injouable sur téléphone. Les bornes dures (7 déc.) avaient été abandonnées ; on essaie d'abord le réglage qui
  existe déjà.
- Mesures (banc, avant → après) : joueur au hasard, vitesse en vol (5ᵉ / 50ᵉ / 95ᵉ centile, max) 122 / 227 / 402 /
  867 → 155 / 242 / 446 / 800 ; chercheur de vitesse 220 / 311 / 1 232 / 5 204 → 221 / 294 / 539 / 1 089 (le
  cliquet est fortement freiné) ; cibles 12/12, médiane 2 sauts ; fenêtre de lâcher médiane 1 840 → 640 ms
  (viser est plus exigeant) ; réussite des niveaux au hasard proche, dans le bruit de 150 essais.
- Écarté pour l'instant : lissage continu en vol (casse la trajectoire prédite) ; compression de la vitesse de
  sortie au lâcher, gardée si 0,25 ne suffit pas.
- Décision (gacarrere) : validé en jouant sur téléphone, « c'est mieux ». Reste à voir la fenêtre de lâcher plus courte.
- Correction (Claude, même jour) : les seuils de « Coup de fouet » restent atteignables. La vitesse y vient de la
  plongée près du trou noir, pas de l'orbite ; le banc mesurait des mondes sans trou noir. Simulation avec
  `loin` = 0,25 : lancers directs, 171 réussites sur 1 440, vitesse de pointe médiane 1 376, 90ᵉ centile 1 739,
  max 2 093 px/s ; joueur au hasard, 148 sur 3 000, max 2 313. Mesure faite sur une branche en retard : le
  niveau avait déjà été retiré de main avec la refonte de la galaxie 2 ; elle reste utile pour les portes de vitesse.

## 2026-12-09 — Les planètes friables éclatent en astéroïdes (gacarrere + Claude)

- Fait : une planète friable lâchée perd sa gravité, puis éclate en 5 à 8 cailloux d'amas sur 2 fois son rayon dès
  que le joueur s'en est assez éloigné (jamais sur lui). Un éclat de traits rouges dure un quart de seconde.
  L'éboulis sur place est retiré. Données : `niveau.js` (`e.eclats`, `eclater`) ajoute les cailloux à
  `m.cailloux` ; `monde.js` retire la planète éclatée des planètes actives ; rien n'est enregistré.
- Décision : cailloux posés directement à leur place, sans animation de vol (plus simple, rebonds sur obstacles
  fixes inchangés) ; l'éclat seul marque le moment.

## 2026-12-09 — Règles de conception des galaxies (gacarrere + Claude)

- Décision : les galaxies 2 et 3 ressemblaient trop à de la formation, et la 3 à un enchaînement de tâches
  répétitif. Règles retenues, notées dans CLAUDE.md pour que les deux agents les aient sous les yeux : le berceau
  seul apprend ; une nouveauté par galaxie ; des niveaux qui combinent le connu, avec plusieurs routes et le
  danger sur le chemin ; 2 étapes au plus ; moins d'une minute ; vérifiés en simulation.
- Décision : en G3, pas de planètes « fissurées » à part : une planète friable explose en astéroïdes après
  l'escale. Astéroïdes et explosion forment une seule nouveauté, plus spectaculaire.
- Écarté : des niveaux-tutoriels en G2 et G3 ; de nouveaux modes (collecte, course, golf…) à chaque niveau.
- Question ouverte : refonte de la G2 (6 niveaux proposés le 9 déc.) à valider ; qui reprend la G3.
- À suivre : → TODO.md

## 2026-12-10 — Collection fusionnée dans main (gacarrere + Claude)

- Fait : la branche claude/collection-planetes (carte, album, objets du ciel, menu de départ, niveaux verrouillés,
  entrée dans une galaxie) est fusionnée dans main, avec les galaxies 2 et 3 refaites et les friables qui éclatent.
- Changé à la fusion : la Géante du Gouffre passe de (−2398, −656), devenue la cible de g2-7 « Le Gouffre », à
  (2464, −502), à 1 900 px de tout objectif. Les autres remarquables restent à plus de 1 000 px des objectifs.
- À savoir : le verrouillage suit l'ordre des niveaux de main ; les étoiles des anciens g2-2 à g2-6 n'ouvrent
  rien.

## 2026-12-09 — Carte et album, première version (gacarrere + Claude, branche claude/collection-planetes)

- Fait, côté joueur : chaque planète où l'on s'est accroché reçoit un fanion, gardé d'un niveau à l'autre dans
  la galaxie (la planète de départ d'office). L'album d'une galaxie a 6 entrées : une planète de chaque famille
  (lisse, à anneau, géante à bandes, cratérisée), gagnée à la première accroche sur une planète de cette famille,
  et deux planètes remarquables, nommées et entourées d'un cadre de visée au crayon, photographiées en passant à
  moins de 4 rayons. Message en bas : « Album : géante à bandes (3 sur 6). » Le sommaire dit, sous chaque
  galaxie : « Carte : 3 planètes relevées sur 23. Album : 2 sur 6. » Réinitialiser efface aussi carte et album.
- Décision (gacarrere) : dans l'album, une version de chaque planète de la galaxie, et une ou deux remarquables au
  plus, loin des objectifs des niveaux. Retenu : plus de 1 000 px de toute cible et de tout anneau. Berceau — la
  Géante (1127, 937), la Naine du bord (−603, 1926) ; Gouffre — la Géante (−2398, −656), la Sentinelle (27,
  2928) ; Carrière — la Vigie (738, −2844), la Solitaire (441, 2751).
- Données : nouvelle clé localStorage `orbite-carnet` { releves: { galaxie: ["x,y", …] }, album: { galaxie:
  ["famille-2", "la Géante", …] } } ; une planète est repérée par sa position arrondie (la graine donne toujours
  les mêmes). `niveaux.js` (`remarquables`) → `niveau.js` (accroches et photos du niveau dans `e.accrochees` /
  `e.photos`, PHOTO = 4 rayons) → `main.js` → `carnet.js` (`accrocher`, `photographier`, écrit localStorage) →
  `rendu.js` / `atlas.js` (fanion, viseur) et `menus.js` (comptes). Rien vers le serveur.
- Entrée dans une galaxie (gacarrere) : avant chaque niveau 1 lancé (« Reprendre », liste des niveaux, niveau
  suivant), un écran : le trajet dessiné une fois en 1,8 s depuis la galaxie d'avant (rien pour le Berceau), route
  au stylo rouge qui passe à l'encre derrière le vaisseau, immobile si mouvement réduit ; « Nouvelle galaxie » tant
  que ce niveau 1 n'est pas réussi, sinon « Galaxie 2 » ; le nom en grand ; « Entrer dans le Gouffre » ouvre la
  fiche de départ. Pas de phrase d'accroche (trop de texte, gacarrere). passage.js ; rien de stocké.
- Menu de départ (gacarrere, option A) : trois boutons, « Paré au décollage » (ou « Reprendre : galaxie,
  niveau k »), « Niveaux », « Album ». Niveaux : un niveau s'ouvre quand le précédent a au moins une étoile ; un
  niveau verrouillé est un bouton inactif ; une galaxie pas atteinte est pliée, nom caché. `?tout` dans l'adresse
  ouvre tout pour nos tests, sans rien écrire. Album : page de garde (objets du ciel en premier, puis une entrée par galaxie atteinte, « ? » pour
  les autres), « Retour » d'une page y ramène. « Reprendre » en grand sur deux lignes (verbe, puis galaxie et niveau), Niveaux et Album à moitié chacun dessous. Rien de nouveau n'est stocké : la règle se
  calcule sur `orbite-progression` (`debloque` dans menus.js).
- Objets du ciel (gacarrere) : une page à part, pour tout le jeu, ouverte par « Objets du ciel » sous le bouton
  du sommaire (un trou noir reviendra dans d'autres galaxies : pas un par album). Anneau (en franchir un), trou
  noir (passer à moins de 100 px de l'horizon), astéroïde (rebondir sur un caillou), gagnés une fois, où que ce
  soit ; message « Objets du ciel : trou noir. ». La planète fissurée reste dans l'album de la Carrière, trait
  propre à cette galaxie (gacarrere). Albums : 6 entrées au Berceau et au Gouffre, 7 à la Carrière. Données :
  `orbite-carnet` gagne `objets: { tous: ["trou", …] }` ; « objet-friable » dans l'album de la Carrière ;
  `niveau.js` signale les gestes dans `e.objets` (`physique.js` retient le dernier corps heurté, `m.heurte`).
- Page album (gacarrere) : titre = nom de la galaxie seul (une page de garde viendra), pas de compte d'entrées ;
  le nombre de planètes visitées en grand (« 12 planètes visitées sur 46 ») ; au sommaire, « Planètes visitées : 3 sur 23 ».
- Page album (`album.js`, dialog #album), ouverte par « Album : 2 sur 6 » sous chaque galaxie du sommaire : six
  vignettes dessinées au trait du jeu, aux couleurs de la galaxie ; ce qui manque en pointillé, nom en gris ; ni
  sous-titre ni indication de lieu (gacarrere). Lit le carnet, n'écrit rien.
  La règle CSS plein écran ne vise plus que le canvas du jeu (#cv).
- Pas fait : un dessin propre aux remarquables, les planètes de départ à débloquer, une carte dessinée de la galaxie au menu (seul le compte y est).

## 2026-12-08 — Consignes de journal de bord ; « Le bon angle » sous le départ (gacarrere + Claude)

- Décision (gacarrere, sur propositions) : titre « Galaxie 1 : niveau 3 » ; une consigne de journal de bord par
  niveau (`but` dans niveaux.js : « Paré au décollage : mettons-nous en orbite autour de la planète entourée »,
  « Cap sur la planète entourée », « Photographions la planète entourée : moins de 0,13 UA »…) ; plus de note au
  crayon sous la consigne. Raté : « Hors carte, sortis de la galaxie, retour à la base » ; « Aspirés, les trous
  noirs aspirent… on perd du temps ». Réussi : « Objectif atteint », et « Galaxie 1 cartographiée » au dernier
  niveau d'une galaxie. Sommaire : « Paré au décollage », puis « Reprendre la route : … ». En bas : « Paré au
  décollage : tirer, puis relâcher », « Hors galaxie : demi-tour ! 3… », et au niveau 1 seulement, une fois
  parti, « Maintenir pour se mettre en orbite » (`envol`). Décollage limité : « Moteur bridé ».
- « Le bon angle » se réussissait d'un lancer (gacarrere). Son anneau passe sous le départ, couché : 6 lancers
  directs sur 1 800 passent encore (courbés par la gravité), contre 156 solutions avec une accroche ; 3 étoiles
  atteintes en simulation. Un anneau strictement impossible d'un seul lancer demanderait un obstacle ou une règle
  (anneau à sens unique, trou de ver) : la gravité courbe assez pour presque tout atteindre.

## 2026-12-08 — Galaxie 3 « La Carrière » : game design et première version (gacarrere + Claude)

- Demande (gacarrere) : la galaxie 1 apprend, la 2 fait comprendre les trous noirs ; à partir de la 3, de vrais
  niveaux avec du jeu dedans, sinon c'est trop long et trop chiant.
- Décisions (gacarrere) : des niveaux longs, pas courts (naviguer est le plaisir du jeu), le moins de temps
  possible dans les menus. Un seul niveau pour apprendre chaque mécanique, puis des niveaux à plusieurs étapes,
  enchaînées en vol sans menu. Rater, c'est recommencer le niveau au début (une reprise à l'étape n'aurait pas de
  sens). Une seule fiche, à la fin. Rebond sur les cailloux sans perte de vitesse (à revoir plus tard peut-être).
  La portée de l'accroche (30 R) ne change pas : refusé, ne plus le proposer.
- Fait, côté joueur : galaxie 3 « La Carrière » (graine 3, 3 200 px, papier millimétré, accent sépia #8a5a2e,
  sonde), 5 niveaux : Le Mur (cible derrière un mur d'astéroïdes), Le Pont (planètes fissurées en chaîne),
  puis trois expéditions : La Traversée (5 étapes), L'Éboulis (4), Le Concasseur (7). L'état dit « étape 2 sur
  5 : … » ; une étape réussie l'annonce en bas avec la consigne de la suivante (`but` de chaque étape).
- Fait, côté données (rien de nouveau stocké) : `niveaux.js` — par galaxie `amas` [x, y, rayon, nombre] et
  `friables` [x, y] ; objectif `{ type: 'etapes', etapes: [...] }`. `gravite.js` `amas()` tire les cailloux
  (masse nulle, toujours les mêmes) → `monde.js` les garde toujours actifs, comme les trous noirs → `physique.js`
  n'accroche ni un caillou ni une planète sans masse ; les contacts (rebond) existaient déjà. `niveau.js` :
  une friable perd sa masse au lâcher (orbite cassée comprise) ; `charger()` met en place chaque étape. Dessin
  (`atlas.js`) : cailloux, fissures, éboulis ; réglure millimétrée et sonde.
- Mesure : 190 cailloux, 60 images/s gardées sur ordinateur et en vue mobile (Chromium du conteneur) ; aucun
  caillou à moins de 3 rayons d'une planète. Seuils d'étoiles des expéditions à l'estime : à régler en jouant.

## 2026-12-08 — Réglages réduits à « Réinitialiser ma progression » (gacarrere + Claude)

- Fait : le menu Réglages ne contient plus qu'un bouton qui efface les étoiles (après confirmation) et recharge
  la page sur le sommaire d'arrivée, pour tester ce que voit un nouveau joueur. La ligne « Tenir : … » du cadre
  d'état est retirée avec eux.
- Données : localStorage — `orbite-progression` effacée par le bouton ; `orbite-bac-cfg6` (anciens réglages)
  n'est plus lue, et le bouton l'efface aussi. La physique tourne toujours avec `CFG_DEF` (gravite.js) :
  orbite imposée, taille à la distance, rebond, trajectoire prévue affichée.
- Décision : les modes « gravité » et « corde » restent dans physique.js mais ne sont plus accessibles depuis le jeu.

## 2026-12-08 — Thème « Le Gouffre » en jeu, galaxie 2 (gacarrere + Claude)

- Fait : la galaxie 2 s'appelle « Le Gouffre » (la 1 « Le Berceau ») et prend son thème : papier gris-bleu
  #e7eaee, ombres et bandes des planètes au violet #5b3f8e, quadrillage plié vers les trous noirs, lunes en
  orbite pointillée, double anneau, planètes étirées près d'un trou, navette au lieu de la fusée, formules et
  constellations propres au thème.
- Données : rien de nouveau en base ni dans localStorage. Le thème est un objet `theme` dans `GALAXIES`
  (niveaux.js) → `m.theme` (niveau.js) → `habiller()` (plume.js) change les couleurs de `T` et les variables CSS
  `--color-paper`/`--color-surface` (main.js) → rendu.js et atlas.js lisent `m.theme`.
- Décision : tout est décor ; la physique ne change pas (une planète étirée reste un cercle pour l'accroche,
  les lunes n'attirent rien). Une galaxie sans thème garde exactement le carnet d'avant.
- À suivre : thèmes III à VIII, fluidité de la grille pliée sur téléphone → TODO.md

## 2026-12-08 — Trois étoiles atteignables, vérifié par simulation (Claude)

- Mesure : pour chaque niveau, une réussite simulée (lancers directs, joueur au hasard) atteint le seuil des
  3 étoiles. Meilleures mesures : Premier envol 0,87 s (seuil 1,2), Lâcher prise 1,55 s (3), Demi-tour 1 saut,
  anneaux à 1 % du centre (15), Au plus près 42 px (50), La dérive 2,26 s (3), Grand tour 6 sauts, Le trou noir
  11 px (30), Coup de fouet 192 km/s (160), De l'autre côté 0,94 s (1,5), Derrière les trous 46 px (50),
  Tournée sombre 6 sauts. Slalom : 2 réussites sur 2 500 parties au hasard, la meilleure en 26,7 s ; seuils
  passés de 25/40 s à 30/50 s pour que les 3 étoiles soient prouvées atteignables.

## 2026-12-08 — Fiche de départ en deux lignes (gacarrere + Claude)

- Retour (gacarrere) : six lignes pour dire « galaxie 1, niveau 3, atteins la planète entourée », c'est trop ;
  les notes du genre « elle est dessous, tu pars du haut » sont pour nous, pas pour le joueur. La fiche dit
  « Galaxie 1 : niveau 3 », l'objectif en une phrase (le cercle et la porte compris), le décollage limité s'il
  y en a un. Les paliers d'étoiles ne sont plus que sur la fiche de fin. Une note au crayon reste seulement
  sur les niveaux qui introduisent une mécanique (1, 2, 4, 7 de la galaxie 1 ; 1 de la galaxie 2). Le
  tableau de bord dit aussi « Galaxie 1 : niveau 3 ».

## 2026-12-08 — Notes au crayon dans les menus (gacarrere + Claude)

- Demande (gacarrere) : un vocabulaire de notes prises au crayon dans le carnet, avec un peu d'humour
  (« les trous noirs aspirent… on perd du temps »). Les notes de chaque niveau (`aide`) et les écrans ratés
  (`ECHECS`) sont réécrits ainsi, en italique couleur crayon.

## 2026-12-08 — Menus en notes de carnet ; un critère d'étoiles par niveau (gacarrere + Claude)

- Retour (gacarrere) : « beaucoup trop de texte, je veux une ambiance carnet ». Fiche de départ réduite au nom,
  au but en trois mots, à la contrainte en rouge, à une note à la main (`aide`, une ligne) et aux deux paliers
  d'étoiles. Écran raté : la cause et une ligne. Sommaire sans phrase d'accroche. Objectif du tableau de bord en
  note (« anneaux : 0/1 »), aide du décollage en une ligne, plus de message au décollage.
- Retour (gacarrere) : les étoiles au nombre de sauts ne vont pas à chaque niveau. Chaque niveau a son critère
  (`etoiles: [critère, seuil 3, seuil 2]`, CRITERES dans niveau.js) : temps de vol, sauts, précision de
  l'accroche (distance au centre de la cible), passage au centre de l'anneau (écart de la corde tracée, de 0 à
  100 %), distance au trou noir au plus près, vitesse de pointe. Seuils calés sur des réussites simulées
  (lancers directs et joueur au hasard) : 3 étoiles vers les 10 % meilleures, 2 vers la médiane.
- « Demi-tour » : la cible est la planète sous le départ (24, 1081) ; l'ancienne était à gauche, comme le
  niveau 1 (gacarrere).

## 2026-12-08 — Identité visuelle de chaque galaxie : proposition (Claude, à trancher par gacarrere)

- Principe : chaque galaxie est un autre carnet de la même expédition. Ce qui ne change jamais : le stylo rouge
  pour ce qui va arriver, la plume, les deux polices, les unités, le HUD. Ce qui change : le papier (teinte et
  réglure), l'encre, les annotations de l'atlas, et un élément dessiné qui montre la mécanique de la galaxie.
- Galaxie 1, « carnet d'apprentissage » (l'actuel) : papier vert-de-gris quadrillé (#eef0ea), encre bleu-noir
  (#1c2742), formules de base (F = μ/r², T² ∝ a³), constellations d'instruments (le Compas, la Fronde).
- Galaxie 2, « relevé des trous noirs » : papier gris-bleu froid (#dce1e8), encre graphite (#12141b). Signature :
  le quadrillage se plie vers chaque trou noir, comme l'espace courbé ; on voit d'où le trou tire avant d'y être.
  Annotations : r_s = 2GM/c², « horizon : ne pas franchir », « fronde, pas d'accroche » ; constellations de
  tourbillons (le Puits, la Spirale, l'Œil).
- Galaxie 3, « inventaire des astéroïdes » : papier millimétré (#f1f2ec, réglure vert pâle tous les 20 px),
  encre noire (#1d1e1a). Signature : les blocs dessinés au pointillé, contour irrégulier, rien d'accrochable.
  Annotations : « rebond : e = v′/v », « i = r », numéros d'astéroïdes (n° 433, 12 km).
- Moment orchestré, un seul : à l'entrée d'une galaxie, une page de garde du carnet (« Carnet II — les trous
  noirs ») qui se tourne sur le premier niveau.
- Écarté : changer le rouge ou les polices d'une galaxie à l'autre (on perdrait la règle du rouge) ; un papier
  crème (le duo crème + serif + terracotta est à éviter) ; un fond sombre (déjà refusé avec l'ardoise).
- Coût : une palette par galaxie dans `niveaux.js` (GALAXIES), `T` et les variables CSS du HUD mises à jour au
  lancement d'un niveau, une réglure par galaxie dans `rendu.js`, des listes d'annotations par galaxie dans
  `atlas.js`. La grille pliée coûte des polylignes au lieu de droites : à mesurer sur téléphone.
- Maquettes : captures du vrai jeu avec palette, réglure et annotations changées à la volée (script hors dépôt,
  rien n'est encore dans le code). Les astéroïdes de la galaxie 3 n'y sont qu'un dessin, sans rebond.
- Pistes plus poussées (maquettes aussi) : le trou noir en tache d'encre qui bave dans le papier, avec
  éclaboussures ; une lentille, les étoiles proches étirées en arcs autour du trou ; le bord de la galaxie comme
  bord déchiré de la feuille, avec son ombre sur la feuille d'en dessous (la dérive : sortir de la page) ; un
  outil de dessin par galaxie (plume tremblée, stylo technique net, pointillé) ; l'inventaire des blocs étiquetés
  (n° 431, 6 km). Non maquettées : les repères de temps de la trace qui s'écartent près du trou (le temps
  ralentit), le sommaire en table des matières, la page qui se tourne entre deux galaxies.
- Décision (gacarrere, même jour) : pas de direction artistique différente par galaxie. Même carnet partout, un
  thème qui varie : planètes un peu différentes, singularités, éléments qui s'ajoutent, une couleur d'accent, une
  fusée par galaxie ; le papier peut changer de teinte, pas plus. Écartés : tache d'encre, bord de page, autre
  réglure, autre outil de dessin. Gardée : la grille qui se plie près des trous noirs.
- Proposition qui en découle (planche de maquettes) : galaxie 2, ombre des planètes violette (#5b3f8e), planètes
  avec lune, à double anneau, étirées par un trou noir, papier un peu plus froid (#e7eaee), fusée navette ;
  galaxie 3, ombre sépia (#8a5a2e), ceintures de cailloux, planètes cabossées, amas, papier un peu plus chaud
  (#eeefe7), fusée sonde. Le rouge reste réservé à ce qui va arriver. À valider par gacarrere.
- Suite (gacarrere) : la galaxie 3 garde la réglure millimétrée (#f1f2ec). Huit thèmes nommés, chacun avec une
  couleur d'accent, ses planètes et sa fusée (planches de maquettes) : I le Berceau (encre, la fusée), II le
  Gouffre (trous noirs, violet #5b3f8e, navette), III la Carrière (astéroïdes, sépia #8a5a2e, sonde), IV le Givre
  (comètes et glace, bleu #2e6b8a, atterrisseur), V les Jumelles (étoiles doubles, olive #5f6f1e, fusée à étages),
  VI le Dédale (trous de ver, sarcelle #1d6e66, soucoupe), VII la Brume (nébuleuses, mauve #6a5f80, dirigeable),
  VIII le Phare (pulsars, ocre #9a7416, voilier solaire). Les thèmes IV à VIII supposent chacun une mécanique
  (corps qui traversent, planètes qui tournent ensemble, portails, freinage, faisceaux) : à décider une par une.
- Grille pliée corrigée dans la maquette : chaque trou noir ne plie que sa région (portée en exp(−d/380)) et les
  déplacements se calculent depuis le point d'origine ; avant, les trous se décalaient l'un l'autre.
- Question ouverte (gacarrere) : les trois carnets ; la grille pliée ; la page de garde. Depuis l'entrée
  suivante, chaque galaxie a déjà son propre ciel (graine) : les annotations par galaxie s'y ajouteraient.

## 2026-12-08 — Galaxie 2 recalée pour le départ par le haut ; un ciel par galaxie (gacarrere + Claude)

- Fait : le premier trou noir de la galaxie 2 passe de (600, 450), sous le départ, à (450, −600), au-dessus :
  avec le départ par le haut, il fallait un détour avant même de l'approcher (« Coup de fouet » super dur,
  gacarrere). « Le trou noir », « Coup de fouet » (porte à 100 km/s, par-dessus le trou noir) et « De l'autre
  côté » sont replacés autour. Lancers directs qui réussissent « Coup de fouet » : 89 sur 1 440 (17 avant).
- Fait : le fond (étoiles, constellations, nébuleuses, formules) dépend de la graine de la galaxie en plus de la
  zone : chaque galaxie a son ciel, toujours le même. Avant, toutes les galaxies avaient le même.

## 2026-12-08 — Menus : sommaire, fiche de départ, niveau raté (gacarrere + Claude)

- Fait : à l'entrée, un sommaire façon table des matières du carnet : « Continuer » au premier niveau sans
  étoile, puis chaque galaxie, ses niveaux et leurs étoiles (lus dans localStorage, orbite-progression). Un
  niveau choisi, ou « Niveau suivant », ouvre sa fiche de départ : but, contraintes (en rouge), la mécanique
  (`aide`), ce qui fait perdre dans cette galaxie, seuils d'étoiles. Niveau raté : un écran dit la cause (dérive,
  trou noir) et comment faire mieux, puis « Réessayer » (sans repasser par la fiche). Bouton « Sommaire » dans
  le jeu, sur chaque fiche. Le choix du niveau dans Réglages est retiré (le sommaire le remplace).
- Décision : les menus sont des `<dialog>` modaux (focus, clavier, fond inerte fournis par le navigateur) ;
  menu ouvert = jeu en pause. Textes dans niveau.js (`consigne`, `ECHECS`), remplissage dans menus.js.
- Fait aussi : les fichiers statiques sans empreinte (modules importés par main.js) partent avec
  `Cache-Control: no-cache` : après un déploiement, le navigateur pouvait garder un ancien physique.js.

## 2026-12-08 — Anneaux au stylo rouge ; plus de porte de vitesse dans la galaxie 1 (gacarrere + Claude)

- Fait : les anneaux repassent au rouge (pas de turquoise), avec le lavis rouge dans l'ellipse. « La fronde »
  est retirée et la porte du « Slalom » devient un anneau simple : la galaxie 1 n'a plus de porte de vitesse
  (9 niveaux). La seule porte restante est « Coup de fouet », dans la galaxie 2.
- Décision (gacarrere) : rouge pour cette galaxie ; les portes de vitesse auront leur propre dessin, dans une
  galaxie qui les introduira. En attendant, une porte ne se distingue d'un anneau que par son étiquette.

## 2026-12-08 — Anneaux orientés et turquoise ; décollage par le haut rétabli (gacarrere + Claude)

- Fait : chaque anneau a son angle (`[x, y, rayon, angle, vitesse ?]` dans niveaux.js) : on le traverse
  facilement de face, difficilement par la tranche, donc l'angle choisit d'où l'on arrive. Les anneaux sont à
  l'encre turquoise avec un lavis dans l'ellipse (ils se confondaient avec le décor à l'encre) ; la flèche hors
  champ prend la couleur de ce qu'elle montre. Galaxie 1 : « Premier anneau » (un seul, face au départ), « Le bon
  angle » (couché : arriver par-dessus ou par-dessous), retour de « Demi-tour » ; 10 niveaux.
- Décision (gacarrere) : le décollage part toujours du haut de la planète ; viser vers le bas fait rebondir
  dessus. C'est voulu (« c'était trop bien ») : le changement du matin est annulé.
- Mesure : « Demi-tour » se réussit pourtant d'un lancer tout droit vers la gauche (environ 200°, 163 lancers
  sur 1 440 dans la recherche) ; à revoir si on veut qu'il oblige à tourner.

## 2026-12-08 — Galaxie 1 d'apprentissage, galaxie 2 aux trous noirs (gacarrere + Claude)

- Fait : galaxie 1 réduite à 2 100 px de rayon (23 planètes) et à 8 niveaux, un par mécanique : décoller et
  s'accrocher, lâcher, anneaux, porte de vitesse, cercle de la cible, dérive au bord, slalom, grand tour.
  Galaxie 2 (graine 2, 3 000 px, trois trous noirs) : 6 niveaux, du premier passage près d'un trou noir à
  l'exploration. Chaque niveau a une consigne (`aide` dans niveaux.js), affichée en bas au départ. L'en-tête
  dit la galaxie et le rang dans la galaxie ; le menu des niveaux est groupé par galaxie ; la fiche de fin du
  dernier niveau d'une galaxie propose la galaxie suivante. Au décollage, le joueur se place du côté où il
  vise : partir vers le bas ne heurte plus sa planète. Les textes disent « dérive » au lieu de « brume ».
- Décision : la galaxie d'essai et le niveau « Essai : le trou noir » disparaissent ; sa porte devient
  « Coup de fouet ». Les niveaux retirés (g1-2 à g1-7) gardent leurs étoiles dans le navigateur, sans effet.
- Mesure : chaque niveau à un seul objectif a des lancers directs qui le réussissent (recherche par angle et
  force) ; le joueur au hasard du banc réussit tous les niveaux sauf « Slalom » et « Derrière les trous ».
- Demandes notées dans TODO.md : menus (entrée, début de niveau, fin ratée expliquée), planète de départ
  distincte, planètes visitées visibles et gardées, collection, mode sans objectif, identité de chaque galaxie.

## 2026-12-08 — Trou noir non accrochable retenu ; idée du trou de ver (gacarrere + Claude)

- Fait : retrait de la version accrochable (aspiration après 2,5 s tenu, arc rouge, niveau 14 et sa galaxie).
  Reste le niveau 13 « Essai : le trou noir », en attendant la galaxie 2.
- Décision (gacarrere) : « Version pas accrochable c'est mieux ». Le trou noir ne sert que de fronde ; on ne
  s'y accroche jamais, toucher son horizon fait perdre.
- Idée notée (gacarrere) : trou de ver, anneau à sens unique qui renvoie à direction et vitesse fixées.

## 2026-12-08 — Essai des trous noirs ; progression par galaxie (gacarrere + Claude)

- Fait : trous noirs dans le moteur, pour essai. Même loi de gravité, très lourds pour leur taille (3 × la masse
  d'une planète de rayon 60, gravité pleine jusqu'à 300 px, éteinte à 540 px), horizon de 30 px : le traverser
  ramène au décollage. Aucune planète à moins de 400 px. Deux versions : non accrochable (l'accroche l'ignore,
  il ne sert que de fronde) ; accrochable (on s'y accroche comme à une planète, aspiré au bout de 2,5 s, un arc
  rouge se vide). Deux niveaux d'essai (13 et 14), chacun dans sa galaxie (graine 1 + un trou noir au même
  endroit), avec une porte à 110 km/s que le décollage (80 km/s) ne permet pas seul. Choix du niveau ajouté dans
  Réglages (« Aller au niveau »).
- Fait, données : `gravite.js` (`TROU`, `trouNoir`), `monde.js` (trous de la galaxie ajoutés aux planètes
  actives, planètes écartées), `physique.js` (horizon dans les contacts, accroche, aspiration, prédiction qui ne
  tue pas), `niveau.js` (fin « trou »), `niveaux.js` (`trous: [x, y, accrochable]` par galaxie), `rendu.js`
  (trou à l'encre, arc rouge). Tests : les deux essais faisables (un lancer trouvé chacun), règles de l'horizon,
  de l'aspiration et de la prédiction.
- Corrigé : après un choix dans Réglages, le focus restait sur le menu (flèches et Espace n'agissaient plus sur
  le jeu).
- Décision (gacarrere) : pas de trou noir dès le début. Galaxie 1 simple et petite, pour apprendre ; galaxie 2
  introduit le trou noir ; galaxie 3 un autre mécanisme, par exemple des amas d'astéroïdes sur lesquels on
  rebondit sans pouvoir s'accrocher ; chaque galaxie ajoute de la difficulté, pour ne pas lasser.
- À suivre : → TODO.md

## 2026-12-08 — Les quatre arguments de difficulté (gacarrere + Claude)

- Décision (gacarrere), sur les propositions de Claude :
  1. pas de ligne directe vers l'objectif (derrière une planète, un trou noir) : oui. Correction de Claude :
     « trop loin pour le décollage » ne joue pas, sans ralentissement en vol la distance ne coûte que du
     temps ; et les planètes du bas de la carte ne sont déjà pas en ligne directe (« c'est très bien ») ;
  2. ressource comptée (sauts, temps, décollage, planètes à usage unique) : oui, mais pas à chaque niveau, et
     le but comme la contrainte doivent être expliqués avant chaque niveau ;
  3. danger permanent à frôler (trous noirs) : oui, leur fonctionnement est à définir ensemble ;
  4. enchaînement imposé (ordre, parcours sous chrono, poursuite) : oui.
- Constat partagé : l'accroche à 30 rayons est « gratuite », passer dans le coin suffit.
- Départ variable selon le niveau : pas tranché ; gacarrere aime « découvrir la galaxie depuis la planète où
  on habite », reste ouvert.
- À suivre : → TODO.md (écran avant niveau, trous noirs)

## 2026-12-08 — Difficulté : principes (gacarrere + Claude)

- Constat (gacarrere) : tous les niveaux réussis du premier coup, 3 étoiles en quelques essais ; la moitié se fait
  en gérant à peu près bien le premier lancer. Le joueur au hasard du banc ne reflète pas ce ressenti (il ne vise
  pas) : il sert à vérifier qu'un niveau est faisable, pas à juger s'il est facile.
- Décision (gacarrere) : au moins une partie des niveaux doit avoir un argument de difficulté, qui peut faire
  échouer. Une galaxie ne change pas d'un niveau à l'autre : un trou noir est là pour tous les niveaux (la
  difficulté vient de placer l'objectif près de lui) ; un chrono va avec un parcours.
- Écarté (gacarrere) : les planètes interdites par niveau, puisqu'une planète interdite devrait l'être dans tous
  les niveaux. À la place : des planètes à usage unique, réinitialisées à chaque niveau. Le code des interdites
  (commit 06094df) a été retiré à la fusion de la charte.
- À revoir (gacarrere) : le nombre d'étoiles et leur attribution.
- À suivre : → TODO.md

## 2026-12-08 — Charte « carnet de mécanique céleste » (gacarrere + Claude)

- Fait, côté joueur : le jeu passe sur un carnet de papier quadrillé (#eef0ea), tracé à la plume à l'encre
  (#1c2742). Le rouge (#c0392b) marque ce qui va arriver : cible, direction du lâcher, trajectoire prévue ;
  l'encre, ce qui s'est passé. La trace pâlit en 4,5 s avec des repères toutes les 0,25 s ; au lâcher un
  rapporteur note l'angle de départ ; une orbite se trace au compas avec péri, apo et e ; toutes les portées de
  gravité sont dessinées. Le ciel est un atlas : étoiles, constellations aux noms inventés, nébuleuses, comètes.
  Quatre familles de planètes (simple, à anneau, géante à bandes, cratérisée), un vaisseau en fusée.
- Fait, unités joueur : 1 px/s = 0,1 km/s, 1 000 px = 1 UA, diamètre = R × 400 km. Seul l'affichage convertit
  (`unites.js`) ; la physique, les niveaux et le stockage local (`orbite-bac-cfg6`, `orbite-progression`) ne
  changent pas.
- Fait, code : `plume.js` (tracés à la plume), `atlas.js` (ciel, planètes, vaisseau), `rendu.js` réécrit. Polices
  IBM Plex Mono (interface, chiffres) et EB Garamond italique (annotations) dans `vendor.toml` ; Inter retirée.
- Décision : carnet préféré par gacarrere après des maquettes jouables ; affiche, cyanotype, ardoise et main levée
  écartés. Architects Daughter écartée (« PowerPoint d'il y a 20 ans »), esquisses d'ellipses retirées, flèche
  droite. Les boutons pressés sont à l'encre : le rouge reste au jeu.
- Fait, anneaux : vus en perspective comme ceux des planètes (aplatis à 0,42, moitié avant hachurée, repères
  de visée). On les passe dans l'ellipse dessinée, plus dans le cercle (`dansAnneau`, niveau.js) : demande de
  gacarrere, « une porte à passer ». Ils sont donc plus durs ; « La fronde » reste faisable (test).
- À suivre : icônes encore sombres, fluidité sur téléphone → TODO.md

## 2026-12-08 — Retour sur les 12 niveaux (gacarrere)

- Retour : « encore trop facile, mais le concept est bien ». Une nouvelle charte graphique va être déployée par
  un autre agent ; Claude fera ses retours sur ce qu'elle implique pour les niveaux une fois en ligne.
- À suivre : → TODO.md

## 2026-12-08 — Nouveaux objectifs, 12 niveaux (gacarrere + Claude)

- Fait, côté joueur : 6 niveaux de plus, intercalés (12 au total), avec trois nouveaux objectifs. « Au plus
  près » : s'accrocher à la cible depuis son cercle pointillé (« à moins de X », idée de gacarrere), sinon un
  message dit d'entrer dans le cercle. « Explorer » : s'accrocher à N planètes différentes, marquées d'un anneau
  vert une fois visitées. « Anneaux » : les traverser tous, dans n'importe quel ordre ; une porte de vitesse est
  un anneau vert qui affiche sa vitesse minimale et refuse le joueur trop lent (message). Un niveau peut limiter
  le décollage (« La fronde » : 300 px/s, la porte à 450 se passe en frôlant une grosse planète). L'objectif
  et sa progression s'affichent sous le nom du niveau ; sur téléphone, cet état passe sous les boutons.
- Fait, côté données : toujours tout dans le navigateur. `niveaux.js` : `objectif` { type, cible, distance, n,
  anneaux [x, y, rayon, vitesse min] } et `decollage`. `niveau.js` réécrit : il détecte lui-même accroches et
  lâchers (changement de `m.prise` à chaque pas), compte les sauts, gère les trois types ; il coupe la chaîne de
  cibles du monde sans bord (`m.cible = null`), dont il ne dépend plus. `physique.js` : `m.forceMax` remplace
  `DECOLLAGE.vmax` s'il est donné. `rendu.js` reçoit l'état du niveau (`v.niveau`) : cercle de la cible,
  anneaux, planètes visitées, flèche vers la cible ou l'anneau restant le plus proche.
- Fait, tests : tests des niveaux dans `tests/test_navigateur_niveaux.py` (galaxie et géométrie des anneaux,
  cible et distance, explorer, anneaux et porte, fronde faisable) ; fixture `page` déplacée dans conftest.py.
- Question ouverte : jouabilité des niveaux à anneaux et à exploration non mesurée ; seuils d'étoiles à
  l'estime.
- À suivre : → TODO.md

## 2026-12-08 — Premier retour sur les niveaux (gacarrere)

- Retour : « c'est top les niveaux. C'est très (trop ?) facile mais c'est top ».
- Cause probable (Claude) : l'accroche à 30 rayons ; s'accrocher à la cible suffit, et on l'attrape dès qu'elle
  est la planète la plus proche dans ce rayon (jusqu'à ~1 300 px pour R = 44).
- À suivre : → TODO.md

## 2026-12-07 — Squelette des niveaux (gacarrere + Claude)

- Fait, côté joueur : le jeu est une suite de 6 niveaux dans une première galaxie. Chaque niveau : décollage,
  s'accrocher à la planète entourée de jaune, fiche de fin (sauts, temps, vitesse max et min, 1 à 3 étoiles
  selon les sauts), puis « Niveau suivant » ou « Rejouer ». « Recommencer (R) » relance le niveau. La galaxie
  est finie : au-delà de son bord (trait pointillé, puis brume), 3 s pour revenir, sinon retour au décollage.
  Au chargement, on reprend au premier niveau sans étoile.
- Fait, côté données : tout dans le navigateur. `niveaux.js` : galaxies (graine, rayon) et niveaux (id, nom,
  point visé pour la cible, sauts pour 3 et 2 étoiles). `niveau.js` : `lancerNiveau` (monde de la galaxie,
  posé au décollage, cible = planète la plus proche du point visé, `planeteVers` dans monde.js),
  `suivreNiveau` après chaque pas (stats, bord, réussite via `m.atteintes` que remplit déjà `verifierCible`),
  `etoiles`. `monde.js` : `creerMonde(seed, cfg, planetes, rayon)`, une galaxie ne garde que les planètes dans
  son disque. localStorage `orbite-progression` = { id du niveau : meilleures étoiles }.

  ```
  lancerNiveau → décollage → pas() + suivreNiveau() → fin ? ─ réussi → fiche → localStorage → niveau suivant
                                                            └ brume 3 s → lancerNiveau (même niveau)
  ```
- Décision : galaxie 1 = graine 1, rayon 3 500 px (50 planètes, environ 8 écrans de large) ; cibles de 980 à
  3 000 px du départ, dans des directions différentes. Le monde sans bord et la chaîne de cibles restent dans
  le code (tests, banc) mais ne sont plus joués. Le décollage compte pour un saut.
- Vérifié : 16 tests navigateur (2 nouveaux : galaxie finie et cibles des niveaux ; réussite, comptage des
  sauts, mort au bord, étoiles) ; niveau 1 joué au clavier dans Chromium jusqu'à la fiche, progression
  gardée après rechargement ; vol jusqu'au bord, compte à rebours puis retour au décollage.
- Question ouverte : seuils d'étoiles posés à l'estime ; jouabilité des niveaux 2 à 6 non mesurée.
- À suivre : → TODO.md

## 2026-12-07 — Accroche au maximum, bord de galaxie (gacarrere + Claude)

- Fait : portée de l'accroche 20 → 30 rayons, le maximum du curseur. Clé des réglages passée à
  `orbite-bac-cfg6`, sinon les navigateurs déjà passés gardaient 20 enregistré ; les autres réglages repartent
  aussi des défauts.
- Décision (gacarrere) : la limite « sert à rien, on s'accroche de toute façon à la planète la plus proche ».
  Au max pour l'instant.
- Décision : bord de galaxie pour le squelette des niveaux : une brume visible ; y rester quelques secondes
  ramène au décollage. La justification viendra avec la charte graphique.

## 2026-12-07 — Catalogue des objectifs (gacarrere + Claude)

- Décision (gacarrere), sur une liste de 19 objectifs proposée par Claude : 16 retenus (voir TODO.md), deux à
  discuter (planète cachée, arriver doucement), un écarté : la cible qui se déplace (« bof »). Ajout de gacarrere : poursuivre un objet qui s'enfuit
  pendant X secondes.
- À suivre : → TODO.md

## 2026-12-07 — Galaxies finies (gacarrere)

- Décision (gacarrere) : retour sur « quasi sans bord » : une galaxie est finie et limitée, pour que le joueur
  apprenne à la connaître. Une carte au menu principal la montre et se découvre au fil des niveaux (planètes
  déjà accrochées sur le total ; planètes rares à collectionner, secondaire).
- Question ouverte : comment se justifie le bord, à l'écran et dans le jeu (mort, dérive…), galaxie par galaxie.
- À suivre : → TODO.md ; prochain sujet : le catalogue des objectifs de niveau.

## 2026-12-07 — Anatomie d'un niveau (gacarrere + Claude)

- Décision (gacarrere), sur la proposition de Claude (carte finie, objectif unique, score en sauts, pas de mort) :
  - carte fixe, oui, et même la même pour plusieurs niveaux : chaque niveau se déroule dans une galaxie, on
    change de galaxie tous les X niveaux ;
  - pas de carte finie : quasi sans bord, ou alors un bord justifié à l'écran et dans le jeu, propre à la
    galaxie (en sortir = mourir ou dériver) ;
  - décollage au départ : oui ;
  - un seul type d'objectif pour commencer, mais il en faudra beaucoup d'autres ;
  - score : plutôt une fiche de stats (sauts, vitesse max et min, temps…) qui peut donner une note en étoiles ;
  - la mort existe dans certains niveaux ; revenir au décollage est déjà une mort : on recommence.
- Écarté : la carte finie de la taille d'un ou deux écrans ; « pas de mort » comme règle générale.
- À suivre : → TODO.md (galaxies, catalogue d'objectifs, fiche de fin de niveau, mort selon le niveau)

## 2026-12-07 — Bornes de vitesse abandonnées (gacarrere)

- Décision (gacarrere) : on abandonne les bornes de vitesse, « ça sert à rien ». Le code testé reste consultable
  au commit 82670d4 ; la piste est retirée de la TODO.

## 2026-12-07 — Décollage plus fort (gacarrere + Claude)

- Fait : force max du décollage 500 → 800 px/s hors attraction (le lancer part à √(800² + 427²) ≈ 907 px/s).
  Sensibilité du geste 2,5 → 4 px/s par px tiré, pour que le plein pot demande le même geste (200 px à
  l'échelle du monde, environ 90 px sur téléphone). L'élastique dessiné garde la longueur du geste.
- Décision : à fond, 500 px/s ne donnait pas assez de vitesse dès le lancer (retour de gacarrere). 800 validé
  en jouant : « loin d'être abusé et beaucoup plus agréable ».
- À suivre : → TODO.md

## 2026-12-07 — Décollage à l'élastique (gacarrere + Claude)

- Fait : au départ (et après « Retour »), le joueur est posé sur la planète de départ, immobile. On tire vers
  l'arrière, n'importe où sur l'écran, et on relâche : la direction et la longueur du geste donnent la
  direction et la force, avec l'élastique et la trajectoire prédite affichés pendant la visée. Au clavier : ←/→
  pour viser (5°), ↑/↓ pour la force (25 px/s), Espace pour partir. Moins de 20 px/s : lancer annulé.
  Données : tout dans le navigateur ; `m.decollage` et `m.force` dans l'état du monde (physique.js : `poser`,
  `viser`, `decoller`), le geste dans main.js, l'élastique dans rendu.js. `revenir` et `m.depart` supprimés.
- Décision : la force (au plus 500 px/s) est la vitesse qu'on a une fois sorti de l'attraction, pas la vitesse
  au lancer. Depuis la surface, il faut 427 px/s pour s'arracher à la planète : avec 500 px/s au lancer, on
  serait sorti à 295 au mieux, et retombé sous 427. Le joueur part donc à √(force² + 427²) et ralentit en
  grimpant. Seulement au départ : en cours de partie, il remplacerait l'accroche.
- Pourquoi : mesure sur 12 mondes, un joueur qui lâche au hasard reste vers 220 px/s pendant 12 sauts ; un
  joueur qui vise au mieux met 8 sauts pour passer de 250 à 370 px/s. Le premier saut ne dépendait pas du
  joueur (toujours 221 px/s en sortie).
- Question ouverte : la force max et la sensibilité du geste, à régler en jouant.
- À suivre : → TODO.md

## 2026-12-07 — Bornes retirées, le départ devient le sujet (gacarrere + Claude)

- Fait : retour au code d'avant les bornes de vitesse (commits 3f0bcfd et 82670d4 annulés) : plus de bornes,
  plus de curseurs, clé des réglages revenue à `orbite-bac-cfg5`. Le tag `v1` local pointe sur 82670d4.
- Décision : le vrai problème est le départ : on y peine longtemps à prendre de la vitesse. Les bornes
  attendront qu'il soit retravaillé.
- À suivre : → TODO.md

## 2026-12-07 — V1 fonctionnelle, bornes élargies (gacarrere + Claude)

- Fait : bornes de vitesse élargies à 80 et 1 500 px/s (11 s et 0,6 s pour traverser l'écran) : elles ne
  servent plus qu'à couper les extrêmes. Clé des réglages passée à `orbite-bac-cfg6` : sans ça, les navigateurs
  déjà passés gardaient 150/650 enregistrés ; les autres réglages repartent aussi des défauts.
- Mesures (banc) : joueur au hasard quasi inchangé (en vol, médiane 229, max 640) ; chercheur de vitesse, max
  5 204 → 1 500 ; cibles 12/12, médiane 2 sauts ; fenêtre de lâcher médiane revenue à 680 ms.
- Décision : cette version est marquée V1 (tag git `v1`) : le bac à sable porté, jouable en ligne, avec bornes.
  Ce n'est pas encore le « Fini quand » du pitch (jouer 10 minutes) : pas de niveaux ni de boucle de jeu.
- À suivre : → TODO.md

## 2026-12-07 — Bornes de vitesse (gacarrere + Claude)

- Fait : la vitesse du joueur reste entre 150 et 650 px/s (6 s et 1,4 s pour traverser l'écran). En vol libre,
  après chaque pas, la norme de la vitesse est ramenée dans les bornes, la direction est gardée (physique.js,
  `borner`). Accroché, la vitesse voulue le long de l'ovale est bornée (orbite.js, `vLissee`) : l'ovale ne change
  pas, seule la cadence. Kepler pur (loin = 1) reste calculé exactement tant que les bornes ne mordent pas
  (`o.exact`), sinon il passe par le même RK4 que le ralentissement au loin. Deux curseurs dans Réglages
  (minimale 0–400, maximale 300–2 000 px/s) ; les réglages vivent dans le navigateur (localStorage
  `orbite-bac-cfg5`), rien côté serveur, rien vers l'extérieur.
- Mesures (banc) : chercheur de vitesse, 95e centile en vol 869 → 576 px/s, max 5 204 → 650 ; cibles toujours
  12/12, médiane 2 sauts ; fenêtre de lâcher médiane 680 → 560 ms. Les modes « vitesse », gravité et corde
  sortent souvent à 150 : leur sortie naturelle était à 60–120 px/s.
- Décision : bornes appliquées partout faute d'avoir tranché ; les tests de cohérence tournent sans bornes
  (lois pures), un test dédié vérifie les bornes.
- Question ouverte : bornes seulement accroché (gravité pure en vol) ou partout ; valeurs à ajuster en jouant.
- À suivre : → TODO.md

## 2026-12-07 — Mise en ligne (gacarrere + Claude)

- Fait : gacarrere a renommé le dépôt `Orbite` → `orbite` et l'a rendu public (les secrets VPS de l'organisation
  arrivent alors au workflow). Push de `f713082` sur `main` : tests verts, deux instances `orbite@8040` et
  `orbite@8041` démarrées, DNS et `https://orbite.ebgn.fr/healthz` vérifiés depuis Internet par le workflow. Le
  site est non indexé (`public = false`). Ce qui est en ligne : le bac à sable, identique à `95cfb27`.
- Non vérifié par Claude : le proxy de la session bloque `orbite.ebgn.fr`, donc ni capture ni essai sur le site en
  ligne ; seulement le contrôle du workflow.


## 2026-12-07 — Banc de ressenti porté (Claude)

- Fait : `uv run banc` ouvre la page dans Chromium et exécute `tests/banc.js` sur les vrais modules du jeu
  (rien d'écrit, rien d'envoyé ; résultat affiché dans le terminal, code de sortie 1 si une vérification échoue) :
  ```
  uv run banc → serveur local → Chromium → import des 4 modules de physique → tests/banc.js → texte
  ```
  Parties reprises du banc d'orbit-hopper : ressenti (plongée), planètes atteignables, capture, joueur idéal et
  fenêtre de lâcher. Partie ajoutée : distribution des vitesses (joueur au hasard, chercheur de vitesse).
  Durée : 38 s (le banc d'origine prenait ~4 min sous Node).
- Vérifié : sur l'état de référence, les chiffres du rapport sont retrouvés (joueur idéal 12/12, médiane 2 sauts,
  max 4 ; fenêtre de lâcher médiane 680 ms ; 10 planètes atteignables en un saut ; 188 → 298 → 221 px/s ;
  point le plus éloigné médiane 9,7 rayons). Écart volontaire : le joueur idéal remet aussi à jour les planètes
  actives quand il revient en arrière.
- Décision : le banc n'est pas dans `uv run check` (40 s à chaque push) ; il se lance avant et après chaque
  changement de physique.
- À suivre : bornes de vitesse → TODO.md


## 2026-12-07 — Ouverture de la réflexion sur le concept (gacarrere + Claude)

- Décision (gacarrere) : pas de documentation hors du template, pour ne pas se perdre. CONCEPTION.md et
  HISTORIQUE.md, créés plus tôt dans la journée, sont retirés : les pistes et leurs options sont dans TODO.md, les
  décisions ici, et le rapport d'orbit-hopper se lit sur son dépôt.
- Fait : réflexion sur le concept, à partir des quatre points de gacarrere (niveaux à objectif, dopamine, charte
  graphique, bornes de vitesse) et de sept points ajoutés ; les options sont dans TODO.md, « Pistes de conception ». Mesure jointe, faite hors du dépôt avec les modules du jeu :
  joueur au hasard, vitesse en vol de 130 à 383 px/s (5ᵉ–95ᵉ centile), 106 px/s au plus lent accroché ; un
  joueur qui cherche la vitesse monte à 5 204 px/s en 15 sauts.
- Décision (gacarrere) : pas de salve de questions. Les choix à faire deviennent des pistes dans TODO.md ; on
  discute d'abord des pistes à ajouter, puis on en approfondit une à la fois.
- Décision (gacarrere) : pistes ajoutées — menaces comme types de niveaux (tenir une minute face à l'onde, X sauts
  sur une carte à trous noirs), variété des planètes, son, contrôle au clavier. Niveau du jour écarté (« ça vaut
  pas le coup »), alors qu'il avait été validé le 1er décembre.
- Décision (gacarrere) : la mécanique de vitesse est figée ; seule reste prévue la piste des bornes de vitesse.
  Genre principal : puzzle de précision (« golf orbital », niveaux courts à rejouer), avec la recherche de vitesse
  comme ingrédient des niveaux, pas comme genre à part. Les bornes de vitesse sont maintenues.
- Décision (gacarrere) : la mécanique est très difficile, donc les niveaux ne doivent pas demander trop de
  précision ; finir un niveau doit rester accessible.

## 2026-12-07 — Portage du bac à sable de gravité (Claude)

- Fait : la page d'accueil est le bac à sable d'orbit-hopper, version `95cfb27` (4 déc., monde sans bord sans
  grille). Les 586 lignes de `prototypes/bac-a-sable.html` deviennent des modules JS natifs dans
  `app/static/js/orbite/` :
  ```
  gravite.js   loi 1/r² à portée 5→9 rayons, masses, potentiel        ┐
  monde.js     monde par zones de 1 000 px, planète cible              │ physique, recopiée
  orbite.js    orbite imposée (Kepler), ralentissement au loin         │ ligne pour ligne
  physique.js  pas de 1/480 s (Verlet), appuyer / lâcher, contacts     ┘
  rendu.js     dessin canvas          main.js  entrées, Réglages, boucle
  ```
  Aucune donnée côté serveur ; les réglages restent dans le navigateur (`localStorage`, clé `orbite-bac-cfg5`,
  la même que le prototype). Vérifié dans Chromium : tenir 0,5 s depuis le départ donne 188 → 298 px/s, 221 une
  fois sorti, les chiffres du rapport.
- Décision : la physique est recopiée sans retouche (seuls les `export` et `import` changent), pour que le
  ressenti soit exactement celui de `95cfb27`. Le menu Réglages (orbite / gravité ×k / corde, curseurs) est gardé :
  c'est un bac à sable. Deux retouches d'interface : les `style=` du gabarit deviennent des classes (CSP), et
  Espace sur un bouton du menu ne déclenche plus une prise.
- Décision : la partie « Cohérence » du banc (`bac-a-sable-banc.mjs`) devient `tests/test_navigateur_jeu.py`
  (13 tests, 6 s, mêmes seuils), lancé par `uv run check`. Les parties « Ressenti » et « Cible » (joueur idéal,
  ~4 min) ne sont pas portées → TODO.md.
- Erreur corrigée : le premier portage du jour partait de `main` d'orbit-hopper, l'ancien jeu « Orbit Hopper »
  (montée verticale), sans regarder les branches. Il est remplacé ; son entrée est retirée de ce journal.
- Décision : le rapport d'orbit-hopper se lit sur son dépôt, au commit de la passation :
  https://github.com/gacarrere/orbit-hopper/blob/1d2c03f/collaboration.md
  (« le rapport » plus bas). Les règles de travail qui en sortent valent ici :
  - toute modification de la physique se compare à la version de référence, un seul réglage à la fois ;
  - mesurer ce que le joueur ressent (vitesse gagnée, à l'écran), pas seulement « jamais bloqué » ;
  - ne rien montrer sans l'avoir passé au banc, mais le banc ne remplace pas l'essai en jouant ;
  - garder la portée limitée de la gravité (planètes fixes + portée infinie = orbites instables).
- Décision (gacarrere) : gacarrere porte le projet cette semaine, l'autre personne fait la revue la semaine
  suivante. Site en ligne mais non indexé (`public = false`) tant que c'est un bac à sable. La semaine est
  consacrée à la conception de l'expérience de jeu, à partir de cette base.
- Décision (gacarrere) : le gel du 3 décembre est levé. Chantiers de la semaine : finir la gravité, boucle de jeu
  (objectif, défaite ou pression, durée), score et récompense, sensations, plan de design. Méthode du 2 décembre :
  pour chaque chantier, un document court (règles, chiffres visés, mesures) tranché par gacarrere, puis le code
  et la mesure. Le menu Réglages garde les variantes écartées (gravité ×k, corde…) jusqu'à ce que la gravité soit
  fixée. Couleurs du prototype gardées en attendant le plan de design de la semaine (CLAUDE.md déconseille le
  fond noir + couleur acide).
- Pas encore en ligne : `main` est à jour, les tests passent en CI, mais le déploiement échoue (secrets absents,
  dépôt privé ; nom du dépôt avec majuscule). gacarrere s'en occupe côté GitHub → TODO.md, Bugs.
- Relu la passation d'orbit-hopper (`1d2c03f`, 7 déc. 9 h 29, rapport seul ; bac à sable et banc identiques à
  `95cfb27`, donc le portage reste exact). Ce qu'elle apporte :
  - verdict sur l'état actuel : « carrément jouable » ;
  - quatre questions ouvertes sur la gravité, à traiter une par une → TODO.md ;
  - son plan « porter en TypeScript, remplacer l'ancien jeu sur GitHub Pages » est remplacé par ce dépôt ;
  - elle note que le score est « peut-être hors sujet pour toujours ». Aujourd'hui, gacarrere l'a remis dans les
    chantiers de la semaine : c'est la décision la plus récente.
- Question ouverte : public du pitch.
- À suivre : → TODO.md

## 2026-12-07 — Création

- Projet `orbite` initialisé depuis friponetgalopin/boilerplate v1.5.2, domaine `orbite.ebgn.fr`.

## 2026-12-04 — Monde sans bord, sans grille (gacarrere + Claude, dans orbit-hopper)

- Fait : planète cible à 1 000–1 600 px avec flèche hors écran ; réglage « ralentissement au loin » (50 % par
  défaut) ; monde sans bord généré par zones, d'abord en grille (`eb76569`, refusé : « t'as abusé »), puis sans
  grille (`95cfb27`). Banc 23/23.
- Décision : la longueur des orbites lointaines vient de leur taille, pas du ralentissement ; plafonner la durée
  du tour a été refusé.
- Détail et mesures : le rapport, §8 bis, fin.

## 2026-12-03 — Repartir d'une gravité cohérente (gacarrere + Claude, dans orbit-hopper)

- Fait : bac à sable (`prototypes/bac-a-sable.html`) et son banc ; essais gravité ×k, corde, orbite imposée,
  treuil, monde dense.
- Décision : on arrête d'empiler des règles ; objectif unique, une gravité cohérente (chaque changement de vitesse
  s'explique par une seule loi) et jouable. Rien au-delà de la gravité pour l'instant.
- Décision : version de référence `c0cce96` (« super, j'aime beaucoup beaucoup ») : orbite imposée en mode
  distance, attraction ×2,5, accroche à 20 rayons, s'accrocher ne ralentit jamais, monde de 28 planètes. Écartés :
  monde dense, corde à toute distance, treuil (« ont fait régresser »).
- Détail et mesures : le rapport, §8 bis.

## 2026-12-02 — Étude mesurée de la gravité, v1 puis v2 « Fronde » (gacarrere + Claude, dans orbit-hopper)

- Fait : modèle physique partagé, banc d'invariants, joueur automatique (erreur ±80 ms) ; document de conception ;
  v1 jouable (« injouable ») puis v2 « Fronde ».
- Décision : intégration Verlet, portée de gravité limitée, masses à densité constante (orbite à 3 rayons = 3 s).
  Le verdict sur la v2 n'a jamais été donné : le 3 décembre a repris autrement.
- Détail et mesures : le rapport, §5 à §8.

## 2026-12-01 — Dépôt, revue des idées, prototypes v1 à v5 (gacarrere + Claude, dans orbit-hopper)

- Fait : jeu « Orbit Hopper » (TypeScript, Vite, GitHub Pages) ; revue des propositions ; concept « Orbite » :
  espace ouvert, planètes fixes, vraie gravité, tenir pour s'accrocher.
- Décision : pas de carburant ; la précision est récompensée par la gravité elle-même, pas par un bonus abstrait.
  Le geste à garder : plonger près d'une planète pour accélérer puis lâcher.
- Détail : le rapport, §2 à §5.

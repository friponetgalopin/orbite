# NIVEAUX — concevoir et documenter une galaxie

Ce qu'on a appris en faisant les galaxies 1 à 5 (décidé avec gacarrere, du 8 au 13 déc.). À lire avant de proposer
une galaxie ou un niveau. Les règles courtes sont reprises dans CLAUDE.md.

## Le rôle de chaque galaxie

- La galaxie 1, le berceau, est la seule qui apprend : décoller, s'accrocher, lâcher, anneaux, cible, cercle
  de photo, escales, dérive au bord. Ses niveaux peuvent présenter une seule chose à la fois.
- Ensuite on joue, on n'apprend plus. Une galaxie apporte **une seule nouveauté**, présentée par son premier
  niveau au plus. Calendrier : G2 les trous noirs, G3 les astéroïdes (et les planètes friables qui éclatent en
  astéroïdes : un seul phénomène), G4 les comètes, G5 les trous de ver en corne, puis une par galaxie (poursuite,
  porte de vitesse… : TODO.md).
- Une nouveauté change ce qu'on fait sur le chemin (dévier, frôler, rebondir, se fermer une route), pas un
  nouveau mode de jeu par niveau (collecte, course, golf… ont été écartés).
- Une galaxie a sa carte fixe (graine, rayon), partagée par tous ses niveaux, pour que le joueur la connaisse ;
  et son identité visuelle (thème de `niveaux.js`), choisie avec l'autre agent, à partir des planches validées de
  [docs/galaxies/](docs/galaxies/README.md).

## Les règles d'un niveau

1. Il combine ce qui est déjà connu ; aucun niveau n'apporte sa propre mécanique ou sa propre règle
   (« moteur bridé » écarté pour ça).
2. Plusieurs routes possibles, pas une solution unique à trouver.
3. Le danger de la galaxie est sur le chemin, pas à côté.
4. Un seul type d'objectif par niveau, mais plusieurs fois : 2 ou 3 cibles, 2 ou 3 photos, 2 ou 3 anneaux, dans
   l'ordre qu'on veut (gacarrere, 10 déc. : le niveau reste cohérent). Jusqu'à 3 minutes quand on le réussit.
   Plus de niveaux « s'accrocher à x planètes » hors du berceau : trop faciles.
5. Pas réussi d'un seul lancer pour la plupart des essais (le berceau excepté) ; « Demi-tour » est le modèle :
   la cible est là où le décollage ne mène pas.
6. Le décollage part toujours du haut de la planète de départ ; viser vers le bas, c'est rebondir dessus
   (voulu). En tenir compte en plaçant les cibles.
7. Placer les objectifs (gacarrere, 10 déc. : « ça règle 80 % du problème ») : loin l'un de l'autre (2 000 px et
   plus), un obstacle entre eux (trou noir, amas, ligne de comète) ; le premier souvent sous le départ, pour forcer
   un virage ; des anneaux à des bouts différents de la carte, jamais côte à côte. On peut ajouter un obstacle à la
   carte pour en séparer deux. Seuls les deux ou trois niveaux d'ouverture d'une galaxie restent faciles.
8. Pas de nombre fixe de niveaux (de 7 pour la Carrière à 15 pour le Dédale) ; les galaxies grandissent à mesure
   qu'on avance (carte plus grande, cibles plus loin). Du plus ouvert au plus exigeant ; le dernier fait la synthèse.

## Les textes

- **Consigne** (`but`) : une ligne de journal de bord, à la 1re personne du pluriel, qui dit seulement quoi
  atteindre : « Cap sur les planètes entourées. », « Franchissons les deux anneaux. », « Photographions les
  planètes entourées : moins de 20 000 km. »
- Rien de méta : ni direction (« à l'ouest »), ni mode d'emploi (« on y rebondit »), ni indice de route
  (« elle est dessous, tu pars du haut »), ni la forme du niveau (« en deux étapes » : jamais, gacarrere, 10 déc.).
  Un niveau à étapes donne la consigne de sa première étape. Ce qui sert à nous va en commentaire dans le code.
- Le **nom** du niveau (Le Mur, La passerelle…) est montré au joueur avec celui de la galaxie (« La Carrière :
  Le Mur ») : jamais « Galaxie 3 : niveau 2 ». Distances en km, jamais en UA.
- La fiche de départ tient en deux lignes ; la fiche de fin donne les étoiles ; le barème reste replié (« Barème des étoiles »).
  Peu de texte, ton de carnet, un peu d'humour permis dans les échecs (« Les trous noirs aspirent… on perd du
  temps. »).

## Les étoiles

- Un critère qui colle à ce que demande le niveau (`n.etoiles = [critère, seuil 3★, seuil 2★]`, `niveau.js`
  `CRITERES`) : `temps` (vol), `sauts`, `precision` (photo : distance au centre), `centre` (passer au centre
  des anneaux), `frole` (au plus près d'un trou noir), `vitesse` (pointe).
- Seuils calés sur la simulation : 3★ vers les 10 % meilleures réussites, 2★ vers la médiane. Les 3★ doivent
  avoir été obtenues au moins une fois en simulation.
- Les seuils se recalent d'après les retours de partie de gacarrere.

## Vérifier

- Un joueur simulé par niveau, plusieurs essais : faisable (au moins une réussite), pas d'un seul lancer (tir direct
  mesuré à part : décollage puis accroche à la cible seulement, moins de 1 % des tirs hors niveaux d'ouverture), et
  3★ obtenues au moins une fois. Noter les résultats dans COLLABORATION.md.
- `uv run banc` (joueur au hasard, 25 s, 150 essais) suffit pour le berceau. À partir de la galaxie 2, les objectifs
  sont trop loin pour lui (0 % de réussite) : on passe par un joueur qui vise (à chaque saut, il essaie plusieurs
  instants de lâcher et garde le meilleur ; 10 déc.) ou le « joueur malin » du Dédale (13 déc.). Ces deux joueurs
  ne sont pas dans le dépôt (TODO.md, Améliorations).
- Un niveau qu'aucun joueur ne réussit : déplacer des éléments de la carte, ou le prouver autrement avant de publier.
- `uv run check` vérifie la carte : chaque niveau dans sa galaxie, anneaux hors des planètes et des horizons.
- Toute modification de la physique (réglages de `gravite.js`) oblige à refaire la vérification et les seuils.
- Un élément visuel nouveau (explosion, porte…) : une capture montrée à gacarrere avant de le coder.

## Documenter

- **Avant de coder** : proposer à gacarrere la liste des niveaux (nom interne, consigne exacte, ce qui se joue,
  critère d'étoiles). Coder seulement après son accord.
- **Dans `niveaux.js`** : un commentaire d'une ligne par niveau, pour nous (la route attendue, le piège).
- **Identifiants** : un nouveau contenu prend un nouvel `id` (g2-7, g2-8…) ; les étoiles sont stockées par id
  dans `localStorage`, réutiliser un id affiche d'anciennes étoiles sur un autre niveau.
- **Dans COLLABORATION.md** : une entrée par galaxie faite ou refaite, avec les niveaux, ce qui a été ajouté à
  la carte (trous, amas, friables) et les résultats du banc.
- **Dans TODO.md** : chaque idée écartée ou reportée.

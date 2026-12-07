# CONCEPTION — réflexion sur le concept (ouverte le 7 décembre 2026)

Document de travail de la semaine. Méthode : chaque partie propose, gacarrere tranche, puis on code et on mesure.
Une décision prise ici part dans COLLABORATION.md ; ce fichier garde les options et leurs raisons.

## 0. Ce qui est déjà acquis (à ne pas rouvrir sans raison)

Tiré de HISTORIQUE.md :

- Le geste : tenir = orbite imposée qui passe par sa position (ronde ou ovale selon l'arrivée), lâcher = repartir
  avec sa vitesse. État actuel jugé « carrément jouable ».
- Le plaisir de base : plonger près d'une planète pour accélérer, puis lâcher au bon moment.
- Pas de carburant. La précision se récompense par la gravité elle-même, pas par un bonus abstrait (1er déc.).
- Des vraies trajectoires, prévisibles : la ligne pointillée montre où l'on va.
- Cohérence (3 déc.) : chaque changement de vitesse s'explique par une seule loi que le joueur peut prédire. Ce
  qui avait cassé la v2 : fronde, laisse, plafond à 1 100 px/s, ralenti, empilés.
- Méthode : un seul changement à la fois, comparé à l'état précédent ; mesurer le ressenti (vitesse gagnée,
  vitesse à l'écran), pas seulement « jamais bloqué ».
- Verdicts de la revue du 1er déc. : oui aux particules, au combo, au niveau du jour (écarté le 7 déc. : « ça vaut pas le coup »), à la vibration, à la pause ;
  non à la graine dans l'URL.

Décidé le 7 décembre (COLLABORATION.md) :

- Genre principal : puzzle de précision en niveaux courts (« golf orbital »), la recherche de vitesse comme
  ingrédient des niveaux.
- La mécanique de vitesse est figée ; seul changement prévu : les bornes de vitesse (§2).
- La mécanique est très difficile : un niveau se réussit facilement, la précision ne sert qu'à la note, et la
  jouabilité de chaque niveau se mesure au banc (fenêtre de lâcher).
- Les menaces (onde, trous noirs) sont des types de niveaux parmi d'autres. Le niveau du jour est écarté.

## 1. Des niveaux, chacun avec un objectif précis (ta proposition)

### Ce que ça change

Aujourd'hui, le monde est infini, et une cible s'allume, puis la suivante. Avec des niveaux, chaque partie devient
un problème posé : un arrangement de planètes choisi, un départ, un objectif, une fin. Ça donne ce qui manque le
plus au bac à sable : une raison de viser et un moment de réussite. Le code est déjà prêt pour ça :
`creerMonde(seed, cfg, planetes)` accepte une liste de planètes fixe (c'est ce qu'utilisent les tests).

Un niveau serait un petit fichier de données : planètes (position, rayon), départ, objectif, et ce qui le note.
Il n'y a rien à stocker côté serveur ; la progression reste dans le navigateur.

### Types d'objectifs

Tous passent par la gravité, aucun par un bonus abstrait :

| Objectif | Ce qu'il fait travailler | Dès quand |
|---|---|---|
| Atteindre une planète | viser, enchaîner (la cible actuelle) | niveau 1 |
| L'atteindre en N sauts au plus | plonger pour gagner de la vitesse, viser loin | tôt |
| Passer par des anneaux | lire la trajectoire, lâcher au bon moment | tôt |
| Ramasser des étoiles posées sur des trajectoires | trajectoires précises ; chaque étoile vérifiée atteignable au banc | milieu |
| Arriver vite (« franchir la porte à plus de 400 px/s ») | la plongée, la vitesse gagnée | milieu |
| Se poser doucement sur une planète lointaine | freiner : s'accrocher près, lâcher loin | milieu |
| Distancer une menace (onde de supernova) | aller vite tout en restant précis | tard |
| Contourner un trou noir (mortel, vraies trajectoires) | anticiper la courbure | tard |

### Ce qu'il faut décider

- **Faits main ou générés ?** Je recommande faits main : un niveau enseigne une chose, et on en a besoin de peu
  (voir la durée ci-dessous). Générés, on garde le monde sans bord comme « mode libre ».
- **Échec.** Aujourd'hui on ne meurt pas. Je propose de ne pas mourir non plus dans un niveau, mais d'avoir des
  bords. Sortir de la zone du niveau, ou dériver 3 s sans pouvoir s'accrocher, relance le niveau en moins d'une
  demi-seconde : l'échec se mesure en essais, pas en vies. Les vies et la défaite ne viendraient qu'avec les
  menaces (onde, trou noir).
- **Notation.** Une à trois étoiles par niveau, selon les sauts ou le temps ? C'est une mesure du savoir-faire,
  pas un bonus, mais ça frôle le « bonus abstrait » refusé le 1er décembre : à trancher.
- **Durée et critère « jouer 10 minutes ».** Avec des niveaux de 20 à 60 s, essais compris, 10 minutes font 10 à
  15 niveaux. Réaliste pour la semaine : un format de niveau, 3 à 4 types d'objectifs, une dizaine de niveaux.
- **Progression.** Niveaux débloqués un par un, ou tous ouverts (c'est un prototype de revue) ?

## 2. Une vitesse ni au ralenti ni hallucinante (ta proposition)

### Ce que mesure le bac à sable actuel

J'ai simulé deux joueurs sur les mondes générés, avec les réglages par défaut. Le premier lâche à un instant au
hasard (20 mondes, 25 sauts). Le second, un « chercheur de vitesse », essaie 20 instants à chaque saut et garde le
plus rapide (6 mondes, 15 sauts). Vitesses en px/s, du 5ᵉ au 95ᵉ centile :

| | Accroché | Au lâcher | En vol | Maximum |
|---|---|---|---|---|
| Joueur au hasard | 106 – 388 | 129 – 478 | 130 – 383 | 956 |
| Chercheur de vitesse | 193 – 865 | 221 – 3 252 | 221 – 869 | 5 204 |

Pour se représenter ces chiffres à l'écran : le plus petit côté montre 900 px du monde, donc traverser l'écran
prend 900 / v secondes. À 106 px/s, il faut 8,5 s ; à 188 px/s (le départ), 4,8 s ; à 600 px/s, 1,5 s ; à
5 000 px/s, 0,18 s.

Il y a deux problèmes réels :

- **En haut, rien n'arrête l'emballement.** Comme s'accrocher ne ralentit jamais et que les gains se
  multiplient d'un saut à l'autre (×1,47 dans l'exemple du rapport), un joueur qui cherche la vitesse
  atteint 5 000 px/s en une quinzaine de sauts.
- **En bas, c'est au point lointain des ovales.** On y descend autour de 100 px/s, même avec le « ralentissement
  au loin » à 50 %. C'est la question ouverte n° 2 de la passation (orbites longues).

### Trois façons de borner

| | Règle | Cohérence | Risque |
|---|---|---|---|
| A (recommandée) | L'orbite tenue tourne toujours entre v_min et v_max ; le vol libre reste de la gravité pure | une seule loi, dite au joueur : « tenir te met sur une orbite entre 150 et 650 px/s » | en vol, la sortie du puits peut encore faire descendre un peu sous v_min |
| B | Un frottement doux au-dessus de v_max, partout (milieu interplanétaire) | une loi physique unique | grignote la récompense en permanence (leçon 2 du rapport) |
| C | Un plafond dur | aucune : c'est le plafond de la v2, jugé incohérent | — |

A est le plus petit changement : l'orbite imposée choisit déjà sa vitesse à l'appui (« ne ralentit jamais »). Il
suffit de la borner aussi par en haut, et de borner la vitesse le long de l'ovale par en bas. D'après la mesure,
c'est pendant la prise que la vitesse s'emballe : en vol, le joueur au hasard ne dépasse jamais 700 px/s.

Valeurs de départ proposées :

- **v_min = 150 px/s**, soit 6 s pour traverser l'écran : lent, mais on avance.
- **v_max = 650 px/s**, soit 1,4 s : 3,5 fois la vitesse de départ, assez pour que la plongée se sente.

Les deux seraient des curseurs du menu Réglages, à régler en jouant. Avant de toucher à la physique, il faut
porter le banc de ressenti (TODO) pour comparer avant et après.

Une piste liée : la vitesse donne le rythme, mais le joueur doit aussi comprendre pourquoi il va vite ou lentement
(question ouverte n° 1 : la vitesse ressentie comme aléatoire). Un repère du point proche de l'orbite, et le gain
affiché au lâcher, servent à la fois la lisibilité et la dopamine (partie 3).

## 3. Plus de dopamine (ta proposition)

Principe : chaque effet répond à un événement physique réel, et sa force suit sa valeur. Un bon lâcher brille plus
qu'un lâcher moyen. C'est ce qui garde la cohérence : le spectacle dit la vérité sur ce qui vient de se passer.

| Événement | Effet proposé | Force selon |
|---|---|---|
| Accroche | anneau qui se propage depuis la planète, la planète s'allume | vitesse d'arrivée |
| Passage au point proche, accroché | la traînée s'étire et se colore, léger souffle sonore | vitesse au point proche |
| Lâcher | éclair sur le vaisseau, chiffre « +120 px/s » ou « −40 » qui s'envole | gain de vitesse |
| Frôlement d'une surface en vol | gerbe d'étincelles, petite vibration | proximité |
| Étoile ramassée | éclat, note de musique qui monte à chaque étoile du niveau | rang dans le niveau |
| Objectif atteint | ralenti d'une demi-seconde, explosion de particules aux couleurs de la planète, trajet du niveau redessiné | notation |
| Enchaînement (combo) | les effets montent d'un cran à chaque planète sans revenir en arrière | longueur du combo |
| Échec | effet bref et sec, relance immédiate | — |

Les supports :

- **Son** : Web Audio, généré, sans fichiers à charger. Hauteur liée à la vitesse ; une gamme pour les étoiles.
- **Vibration** : `navigator.vibrate` marche sur Android. Safari sur iPhone ne la propose pas, à revérifier.
- **Ce qu'on ne fait pas** : de secousse d'écran permanente. Tout se coupe avec « mouvement réduit », et on vise
  60 images par seconde sur un téléphone moyen (non mesuré aujourd'hui).

À trancher : jusqu'où on pousse. Ton mot du 1er décembre était « des doses assez abusées : étincelles,
paillettes, couleurs ». Je propose de commencer par trois moments, le lâcher, l'accroche et l'objectif, de juger,
puis d'élargir.

## 4. La charte graphique (ta proposition)

Le prototype est presque noir, avec un vert acide pour l'interface. CLAUDE.md déconseille précisément ce duo : il
ressemble à tout ce qu'on génère pour « un jeu spatial ». Trois directions, chacune partant de l'univers du jeu
(trajectoires, mécanique céleste) :

**A. Affiche d'exploration (recommandée).** L'esthétique des affiches rétro-futuristes de voyage spatial : aplats,
ombres dures, couleurs chaudes et saturées sur un ciel violet profond. Les planètes deviennent des disques
bicolores à l'ombre tranchée, pas des dégradés. C'est la direction qui porte le mieux la dopamine : les
explosions de couleur y sont naturelles.

| Rôle | Couleur |
|---|---|
| ciel | `#1c1238` |
| ciel lointain | `#2e1d55` |
| texte, trajectoires | `#fff1d6` |
| accent joueur | `#ff7a3d` |
| cible, réussite | `#2ec4b6` |
| danger | `#ff4f8b` |

Polices : une grotesque large pour les titres et les chiffres (Bricolage Grotesque ou Space Grotesk, libres) et
Inter pour le texte.

**B. Carnet de mécanique céleste.** Fond clair, couleur de papier calque bleuté (`#e8eef4`). Trajectoires à
l'encre (`#1d3557`), planètes en aplats sobres, rouge signal (`#e63946`) pour la cible. Les chiffres sont en
police à chasse fixe (IBM Plex Mono). Le résultat est très lisible et rare pour un jeu spatial. En revanche, la
dopamine est plus difficile à faire exister sur du papier, et le jeu sera moins « espace ».

**C. Instruments de bord.** On garde le fond sombre, avec des instruments fins, un seul accent ambre (`#ffb000`)
et du cyan pour les trajectoires. C'est la direction la plus proche de l'existant et la moins risquée, mais aussi
la plus banale.

Dans toutes les directions :

- Le vaisseau et sa trajectoire sont toujours l'élément le plus contrasté.
- Une couleur porte une information (tenue, cible, danger), jamais une décoration.
- L'interface hors jeu (menu des niveaux, fin de niveau) suit la même charte.

À trancher : la direction. Ensuite, je fais le plan complet (couleurs, échelle de texte, croquis des écrans
« niveaux » et « fin de niveau ») et un écran de référence en capture.

## 5. Points que j'ajoute

1. **Apprendre en jouant.** Les 3 ou 4 premiers niveaux enseignent une chose chacun, sans texte : tenir,
   lâcher, plonger pour accélérer, la différence entre une orbite ronde et une ovale. C'est là que la notion de
   niveaux paie le plus.
2. **Lisibilité du bon moment.** C'est la question ouverte n° 1 de la passation : rien n'indique quand lâcher
   pour gagner. Proposition : un repère du point proche sur l'orbite tenue, et la ligne pointillée qui change de
   couleur selon le gain qu'aurait le lâcher (« jauge d'élan », idée du document du 2 décembre).
3. **Caméra.** L'échelle est fixe aujourd'hui, pour que la vitesse à l'écran soit la vraie : c'est une leçon du
   rapport. Avec des niveaux, il faudra voir la cible : faut-il un aperçu du niveau au départ (dézoom puis retour)
   ou une flèche comme aujourd'hui ?
4. **Relance instantanée.** Un bouton et une touche, moins d'une demi-seconde. Dans un jeu à essais, c'est ce qui
   fait « encore une ».
5. **Écrans hors jeu.** La liste des niveaux, la fin de niveau (notation, « niveau suivant », « rejouer »), une
   pause. Le menu Réglages reste, mais réservé à la conception (caché derrière un bouton discret).
6. **Que devient le monde sans bord ?** Mode libre, ou on l'abandonne ?
7. **Téléphone.** On joue en portrait, d'une main. La trajectoire prédite recalcule 768 pas de physique à chaque
   image : il faut le mesurer sur un vrai téléphone avant d'ajouter des particules.

## 6. Pistes à discuter

Les choix de ce document sont rangés en pistes dans TODO.md (« Pistes de conception »). On décide ensemble
lesquelles approfondir, une à la fois.

## 7. Ordre de travail proposé pour la semaine

1. Porter le banc de ressenti (mesurer avant de changer la physique).
2. Bornes de vitesse (un seul changement, mesuré, puis tu joues).
3. Format de niveau, relance, écran de fin, et 3 premiers niveaux.
4. Plan de la charte, puis tokens et rendu.
5. Dopamine : lâcher, accroche et objectif d'abord.
6. Niveaux 4 à 12, avec les nouveaux types d'objectifs ; essai de 10 minutes.

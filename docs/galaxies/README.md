# Thèmes des galaxies : les planches validées

Planches dessinées avec le code de dessin du jeu (trait à la plume, `plume.js` et `atlas.js`) et validées par
gacarrere le 8 déc. Ce sont des maquettes : les galaxies I à IV et VI (le Dédale, galaxie 5) sont dans le jeu.

- [themes-1-3.png](themes-1-3.png) : I à III, en jeu.
- [themes-4-8.png](themes-4-8.png) : IV à VIII ; IV et VI en jeu, les autres à faire.
- [remarquables-1-3.png](remarquables-1-3.png) : les planètes remarquables des galaxies I à III (l'Œil, la Naine aux
  anneaux, la Couronnée, la Sentinelle, la Vigie, la Taillée), validées le 10 déc. et dessinées par
  `remarquables.js`.

## Les règles du thème

- Même carnet partout : encre, polices, trait et réglure ne changent pas. Seul le décor varie d'une galaxie à
  l'autre : la teinte du papier et du quadrillage, une couleur d'accent, des planètes propres, des éléments propres
  et le vaisseau.
- La couleur d'accent ne touche que le décor : les ombres hachurées et les bandes des planètes.
- Le rouge reste réservé à ce qui va arriver : la cible, la flèche de lâcher, la trajectoire prévue, les anneaux.
  Aucune couleur d'accent ne doit s'en approcher.
- Dans le code, le thème est l'objet `theme` d'une galaxie dans `niveaux.js`, appliqué par `habiller()`
  (`plume.js`).

## Les huit thèmes

| | Galaxie | Accent | Planètes et éléments propres | Vaisseau | Mécanique |
|---|---|---|---|---|---|
| I | Le Berceau | encre `#1c2742` | les 4 familles : lisse, à anneau, géante à bandes, cratérisée | la fusée | apprendre (en jeu) |
| II | Le Gouffre | violet `#5b3f8e` | lune, double anneau, planète étirée par un trou noir ; grille pliée vers les trous | navette | trous noirs (en jeu) |
| III | La Carrière | sépia `#8a5a2e` | ceinture de cailloux, planète cabossée, amas ; papier millimétré | sonde | astéroïdes, planètes fissurées (en jeu) |
| IV | Le Givre | bleu glacier `#2e6b8a` | calotte de glace, planète de cristal, comètes, flocons | atterrisseur | comètes : la queue pousse, la tête casse l'orbite (en jeu, galaxie 4) |
| V | Les Jumelles | olive `#5f6f1e` | planètes jumelles, soleil double, orbite en huit, mère et fille | fusée à étages | des planètes qui tournent l'une autour de l'autre |
| VI | Le Dédale | sarcelle `#1d6e66` | trous de ver en corne, planète-écho, planète coupée, enclos | soucoupe | trous de ver à sens unique : on entre par le pavillon, on ressort du col, toujours pareil (en jeu, galaxie 5 ; le téléporteur par paires a été écarté le 13 déc. : peu lisible) |
| VII | La Brume | mauve `#6a5f80` | nébuleuse épaisse, planète voilée, géante gazeuse, étoiles naissantes | dirigeable | nébuleuses qui freinent ou cachent la trajectoire |
| VIII | Le Phare | ocre `#9a7416` | pulsar et ses faisceaux, face brûlée, naine blanche, planète-phare | voilier solaire | des faisceaux qui balaient la carte |

Les mécaniques des galaxies V, VII et VIII ne sont pas décidées : chacune se discute avec gacarrere avant d'être codée
(voir NIVEAUX.md : une seule nouveauté par galaxie). L'ordre des galaxies n'est pas fixé non plus.

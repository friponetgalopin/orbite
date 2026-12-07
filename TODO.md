# TODO

Tailles (charge estimée, temps de travail effectif) :
**XS** < 1 h · **S** ≈ une demi-journée · **M** ≈ une journée · **L** 2 à 3 jours · **XL** plus de 3 jours (à découper).

Une ligne par tâche : `- [ ] [S] Verbe + objet — précision (origine : REVIEW 2026-12-11, raccourci, idée…)`.
Cocher quand c'est fait **et** en ligne. Dans chaque rubrique, du plus urgent au moins urgent.

## Bugs

## Prototype en cours (jusqu'au critère « Fini quand » de PITCH.md)

- [ ] [XS] Confirmer auteur, public et « Fini quand » dans PITCH.md — brouillon de Claude (origine : init)
- [ ] [XS] Mettre en ligne : fusionner sur `main` et vérifier https://orbite.ebgn.fr/healthz (origine : init)
- [x] [S] Initialiser le projet et porter le jeu d'orbit-hopper en JS natif, tests compris (origine : init)

## Améliorations

- [ ] [XS] Versionner les imports des modules du jeu — `main.js` a une empreinte, mais `game.js`, `level.js`…
  sont importés sans `?v=` : après un déploiement, un navigateur peut mélanger ancienne et nouvelle version un
  moment (origine : raccourci)
- [ ] [S] Rendre le jeu utilisable au lecteur d'écran — le score et les vies ne sont que dessinés dans le canvas
  (origine : portage)

## Pistes long terme

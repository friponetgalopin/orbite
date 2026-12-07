# TODO

Tailles (charge estimée, temps de travail effectif) :
**XS** < 1 h · **S** ≈ une demi-journée · **M** ≈ une journée · **L** 2 à 3 jours · **XL** plus de 3 jours (à découper).

Une ligne par tâche : `- [ ] [S] Verbe + objet — précision (origine : REVIEW 2026-12-11, raccourci, idée…)`.
Cocher quand c'est fait **et** en ligne. Dans chaque rubrique, du plus urgent au moins urgent.

## Bugs

## Prototype en cours (jusqu'au critère « Fini quand » de PITCH.md)

- [ ] [XS] Jouer à la version en ligne et donner le verdict sur le monde sans grille (`95cfb27`), jamais donné
  (origine : HISTORIQUE.md, 4 déc.)
- [ ] [XS] Confirmer le public dans PITCH.md — brouillon de Claude (origine : init)
- [ ] [XS] Repasser le site en `public = true` dans stack.toml quand le jeu sera montrable (origine : init)
- [ ] [XS] Mettre en ligne : fusionner sur `main` et vérifier https://orbite.ebgn.fr/healthz (origine : init)
- [x] [S] Initialiser le projet et porter le bac à sable d'orbit-hopper en JS natif, banc « Cohérence » compris
  (origine : init)

## Améliorations

- [ ] [M] Porter les parties « Ressenti » et « Cible » du banc (vitesse après une plongée, planètes atteignables,
  joueur idéal et fenêtre de lâcher, ~4 min) : c'est la mesure qui compte avant tout changement de physique
  (origine : raccourci du portage)
- [ ] [S] Mesurer la fluidité sur un vrai téléphone : la trajectoire prédite rejoue 1,6 s de physique à chaque
  image (768 pas) (origine : portage)
- [ ] [XS] Versionner les imports des modules du jeu — `main.js` a une empreinte, les autres modules sont importés
  sans `?v=` : après un déploiement, un navigateur peut mélanger ancienne et nouvelle version un moment
  (origine : raccourci)

## Pistes long terme

Gelées le 3 décembre (« rien au-delà de la gravité ») ; à rouvrir une fois la gravité jugée bonne.
Origine : revue du 1er décembre et plan de conception (HISTORIQUE.md, §3 et §9).

- [ ] [L] Obstacles et variété : trous noirs, tailles de planètes
- [ ] [L] Score : combo de planètes, frôlements, étoiles, multiplicateur de vitesse ; missions courtes
- [ ] [M] Sensations : particules et « +10 », sons Web Audio, vibration, écran de fin avec le trajet
- [ ] [S] Niveau du jour, pause, délai avant relance

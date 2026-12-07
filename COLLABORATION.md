# COLLABORATION

Journal de tout ce qui est fait sur le projet, en particulier les décisions techniques. Il sert à ne jamais se
poser deux fois la même question : le lire avant de commencer une session, ajouter une entrée à la fin.
La plus récente en haut. Une décision qui s'écarte d'un défaut de STACK.md (§5) est obligatoirement notée ici.

Format d'une entrée :

```
## AAAA-MM-JJ — sujet (qui)

- Fait : ce qui a changé, du point de vue de l'utilisateur puis des données (tables, routes, tâches).
- Décision : ce qui a été choisi — pourquoi — ce qui a été écarté.
- Question ouverte : ce qui reste à trancher, et par qui.
- À suivre : → TODO.md
```

<!-- entrées -->

## 2026-12-07 — Reprise du jeu orbit-hopper (Claude)

- Fait : le jeu d'orbit-hopper (commit ffff9ab) est la page d'accueil. Les 6 modules TypeScript sont réécrits en
  modules JS natifs dans `app/static/js/orbite/` (rng, physics, level, game, render, main), chargés par
  `index.html` via `<script type="module">`. Règles, constantes et rendu identiques ; seul le titre affiché passe
  à « Orbite ». Record dans `localStorage` (clé `orbite:best`) : aucune donnée côté serveur, aucune table.
- Décision : JS natif plutôt que garder TypeScript + Vite — STACK.md §1.2 interdit Node et le build, et le
  déploiement commun attend une app uv. Écarté : copier le projet tel quel.
- Décision : les 16 tests Vitest deviennent `tests/test_navigateur_jeu.py` : pytest lance le serveur, ouvre la page dans
  Chromium (Playwright, déjà là pour `uv run shot`), importe les modules et vérifie les mêmes propriétés, dont
  « chaque saut généré est faisable ». Écarté : réécrire la logique en Python (deux versions qui divergent).
  Conséquence : `uv run check` a besoin de Chromium, comme `uv run shot` ; le fichier s'appelle
  `test_navigateur_*.py` pour que la CI commune installe Chromium.
- Décision : design repris du jeu (nuit #0b1020, texte #e6ecff, secondaire #8a94b8, orbites #7cccff, joueur
  #ffb547, vies #ff6b81), Inter pour le texte du canvas. Le canvas est l'écran entier ; pas d'autre écran.
- Question ouverte : auteur et public du pitch (brouillon de Claude), à confirmer. « Fini quand » fixé :
  on peut jouer 10 minutes au jeu.
- À suivre : → TODO.md

## 2026-12-07 — Création

- Projet `orbite` initialisé depuis friponetgalopin/boilerplate v1.5.2, domaine `orbite.ebgn.fr`.


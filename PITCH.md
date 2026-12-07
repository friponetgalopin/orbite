# PITCH — Orbite

<!-- Brouillon rédigé par Claude à partir d'orbit-hopper (2026-12-07). Les lignes « À confirmer » sont à
     trancher par la personne qui porte le projet. -->

## Auteur

À confirmer.

## Projet

Orbite : un petit jeu web où l'on saute d'orbite en orbite pour monter le plus haut possible. Reprise
d'orbit-hopper (gacarrere/orbit-hopper) sur la stack commune.

## Problème

orbit-hopper prouvait qu'on pouvait aller de l'idée au jeu en ligne, mais sur une chaîne à part (TypeScript,
Vite, GitHub Pages) que personne d'autre dans nos projets n'utilise. On veut le même jeu sur la stack commune, pour
le faire évoluer comme les autres projets et y ajouter plus tard ce qu'un site statique ne permet pas.

## Pour qui

À confirmer. Par défaut : nous deux et quelques proches, sur téléphone, pour des parties de quelques minutes.

## Version minimale

1. On ouvre la page : le joueur tourne autour d'une première planète.
2. Un toucher, un clic ou Espace le lance en ligne droite, tangente à son orbite.
3. Il s'accroche à l'orbite d'une autre planète s'il y entre ; +10 par nouvelle planète, +5 par étoile.
4. Sortir de l'écran ou dériver trop longtemps coûte une vie ; 3 vies ; le record reste dans le navigateur.

## Fini quand

À confirmer. Proposition : le jeu est en ligne sur orbite.ebgn.fr, et l'autre personne a joué 10 parties sur
son téléphone pendant la semaine de revue, sans bug bloquant noté dans REVIEW.md.

## Hors scope

Comptes, classement partagé entre joueurs, sons, application mobile.

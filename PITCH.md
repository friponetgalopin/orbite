# PITCH — Orbite

<!-- Rédigé par Claude le 2026-12-07 d'après le rapport d'orbit-hopper
     (https://github.com/gacarrere/orbit-hopper/blob/1d2c03f/collaboration.md). Les lignes « À confirmer »
     sont à trancher par la personne qui porte le projet. -->

## Auteur

gacarrere, qui construit cette semaine ; l'autre personne joue et écrit ses retours la semaine suivante.

## Projet

Orbite : un jeu de gravité où l'on tient pour se mettre en orbite autour de la planète la plus proche, et où l'on
lâche pour repartir avec sa vitesse, de planète en planète.

## Problème

Les jeux de saut d'orbite simplifient la gravité au point qu'elle ne se ressent plus : on s'accroche à des cercles
fixes, la trajectoire ne compte pas. Ce qu'on veut retrouver, c'est le plaisir de plonger près d'une planète pour
accélérer puis lâcher au bon moment, avec des trajectoires vraies et prévisibles. Les prototypes d'orbit-hopper
(1er au 4 décembre) ont montré que c'est difficile à régler : la version de référence (orbite imposée) est la
première jugée agréable.

## Pour qui

À confirmer. Par défaut : nous deux, sur téléphone et sur ordinateur.

## Version minimale

1. On démarre en orbite autour d'une planète, dans un espace sans bord.
2. Tenir (doigt, clic ou Espace) place sur une orbite qui passe par sa position : ronde si l'on arrive
   perpendiculairement, ovale si l'on arrive en biais ; s'accrocher ne ralentit jamais.
3. Lâcher fait repartir en vol libre, sous une gravité en 1/r² ; une ligne pointillée montre où l'on va.
4. Une planète cible, entourée de jaune et signalée par une flèche, est à atteindre en quelques sauts ; la
   suivante s'allume plus loin.

## Fini quand

On peut jouer 10 minutes au jeu.

## Hors scope

Comptes, classement partagé entre joueurs, application mobile. (Le gel du 3 décembre sur score, défaite, onde et
sensations est levé le 7 : ce sont les chantiers de la semaine, voir TODO.md.)

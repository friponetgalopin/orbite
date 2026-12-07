// Orbites, vitesse de lancement, capture : fonctions pures.
// Une planète : { x, y, radius (visuel), orbitRadius (orbite et champ de capture),
// angularSpeed (rad/s, le signe donne le sens de rotation), hue }.

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Position d'un objet sur l'orbite de `planet` à l'angle `angle`. */
export function orbitPosition(planet, angle) {
  return {
    x: planet.x + Math.cos(angle) * planet.orbitRadius,
    y: planet.y + Math.sin(angle) * planet.orbitRadius,
  };
}

/** Vitesse de lancement : tangente à l'orbite, dans le sens de rotation. */
export function launchVelocity(planet, angle, speed) {
  const dir = Math.sign(planet.angularSpeed) || 1;
  return {
    x: -Math.sin(angle) * dir * speed,
    y: Math.cos(angle) * dir * speed,
  };
}

export function isInsideOrbit(pos, planet) {
  return distance(pos, planet) <= planet.orbitRadius;
}

export function angleFrom(planet, pos) {
  return Math.atan2(pos.y - planet.y, pos.x - planet.x);
}

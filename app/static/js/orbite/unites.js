// Unités montrées au joueur (charte « carnet », 8 déc.). La physique reste en px et px/s ; seul l'affichage
// convertit : 1 px/s = 0,1 km/s, 1 px = 200 km (diamètre d'une planète = rayon × 400 km). Pas d'UA : les km suffisent
// et ne demandent pas de connaître l'astronomie (gacarrere, 10 déc.).
export const kms = (v) => `${Math.round(v / 10)} km/s`;
const milliers = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Distance en km, arrondie au millier au-delà de 10 000 km, à la centaine en dessous.
export const km = (d) => { const k = Math.abs(d) * 200, r = k >= 10000 ? 1000 : 100; return `${d < 0 ? '−' : ''}${milliers(Math.round(k / r) * r)} km`; };
export const diametre = (R) => `${milliers(Math.round((R * 400) / 100) * 100)} km`;

// Unités montrées au joueur (charte « carnet », 8 déc.). La physique reste en px et px/s ; seul l'affichage
// convertit : 1 px/s = 0,1 km/s, 1 000 px = 1 UA, diamètre d'une planète = rayon × 400 km.
export const kms = (v) => `${Math.round(v / 10)} km/s`;
export const ua = (d) => `${(d / 1000).toFixed(2).replace('.', ',')} UA`;
export const diametre = (R) => `${String(Math.round((R * 400) / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} km`;

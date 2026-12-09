// Carnet de bord, gardé dans le navigateur (localStorage, clé orbite-carnet) d'un niveau à l'autre :
//   releves : par galaxie, les planètes où l'on s'est accroché au moins une fois (la carte) ;
//   album   : par galaxie, une entrée par famille de planète où l'on s'est accroché (« famille-2 ») et le nom de
//             chaque planète remarquable photographiée (niveaux.js, `remarquables`).
// Une planète est repérée par sa position arrondie : la graine d'une galaxie donne toujours les mêmes planètes.
// Rien ne part vers le serveur.
import { GALAXIES } from "./niveaux.js";
import { FAMILLES, famille } from "./atlas.js";
import { trouNoir } from "./gravite.js";
import { creerMonde, planetesZone } from "./monde.js";

const CLE = 'orbite-carnet';
const ici = (p) => `${Math.round(p.x)},${Math.round(p.y)}`;
let C = { releves: {}, album: {} };
try { C = { ...C, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(C)); } catch {} };

// Ajoute x à la liste de la galaxie gi ; vrai si c'est nouveau.
function noter(liste, gi, x) {
  const L = (C[liste][gi] ||= []);
  if (L.includes(x)) return false;
  L.push(x); garder(); return true;
}
export const relever = (gi, p) => noter('releves', gi, ici(p));
export const photographier = (gi, nom) => noter('album', gi, nom);
// Accroche à p : la planète est relevée, et sa famille entre dans l'album si c'est la première. Renvoie le nom de
// la famille quand elle est nouvelle.
export function accrocher(gi, p) {
  relever(gi, p);
  const f = famille(p);
  return noter('album', gi, `famille-${f}`) ? FAMILLES[f] : null;
}
// Taille de l'album d'une galaxie : les familles, plus ses remarquables.
export const tailleAlbum = (gi) => FAMILLES.length + (GALAXIES[gi].remarquables || []).length;
export const releve = (gi, p) => (C.releves[gi] || []).includes(ici(p));
export const photographiee = (gi, nom) => (C.album[gi] || []).includes(nom);
export const nbReleves = (gi) => (C.releves[gi] || []).length;
export const nbAlbum = (gi) => (C.album[gi] || []).length;

// Nombre de planètes d'une galaxie (sans les trous noirs ni les cailloux), calculé une fois.
const totaux = {};
export function nbPlanetes(gi) {
  if (totaux[gi] !== undefined) return totaux[gi];
  const g = GALAXIES[gi], m = creerMonde(g.graine, {}, null, g.rayon, (g.trous || []).map(([x, y]) => trouNoir(x, y))), k = Math.ceil(g.rayon / 1000) + 1;
  let n = 0;
  for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) n += planetesZone(m, i, j).length;
  return (totaux[gi] = n);
}

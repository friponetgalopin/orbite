// Carnet de bord, gardé dans le navigateur (localStorage, clé orbite-carnet) d'un niveau à l'autre :
//   releves : par galaxie, les planètes où l'on s'est accroché au moins une fois (la carte) ;
//   album   : par galaxie, une entrée par famille de planète photographiée (« famille-2 »), par trait propre
//             à la galaxie (« objet-friable », voir PROPRES) et le nom de chaque planète remarquable photographiée
//             (niveaux.js, `remarquables`) ;
//   objets  : pour tout le jeu (objets.tous), les objets du ciel déjà croisés, quelle que soit la galaxie (OBJETS).
// Une planète est repérée par sa position arrondie : la graine d'une galaxie donne toujours les mêmes planètes.
// Rien ne part vers le serveur.
import { GALAXIES } from "./niveaux.js";
import { FAMILLES, famille } from "./atlas.js";
import { trouNoir } from "./gravite.js";
import { creerMonde, planetesZone } from "./monde.js";

const CLE = 'orbite-carnet';
const ici = (p) => `${Math.round(p.x)},${Math.round(p.y)}`;
let C = { releves: {}, album: {}, objets: {} };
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
// Photo de p (accroche en orbite basse, niveau.js) : sa famille entre dans l'album si c'est la première. Renvoie le
// nom de la famille quand elle est nouvelle.
export function photographierFamille(gi, p) {
  const f = famille(p);
  return noter('album', gi, `famille-${f}`) ? FAMILLES[f] : null;
}
// Objets du ciel, une seule page pour tout le jeu (un trou noir reste un trou noir d'une galaxie à l'autre), et le
// geste qui les y fait entrer (niveau.js, e.objets) : anneau, en franchir un ; trou, passer près de l'horizon ;
// caillou, rebondir dessus ; comete, être poussé par sa queue ; corne, en ressortir.
export const OBJETS = { anneau: 'anneau', trou: 'trou noir', caillou: 'astéroïde', comete: 'comète', corne: 'trou de ver' };
export const noterObjet = (k) => (noter('objets', 'tous', k) ? OBJETS[k] : null);
export const objetVu = (k) => (C.objets.tous || []).includes(k);
// Traits propres à une galaxie, dans son album (gacarrere) : la planète fissurée de la Carrière (s'y accrocher).
export const PROPRES = { friable: 'planète fissurée' };
export const propres = (gi) => (GALAXIES[gi].friables ? ['friable'] : []);
export const noterPropre = (gi, k) => (noter('album', gi, `objet-${k}`) ? PROPRES[k] : null);
// Taille de l'album d'une galaxie : les familles, ses traits propres, ses remarquables.
export const tailleAlbum = (gi) => FAMILLES.length + propres(gi).length + (GALAXIES[gi].remarquables || []).length;
export const releve = (gi, p) => (C.releves[gi] || []).includes(ici(p));
export const dansAlbum = (gi, x) => (C.album[gi] || []).includes(x);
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

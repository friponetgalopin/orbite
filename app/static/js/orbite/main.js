// Jeu : niveaux enchaînés (fiche de fin, progression), entrées (décoller, tenir / lâcher), menu Réglages (remise à zéro),
// boucle d'animation. Repris du bac à sable d'orbit-hopper (commit 95cfb27). Gardées dans le navigateur
// (localStorage, clé orbite-progression) : les meilleures étoiles par niveau.
import { CFG_DEF, PHYS } from "./gravite.js";
import { remplirAlbum, remplirGarde, remplirObjets } from "./album.js";
import { passage } from "./passage.js";
import { OBJETS, dansAlbum, noterObjet, noterPropre, photographier, photographierFamille, relever } from "./carnet.js";
import { BORD, lancerNiveau, suivreNiveau, texteCritere, texteObjectif } from "./niveau.js";
import { ouvert, ouvrir, paliers, rang, remplirDepart, titre, remplirNiveaux, remplirRate, remplirSommaire } from "./menus.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { DECOLLAGE, appuyer, decoller, lacher, pas, vitesse, viser } from "./physique.js";
import { T, habiller } from "./plume.js";
import { dessiner, noterTrace } from "./rendu.js";
import { kms } from "./unites.js";

const $ = (id) => document.getElementById(id);
const cv = $('cv');
if (cv) demarrer();

function demarrer() {
  const hud = $('hud');
  const cfg = { ...CFG_DEF }; // réglages de la physique : ceux par défaut (gravite.js), plus de menu pour les changer
  let prog = {}; // id du niveau → meilleures étoiles
  try { prog = JSON.parse(localStorage.getItem('orbite-progression') || '{}'); } catch {}
  const v = { ctx: cv.getContext('2d'), monde: null, voirPred: true, trace: [], reperes: [], notes: [], W: 0, H: 0, dpr: 1, echelle: 1 };
  let tenir = false, tir = null; // tir : point où le geste de décollage a commencé (pixels écran)
  let e = null; // état du niveau en cours (niveau.js)
  const AIDE_DECOLLAGE = "Paré au décollage : tirer, puis relâcher.";
  function jouer(i, message = AIDE_DECOLLAGE) {
    e = lancerNiveau(i, cfg); v.monde = e.m; v.niveau = e; v.trace = []; v.reperes = []; v.notes = []; v.priseVue = null; tenir = false; tir = null;
    relever(e.n.galaxie, e.m.p0); // carnet : la planète de départ est relevée d'office
    for (const p of e.remarquables) p.vue = dansAlbum(e.n.galaxie, p.remarquable);
    habiller(e.m.theme); for (const k of ['--color-paper', '--color-surface']) document.documentElement.style.setProperty(k, T.bg); // papier de la galaxie
    $('fiche').hidden = true;
    $('niveau').textContent = titre(e.n);
    $('objectif').textContent = texteObjectif(e);
    $('info').textContent = message;
  }
  // Menus : un niveau choisi s'ouvre sur sa fiche de départ ; le sommaire se remplit à chaque ouverture.
  // Le niveau 1 d'une galaxie passe d'abord par l'écran d'entrée dans la galaxie (passage.js), devant elle déjà chargée.
  function presenter(i) {
    const depart = () => { remplirDepart(e.n); ouvrir('depart'); };
    jouer(i); if (rang(e.n)[0] === 1) passage(i, prog, depart); else depart();
  }
  // Sommaire : reprendre le niveau en cours (au point où on l'a laissé s'il est lancé), le suivant s'il vient d'être
  // réussi. Au premier chargement, le niveau en cours est le premier sans étoile (plus bas).
  function menu() {
    const fini = e.fin && e.fin.reussi, i = fini ? (e.i + 1) % NIVEAUX.length : e.i;
    remplirSommaire(prog, i, () => (fini || !e.temps ? presenter(i) : $('sommaire').close()));
    ouvrir('sommaire');
  }
  const voir = (remplir) => { remplir(); ouvrir('album'); };
  function garde() {
    remplirGarde(e.m.theme, prog, (gi) => voir(() => remplirAlbum(gi, e.m.theme)), () => voir(() => remplirObjets(e.m.theme)));
    ouvrir('garde');
  }
  // À l'entrée : le sommaire, devant le premier niveau sans étoile (ou le premier si tout est fini).
  jouer(Math.max(0, NIVEAUX.findIndex((n) => !prog[n.id]))); menu();

  // Densité de pixels : jusqu'à 2, baissée par paliers si le téléphone n'arrive pas à suivre (voir image()).
  let densite = Math.min(devicePixelRatio || 1, 2);
  function redim() {
    v.dpr = densite; v.W = innerWidth; v.H = innerHeight;
    cv.width = v.W * v.dpr; cv.height = v.H * v.dpr;
    v.echelle = Math.min(v.W, v.H) / 900; // échelle fixe : la vitesse à l'écran est la vraie vitesse
  }
  addEventListener('resize', redim); redim();

  const dec = (x, n = 2) => x.toFixed(n).replace('.', ',');
  // Une ligne brève dans le bandeau du bas (entrée d'album), effacée après 2,5 s si rien ne l'a remplacée.
  let breveT = 0;
  function breve(t) { $('info').textContent = t; clearTimeout(breveT); breveT = setTimeout(() => { if ($('info').textContent === t) $('info').textContent = ''; }, 2500); }
  function presser() { if (tenir) return; tenir = true; appuyer(v.monde); }
  function relacher() { if (!tenir) return; tenir = false; if (e.fin) return; lacher(v.monde); }
  const retour = () => jouer(e.i);
  function finir() {
    const f = e.fin, n = e.n, temps = e.temps;
    if (!f.reussi) { remplirRate(f.raison); jouer(e.i); ouvrir('rate'); return; }
    prog[n.id] = Math.max(prog[n.id] || 0, f.etoiles);
    try { localStorage.setItem('orbite-progression', JSON.stringify(prog)); } catch {}
    $('f-etoiles').textContent = '★'.repeat(f.etoiles) + '☆'.repeat(3 - f.etoiles);
    $('f-etoiles').setAttribute('aria-label', `${f.etoiles} étoile${f.etoiles > 1 ? 's' : ''} sur 3`);
    $('f-sauts').textContent = f.sauts;
    $('f-temps').textContent = dec(temps, 1) + ' s';
    $('f-vmax').textContent = kms(e.vmax);
    $('f-vmin').textContent = kms(e.vmin);
    paliers($('f-objectif'), n);
    const ici = document.createElement('b'); ici.textContent = texteCritere(n.etoiles[0], f.mesure, false); $('f-objectif').prepend(ici);
    const [k, nb] = rang(n), fin = k === nb, dernier = e.i === NIVEAUX.length - 1;
    $('f-titre').textContent = fin ? `${GALAXIES[n.galaxie].nom} : galaxie cartographiée` : 'Objectif atteint';
    $('f-suivant').textContent = dernier ? 'Recommencer au niveau 1' : fin ? 'Galaxie suivante' : 'Niveau suivant';
    $('fiche').hidden = false; $('info').textContent = '';
    $('f-suivant').focus();
  }
  $('f-rejouer').addEventListener('click', () => jouer(e.i));
  $('f-suivant').addEventListener('click', () => presenter((e.i + 1) % NIVEAUX.length));
  for (const id of ['b-menu', 'f-menu', 'd-menu', 'r-menu', 'n-retour', 'g-retour']) $(id).addEventListener('click', menu);
  $('m-niveaux').addEventListener('click', () => { remplirNiveaux(prog, presenter); ouvrir('niveaux'); });
  for (const id of ['m-album', 'a-retour']) $(id).addEventListener('click', garde);
  $('d-partir').addEventListener('click', () => $('depart').close());
  $('r-reessayer').addEventListener('click', () => $('rate').close());
  // Élastique : 1 px de geste (à l'échelle du monde) donne 4 px/s, plafonné par viser (physique.js).
  function tirer(ev) { if (tir) viser(v.monde, ((tir.x - ev.clientX) / v.echelle) * 4, ((tir.y - ev.clientY) / v.echelle) * 4); }
  function partir() {
    tir = null;
    $('info').textContent = decoller(v.monde)
      ? v.niveau.n.envol || ''
      : AIDE_DECOLLAGE;
  }
  // Clavier : ←/→ tournent la visée de 5°, ↑/↓ changent la force de 25 px/s.
  function viserClavier(code) {
    const j = v.monde.joueur, f = v.monde.force, a = f ? Math.atan2(j.vy, j.vx) : -Math.PI / 2;
    const da = { ArrowLeft: -1, ArrowRight: 1 }[code] || 0, df = { ArrowUp: 1, ArrowDown: -1 }[code] || 0;
    const nf = Math.min(Math.max(f + 25 * df, da && !f ? 25 : 0), v.monde.forceMax ?? DECOLLAGE.vmax), na = a + (da * 5 * Math.PI) / 180;
    viser(v.monde, nf * Math.cos(na), nf * Math.sin(na));
  }
  function fermerReglages() { $('set').hidden = true; $('b-set').setAttribute('aria-expanded', 'false'); }

  cv.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); fermerReglages(); if (e.fin) return;
    if (v.monde.decollage) { tir = { x: ev.clientX, y: ev.clientY }; viser(v.monde, 0, 0); } else presser();
  });
  addEventListener('pointermove', tirer);
  addEventListener('pointerup', () => (tir ? partir() : relacher()));
  addEventListener('pointercancel', () => { if (tir) { tir = null; viser(v.monde, 0, 0); } relacher(); });
  addEventListener('blur', relacher);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (ev) => {
    if (ouvert() || (ev.target.closest && ev.target.closest('#set, .btns'))) return; // menu ouvert, ou Espace sur un bouton : pas de prise
    if (ev.code === 'KeyR') retour();
    if (e.fin) return; // fiche de fin ouverte : seuls ses boutons agissent
    if (v.monde.decollage) {
      if (ev.code.startsWith('Arrow')) { ev.preventDefault(); viserClavier(ev.code); }
      if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) partir(); }
    } else if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) presser(); }
  });
  addEventListener('keyup', (ev) => { if (ev.code === 'Space') relacher(); });
  $('b-back').addEventListener('click', retour);
  $('b-set').addEventListener('click', () => { const o = $('set').hidden; $('set').hidden = !o; $('b-set').setAttribute('aria-expanded', String(o)); });

  $('s-raz').addEventListener('click', () => {
    if (!confirm('Effacer les étoiles de tous les niveaux ?')) return;
    try { localStorage.removeItem('orbite-progression'); localStorage.removeItem('orbite-bac-cfg6'); localStorage.removeItem('orbite-carnet'); } catch {}
    location.reload();
  });

  let avant = performance.now(), reste = 0, compte = 0, lentes = 0, mesurees = 0;
  function image(t) {
    // Plafond à 0,1 s : à 0,05, un téléphone sous 20 images/s jouait au ralenti (jeu/réel 0,52 mesuré). Au-delà de
    // 0,1 s (onglet en pause, très gros à-coup), on ne rattrape pas.
    const brut = (t - avant) / 1000, dt = Math.min(brut, 0.1); avant = t; reste += dt;
    // Peindre les pixels coûte plus que le calcul : sur 90 images de jeu, si plus d'une sur deux dépasse 25 ms,
    // on baisse la densité d'un palier (2 → 1,5 → 1). Une fois baissée, elle ne remonte pas.
    if (!ouvert() && brut < 0.5 && densite > 1) {
      mesurees++; if (brut > 0.025) lentes++;
      if (mesurees === 90) { if (lentes > 45) { densite = Math.max(1, densite - 0.5); redim(); } mesurees = lentes = 0; }
    }
    if (ouvert()) reste = 0; // menu ouvert : le jeu est en pause
    while (reste >= PHYS.dt && !e.fin) { pas(v.monde); suivreNiveau(e, PHYS.dt); reste -= PHYS.dt; }
    if (e.fin) { reste = 0; if ($('fiche').hidden) finir(); }
    // À la dérive, hors de la galaxie : compte à rebours, annoncé une fois par seconde.
    const r = e.dehors > 0 && !e.fin ? Math.ceil(BORD.delai - e.dehors) : 0;
    if (r && r !== compte) $('info').textContent = `Hors galaxie : demi-tour ! ${r}…`;
    compte = r;
    e.message = ''; // bandeau du bas : seulement le décollage, le bord et l'album (gacarrere, 10 déc.)
    const gi = e.n.galaxie, album = (quoi) => breve(`Nouvelle photo : ${quoi}`);
    for (const p of e.accrochees.splice(0)) relever(gi, p);
    for (const k of e.objets.splice(0)) { // objet du ciel (tout le jeu) ou trait propre à la galaxie (son album)
      if (k in OBJETS) { const o = noterObjet(k); if (o) breve(`Objets du ciel : ${o}`); } else { const o = noterPropre(gi, k); if (o) album(o); }
    }
    for (const p of e.photos.splice(0)) { // photo en orbite basse : la famille, et la remarquable elle-même
      const f = photographierFamille(gi, p); if (f) album(f);
      if (p.remarquable && photographier(gi, p.remarquable)) { p.vue = true; album(p.remarquable); }
    }
    const obj = texteObjectif(e); if ($('objectif').textContent !== obj) $('objectif').textContent = obj;
    noterTrace(v, dt);
    v.monde.casse = false;
    v.haut = hud.getBoundingClientRect().bottom; // la flèche hors écran se pose sous l'état du niveau
    dessiner(v);
    $('spd').textContent = Math.round((v.monde.decollage ? v.monde.force : vitesse(v.monde)) / 10); // en km/s ; au départ : la force visée
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

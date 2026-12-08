// Jeu : niveaux enchaînés (fiche de fin, progression), entrées (décoller, tenir / lâcher), menu Réglages,
// boucle d'animation. Repris du bac à sable d'orbit-hopper (commit 95cfb27). Gardés dans le navigateur
// (localStorage) : les réglages (clé orbite-bac-cfg6) et les meilleures étoiles par niveau (orbite-progression).
import { CFG_DEF, PHYS } from "./gravite.js";
import { BORD, lancerNiveau, suivreNiveau, texteObjectif } from "./niveau.js";
import { GALAXIES, NIVEAUX } from "./niveaux.js";
import { DECOLLAGE, appuyer, decoller, lacher, pas, vitesse, viser } from "./physique.js";
import { dessiner, noterTrace } from "./rendu.js";
import { kms, ua } from "./unites.js";

const $ = (id) => document.getElementById(id);
const cv = $('cv');
if (cv) demarrer();

function demarrer() {
  let cfg = { ...CFG_DEF };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('orbite-bac-cfg6') || '{}')); } catch {}
  let prog = {}; // id du niveau → meilleures étoiles
  try { prog = JSON.parse(localStorage.getItem('orbite-progression') || '{}'); } catch {}
  const v = { ctx: cv.getContext('2d'), monde: null, voirPred: true, trace: [], reperes: [], notes: [], W: 0, H: 0, dpr: 1, echelle: 1 };
  let tenir = false, tir = null; // tir : point où le geste de décollage a commencé (pixels écran)
  let e = null; // état du niveau en cours (niveau.js)
  const AIDE_DECOLLAGE = "Tire vers l'arrière puis relâche pour décoller : plus tu tires, plus tu pars vite. Au clavier : flèches pour viser, Espace pour partir.";
  // Rang du niveau dans sa galaxie, et nombre de niveaux de la galaxie.
  const rang = (n) => { const L = NIVEAUX.filter((q) => q.galaxie === n.galaxie); return [L.indexOf(n) + 1, L.length]; };
  function jouer(i, message = NIVEAUX[i].aide || AIDE_DECOLLAGE) {
    e = lancerNiveau(i, cfg); v.monde = e.m; v.niveau = e; v.trace = []; v.reperes = []; v.notes = []; v.priseVue = null; tenir = false; tir = null;
    $('fiche').hidden = true;
    $('s-niveau').value = i;
    const [k, nb] = rang(e.n);
    $('niveau').textContent = `${e.g.nom}, niveau ${k} sur ${nb} : ${e.n.nom}`;
    $('objectif').textContent = texteObjectif(e);
    $('info').textContent = (e.m.forceMax ? `Décollage limité à ${kms(e.m.forceMax)}. ` : '') + message;
  }
  // Premier niveau sans étoile, ou le premier si tout est fini.
  jouer(Math.max(0, NIVEAUX.findIndex((n) => !prog[n.id])));

  function redim() {
    v.dpr = Math.min(devicePixelRatio || 1, 2); v.W = innerWidth; v.H = innerHeight;
    cv.width = v.W * v.dpr; cv.height = v.H * v.dpr;
    v.echelle = Math.min(v.W, v.H) / 900; // échelle fixe : la vitesse à l'écran est la vraie vitesse
  }
  addEventListener('resize', redim); redim();

  const fmt = (x) => (Number.isFinite(x) ? kms(x) : '—'); // vitesses montrées en km/s (unites.js)
  const dec = (x, n = 2) => x.toFixed(n).replace('.', ',');
  function texteLacher(i) {
    if (i.mode === 'orbite') {
      const forme = i.e < 0.05 ? 'ronde' : `ovale (aplatissement ${dec(i.e)})`;
      return `Orbite ${forme} : lâché à ${dec(i.hauteur)} rayon de la surface, à ${fmt(i.v)}. `
        + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)} (à l'arrivée : ${fmt(i.v0)}).` : `Encore captif de la planète.`);
    }
    if (i.mode === 'corde') {
      return `Corde raccourcie de ${ua(i.L0)} à ${ua(i.L)} : rotation ${fmt(i.v0)} → ${fmt(i.vt)} (×${dec(i.vt / i.v0)}, la loi donne ×${dec(i.L0 / i.L)}). `
        + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)}.` : `Encore captif de la planète.`);
    }
    return `Lâché à ${dec(i.hauteur)} rayon de la surface, à ${fmt(i.v)}. `
      + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)} (au départ de la prise : ${fmt(i.v0)}).` : `Encore captif de la planète.`);
  }

  function presser() { if (tenir) return; tenir = true; appuyer(v.monde); }
  function relacher() { if (!tenir) return; tenir = false; if (e.fin) return; const i = lacher(v.monde); if (i) $('info').textContent = texteLacher(i); }
  const retour = () => jouer(e.i);
  function finir() {
    const f = e.fin, n = e.n, temps = e.temps;
    if (!f.reussi) { jouer(e.i, f.raison === 'trou' ? 'Aspiré par le trou noir : retour au décollage.' : 'Parti à la dérive hors de la galaxie : retour au décollage.'); return; }
    prog[n.id] = Math.max(prog[n.id] || 0, f.etoiles);
    try { localStorage.setItem('orbite-progression', JSON.stringify(prog)); } catch {}
    $('f-etoiles').textContent = '★'.repeat(f.etoiles) + '☆'.repeat(3 - f.etoiles);
    $('f-etoiles').setAttribute('aria-label', `${f.etoiles} étoile${f.etoiles > 1 ? 's' : ''} sur 3`);
    $('f-sauts').textContent = f.sauts;
    $('f-temps').textContent = dec(temps, 1) + ' s';
    $('f-vmax').textContent = kms(e.vmax);
    $('f-vmin').textContent = kms(e.vmin);
    $('f-objectif').textContent = `3 étoiles en ${n.etoiles[0]} saut${n.etoiles[0] > 1 ? 's' : ''} au plus, 2 en ${n.etoiles[1]}.`;
    const [k, nb] = rang(n), fin = k === nb, dernier = e.i === NIVEAUX.length - 1;
    $('f-titre').textContent = fin ? `${e.g.nom} terminée` : `${n.nom} : réussi`;
    $('f-suivant').textContent = dernier ? 'Recommencer au niveau 1' : fin ? 'Galaxie suivante' : 'Niveau suivant';
    $('fiche').hidden = false; $('info').textContent = '';
    $('f-suivant').focus();
  }
  $('f-rejouer').addEventListener('click', () => jouer(e.i));
  $('f-suivant').addEventListener('click', () => jouer((e.i + 1) % NIVEAUX.length));
  // Élastique : 1 px de geste (à l'échelle du monde) donne 4 px/s, plafonné par viser (physique.js).
  function tirer(ev) { if (tir) viser(v.monde, ((tir.x - ev.clientX) / v.echelle) * 4, ((tir.y - ev.clientY) / v.echelle) * 4); }
  function partir() {
    tir = null;
    $('info').textContent = decoller(v.monde)
      ? `Décollage : ${kms(v.monde.force)} une fois sorti de l'attraction. Maintiens pour t'accrocher à une planète, relâche pour repartir.`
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
    if (ev.target.closest && ev.target.closest('#set, .btns')) return; // Espace sur un bouton du menu : pas de prise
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

  function syncReglages() {
    const k = String(cfg.k).replace('.', ',');
    $('a-orb').setAttribute('aria-pressed', String(cfg.action === 'orbite'));
    $('a-grav').setAttribute('aria-pressed', String(cfg.action === 'gravite'));
    $('a-corde').setAttribute('aria-pressed', String(cfg.action === 'corde'));
    $('t-dist').setAttribute('aria-pressed', String(cfg.taille === 'distance'));
    $('t-vit').setAttribute('aria-pressed', String(cfg.taille === 'vitesse'));
    $('c-reb').setAttribute('aria-pressed', String(cfg.choc === 'rebond'));
    $('c-gli').setAttribute('aria-pressed', String(cfg.choc === 'glisse'));
    $('l-taille').hidden = cfg.action !== 'orbite';
    $('t-k').textContent = cfg.action === 'orbite' ? "Attraction de l'orbite" : 'Gravité de la planète tenue';
    $('l-k').hidden = cfg.action === 'corde'; $('l-tr').hidden = cfg.action !== 'corde';
    $('l-loin').hidden = cfg.action !== 'orbite';
    $('s-loin').value = cfg.loin; $('v-loin').textContent = cfg.loin >= 1 ? '100 % (Kepler)' : cfg.loin <= 0 ? '0 % (vitesse constante)' : Math.round(cfg.loin * 100) + ' %';
    $('s-portee').value = cfg.portee; $('v-portee').textContent = cfg.portee + ' rayons';
    $('s-k').value = cfg.k; $('v-k').textContent = '×' + k;
    $('s-tr').value = cfg.treuil; $('v-tr').textContent = kms(cfg.treuil);
    $('explic').textContent = cfg.action === 'orbite'
      ? `En tenant, on se place sur une orbite qui passe par sa position : un cercle si l'on arrive perpendiculairement à la planète, une ellipse si l'on arrive en biais (jamais sous la surface). On la suit exactement jusqu'au lâcher. ${cfg.loin >= 1 ? "Comme une vraie orbite, on va bien moins vite au point lointain." : cfg.loin <= 0 ? "On la parcourt à vitesse constante." : `Au point lointain, on ralentit moins qu'une vraie orbite (${Math.round(cfg.loin * 100)} % de l'écart de Kepler, en échelle logarithmique).`} ${cfg.taille === 'distance' ? "Sa taille vient de la distance à la planète." : "Sa taille vient de la vitesse d'arrivée : plus on arrive vite, plus elle est grande."} Elle tourne comme si la planète attirait ${k} fois plus fort.`
      : cfg.action === 'gravite'
      ? `En tenant, la planète attire ${k} fois plus fort. On tombe dans un puits plus profond que celui dont on ressort : plus on lâche près de la surface, plus on garde de vitesse.`
      : `En tenant, une corde s'attache à la planète et le treuil la raccourcit. Comme une patineuse qui ramène les bras, on tourne plus vite quand la corde raccourcit : vitesse × (longueur de départ / longueur finale).`;
    $('mode').textContent = cfg.action === 'orbite' ? `Tenir : orbite imposée (${cfg.taille === 'distance' ? 'distance' : 'vitesse'}), ×${k}` : cfg.action === 'gravite' ? `Tenir : gravité ×${k}` : `Tenir : corde, treuil ${kms(cfg.treuil)}`;
    Object.assign(v.monde.cfg, cfg);
    try { localStorage.setItem('orbite-bac-cfg6', JSON.stringify(cfg)); } catch {}
  }
  const choisir = (cle, val) => () => { if (v.monde.prise) { lacher(v.monde); tenir = false; } cfg[cle] = val; syncReglages(); };
  $('a-orb').addEventListener('click', choisir('action', 'orbite'));
  $('a-grav').addEventListener('click', choisir('action', 'gravite'));
  $('a-corde').addEventListener('click', choisir('action', 'corde'));
  $('t-dist').addEventListener('click', choisir('taille', 'distance'));
  $('t-vit').addEventListener('click', choisir('taille', 'vitesse'));
  $('c-reb').addEventListener('click', choisir('choc', 'rebond'));
  $('c-gli').addEventListener('click', choisir('choc', 'glisse'));
  $('s-portee').addEventListener('input', (e) => { cfg.portee = +e.target.value; syncReglages(); });
  $('s-loin').addEventListener('input', (e) => { cfg.loin = +e.target.value; syncReglages(); });
  $('s-k').addEventListener('input', (e) => { cfg.k = +e.target.value; syncReglages(); });
  $('s-tr').addEventListener('input', (e) => { cfg.treuil = +e.target.value; syncReglages(); });
  $('s-pred').addEventListener('change', (e) => { v.voirPred = e.target.checked; });
  // Aller directement à un niveau (essais, revue) : la liste vient de niveaux.js.
  for (const [gi, g] of GALAXIES.entries()) {
    const grp = document.createElement('optgroup'); grp.label = g.nom; $('s-niveau').append(grp);
    for (const [i, n] of NIVEAUX.entries()) if (n.galaxie === gi) grp.append(new Option(`${rang(n)[0]}. ${n.nom}`, i));
  }
  $('s-niveau').value = e.i;
  $('s-niveau').addEventListener('change', (ev) => { document.activeElement.blur(); fermerReglages(); jouer(+ev.target.value); }); // sans blur, flèches et Espace iraient au menu
  syncReglages();

  let avant = performance.now(), reste = 0, compte = 0;
  function image(t) {
    const dt = Math.min((t - avant) / 1000, 0.05); avant = t; reste += dt;
    while (reste >= PHYS.dt && !e.fin) { pas(v.monde); suivreNiveau(e, PHYS.dt); reste -= PHYS.dt; }
    if (e.fin) { reste = 0; if ($('fiche').hidden) finir(); }
    // À la dérive, hors de la galaxie : compte à rebours, annoncé une fois par seconde.
    const r = e.dehors > 0 && !e.fin ? Math.ceil(BORD.delai - e.dehors) : 0;
    if (r && r !== compte) $('info').textContent = `Tu sors de la galaxie : fais demi-tour, sinon retour au décollage dans ${r} s.`;
    compte = r;
    if (e.message) { $('info').textContent = e.message; e.message = ''; }
    const obj = texteObjectif(e); if ($('objectif').textContent !== obj) $('objectif').textContent = obj;
    noterTrace(v, dt);
    if (v.monde.casse) { v.monde.casse = false; $('info').textContent = "Orbite cassée : elle traversait une autre planète."; }
    dessiner(v);
    $('spd').textContent = Math.round((v.monde.decollage ? v.monde.force : vitesse(v.monde)) / 10); // en km/s ; au départ : la force visée
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

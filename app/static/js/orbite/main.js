// Bac à sable : entrées (tenir / lâcher), menu Réglages, boucle d'animation.
// Repris du bac à sable d'orbit-hopper (commit 95cfb27). Réglages gardés dans le navigateur (clé orbite-bac-cfg5).
import { CFG_DEF, PHYS } from "./gravite.js";
import { DECOLLAGE, appuyer, creerMonde, decoller, lacher, pas, poser, vitesse, viser } from "./physique.js";
import { dessiner } from "./rendu.js";

const $ = (id) => document.getElementById(id);
const cv = $('cv');
if (cv) demarrer();

function demarrer() {
  let cfg = { ...CFG_DEF };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('orbite-bac-cfg5') || '{}')); } catch {}
  const v = { ctx: cv.getContext('2d'), monde: creerMonde(1, cfg), voirPred: true, trace: [], W: 0, H: 0, dpr: 1, echelle: 1 };
  let tenir = false, tir = null; // tir : point où le geste de décollage a commencé (pixels écran)
  const AIDE_DECOLLAGE = "Tire vers l'arrière puis relâche pour décoller : plus tu tires, plus tu pars vite. Au clavier : flèches pour viser, Espace pour partir.";
  poser(v.monde); $('info').textContent = AIDE_DECOLLAGE;

  function redim() {
    v.dpr = Math.min(devicePixelRatio || 1, 2); v.W = innerWidth; v.H = innerHeight;
    cv.width = v.W * v.dpr; cv.height = v.H * v.dpr;
    v.echelle = Math.min(v.W, v.H) / 900; // échelle fixe : la vitesse à l'écran est la vraie vitesse
  }
  addEventListener('resize', redim); redim();

  const fmt = (x) => (Number.isFinite(x) ? Math.round(x) : '—');
  const dec = (x, n = 2) => x.toFixed(n).replace('.', ',');
  function texteLacher(i) {
    if (i.mode === 'orbite') {
      const forme = i.e < 0.05 ? 'ronde' : `ovale (aplatissement ${dec(i.e)})`;
      return `Orbite ${forme} : lâché à ${dec(i.hauteur)} rayon de la surface, à ${fmt(i.v)} px/s. `
        + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)} px/s (à l'arrivée : ${fmt(i.v0)}).` : `Encore captif de la planète.`);
    }
    if (i.mode === 'corde') {
      return `Corde raccourcie de ${fmt(i.L0)} à ${fmt(i.L)} px : rotation ${fmt(i.v0)} → ${fmt(i.vt)} px/s (×${dec(i.vt / i.v0)}, la loi donne ×${dec(i.L0 / i.L)}). `
        + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)} px/s.` : `Encore captif de la planète.`);
    }
    return `Lâché à ${dec(i.hauteur)} rayon de la surface, à ${fmt(i.v)} px/s. `
      + (Number.isFinite(i.sortie) ? `Hors de l'attraction : ${fmt(i.sortie)} px/s (au départ de la prise : ${fmt(i.v0)}).` : `Encore captif de la planète.`);
  }

  function presser() {
    if (tenir) return; tenir = true;
    const n = v.monde.atteintes.length; appuyer(v.monde);
    if (v.monde.atteintes.length > n) {
      const a = v.monde.atteintes[n];
      $('info').textContent = `Cible atteinte en ${a.sauts} saut${a.sauts > 1 ? 's' : ''} ! La suivante s'allume plus loin (flèche jaune).`;
    }
  }
  function relacher() { if (!tenir) return; tenir = false; const i = lacher(v.monde); if (i) $('info').textContent = texteLacher(i); }
  const retour = () => { poser(v.monde); tenir = false; tir = null; v.trace = []; $('info').textContent = AIDE_DECOLLAGE; };
  // Élastique : 1 px de geste (à l'échelle du monde) donne 2,5 px/s, plafonné à DECOLLAGE.vmax.
  function tirer(e) { if (tir) viser(v.monde, ((tir.x - e.clientX) / v.echelle) * 2.5, ((tir.y - e.clientY) / v.echelle) * 2.5); }
  function partir() {
    tir = null;
    $('info').textContent = decoller(v.monde)
      ? `Décollage : ${Math.round(v.monde.force)} px/s une fois sorti de l'attraction. Maintiens pour t'accrocher à une planète, relâche pour repartir.`
      : AIDE_DECOLLAGE;
  }
  // Clavier : ←/→ tournent la visée de 5°, ↑/↓ changent la force de 25 px/s.
  function viserClavier(code) {
    const j = v.monde.joueur, f = v.monde.force, a = f ? Math.atan2(j.vy, j.vx) : -Math.PI / 2;
    const da = { ArrowLeft: -1, ArrowRight: 1 }[code] || 0, df = { ArrowUp: 1, ArrowDown: -1 }[code] || 0;
    const nf = Math.min(Math.max(f + 25 * df, da && !f ? 25 : 0), DECOLLAGE.vmax), na = a + (da * 5 * Math.PI) / 180;
    viser(v.monde, nf * Math.cos(na), nf * Math.sin(na));
  }
  function fermerReglages() { $('set').hidden = true; $('b-set').setAttribute('aria-expanded', 'false'); }

  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); fermerReglages();
    if (v.monde.decollage) { tir = { x: e.clientX, y: e.clientY }; viser(v.monde, 0, 0); } else presser();
  });
  addEventListener('pointermove', tirer);
  addEventListener('pointerup', () => (tir ? partir() : relacher()));
  addEventListener('pointercancel', () => { if (tir) { tir = null; viser(v.monde, 0, 0); } relacher(); });
  addEventListener('blur', relacher);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('#set, .btns')) return; // Espace sur un bouton du menu : pas de prise
    if (v.monde.decollage) {
      if (e.code.startsWith('Arrow')) { e.preventDefault(); viserClavier(e.code); }
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) partir(); }
    } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) presser(); }
    if (e.code === 'KeyR') retour();
  });
  addEventListener('keyup', (e) => { if (e.code === 'Space') relacher(); });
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
    $('s-tr').value = cfg.treuil; $('v-tr').textContent = cfg.treuil + ' px/s';
    $('explic').textContent = cfg.action === 'orbite'
      ? `En tenant, on se place sur une orbite qui passe par sa position : un cercle si l'on arrive perpendiculairement à la planète, une ellipse si l'on arrive en biais (jamais sous la surface). On la suit exactement jusqu'au lâcher. ${cfg.loin >= 1 ? "Comme une vraie orbite, on va bien moins vite au point lointain." : cfg.loin <= 0 ? "On la parcourt à vitesse constante." : `Au point lointain, on ralentit moins qu'une vraie orbite (${Math.round(cfg.loin * 100)} % de l'écart de Kepler, en échelle logarithmique).`} ${cfg.taille === 'distance' ? "Sa taille vient de la distance à la planète." : "Sa taille vient de la vitesse d'arrivée : plus on arrive vite, plus elle est grande."} Elle tourne comme si la planète attirait ${k} fois plus fort.`
      : cfg.action === 'gravite'
      ? `En tenant, la planète attire ${k} fois plus fort. On tombe dans un puits plus profond que celui dont on ressort : plus on lâche près de la surface, plus on garde de vitesse.`
      : `En tenant, une corde s'attache à la planète et le treuil la raccourcit. Comme une patineuse qui ramène les bras, on tourne plus vite quand la corde raccourcit : vitesse × (longueur de départ / longueur finale).`;
    $('mode').textContent = cfg.action === 'orbite' ? `Tenir : orbite imposée (${cfg.taille === 'distance' ? 'distance' : 'vitesse'}), ×${k}` : cfg.action === 'gravite' ? `Tenir : gravité ×${k}` : `Tenir : corde, treuil ${cfg.treuil} px/s`;
    Object.assign(v.monde.cfg, cfg);
    try { localStorage.setItem('orbite-bac-cfg5', JSON.stringify(cfg)); } catch {}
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
  syncReglages();

  let avant = performance.now(), reste = 0;
  function image(t) {
    const dt = Math.min((t - avant) / 1000, 0.05); avant = t; reste += dt;
    while (reste >= PHYS.dt) { pas(v.monde); reste -= PHYS.dt; }
    v.trace.push(v.monde.joueur.x, v.monde.joueur.y); if (v.trace.length > 240) v.trace.splice(0, 2);
    if (v.monde.casse) { v.monde.casse = false; $('info').textContent = "Orbite cassée : elle traversait une autre planète."; }
    dessiner(v);
    $('spd').textContent = Math.round(v.monde.decollage ? v.monde.force : vitesse(v.monde)); // au départ : la force visée
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

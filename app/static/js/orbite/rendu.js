// Dessin sur canvas 2D, charte « carnet » (8 déc.) : page quadrillée, atlas du ciel, planètes à l'encre, portées de
// gravité, trace qui pâlit, notes de lâcher, stylo rouge pour ce qui va arriver (cible, direction du lâcher,
// trajectoire prévue). `v` porte l'état d'affichage partagé avec main.js ; rien n'est lu ni écrit ailleurs.
import { anneau, caillou, cometeJeu, corps, dessinerCiel, famille, fanion, fissures, lune, texteCiel, vaisseau, viseur } from "./atlas.js";
import { dansAlbum, releve } from "./carnet.js";
import { COMETE, tete } from "./comete.js";
import { INCL, PHOTO } from "./niveau.js";
import { PHYS } from "./gravite.js";
import { pointOrbite } from "./orbite.js";
import { remarquable } from "./remarquables.js";
import { distance, planeteProche, prediction, vitesse, vitesseSortie } from "./physique.js";
import { P, T, ecrire, flechePlume, plein, plume, ptsCercle, ptsLigne, tiretsPlume } from "./plume.js";
import { diametre, km, kms } from "./unites.js";

// La trace reste à l'encre FRAIS s, puis pâlit jusqu'à disparaître à OUBLI s : le niveau ne se surcharge pas.
const FRAIS = 1.2, OUBLI = 4.5;
const pale = (age) => Math.max(0, Math.min(1, 1 - (age - FRAIS) / (OUBLI - FRAIS)));
const deg = (a) => Math.round(Math.abs((((a * 180) / Math.PI + 540) % 360) - 180));
const nom = (m, p) => (p.remarquable || (p === m.p0 ? 'départ' : `${'ABCDEFGHKLMNPRSTVW'[p.teinte % 18]}-${((Math.round(p.x * 7 + p.y * 13) % 89) + 89) % 89 + 10}`));

// À appeler à chaque image (main.js) : trace datée, un repère toutes les 0,25 s, oubli des plus vieux.
export function noterTrace(v, dt) {
  const m = v.monde, j = m.joueur;
  if (m.decollage) return;
  v.horloge = (v.horloge || 0) + dt; v.tRep = (v.tRep || 0) + dt;
  v.trace.push(j.x, j.y, v.horloge);
  if (v.tRep >= 0.25) { v.tRep -= 0.25; v.reperes.push(j.x, j.y, v.horloge); }
  for (const L of [v.trace, v.reperes]) while (L.length && v.horloge - L[2] > OUBLI) L.splice(0, 3);
  v.notes = v.notes.filter((n) => v.horloge - n.t < OUBLI);
}

// Accroche et lâcher, vus d'une image à l'autre : l'orbite se trace au compas, le lâcher laisse une note.
function suivrePrise(v, now) {
  const m = v.monde, avant = v.priseVue;
  if (m.prise === avant) return;
  if (m.prise) v.compas = m.prise.mode === 'orbite' ? { E0: m.prise.E, t0: now } : null;
  else if (avant && !m.decollage) {
    const j = m.joueur, av = Math.atan2(j.vy, j.vx), ar = Math.atan2(j.y - avant.p.y, j.x - avant.p.x);
    v.notes.push({ x: j.x, y: j.y, av, ar, t: v.horloge || 0, txt: `saut ${(v.niveau ? v.niveau.sauts : m.sauts) || 1} : ${kms(vitesse(m))}` });
    v.gicle = { x: j.x, y: j.y, a: av + Math.PI, t0: now };
  }
  v.priseVue = m.prise;
}

export function dessiner(v) {
  const { ctx, monde: m, W, H, dpr } = v, j = m.joueur, s = v.echelle, e = v.niveau, cibles = e ? e.cibles.filter((c) => !e.faites.has(c)) : m.cible ? [m.cible] : [];
  const now = performance.now(), vue = Math.max(W, H) / s / 1.6 + 60;
  P.ctx = ctx; P.s = s; suivrePrise(v, now);
  const ecran = (x, y) => [W / 2 + (x - j.x) * s, H / 2 + (y - j.y) * s];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - j.x * s), dpr * (H / 2 - j.y * s));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Quadrillage du monde : 100 px, plus marqué tous les 500 (la vitesse se lit au défilement).
  const th = m.theme || {}, trous = m.planetes.filter((p) => p.trou);
  quadrillage(j, vue, s, trous.filter((t) => Math.hypot(t.x - j.x, t.y - j.y) < vue + 3000), th.millimetre);
  dessinerCiel(m, vue);
  if (Number.isFinite(m.rayon) && Math.hypot(j.x, j.y) > m.rayon - vue * 1.5) { // bord de galaxie : papier voilé et hachuré
    const R = m.rayon; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R + 9000, 0, 7); ctx.moveTo(R, 0); ctx.arc(0, 0, R, 0, 7); ctx.clip('evenodd'); // un arc « à rebours » de 0 à 7 ne fait pas le tour
    ctx.fillStyle = T.voile; ctx.fillRect(j.x - vue, j.y - vue, 2 * vue, 2 * vue);
    ctx.strokeStyle = T.cr; ctx.lineWidth = 1.1 / s; const pas = 14 / s, d0 = Math.floor((j.x - j.y - 2 * vue) / pas) * pas;
    for (let d = d0; d < j.x - j.y + 2 * vue; d += pas) { ctx.beginPath(); ctx.moveTo(d + j.y - vue, j.y - vue); ctx.lineTo(d + j.y + vue, j.y + vue); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = T.ink; ctx.lineWidth = 1.5 / s; ctx.setLineDash([10 / s, 6 / s]);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  const proche = !m.prise && !m.decollage ? planeteProche(m) : null;
  const vis = m.planetes.filter((p) => Math.abs(p.x - j.x) < vue + 9 * p.R && Math.abs(p.y - j.y) < vue + 9 * p.R);
  // Portées de la gravité : toutes au crayon léger, plus appuyées pour celles où l'on se trouve.
  ctx.lineWidth = 1 / s; ctx.setLineDash([2 / s, 5 / s]);
  for (const p of vis) { if (!p.mu) continue; ctx.strokeStyle = distance(m, p) < 9 * p.R ? T.cr : T.cr2; ctx.beginPath(); ctx.arc(p.x, p.y, 9 * p.R, 0, 7); ctx.stroke(); }
  ctx.setLineDash([]);
  for (const p of e ? e.eclats : []) { // l'éclat d'une friable : quelques traits rouges, un quart de seconde
    if (p.eclatee === undefined || e.temps - p.eclatee > 0.25) continue;
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 2 * Math.PI + p.teinte, c = Math.cos(a), si = Math.sin(a); plume([p.x + p.R * c, p.y + p.R * si, p.x + 2.6 * p.R * c, p.y + 2.6 * p.R * si], 2.2, T.rouge, p.teinte + k, 0.2); }
  }
  for (const p of vis) {
    if (p.trou) { trou(p); continue; }
    if (p.caillou) { caillou(p); continue; }
    const tenue = m.prise && m.prise.p === p, bague = famille(p) === 1, lunes = th.lunes && Math.floor(p.teinte * 10) % 4 === 0;
    const double = th.doubles && bague && { ...p, teinte: p.teinte + 3, R: p.R * 1.18 }, tire = !p.motif && th.etirees && etirer(p, trous);
    if (p.motif) { // remarquable : son propre dessin, sans lune, anneau ni étirement du thème
      remarquable(p, p.motif); if (tenue) plume(ptsCercle(p.x, p.y, p.R, p.teinte), 3.6, T.ink, p.teinte, 0.4);
    } else {
      if (lunes) lune(p, now, false);
      if (bague) { anneau(p, Math.PI, 2 * Math.PI); if (double) anneau(double, Math.PI, 2 * Math.PI, 1.2); }
      corps(p);
      plume(ptsCercle(p.x, p.y, p.R, p.teinte), tenue ? 3.6 : 1.9, T.ink, p.teinte, 0.4);
      if (bague) { anneau(p, 0, Math.PI); if (double) anneau(double, 0, Math.PI, 1.2); }
      if (tire) ctx.restore();
      if (p.friable) fissures(p);
      if (lunes) lune(p, now, true);
    }
    if (cibles.includes(p)) { plume(ptsCercle(p.x, p.y, p.R * 1.32, p.teinte + 3, 1.15, 0.9), 2.6, T.rouge, p.teinte + 3); plume(ptsCercle(p.x, p.y, p.R * 1.45, p.teinte + 7, 0.9, 0.88), 2, T.rouge, p.teinte + 7); }
    if (e && releve(e.n.galaxie, p)) fanion(p);
    if ((p.remarquable && !p.vue) || (e && !dansAlbum(e.n.galaxie, `famille-${famille(p)}`))) viseur(p, PHOTO); // à photographier
    if (e && e.visitees.has(p)) { const x = p.x + p.R * 0.9, y = p.y + p.R * 0.9; plume([x - 7 / s, y - 2 / s, x - 2 / s, y + 5 / s, x + 10 / s, y - 9 / s], 2.4, T.ink, p.teinte, 0.2); } // explorer : coche
    ctx.fillStyle = T.ink; ctx.fillRect(p.x - 1.5 / s, p.y - 1.5 / s, 3 / s, 3 / s);
    if (!cibles.includes(p)) { const a = -0.75 - (bague ? 0.5 : 0), x1 = p.x + (p.R + 4 / s) * Math.cos(a), y1 = p.y + (p.R + 4 / s) * Math.sin(a), x2 = x1 + 16 / s, y2 = y1 - 16 / s; plume([x1, y1, x2, y2, x2 + 14 / s, y2], 1, T.crayon, p.teinte, 0.2); }
  }
  for (const c of m.cometes) cometeJeu(c, tete(c, m.t), COMETE.R, COMETE.largeur, COMETE.queue);
  if (e) objectif(e, s);
  // Cote jusqu'à la planète qui accrocherait si l'on appuyait maintenant.
  let cote = null;
  if (proche) {
    const a = Math.atan2(proche.y - j.y, proche.x - j.x), d = distance(m, proche) - proche.R, x1 = j.x + (14 / s) * Math.cos(a), y1 = j.y + (14 / s) * Math.sin(a);
    const x2 = j.x + d * Math.cos(a), y2 = j.y + d * Math.sin(a), nx = (-Math.sin(a) * 5) / s, ny = (Math.cos(a) * 5) / s;
    ctx.strokeStyle = T.cr; ctx.lineWidth = 1 / s; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x1 + nx, y1 + ny); ctx.moveTo(x2 - nx, y2 - ny); ctx.lineTo(x2 + nx, y2 + ny); ctx.stroke();
    cote = { x: (x1 + x2) / 2 + nx * 2.4, y: (y1 + y2) / 2 + ny * 2.4, d, a };
  }
  // Orbite tenue, tracée au compas à l'accroche, avec son schéma : grand axe, péri, apo, excentricité.
  let schema = null;
  if (m.prise && m.prise.mode === 'orbite') {
    const o = m.prise, k = v.compas ? Math.min(1, (now - v.compas.t0) / 380) : 1, E0 = v.compas ? v.compas.E0 : o.E, n = Math.max(2, Math.round(96 * k)), pts = [];
    for (let i = 0; i <= n; i++) { const q = pointOrbite(o, E0 + (i / 96) * 2 * Math.PI); pts.push(q.x, q.y); }
    ctx.strokeStyle = T.ink; ctx.lineWidth = 1.3 / s; ctx.setLineDash([6 / s, 4 / s]); ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke(); ctx.setLineDash([]);
    if (k === 1) {
      let pe = 0, ap = 0, dpe = Infinity, dap = 0;
      for (let i = 0; i < pts.length; i += 2) { const d = Math.hypot(pts[i] - o.p.x, pts[i + 1] - o.p.y); if (d < dpe) { dpe = d; pe = i; } if (d > dap) { dap = d; ap = i; } }
      schema = { pe: [pts[pe], pts[pe + 1]], ap: [pts[ap], pts[ap + 1]], e: (dap - dpe) / (dap + dpe), p: o.p };
      if (schema.e > 0.04) { ctx.strokeStyle = T.cr; ctx.lineWidth = 1 / s; ctx.setLineDash([8 / s, 3 / s]); ctx.beginPath(); ctx.moveTo(...schema.pe); ctx.lineTo(...schema.ap); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  if (m.prise && m.prise.mode === 'corde') { // réglage « corde » : le filin à l'encre, en pointillé quand il est lâche
    const p = m.prise.p, tendue = distance(m, p) >= m.prise.L - 0.5;
    if (tendue) plume(ptsLigne(p.x, p.y, j.x, j.y, 4, 0), 1.8, T.ink, 4, 0.1, plein); else tiretsPlume([p.x, p.y, j.x, j.y], T.ink, 1.4);
  }
  // Trace à la plume, tronçon par tronçon selon son âge ; repères de temps (un point toutes les 0,25 s : espacés = rapide).
  const age = (t) => (v.horloge || 0) - t;
  for (let i = 0; i + 3 < v.trace.length; i += 30) {
    const al = pale(age(v.trace[i + 2])); if (!al) continue;
    const pts = []; for (let k = i; k < Math.min(i + 34, v.trace.length); k += 3) pts.push(v.trace[k], v.trace[k + 1]);
    ctx.globalAlpha = al; plume(pts, 2.3, T.ink, i / 30, 0.5, plein);
  }
  ctx.fillStyle = T.ink;
  for (let i = 0; i < v.reperes.length; i += 3) { const al = pale(age(v.reperes[i + 2])); if (!al) continue; ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(v.reperes[i], v.reperes[i + 1], 2.6 / s, 0, 7); ctx.fill(); }
  for (const n of v.notes) { // rapporteur entre le rayon de la planète quittée et la direction de départ
    const al = pale(age(n.t)); if (!al) continue; ctx.globalAlpha = al;
    plume(ptsLigne(n.x, n.y, n.x + (40 / s) * Math.cos(n.ar), n.y + (40 / s) * Math.sin(n.ar), 3, 0), 1, T.crayon, 3, 0.2);
    const d = Math.atan2(Math.sin(n.av - n.ar), Math.cos(n.av - n.ar)), arc = [];
    for (let i = 0; i <= 12; i++) { const a = n.ar + (d * i) / 12; arc.push(n.x + (26 / s) * Math.cos(a), n.y + (26 / s) * Math.sin(a)); }
    plume(arc, 1.2, T.ink, 9, 0.2);
  }
  ctx.globalAlpha = 1;
  if (v.gicle && now - v.gicle.t0 < 900) { // coup de plume au lâcher : quelques traits qui giclent à l'arrière
    const g = v.gicle, t = (now - g.t0) / 1000, k = Math.min(1, t / 0.12); ctx.globalAlpha = 1 - t / 0.9;
    for (let i = -2; i <= 2; i++) { const b = g.a + i * 0.32, l = ((22 + 9 * ((((i * 7 + 3) % 4) + 4) % 4)) / s) * k, r0 = 12 / s; if (l > 0.5 / s) plume(ptsLigne(g.x + r0 * Math.cos(b), g.y + r0 * Math.sin(b), g.x + (r0 + l) * Math.cos(b), g.y + (r0 + l) * Math.sin(b), i + 4, 0.05), 2, T.ink, i + 4, 0.2); }
    ctx.globalAlpha = 1;
  }
  // Ce qu'on choisit (décollage, orbite tenue) au stylo rouge : trajectoire prévue et direction du lâcher ; en vol, à l'encre.
  const vise = m.decollage || (m.prise && v.voirPred);
  const pred = vise ? prediction(m, 1.6, PHYS.dt * 4) : []; // pas ×4 : l'aperçu à chaque image coûtait cher sur téléphone
  tiretsPlume(pred, T.rouge, 2.3);
  if (pred.trou && pred.length) { // l'aperçu finit dans un trou noir : une croix au bout
    const x = pred[pred.length - 2], y = pred[pred.length - 1], h = 13 / s;
    plume([x - h, y - h, x + h, y + h], 3, T.rouge, 1, 0.2); plume([x - h, y + h, x + h, y - h], 3, T.rouge, 2, 0.2);
  }
  const vit = m.decollage ? m.force : vitesse(m), ang = Math.atan2(j.vy, j.vx), choisi = m.decollage || m.prise, L = (choisi ? 0.3 : 0.22) * vit;
  const x2 = j.x + L * Math.cos(ang), y2 = j.y + L * Math.sin(ang);
  if (vit > 1) flechePlume(j.x + (16 / s) * Math.cos(ang), j.y + (16 / s) * Math.sin(ang), x2 + (7 / s) * Math.cos(ang), y2 + (7 / s) * Math.sin(ang), choisi ? T.rouge : T.ink, choisi ? 3.6 : 2.2, 11);
  vaisseau(j.x, j.y, vit > 1 ? ang : -Math.PI / 2, th.fusee);

  // ---- Annotations, en pixels d'écran ----
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  texteCiel(m, vue, ecran, W, H);
  for (const p of vis) {
    if (cibles.includes(p) || !p.mu && !p.trou) continue; // pas d'étiquette aux cailloux ni aux éboulis
    if (p.trou) { const [x, y] = ecran(p.x, p.y); ecrire('trou noir', x + p.horizon * s + 12, y - p.horizon * s - 8, T.ink, 13); continue; }
    const [x, y] = ecran(p.x, p.y), r = p.R * s, a = -0.75 - (famille(p) === 1 ? 0.5 : 0), lx = x + (r + 4) * Math.cos(a) + 34, ly = y + (r + 4) * Math.sin(a) - 16;
    ecrire(nom(m, p), lx, ly - 1, p === proche || (m.prise && m.prise.p === p) ? T.ink : T.crayon, 11);
    ecrire(`Ø ${diametre(p.R)}`, lx, ly + 12, T.crayon, 9);
  }
  for (const c of cibles) { const [x, y] = ecran(c.x, c.y), r = c.R * s; ecrire('cible', x + r * 1.5 + 10, y - r, T.rouge, 14, { rot: -0.1 }); }
  if (e) texteObjectifs(e, ecran);
  if (cote) { const [x, y] = ecran(cote.x, cote.y); ecrire(km(cote.d), x, y, T.crayon, 11, { align: 'center', rot: Math.abs(cote.a) > Math.PI / 2 ? cote.a + Math.PI : cote.a }); }
  if (schema) {
    const [xp, yp] = ecran(...schema.pe), [xa, ya] = ecran(...schema.ap), [xc, yc] = ecran(schema.p.x, schema.p.y);
    if (schema.e > 0.04) { ecrire('péri', xp + (xp - xc) * 0.25, yp + (yp - yc) * 0.25, T.crayon, 10, { align: 'center' }); ecrire('apo', xa + (xa - xc) * 0.12, ya + (ya - yc) * 0.12, T.crayon, 10, { align: 'center' }); }
    ecrire(`e = ${schema.e.toFixed(2).replace('.', ',')}`, xc, yc + schema.p.R * s + 18, T.ink, 11, { align: 'center' });
  }
  for (const n of v.notes) {
    const al = pale(age(n.t)); if (!al) continue; ctx.globalAlpha = al;
    const [x, y] = ecran(n.x, n.y), b = n.ar + Math.atan2(Math.sin(n.av - n.ar), Math.cos(n.av - n.ar)) / 2;
    ecrire(`${deg(n.av - n.ar)}°`, x + 40 * Math.cos(b), y + 40 * Math.sin(b), T.ink, 11, { align: 'center' });
    ecrire(n.txt, x - 16, y + 26, T.ink, 12, { align: 'right' });
  }
  ctx.globalAlpha = 1;
  if (vit > 1) {
    const [px, py] = ecran(x2, y2), dr = Math.cos(ang) >= 0, ax = px + (dr ? 14 : -14), o = { align: dr ? 'left' : 'right' };
    if (m.decollage) ecrire(kms(vit), ax, py - 12, T.rouge, 14, o);
    else if (m.prise) { const so = vitesseSortie(m, m.prise.p); ecrire(Number.isFinite(so) ? `sortie ${kms(so)}` : 'encore captif !', ax, py - 12, T.rouge, 14, o); }
    else ecrire(`v = ${kms(vit)}`, ax, py - 10, T.ink, 11, o);
  }
  graduations(m, ecran, W, H, s);
  const a = flecheCible(v, e, cibles, ecran);
  flechesTrous(v, trous, ecran, a);
}

// Trou noir : horizon plein d'encre, disque d'accrétion en spirales fines.
export function trou(p) {
  const { ctx } = P, h = p.horizon, now = performance.now() / 1000;
  ctx.fillStyle = T.ink; ctx.beginPath(); ctx.arc(p.x, p.y, h, 0, 7); ctx.fill();
  for (let k = 0; k < 4; k++) {
    const pts = [], a0 = now * (0.9 - k * 0.15) + k * 1.7;
    for (let i = 0; i <= 40; i++) { const a = a0 + (i / 40) * 4.2, r = h * (1.25 + k * 0.32 + (i / 40) * 0.5); pts.push(p.x + r * Math.cos(a), p.y + r * Math.sin(a)); }
    plume(pts, 1.4 - k * 0.2, T.ink, k + 11, 0.3);
  }
}

// Zone autour de la cible (« à moins de X ») et anneaux au stylo rouge, pour ne pas se fondre dans le décor à
// l'encre. raccourci : une porte de vitesse a le même dessin, sauf son étiquette ; un visuel à elle viendra avec
// la galaxie qui les introduit.
function objectif(e, s) {
  const { ctx } = P;
  if (e.o.distance) for (const c of e.cibles) if (!e.faites.has(c)) { ctx.strokeStyle = T.rouge; ctx.lineWidth = 1.4 / s; ctx.setLineDash([3 / s, 6 / s]); ctx.beginPath(); ctx.arc(c.x, c.y, e.o.distance, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  for (const [n, a] of e.anneaux.entries()) bague(a, n * 5 + 1, s);
}
// Un anneau vu en perspective, comme ceux des planètes : moitié arrière pâle, moitié avant hachurée et appuyée.
// On le passe dans l'ellipse dessinée (dansAnneau, niveau.js). Passé : trait au crayon et coche.
export function bague(a, g, s) {
  const { ctx } = P, c = T.rouge, ep = Math.min(14 / s, a.r * 0.22), ri = a.r - ep, ROT = a.rot;
  const ell = (r, de, fin, sens = false) => ctx.ellipse(a.x, a.y, r, r * INCL, ROT, de, fin, sens);
  if (a.passe) {
    ctx.globalAlpha = 0.45; ctx.strokeStyle = T.crayon; ctx.lineWidth = 1.1 / s; ctx.beginPath(); ell(a.r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    plume([a.x - a.r * 0.18, a.y, a.x - a.r * 0.04, a.y + a.r * 0.14, a.x + a.r * 0.22, a.y - a.r * 0.18], 2, T.crayon, g, 0.3, plein);
    return;
  }
  // Lavis dans l'ellipse : la zone où l'on passe.
  ctx.fillStyle = T.lavis; ctx.beginPath(); ell(ri, 0, 7); ctx.fill();
  for (const [de, fin, al, w] of [[Math.PI, 2 * Math.PI, 0.3, 1], [0, Math.PI, 0.6, 1.7]]) {
    ctx.save(); ctx.beginPath(); ell(a.r, de, fin); ell(ri, fin, de, true); ctx.clip();
    ctx.strokeStyle = c; ctx.globalAlpha = al; ctx.lineWidth = 0.9 / s; ctx.beginPath();
    for (let d = -a.r * 2; d < a.r * 2; d += 4 / s) { ctx.moveTo(a.x + d - a.r, a.y + a.r); ctx.lineTo(a.x + d + a.r, a.y - a.r); }
    ctx.stroke(); ctx.restore();
    ctx.globalAlpha = al === 0.3 ? 0.55 : 1; ctx.strokeStyle = c;
    ctx.lineWidth = w / s; ctx.beginPath(); ell(a.r, de, fin); ctx.stroke();
    ctx.lineWidth = (w * 0.6) / s; ctx.beginPath(); ell(ri, de, fin); ctx.stroke();
  }
  // Repères de visée, dans le plan de l'anneau : ils rétrécissent avec la perspective.
  const plan = (r, t) => [a.x + r * Math.cos(t) * Math.cos(ROT) - r * INCL * Math.sin(t) * Math.sin(ROT), a.y + r * Math.cos(t) * Math.sin(ROT) + r * INCL * Math.sin(t) * Math.cos(ROT)];
  ctx.strokeStyle = c; ctx.lineWidth = 1.3 / s;
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2 + Math.PI / 4, [x1, y1] = plan(ri, t), [x2, y2] = plan(ri - 11 / s, t);
    ctx.globalAlpha = Math.sin(t) > 0 ? 1 : 0.55; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function texteObjectifs(e, ecran) {
  const s = P.s;
  if (e.o.distance) for (const c of e.cibles) if (!e.faites.has(c)) { const [x, y] = ecran(c.x, c.y - e.o.distance); ecrire(`à moins de ${km(e.o.distance)}`, x, y - 12, T.rouge, 12, { align: 'center' }); }
  for (const a of e.anneaux) {
    const [x, y] = ecran(a.x, a.y - a.r);
    if (a.passe) ecrire('passé', x, y - 10, T.crayon, 11, { align: 'center' });
    else if (a.vmin) ecrire(`porte : ${kms(a.vmin)} au moins`, x, y - 12 - 0.12 * a.r * s, T.rouge, 13, { align: 'center' });
  }
}

// Graduations du monde (en km) le long des bords gauche et bas, comme le cadre d'un relevé.
function graduations(m, ecran, W, H, s) {
  const { ctx } = P, j = m.joueur, n = (u) => km(u).replace(' km', '');
  ctx.strokeStyle = T.crayon; ctx.lineWidth = 1;
  for (let y = Math.ceil((j.y - H / 2 / s) / 100) * 100; y < j.y + H / 2 / s; y += 100) {
    const [, sy] = ecran(0, y); if (sy < 90 || sy > H - 70) continue;
    const g = y % 500 === 0; ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(g ? 10 : 5, sy); ctx.stroke();
    if (g) ecrire(n(y), 13, sy, T.crayon, 9);
  }
  for (let x = Math.ceil((j.x - W / 2 / s) / 100) * 100; x < j.x + W / 2 / s; x += 100) {
    const [sx] = ecran(x, 0); if (sx < 30) continue;
    const g = x % 500 === 0; ctx.beginPath(); ctx.moveTo(sx, H); ctx.lineTo(sx, H - (g ? 10 : 5)); ctx.stroke();
    if (g) ecrire(n(x), sx, H - 64, T.crayon, 9, { align: 'center' });
  }
}

// Flèche au stylo rouge au bord de l'écran vers la cible ou l'anneau restant le plus proche, quand il est hors champ.
// Point du bord de l'écran dans la direction d'un objet hors champ : sous le haut de l'écran (état du niveau,
// boutons), au-dessus du message. Rend [x, y, angle].
function bord(v, sx, sy) {
  const { W, H } = v, h = (v.haut || 100) + 30, bas = H - 120, cx = W / 2, cy = (h + bas) / 2, dx = sx - cx, dy = sy - cy;
  const k = Math.min((dx > 0 ? W - 30 - cx : cx - 30) / Math.abs(dx || 1e-9), (dy > 0 ? bas - cy : cy - h) / Math.abs(dy || 1e-9));
  return [cx + dx * k, cy + dy * k, Math.atan2(dy, dx)];
}

// Trou noir hors champ à moins de 1 500 px : flèche à l'encre au bord de l'écran. Sur un téléphone en portrait, on ne
// voit que 450 px de chaque côté, moins que la portée du trou (~540 px). `ac` : angle de la flèche de cible, si elle
// est tracée ; l'étiquette se décale pour ne pas la chevaucher.
function flechesTrous(v, trous, ecran, ac) {
  const { W, H, echelle: s } = v, j = v.monde.joueur;
  for (const t of trous) {
    const [sx, sy] = ecran(t.x, t.y), d = Math.hypot(t.x - j.x, t.y - j.y), r = t.horizon * s;
    if (d > 1500 || (sx > -r && sx < W + r && sy > -r && sy < H + r)) continue;
    const [x, y, a] = bord(v, sx, sy), dec = ac !== undefined && Math.abs(Math.atan2(Math.sin(a - ac), Math.cos(a - ac))) < 0.5 ? 22 : 0;
    P.s = 1; flechePlume(x - 26 * Math.cos(a), y - 26 * Math.sin(a), x, y, T.ink, 2.6, 21); P.s = s;
    ecrire(`trou noir : ${km(d - t.horizon)}`, x - Math.cos(a) * 70, y - Math.sin(a) * 40 - dec, T.ink, 13, { align: 'center' });
  }
}

// Rend l'angle de la flèche tracée, ou undefined.
function flecheCible(v, e, cibles, ecran) {
  const { W, H, echelle: s } = v, j = v.monde.joueur;
  const reste = (e ? e.anneaux.filter((a) => !a.passe).map((a) => ({ x: a.x, y: a.y, R: a.r })) : []).concat(cibles.map((c) => ({ x: c.x, y: c.y, R: c.R, cible: true })));
  const c = reste.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0];
  if (!c) return;
  const [sx, sy] = ecran(c.x, c.y), rr = c.R * s;
  if (sx > -rr && sx < W + rr && sy > -rr && sy < H + rr) return;
  const [x, y, a] = bord(v, sx, sy);
  P.s = 1; flechePlume(x - 26 * Math.cos(a), y - 26 * Math.sin(a), x, y, T.rouge, 2.6, 21); P.s = s;
  ecrire(`${c.cible ? 'cible' : 'anneau'} : ${km(Math.hypot(c.x - j.x, c.y - j.y) - c.R)}`, x - Math.cos(a) * 70, y - Math.sin(a) * 40, T.rouge, 13, { align: 'center' });
  return a;
}

// Quadrillage du monde : 100 px, plus marqué tous les 500 (la vitesse se lit au défilement). Près d'un trou noir
// (toutes les galaxies), chaque point de ligne glisse vers lui, d'autant plus qu'il est proche : la grille se creuse.
function quadrillage(j, vue, s, trous, mm) {
  const { ctx } = P;
  if (mm) { // papier millimétré : un trait fin tous les 20 px, sous la grille de 100
    ctx.strokeStyle = T.g1; ctx.lineWidth = 0.5 / s; ctx.beginPath();
    for (let x = Math.floor((j.x - vue) / 20) * 20; x < j.x + vue; x += 20) { ctx.moveTo(x, j.y - vue); ctx.lineTo(x, j.y + vue); }
    for (let y = Math.floor((j.y - vue) / 20) * 20; y < j.y + vue; y += 20) { ctx.moveTo(j.x - vue, y); ctx.lineTo(j.x + vue, y); }
    ctx.stroke();
  }
  const pas = trous.length ? Math.max(20, vue / 50) : 2 * vue, marge = trous.length ? 400 : 0;
  // Un trou après l'autre, chacun depuis le point déjà glissé : chaque glissement garde l'ordre des points, leur
  // suite aussi, donc deux trous proches ne font pas se croiser les lignes (une somme les croisait).
  const pli = (x, y) => { let px = x, py = y; for (const t of trous) { const dx = t.x - px, dy = t.y - py, k = 0.97 * Math.exp(-Math.hypot(dx, dy) / 700); px += dx * k; py += dy * k; } return [px, py]; };
  ctx.lineWidth = 1 / s;
  for (const vert of [true, false]) {
    const a0 = vert ? j.x : j.y, b0 = vert ? j.y : j.x;
    for (let a = Math.floor((a0 - vue - marge) / 100) * 100; a < a0 + vue + marge; a += 100) {
      ctx.strokeStyle = a % 500 ? T.g1 : T.g2; ctx.beginPath();
      for (let b = b0 - vue - marge; b <= b0 + vue + marge + pas / 2; b += pas) { const [x, y] = vert ? pli(a, b) : pli(b, a); ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
}

// Planète étirée vers un trou noir proche (thème « étirées ») : le dessin seul, la physique garde un cercle.
// Ouvre un ctx.save() que l'appelant referme ; renvoie false si aucun trou n'est assez près.
function etirer(p, trous) {
  const { ctx } = P; let t = null, d = 1100;
  for (const u of trous) { const du = Math.hypot(u.x - p.x, u.y - p.y); if (du < d) { d = du; t = u; } }
  if (!t) return false;
  const k = 0.18 * (1 - d / 1100), a = Math.atan2(t.y - p.y, t.x - p.x);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.scale(1 + k, 1 - 0.6 * k); ctx.rotate(-a); ctx.translate(-p.x, -p.y);
  return true;
}

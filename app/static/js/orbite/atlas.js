// Atlas du ciel (charte « carnet ») : étoiles à la magnitude, constellations, nébuleuses au pointillé, comètes et
// formules en marge, semées par zones de 600 px et toujours les mêmes pour une galaxie ; puis les quatre familles de
// planètes et le vaisseau. Purement visuel : rien ici ne touche à la physique.
import { rngGraine } from "./gravite.js";
import { N, P, T, ecrire, plein, plume, ptsCercle, ptsLigne } from "./plume.js";

const FORMULES = ['F = μ / r²', 'v² = μ (2/r − 1/a)', 'T² ∝ a³', 'v_lib = √(2μ/r)', 'Δv ?', 'r_p = a (1 − e)', 'L = r · v  (cste)', 'E = ½ v² − μ/r', 'portée : 9 R', 'à revoir !'];
const CONSTELLATIONS = ['la Fronde', 'le Compas', "l'Hameçon", 'la Corde', 'le Pendule', 'la Balance', 'le Sextant', 'la Plume', 'le Cerf-volant', "l'Ancre"];
const ZONE = 600;
const loin = (m, x, y, marge) => !m.planetes.some((p) => Math.hypot(p.x - x, p.y - y) < p.R * 3 + marge);

// Contenu d'une zone, tiré une fois puis gardé dans le monde (m.ciel) : il ne dépend que de la zone et de la graine
// de la galaxie (m.seed). Chaque galaxie a donc son ciel, le même à chaque niveau et à chaque visite.
function zone(m, i, k) {
  const zones = m.ciel || (m.ciel = new Map()), cle = i + ',' + k;
  if (zones.has(cle)) return zones.get(cle);
  const r = rngGraine((i * 92821 + k * 68917 + m.seed * 40503) >>> 0 || 1), Z = { etoiles: [], objets: [] };
  for (let n = 0; n < 11; n++) {
    const x = (i + r()) * ZONE, y = (k + r()) * ZONE, mag = r() ** 2.2;
    if (!m.planetes.some((p) => Math.hypot(p.x - x, p.y - y) < p.R * 1.4)) Z.etoiles.push({ x, y, t: 0.6 + 2.2 * mag });
  }
  const q = r(), x = (i + 0.2 + 0.6 * r()) * ZONE, y = (k + 0.2 + 0.6 * r()) * ZONE;
  if (loin(m, x, y, 140)) {
    if (q < 0.28) { // constellation : 4 à 6 étoiles reliées ; deux zones voisines n'ont pas le même nom
      const pts = []; let a = r() * 6.3, px = x, py = y;
      for (let n = 0, nb = 4 + Math.floor(r() * 3); n < nb; n++) { pts.push({ x: px, y: py, t: 1.6 + r() * 1.4 }); a += (r() - 0.5) * 2.2; const l = 70 + r() * 70; px += l * Math.cos(a); py += l * Math.sin(a); }
      Z.objets.push({ k: 'c', x, y, pts, nom: (m.theme?.constellations || CONSTELLATIONS)[(((i * 7 + k * 3 + m.seed) % 10) + 10) % 10] });
    } else if (q < 0.45) { // nébuleuse : un nuage de points au crayon
      const pts = [];
      for (let n = 0; n < 240; n++) { const u = Math.sqrt(-2 * Math.log(r() + 1e-9)), a = r() * 6.3, e = 0.55 + 0.45 * Math.sin(a * 2 + x); pts.push(x + 85 * u * Math.cos(a) * e, y + 55 * u * Math.sin(a)); }
      Z.objets.push({ k: 'n', x, y, pts, n: 10 + Math.floor(r() * 80) });
    } else if (q < 0.52) { if (!m.cometes.length) Z.objets.push({ k: 'k', x, y, a: r() * 6.3, n: 10 + Math.floor(r() * 80) }); } // comète (de décor : aucune là où il y en a de vraies)
    else if (q < 0.85) Z.objets.push({ k: 'f', x, y, txt: (m.theme?.formules || FORMULES)[Math.floor(r() * 10)], rot: (r() - 0.5) * 0.25 });
  }
  zones.set(cle, Z); return Z;
}
function chaqueZone(m, vue, fn) {
  const j = m.joueur;
  for (let i = Math.floor((j.x - vue) / ZONE); i <= Math.floor((j.x + vue) / ZONE); i++)
    for (let k = Math.floor((j.y - vue) / ZONE); k <= Math.floor((j.y + vue) / ZONE); k++) fn(zone(m, i, k));
}
function etoiles(L) { // pastilles d'atlas, une croix fine pour les plus brillantes ; un seul tracé (téléphone)
  const { ctx, s } = P; ctx.fillStyle = T.ink; ctx.beginPath();
  for (const { x, y, t } of L) { ctx.moveTo(x + t / s, y); ctx.arc(x, y, t / s, 0, 7); }
  ctx.fill(); ctx.strokeStyle = T.ink; ctx.lineWidth = 0.8 / s; ctx.beginPath();
  for (const { x, y, t } of L) if (t > 2.2) { ctx.moveTo(x - (3 * t) / s, y); ctx.lineTo(x + (3 * t) / s, y); ctx.moveTo(x, y - (3 * t) / s); ctx.lineTo(x, y + (3 * t) / s); }
  ctx.stroke();
}

// Dans le repère du monde, sous les planètes.
export function dessinerCiel(m, vue) {
  const { ctx, s } = P;
  chaqueZone(m, vue, (Z) => {
    ctx.globalAlpha = 0.7; etoiles(Z.etoiles); ctx.globalAlpha = 1;
    for (const o of Z.objets) {
      if (o.k === 'c') {
        ctx.strokeStyle = T.cr2; ctx.lineWidth = 1 / s; ctx.beginPath(); o.pts.forEach((p, n) => (n ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        etoiles(o.pts);
      }
      if (o.k === 'n') { ctx.fillStyle = T.crayon; ctx.beginPath(); for (let n = 0; n < o.pts.length; n += 2) ctx.rect(o.pts[n], o.pts[n + 1], 1.3 / s, 1.3 / s); ctx.fill(); }
      if (o.k === 'k') { // tête à l'encre, queue en traits de plume qui s'écartent
        for (let n = -2; n <= 2; n++) {
          const b = o.a + n * 0.06, l = ((110 - Math.abs(n) * 18) / s) * Math.min(1, s * 2.2);
          plume(ptsLigne(o.x, o.y, o.x + l * Math.cos(b), o.y + l * Math.sin(b), n + o.n, 0.04), 1.4 - Math.abs(n) * 0.2, T.crayon, n + o.n, 0.3, (t) => 1 - t);
        }
        ctx.fillStyle = T.fill; ctx.beginPath(); ctx.arc(o.x, o.y, 4 / s, 0, 7); ctx.fill(); plume(ptsCercle(o.x, o.y, 4 / s, o.n), 1.6, T.ink, o.n, 0.1);
      }
    }
  });
}
// Comète du jeu (comete.js), maquette A choisie par gacarrere (10 déc.) : des mèches à la plume qui partent de la boule
// et s'écartent en s'effilant ; les deux mèches du bord tracent la limite de la zone qui souffle.
export function cometeJeu(c, q, R, [w0, w1], L) {
  const bx = -c.ux, by = -c.uy;
  for (const f of [-1, -0.7, -0.4, -0.15, 0.15, 0.4, 0.7, 1]) {
    const a = f * 1.2, sx = bx * Math.cos(a) - by * Math.sin(a), sy = bx * Math.sin(a) + by * Math.cos(a); // départ sur la boule
    const l = Math.min(q.queue, L * (0.72 + 0.28 * Math.abs(f))), w = ((w0 + ((w1 - w0) * l) / L) * f) / 2, pts = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, ond = 14 * Math.sin(t * 3 + f * 5) * t, d = l * t, lat = R * Math.sin(a) * (1 - t) + w * t + ond;
      pts.push(q.x + bx * (R * Math.cos(a) * (1 - t) + d) - by * lat, q.y + by * (R * Math.cos(a) * (1 - t) + d) + bx * lat);
    }
    plume(pts, Math.abs(f) === 1 ? 1.6 : 1, T.ombre, f * 7 + 3, 0.6, (t) => 1 - 0.85 * t);
  }
  // Tête : noyau givré (maquette d, gacarrere 10 déc.) : boule cabossée, aiguilles de givre sur l'avant.
  const ang = Math.atan2(c.uy, c.ux), bord = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * Math.PI, r = R * (1 + 0.12 * N(a * 1.6, 3)); bord.push(q.x + r * Math.cos(a), q.y + r * Math.sin(a)); }
  P.ctx.fillStyle = T.fill; P.ctx.beginPath(); P.ctx.moveTo(bord[0], bord[1]); for (let i = 2; i < bord.length; i += 2) P.ctx.lineTo(bord[i], bord[i + 1]); P.ctx.fill();
  plume(bord, 2.2, T.ink, 3, 0.1, plein);
  for (let k = -3; k <= 3; k++) { const a = ang + k * 0.32, co = Math.cos(a), si = Math.sin(a); plume([q.x + R * 1.15 * co, q.y + R * 1.15 * si, q.x + R * 1.6 * co, q.y + R * 1.6 * si], 1.1, T.ombre, k, 0.05, plein); }
}
// Dans le repère de l'écran : noms et numéros de catalogue. ecran(x, y) convertit un point du monde.
export function texteCiel(m, vue, ecran, W, H) {
  const s = P.s;
  chaqueZone(m, vue, (Z) => {
    for (const o of Z.objets) {
      const [x, y] = ecran(o.x, o.y);
      if (x < -200 || x > W + 200 || y < 80 || y > H + 80) continue; // rien sous le tableau de bord
      if (o.k === 'f') ecrire(o.txt, x, y, T.crayon, 12, { align: 'center', rot: o.rot });
      if (o.k === 'c') { const [a, b] = ecran(o.pts[0].x, o.pts[0].y); ecrire(o.nom, a + 8, b + 16, T.crayon, 11); }
      if (o.k === 'n') ecrire(`nébuleuse N ${o.n}`, x, y + 80 * s + 14, T.crayon, 10, { align: 'center' });
      if (o.k === 'k') ecrire(`comète C/${o.n}`, x - 10 * Math.cos(o.a), y - 14 * Math.sin(o.a) - 10, T.crayon, 10, { align: 'center' });
    }
  });
}

// ---- Planètes : quatre familles, toujours la même pour une planète (d'après sa teinte) ----
export const famille = (p) => Math.floor(p.teinte / 90); // 0 simple, 1 à anneau, 2 géante à bandes, 3 cratérisée
export const FAMILLES = ['planète lisse', 'planète à anneau', 'géante à bandes', 'planète cratérisée'];

// Demi-anneau incliné : la moitié arrière (de π à 2π) se dessine avant la planète, l'autre après.
export function anneau(p, de, a, w = 2) {
  const pts = [], rot = -0.35 + (p.teinte % 7) * 0.05;
  for (let i = 0; i <= 60; i++) {
    const t = de + ((a - de) * i) / 60, x = 1.9 * p.R * Math.cos(t), y = 0.45 * p.R * Math.sin(t);
    pts.push(p.x + x * Math.cos(rot) - y * Math.sin(rot), p.y + x * Math.sin(rot) + y * Math.cos(rot));
  }
  plume(pts, w, T.ink, p.teinte + de, 0.2, (t) => 0.6 + 0.4 * Math.sin(Math.PI * t));
}
// Corps de la planète : papier, ombre hachurée en bas à droite, bandes ou cratères selon la famille.
export function corps(p) {
  const { ctx, s } = P, type = famille(p);
  ctx.fillStyle = T.fill; ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, p.R * 0.98, 0, 7); ctx.clip();
  if (type === 2) for (const [dy, c] of [[-0.42, 0.1], [-0.05, -0.08], [0.36, 0.12]]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(p.x - p.R + 2 * p.R * t, p.y + p.R * (dy + c * Math.sin(Math.PI * t))); }
    plume(pts, 1.1, T.ombre, p.teinte + dy * 10, 0.2);
  }
  if (type === 3) { const r = rngGraine(p.teinte + 11); for (let n = 0; n < 3; n++) {
    const a = r() * 6.3, d = r() * 0.55 * p.R, cr = (0.13 + r() * 0.12) * p.R; plume(ptsCercle(p.x + d * Math.cos(a), p.y + d * Math.sin(a), cr, n + p.teinte), 1, T.ink, n, 0.1); } }
  ctx.restore();
  // Ombre : la planète moins un disque décalé vers la lumière (deux découpes, sinon le disque déborde hachuré).
  ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, 7); ctx.clip();
  ctx.beginPath(); ctx.rect(p.x - 2 * p.R, p.y - 2 * p.R, 4 * p.R, 4 * p.R); ctx.arc(p.x - p.R * 0.45, p.y - p.R * 0.45, p.R * 1.05, 0, 7); ctx.clip('evenodd');
  ctx.strokeStyle = T.ombre; ctx.lineWidth = 1 / s; ctx.beginPath();
  for (let k = -p.R * 3; k < p.R * 3; k += 4.5 / s) { ctx.moveTo(p.x + k - p.R, p.y - p.R); ctx.lineTo(p.x + k + p.R, p.y + p.R); }
  ctx.stroke(); ctx.restore();
}

// Le vaisseau, le nez dans la direction a : la fusée, la navette (ailes en delta, réacteur à l'accent) ou la sonde
// (deux panneaux solaires, une antenne).
export function vaisseau(x, y, a, type = 'fusee') {
  const { ctx, s } = P, k = 1.35 / s;
  const vers = (L) => L.flatMap(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k]);
  const forme = (L, w) => { const c = vers(L); ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 2) ctx.lineTo(c[i], c[i + 1]); ctx.fill(); plume(c, w, T.ink, 3, 0.05, plein); };
  if (type === 'sonde') {
    for (const g of [-1, 1]) {
      forme([[-3, g * 5], [3, g * 5], [3, g * 13], [-3, g * 13], [-3, g * 5]], 1.4);
      plume(vers([[0, g * 5], [0, g * 13]]), 0.8, T.ombre, 7, 0, plein); plume(vers([[0, g * 3.5], [0, g * 5]]), 1.2, T.ink, 9, 0, plein);
    }
    const [cx, cy] = vers([[0, 0]]); ctx.fillStyle = T.fill; ctx.beginPath(); ctx.arc(cx, cy, 4 * k, 0, 7); ctx.fill(); plume(ptsCercle(cx, cy, 4 * k, 3, 1.05), 1.8, T.ink, 3, 0.05, plein);
    plume(vers([[4, 0], [11, 0]]), 1.2, T.ink, 10, 0, plein); const [ax, ay] = vers([[11, 0]]); ctx.fillStyle = T.ink; ctx.beginPath(); ctx.arc(ax, ay, 1.3 * k, 0, 7); ctx.fill();
    return;
  }
  if (type === 'atterrisseur') { // une boîte sur deux pattes, l'antenne vers l'avant
    for (const g of [-1, 1]) { plume(vers([[-4, g * 3], [-10, g * 8]]), 1.3, T.ink, 6, 0, plein); plume(vers([[-10, g * 5.5], [-10, g * 10.5]]), 1.3, T.ink, 8, 0, plein); }
    forme([[6, -5], [-4, -5], [-4, 5], [6, 5], [6, -5]], 1.8);
    plume(vers([[1, -5], [1, 5]]), 0.9, T.ombre, 7, 0, plein); plume(vers([[6, 0], [11, -3], [13, -3]]), 1.1, T.ink, 9, 0, plein);
    return;
  }
  if (type === 'soucoupe') { // vue de profil, toujours à plat : seule la coupole penche vers l'avant
    const c = vers([[0, 0]]), r = 11 * k; ctx.fillStyle = T.fill;
    ctx.beginPath(); ctx.ellipse(c[0], c[1] - 1.5 * k, 5 * k, 4.5 * k, 0, Math.PI, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = T.ink; ctx.lineWidth = 1.3 / s; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(c[0], c[1], r, 3.6 * k, 0, 0, 7); ctx.fill(); ctx.lineWidth = 1.7 / s; ctx.stroke();
    ctx.fillStyle = T.ombre; for (const u of [-6, -2, 2, 6]) { ctx.beginPath(); ctx.arc(c[0] + u * k, c[1] + 0.6 * k, 0.9 * k, 0, 7); ctx.fill(); }
    plume([c[0] + Math.cos(a) * 6 * k, c[1] + Math.sin(a) * 6 * k, c[0] + Math.cos(a) * 14 * k, c[1] + Math.sin(a) * 14 * k], 1, T.crayon, 5, 0, plein); // le cap
    return;
  }
  if (type === 'navette') {
    for (const g of [-1, 1]) forme([[3, g * 2.4], [-6, g * 10], [-7, g * 10], [-5, g * 2.4], [3, g * 2.4]], 1.5);
    forme([[13, 0], [8, -2.6], [-7, -2.6], [-7, 2.6], [8, 2.6], [13, 0]], 1.8);
    plume(vers([[9, -1.2], [7, 0], [9, 1.2]]), 1.2, T.ink, 4, 0, plein); plume(vers([[-7, -1.5], [-10, 0], [-7, 1.5]]), 1.2, T.ombre, 5, 0, plein);
    return;
  }
  for (const L of [[[-2, -3.6], [-8, -7.5], [-6, -3.6]], [[-2, 3.6], [-8, 7.5], [-6, 3.6]]]) plume(vers(L), 1.6, T.ink, 7, 0.05, plein);
  const c = vers([[11, 0], [5, -3.6], [-6, -3.6], [-6, 3.6], [5, 3.6], [11, 0]]);
  ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 2) ctx.lineTo(c[i], c[i + 1]); ctx.fill();
  plume(c, 1.8, T.ink, 3, 0.05, plein);
  const [hx, hy] = vers([[3, 0]]); plume(ptsCercle(hx, hy, 1.6 * k, 4, 1.05), 1, T.ink, 4, 0, plein);
}

// Une lune décorative (thème « lunes ») : petite, sur une orbite en pointillé autour de sa planète, elle passe devant
// puis derrière. Sans gravité : rien ne la touche.
export function lune(p, now, devant) {
  const { ctx, s } = P, a = now / 6000 + p.teinte, rx = p.R * 2, ry = p.R * 0.9, x = p.x + rx * Math.cos(a), y = p.y + ry * Math.sin(a);
  if (devant !== Math.sin(a) > 0) return;
  if (!devant) { ctx.strokeStyle = T.cr2; ctx.lineWidth = 1 / s; ctx.setLineDash([3 / s, 5 / s]); ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  const l = { x, y, R: p.R * 0.26, teinte: p.teinte + 40 }; corps(l); plume(ptsCercle(x, y, l.R, l.teinte), 1.4, T.ink, l.teinte, 0.2);
}

// Un caillou d'amas : un bloc anguleux au trait, des points d'ombre à l'accent. Toujours le même pour sa teinte.
const formes = new Map(); // forme d'un caillou par teinte et taille : tirée une fois, pas à chaque image (téléphone)
function forme(R, g) {
  const cle = `${g}|${R}`; if (formes.has(cle)) return formes.get(cle);
  const rnd = rngGraine(g * 97 + 5), n = 7 + Math.floor(rnd() * 3), bord = [], points = [];
  for (let k = 0; k <= n; k++) { const a = ((k % n) / n) * 2 * Math.PI, r = R * (0.72 + 0.3 * rngGraine(g * 31 + (k % n))()); bord.push(r * Math.cos(a), r * Math.sin(a)); }
  for (let k = 0; k < R / 3; k++) { const a = 0.4 + rnd() * 2.4, d = R * 0.6 * Math.sqrt(rnd()); points.push(d * Math.cos(a), d * Math.sin(a)); }
  const f = { bord, points }; formes.set(cle, f); return f;
}
export function caillou(p, R = p.R, x = p.x, y = p.y, g = p.teinte) {
  const { ctx, s } = P, { bord, points } = forme(R, g), pts = bord.map((u, i) => u + (i % 2 ? y : x));
  ctx.fillStyle = T.fill; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.fill();
  plume(pts, 1.5, T.ink, g, 0.1, plein);
  ctx.fillStyle = T.ombre; ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) { const cx = x + points[i], cy = y + points[i + 1]; ctx.moveTo(cx + 0.9 / s, cy); ctx.arc(cx, cy, 0.9 / s, 0, 7); }
  ctx.fill();
}

// Planète friable : fissurée à l'accent ; elle éclate en cailloux une fois lâchée (niveau.js).
export function fissures(p) {
  const rnd = rngGraine(Math.round(p.teinte * 13));
  for (let k = 0; k < 3; k++) {
    const a = rnd() * 2 * Math.PI, pts = [p.x + p.R * Math.cos(a), p.y + p.R * Math.sin(a)];
    for (let i = 1; i <= 4; i++) { const r = p.R * (1 - 0.24 * i), d = (rnd() - 0.5) * 0.5; pts.push(p.x + r * Math.cos(a + d), p.y + r * Math.sin(a + d)); }
    plume(pts, 1.8, T.ink, p.teinte + k, 0.2);
  }
}
// Carte : un fanion planté sur chaque planète où l'on s'est déjà accroché dans cette galaxie (carnet.js).
export function fanion(p) {
  const { ctx, s } = P, a = -2.25, x = p.x + p.R * Math.cos(a), y = p.y + p.R * Math.sin(a), h = 16 / s;
  plume([x, y, x, y - h], 1.3, T.ink, p.teinte + 5, 0.05, plein);
  ctx.fillStyle = T.ombre; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - 9 / s, y - h + 3 / s); ctx.lineTo(x, y - h + 6 / s); ctx.fill();
}
// Album : le cadre de visée d'une planète remarquable pas encore photographiée ; ses coins sont sur le cercle où
// la photo se prend (r rayons).
export function viseur(p, r) {
  const h = p.R * r * Math.SQRT1_2, l = p.R * 0.7;
  for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const x = p.x + u * h, y = p.y + w * h;
    plume([x - u * l, y, x, y, x, y - w * l], 1.3, T.crayon, p.teinte + u + 2 * w, 0.1, plein);
  }
}

// Trou de ver en corne (corne.js ; maquette B, gacarrere 13 déc.) : pavillon creusé en spirale du côté où l'on entre,
// col étroit du côté où l'on sort, et la flèche rouge de la sortie (ce qui va arriver). R, L, col : CORNE.
export function corneJeu(c, R, L, col, fleche = 2.2 * L) {
  const { ctx, s } = P, PERS = 0.38, vx = -c.uy, vy = c.ux, rot = Math.atan2(c.uy, c.ux) + Math.PI / 2;
  const w = (t) => col + (R - col) * (1 - t) ** 2.4, pt = (t, k) => [c.bx + c.ux * L * t + vx * k * w(t), c.by + c.uy * L * t + vy * k * w(t)];
  const haut = [], bas = []; for (let i = 0; i <= 30; i++) { haut.push(...pt(i / 30, 1)); bas.push(...pt(i / 30, -1)); }
  const bouche = (r, x, y) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * PERS, rot, 0, 7); };
  ctx.save(); ctx.beginPath(); for (let i = 0; i < haut.length; i += 2) ctx.lineTo(haut[i], haut[i + 1]); for (let i = bas.length - 2; i >= 0; i -= 2) ctx.lineTo(bas[i], bas[i + 1]);
  ctx.closePath(); ctx.fillStyle = T.fill; ctx.fill(); ctx.clip();
  ctx.beginPath(); for (let i = 0; i < haut.length; i += 2) ctx.lineTo(haut[i], haut[i + 1]); for (let t = 1; t >= 0; t -= 0.05) ctx.lineTo(...pt(t, 0.15)); ctx.clip(); // ombre : un côté
  ctx.strokeStyle = T.ombre; ctx.lineWidth = 0.9 / s; ctx.beginPath(); const e = 4.5 / s;
  for (let k = -2 * L; k < 2 * L; k += e) { ctx.moveTo(c.x + k - L, c.y + L); ctx.lineTo(c.x + k + L, c.y - L); }
  ctx.stroke(); ctx.restore();
  plume(haut, 1.8, T.ink, 3, 0.2); plume(bas, 1.8, T.ink, 4, 0.2);
  ctx.save(); bouche(R, c.bx, c.by); ctx.globalAlpha = 0.22; ctx.fillStyle = T.ombre; ctx.fill(); ctx.globalAlpha = 1; ctx.clip();
  const sp = []; for (let a = 0; a < 14; a += 0.15) { const r = R * (1 - a / 14), x = r * Math.cos(a), y = r * PERS * Math.sin(a); sp.push(c.bx + x * Math.cos(rot) - y * Math.sin(rot), c.by + x * Math.sin(rot) + y * Math.cos(rot)); }
  plume(sp, 1.1, T.ombre, 9, 0.1); ctx.restore();
  ctx.strokeStyle = T.ink; ctx.lineWidth = 1.9 / s; bouche(R, c.bx, c.by); ctx.stroke();
  ctx.lineWidth = 1.4 / s; bouche(col, c.sx, c.sy); ctx.stroke();
  if (!fleche) return;
  ctx.strokeStyle = T.rouge; ctx.lineWidth = 1.8 / s; ctx.setLineDash([3 / s, 6 / s]); ctx.beginPath();
  ctx.moveTo(c.sx + c.ux * 10 / s, c.sy + c.uy * 10 / s); ctx.lineTo(c.sx + c.ux * fleche, c.sy + c.uy * fleche); ctx.stroke(); ctx.setLineDash([]);
  const bx = c.sx + c.ux * (fleche + 8 / s), by = c.sy + c.uy * (fleche + 8 / s), a = 10 / s; ctx.fillStyle = T.rouge; ctx.beginPath();
  ctx.moveTo(bx + c.ux * a, by + c.uy * a); ctx.lineTo(bx - vx * a * 0.6, by - vy * a * 0.6); ctx.lineTo(bx + vx * a * 0.6, by + vy * a * 0.6); ctx.fill();
}

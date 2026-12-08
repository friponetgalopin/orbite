// Dessin sur canvas 2D : ciel en parallaxe, planètes, bord de galaxie, trace, trajectoire prédite, orbite tenue, flèche vers la cible.
// Repris du bac à sable d'orbite-hopper (commit 95cfb27) ; `v` porte l'état d'affichage partagé avec main.js.
import { rngGraine } from "./gravite.js";
import { pointOrbite } from "./orbite.js";
import { distance, prediction } from "./physique.js";

const ciel = (() => { const r = rngGraine(7), s = []; for (let i = 0; i < 260; i++) s.push({ x: r() * 4000 - 2000, y: r() * 4000 - 2000, z: 0.15 + r() * 0.5, a: 0.25 + r() * 0.5 }); return s; })();

export function dessiner(v) {
  const { ctx, monde, W, H, dpr } = v, j = monde.joueur, s = v.echelle, e = v.niveau, cible = e ? e.cible : monde.cible;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#07090f'; ctx.fillRect(0, 0, W, H);
  const span = Math.max(W, H) * 1.5, mod = (x) => ((x % span) + span) % span;
  for (const e of ciel) {
    const x = mod((e.x - j.x * e.z) * s), y = mod((e.y - j.y * e.z) * s);
    if (x > W || y > H) continue;
    ctx.fillStyle = `rgba(200,210,255,${e.a})`; ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - j.x * s), dpr * (H / 2 - j.y * s));
  const vue = Math.max(W, H) / s;
  for (const p of monde.planetes) {
    if (Math.abs(p.x - j.x) > vue + 9 * p.R || Math.abs(p.y - j.y) > vue + 9 * p.R) continue;
    const tenue = monde.prise && monde.prise.p === p;
    const halo = ctx.createRadialGradient(p.x, p.y, p.R, p.x, p.y, p.R * 5);
    halo.addColorStop(0, `hsla(${p.teinte},70%,60%,${tenue && monde.prise.mode === 'gravite' ? 0.32 : 0.1})`);
    halo.addColorStop(1, `hsla(${p.teinte},70%,60%,0)`);
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(p.x, p.y, p.R * 5, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(p.x - p.R / 3, p.y - p.R / 3, p.R / 6, p.x, p.y, p.R);
    g.addColorStop(0, `hsl(${p.teinte},70%,68%)`); g.addColorStop(1, `hsl(${p.teinte},60%,28%)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, 7); ctx.fill();
    if (e && e.visitees.has(p)) { // explorer : planète déjà accrochée
      ctx.strokeStyle = 'rgba(203,243,90,.7)'; ctx.lineWidth = 2 / s; ctx.beginPath(); ctx.arc(p.x, p.y, p.R + 6, 0, 7); ctx.stroke();
    }
    if (e && e.interdites.has(p)) { // contrainte : planète interdite, barrée
      ctx.strokeStyle = 'rgba(255,107,107,.9)'; ctx.lineWidth = 3 / s; const d = p.R * 0.7;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.R + 8, 0, 7); ctx.moveTo(p.x - d, p.y - d); ctx.lineTo(p.x + d, p.y + d); ctx.stroke();
    }
    if (p === cible) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260);
      ctx.strokeStyle = `rgba(255,214,90,${0.55 + 0.4 * pulse})`; ctx.lineWidth = 3 / s;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.R + 10 + 6 * pulse, 0, 7); ctx.stroke();
    }
  }
  if (Number.isFinite(monde.rayon)) { // bord de galaxie : un trait, puis une brume qui s'épaissit au-delà
    const R = monde.rayon, b = ctx.createRadialGradient(0, 0, R, 0, 0, R + 600);
    b.addColorStop(0, 'rgba(154,163,192,0)'); b.addColorStop(1, 'rgba(154,163,192,.5)');
    ctx.fillStyle = b; ctx.beginPath(); ctx.rect(j.x - vue, j.y - vue, 2 * vue, 2 * vue); ctx.arc(0, 0, R, 0, 7, true); ctx.fill();
    ctx.strokeStyle = 'rgba(154,163,192,.45)'; ctx.lineWidth = 1.5 / s; ctx.setLineDash([8 / s, 8 / s]);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  if (e) dessinerObjectif(ctx, e, s);
  const trace = v.trace;
  if (trace.length > 2) {
    ctx.lineWidth = 2 / s; ctx.strokeStyle = 'rgba(90,200,255,.45)'; ctx.beginPath(); ctx.moveTo(trace[0], trace[1]);
    for (let i = 2; i < trace.length; i += 2) ctx.lineTo(trace[i], trace[i + 1]);
    ctx.stroke();
  }
  if (monde.decollage) { // élastique : tendu à l'opposé du départ, sa longueur suit la force
    ctx.strokeStyle = '#cbf35a'; ctx.lineWidth = 2 / s; ctx.beginPath();
    ctx.moveTo(j.x, j.y); ctx.lineTo(j.x - j.vx * 0.22, j.y - j.vy * 0.22); ctx.stroke();
  }
  if (v.voirPred || monde.decollage) {
    const pts = prediction(monde);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < pts.length; i += 48) { ctx.beginPath(); ctx.arc(pts[i], pts[i + 1], 1.6 / s, 0, 7); ctx.fill(); }
  }
  if (monde.prise && monde.prise.mode === 'orbite') {
    const o = monde.prise; ctx.strokeStyle = `hsla(${o.p.teinte},80%,70%,.55)`; ctx.lineWidth = 1.5 / s; ctx.beginPath();
    for (let i = 0; i <= 96; i++) { const q = pointOrbite(o, (i / 96) * 2 * Math.PI); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
    ctx.stroke();
  }
  if (monde.prise && monde.prise.mode === 'corde') {
    const p = monde.prise.p, tendue = distance(monde, p) >= monde.prise.L - 0.5;
    ctx.strokeStyle = tendue ? '#cbf35a' : 'rgba(203,243,90,.4)'; ctx.lineWidth = 2 / s;
    ctx.setLineDash(tendue ? [] : [4 / s, 4 / s]);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(j.x, j.y); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(j.x, j.y, 4.5 / s, 0, 7); ctx.fill();
  flecheCible(v);
}

// Zone autour de la cible (« à moins de X ») et anneaux ; les portes de vitesse en vert, avec leur vitesse.
function dessinerObjectif(ctx, e, s) {
  if (e.cible && e.o.distance) {
    ctx.strokeStyle = 'rgba(255,214,90,.6)'; ctx.lineWidth = 1.5 / s; ctx.setLineDash([6 / s, 6 / s]);
    ctx.beginPath(); ctx.arc(e.cible.x, e.cible.y, e.o.distance, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const a of e.anneaux) {
    const c = a.vmin ? '203,243,90' : '233,236,245';
    ctx.strokeStyle = `rgba(${c},${a.passe ? 0.2 : 0.85})`; ctx.lineWidth = (a.passe ? 2 : 4) / s;
    ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.stroke();
    if (a.vmin && !a.passe) {
      ctx.fillStyle = `rgb(${c})`; ctx.font = `600 ${13 / s}px Inter, system-ui, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(`${a.vmin} px/s`, a.x, a.y - a.r - 8 / s);
    }
  }
}

// Flèche au bord de l'écran vers la cible (ou l'anneau restant le plus proche) quand elle est hors champ.
function flecheCible(v) {
  const { ctx, monde, W, H, dpr, echelle } = v, j = monde.joueur, e = v.niveau;
  const reste = e ? e.anneaux.filter((a) => !a.passe).map((a) => ({ x: a.x, y: a.y, R: a.r })) : [];
  const c = e ? e.cible || reste.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0] : monde.cible;
  if (!c) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = W / 2 + (c.x - j.x) * echelle, sy = H / 2 + (c.y - j.y) * echelle, rr = c.R * echelle;
  if (sx > -rr && sx < W + rr && sy > -rr && sy < H + rr) return;
  // Cadre où peut se poser la flèche : sous le haut de l'écran (vitesse, boutons), au-dessus du message.
  const g = 36, d = 36, h = 90, bas = H - 130, cx = W / 2, cy = (h + bas) / 2;
  const dx = sx - cx, dy = sy - cy;
  const k = Math.min((dx > 0 ? W - d - cx : cx - g) / Math.abs(dx || 1e-9), (dy > 0 ? bas - cy : cy - h) / Math.abs(dy || 1e-9));
  const x = cx + dx * k, y = cy + dy * k, a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#ffd65a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  const dist = Math.hypot(c.x - j.x, c.y - j.y) - c.R;
  const txt = `${Math.round(dist)} px`, tx = x - Math.cos(a) * 34, ty = y - Math.sin(a) * 24;
  ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lw = ctx.measureText(txt).width + 10;
  ctx.fillStyle = 'rgba(7,9,15,.75)'; ctx.fillRect(tx - lw / 2, ty - 9, lw, 18);
  ctx.fillStyle = '#ffd65a'; ctx.fillText(txt, tx, ty);
}

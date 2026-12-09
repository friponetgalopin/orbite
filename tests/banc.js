// Banc de ressenti : `uv run banc`. Exécuté dans Chromium sur les vrais modules du jeu (P = tous leurs exports).
// Parties « Ressenti », « Capture » et « Cible » reprises du banc d'orbit-hopper (prototypes/bac-a-sable-banc.mjs,
// commit 1d2c03f) ; partie « Vitesses » ajoutée le 7 déc. pour régler les bornes de vitesse.
// La partie « Cohérence » est dans tests/test_navigateur_jeu.py (lancée par uv run check).
async (P) => {
  const DT = P.PHYS.dt;
  const lignes = [];
  const run = (m, s) => { for (let t = 0; t < s; t += DT) P.pas(m); };
  const seule = (cfg) => P.creerMonde(1, cfg, [P.planete(0, 0, 30, 0)]);
  const q = (t, f) => t[Math.min(t.length - 1, Math.floor(f * t.length))];
  const ESSAIS = 150;
  const fmt = (x) => (Number.isFinite(x) ? Math.round(x) : 'captif');

  // ---------- Ressenti ----------
  lignes.push('— Ressenti (monde 1, depuis l\'orbite de départ, 188 px/s) —');
  // Plongée : on tient pendant d secondes puis on lâche ; vitesse 2 s après, et vitesse de sortie.
  function plongee(cfg, d) {
    const m = P.creerMonde(1, cfg); P.appuyer(m); run(m, d); const info = P.lacher(m); run(m, 2);
    return { lache: info.v, apres2: P.vitesse(m), sortie: info.sortie, chocs: m.chocs };
  }
  const modes = [
    ['Orbite imposée ×2,5 (distance)', { action: 'orbite', k: 2.5, taille: 'distance' }],
    ['Orbite imposée ×2,5 (vitesse)', { action: 'orbite', k: 2.5, taille: 'vitesse' }],
    ['Gravité ×2,5, rebond', { action: 'gravite', k: 2.5, choc: 'rebond' }],
    ['Gravité ×2,5, glissade', { action: 'gravite', k: 2.5, choc: 'glisse' }],
    ['Corde, treuil 120, rebond', { action: 'corde', treuil: 120, choc: 'rebond' }],
  ];
  for (const [nom, cfg] of modes) {
    const res = [];
    for (const d of [0.2, 0.35, 0.5, 0.8, 1.2]) {
      const r = plongee(cfg, d);
      res.push(`${String(d).replace('.', ',')} s : ${Math.round(r.lache)} → ${Math.round(r.apres2)} (sortie ${fmt(r.sortie)})${r.chocs ? ` (${r.chocs} choc${r.chocs > 1 ? 's' : ''})` : ''}`);
    }
    lignes.push(`${nom.padEnd(32)} tenir … : lâcher → 2 s après (px/s) | ${res.join(' | ')}`);
  }

  // Contrôle : en variant le moment de l'appui (sur un tour d'orbite) et la durée de prise, combien de planètes
  // différentes peut-on atteindre en un seul saut (entrer à moins de 3 rayons en 6 s) ?
  lignes.push('');
  for (const [nom, cfg] of modes) {
    const atteintes = new Map(); let essais = 0;
    for (let attente = 0; attente < 3; attente += 0.1) {
      for (let tenue = 0.05; tenue <= 1.5; tenue += 0.05) {
        const m = P.creerMonde(1, cfg); run(m, attente); P.appuyer(m); run(m, tenue); P.lacher(m); essais++;
        for (let t = 0; t < 6; t += DT) {
          P.pas(m);
          const cible = m.planetes.find((p) => p !== m.p0 && P.distance(m, p) < 3 * p.R);
          if (cible) { const cle = cible.x + ',' + cible.y; atteintes.set(cle, (atteintes.get(cle) || 0) + 1); break; }
        }
      }
    }
    const total = [...atteintes.values()].reduce((s, n) => s + n, 0);
    lignes.push(`${nom.padEnd(32)} ${atteintes.size} planètes atteignables en un saut ; ${total}/${essais} essais touchent une planète (${Math.round(100 * total / essais)} %)`);
  }

  // ---------- Capture ----------
  // Survols qui frôlent la planète sans la toucher (on vise entre 1,5 et 4 rayons du centre), appui à un moment
  // au hasard de l'approche. Que devient-on dans les 4 s qui suivent ?
  lignes.push('', '— Capture (300 survols visant entre 1,5 et 4 rayons du centre, appui au hasard pendant l\'approche) —');
  for (const [nom, cfg] of [['Sans appuyer', null], ...modes, ['Corde, treuil 30', { action: 'corde', treuil: 30 }]]) {
    const rails = cfg && cfg.action === 'orbite';
    const compte = rails ? { 'écrasé avant l\'appui': 0, 'orbite ronde (e < 0,3)': 0, 'orbite ovale': 0 } : { 'écrasé': 0, 'reparti': 0, 'orbite allongée': 0, 'orbite propre': 0 };
    let n = 0; const apo = [];
    for (let i = 0; i < 300; i++) {
      const m = seule(cfg || {}); const p = m.planetes[0], R = p.R;
      const v = 150 + (i % 10) * 30, b = (1.5 + ((i * 7) % 25) / 10) * R * (i % 2 ? 1 : -1);
      m.joueur.x = -8.5 * R; m.joueur.y = b; m.joueur.vx = v; m.joueur.vy = 0;
      run(m, (((i * 13) % 100) / 100) * (7.5 * R / v)); n++;
      if (rails) {
        if (m.chocs) { compte['écrasé avant l\'appui']++; continue; }
        P.appuyer(m); const o = m.prise; apo.push(o.a * (1 + o.e) / R);
        compte[o.e < 0.3 ? 'orbite ronde (e < 0,3)' : 'orbite ovale']++; continue;
      }
      if (cfg && !P.appuyer(m)) { compte['reparti']++; continue; }
      let rmin = Infinity, rmax = 0, res = null;
      for (let t = 0; t < 4; t += DT) {
        P.pas(m); const r = P.distance(m, p); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r);
        if (m.chocs) { res = 'écrasé'; break; } if (r > 9 * R) { res = 'reparti'; break; }
      }
      compte[res || (rmax / rmin < 1.5 ? 'orbite propre' : 'orbite allongée')]++;
    }
    apo.sort((x, y) => x - y);
    const extra = apo.length ? ` · point le plus éloigné : médiane ${apo[apo.length >> 1].toFixed(1).replace('.', ',')} rayons, max ${apo[apo.length - 1].toFixed(1).replace('.', ',')}` : '';
    lignes.push(`${nom.padEnd(32)} ${Object.entries(compte).map(([k, c]) => `${k} ${Math.round(100 * c / n)} %`).join(' · ')}${extra}`);
  }

  // ---------- Joueurs simulés ----------
  const photo = (m) => ({ j: { ...m.joueur }, prise: m.prise && { ...m.prise }, t: m.t, chocs: m.chocs, sauts: m.sauts, cible: m.cible, vis: new Set(m.visitees), att: m.atteintes.length });
  const remettre = (m, f) => { Object.assign(m.joueur, f.j); m.prise = f.prise && { ...f.prise }; m.t = f.t; m.chocs = f.chocs; m.sauts = f.sauts; m.cible = f.cible; m.visitees = new Set(f.vis); m.atteintes.length = f.att; P.actualiserMonde(m); };
  // Vol après lâcher : on appuie dès qu'une autre planète est à portée ET (proche < 6R ou on s'en éloigne).
  // `vitesses` (facultatif) reçoit un échantillon de vitesse toutes les 20 ms.
  function vol(m, depuis, duree = 4, vitesses = null) {
    for (let t = 0; t < duree; t += DT) {
      const c0 = m.chocs; P.pas(m); if (m.chocs !== c0) return { choc: true };
      if (vitesses && (t / DT) % 24 < 1) vitesses.push(P.vitesse(m));
      const q2 = P.planeteProche(m); if (!q2 || q2 === depuis) continue;
      const r = P.distance(m, q2), vr = ((m.joueur.x - q2.x) * m.joueur.vx + (m.joueur.y - q2.y) * m.joueur.vy) / r;
      if (r / q2.R < 6 || vr > 0) { P.appuyer(m); return { q: q2, t }; }
    }
    return { rien: true };
  }

  // ---------- Vitesses ----------
  // Deux joueurs sur les mondes générés, réglages par défaut. « Au hasard » lâche à un instant au hasard du tour ;
  // « chercheur de vitesse » essaie 20 instants et garde le plus rapide 1 s après. Sert à régler les bornes.
  lignes.push('', '— Vitesses (px/s, centiles 5 / 25 / 50 / 75 / 95, puis max) —');
  let graine = 12345; const hasard = () => ((graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648);
  const resume = (a) => { const s = [...a].sort((x, y) => x - y); return [0.05, 0.25, 0.5, 0.75, 0.95, 1].map((f) => Math.round(q(s, f))).join(' / '); };
  for (const [nom, chercheur, mondes, sauts] of [['Au hasard (20 mondes × 25 sauts)', false, 20, 25], ['Chercheur de vitesse (6 × 15)', true, 6, 15]]) {
    const tenu = [], lache = [], enVol = [];
    for (let s = 1; s <= mondes; s++) {
      const m = P.creerMonde(s); P.appuyer(m);
      for (let k = 0; k < sauts; k++) {
        if (!m.prise) P.appuyer(m);
        if (!m.prise) break;
        const per = m.prise.periode; let tau = hasard() * per;
        if (chercheur) {
          const f = photo(m); let best = -1;
          for (let i = 0; i < 20; i++) {
            const ta = (i / 20) * per; remettre(m, f); run(m, ta); if (!m.prise) continue;
            P.lacher(m); run(m, 1); if (P.vitesse(m) > best) { best = P.vitesse(m); tau = ta; }
          }
          remettre(m, f);
        }
        for (let t = 0; t < tau && m.prise; t += DT) { P.pas(m); if ((t / DT) % 24 < 1) tenu.push(P.vitesse(m)); }
        if (!m.prise) continue;
        const p = m.prise.p; lache.push(P.lacher(m).v);
        if (!vol(m, p, 4, enVol).q) P.appuyer(m); // rien à portée : on se raccroche à la plus proche
      }
    }
    lignes.push(`${nom.padEnd(34)} accroché ${resume(tenu)} | au lâcher ${resume(lache)} | en vol ${resume(enVol)}`);
  }
  lignes.push('Traverser l\'écran (900 px sur le plus petit côté) prend 900 / v s : 4,8 s à 188 px/s, 1,5 s à 600.');

  // ---------- Cible ----------
  // Joueur « idéal » : à chaque saut, il essaie tous les instants de lâcher sur un tour (pas de 40 ms) et garde
  // celui qui l'accroche le plus près de la cible. On mesure les sauts par cible, et la fenêtre de lâcher : combien
  // de temps dure le bon moment (sous ~150 ms, viser devient de la chance).
  lignes.push('', '— Cible (joueur idéal, mondes 1 et 2, 6 cibles successives chacun) —');
  const fen = [], res = []; let echecs = 0;
  function saut(m) {
    const o = m.prise, depuis = o.p, f0 = photo(m);
    let best = null; const sc = [];
    for (let tau = 0; tau < o.periode; tau += 0.04) {
      remettre(m, f0); run(m, tau);
      if (!m.prise) { sc.push(Infinity); continue; } // orbite cassée
      P.lacher(m); const cibleAvant = m.cible; const r = vol(m, depuis);
      if (!r.q) { sc.push(Infinity); continue; }
      const score = r.q === cibleAvant ? -1 : Math.hypot(r.q.x - cibleAvant.x, r.q.y - cibleAvant.y);
      sc.push(score);
      if (!best || score < best.score - 1 || (Math.abs(score - best.score) <= 1 && tau + r.t < best.tt)) best = { score, tau, tt: tau + r.t };
    }
    remettre(m, f0);
    if (!best) return false;
    const i0 = Math.round(best.tau / 0.04); let a = i0, b = i0;
    while (a > 0 && Math.abs(sc[a - 1] - best.score) <= 1) a--;
    while (b < sc.length - 1 && Math.abs(sc[b + 1] - best.score) <= 1) b++;
    fen.push((b - a + 1) * 40);
    run(m, best.tau); P.lacher(m); vol(m, depuis); return !!m.prise;
  }
  for (const seed of [1, 2]) {
    const m = P.creerMonde(seed); P.appuyer(m);
    for (let k = 0; k < 6; k++) {
      const n0 = m.atteintes.length; let ok = false;
      for (let s = 0; s < 10 && saut(m); s++) if (m.atteintes.length > n0) { ok = true; break; }
      if (!ok) { echecs++; break; }
      res.push(m.atteintes.at(-1).sauts);
    }
  }
  res.sort((a, b) => a - b); fen.sort((a, b) => a - b);
  lignes.push(`${echecs ? 'ÉCHEC' : 'OK '}  Cibles (${P.CIBLE.min}–${P.CIBLE.max} px) atteintes en 10 sauts max : ${res.length}/12 · sauts par cible : médiane ${q(res, 0.5)}, max ${res.at(-1)} (${res.join(', ')})`);
  lignes.push(`Fenêtre de lâcher du meilleur saut : quart des sauts sous ${q(fen, 0.25)} ms, médiane ${q(fen, 0.5)} ms, trois quarts sous ${q(fen, 0.75)} ms (min ${fen[0]}, max ${fen.at(-1)})`);

  // ---------- Niveaux ----------
  // Joueur au hasard : décollage dans une direction et avec une force au hasard ; ensuite il s'accroche dès
  // qu'une autre planète que la dernière est la plus proche et qu'il en est près (< 6 R) ou s'en éloigne, et
  // lâche à un instant au hasard du tour ; au plus 8 sauts ou 25 s. Son taux de réussite mesure la facilité :
  // un niveau du début peut dépasser 30 %, un niveau de fin rester à quelques %. À 0 %, la faisabilité n'est
  // plus mesurée par ce joueur : la vérifier autrement. « d'un lancer » : réussites sans aucun lâcher (rares hors
  // du berceau) ; « 3★ » : réussites à 3 étoiles, et la meilleure mesure du critère (NIVEAUX.md, « Vérifier »).
  lignes.push('', `— Niveaux (joueur au hasard, ${ESSAIS} essais par niveau : réussite, sauts médians, d'un lancer, 3★, meilleure mesure) —`);
  for (let i = 0; i < P.NIVEAUX.length; i++) {
    const n = P.NIVEAUX[i], sauts = [], mesures = []; let direct = 0, trois = 0;
    for (let k = 0; k < ESSAIS; k++) {
      const e = P.lancerNiveau(i), m = e.m, max = m.forceMax ?? P.DECOLLAGE.vmax;
      const a = hasard() * 2 * Math.PI, f = 100 + hasard() * (max - 100);
      P.viser(m, f * Math.cos(a), f * Math.sin(a)); P.decoller(m);
      let derniere = m.p0, lache = null;
      for (let t = 0; t < 25 && !e.fin && e.sauts <= 8; t += DT) {
        P.pas(m); P.suivreNiveau(e, DT);
        if (m.prise) {
          if (lache === null) lache = t + hasard() * m.prise.periode;
          else if (t >= lache) { derniere = m.prise.p; P.lacher(m); lache = null; }
          continue;
        }
        const q2 = P.planeteProche(m); if (!q2 || q2 === derniere) continue;
        const r = P.distance(m, q2), vr = ((m.joueur.x - q2.x) * m.joueur.vx + (m.joueur.y - q2.y) * m.joueur.vy) / r;
        if (r / q2.R < 6 || vr > 0) P.appuyer(m);
      }
      if (e.fin && e.fin.reussi) {
        sauts.push(e.fin.sauts); mesures.push(e.fin.mesure);
        if (e.fin.sauts === 1) direct++;
        if (e.fin.etoiles === 3) trois++;
      }
    }
    sauts.sort((x, y) => x - y);
    const taux = Math.round((100 * sauts.length) / ESSAIS);
    lignes.push(`${String(i + 1).padStart(2)}. ${n.nom.padEnd(22)} ${n.objectif.type.padEnd(9)} réussite ${String(taux).padStart(3)} %`
      + (sauts.length ? ` · ${q(sauts, 0.5)} sauts · d'un lancer ${direct} · 3★ ${trois} · meilleure ${P.texteCritere(n.etoiles[0], P.CRITERES[n.etoiles[0]].plus ? Math.max(...mesures) : Math.min(...mesures), false)} (étoiles : ${n.etoiles.join(' ')})` : ' · à vérifier : aucune réussite'));
  }
  return lignes;
}

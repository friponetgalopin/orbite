"""Niveaux (app/static/js/orbite/niveau.js, niveaux.js), testés dans Chromium avec le harnais de
test_navigateur_jeu.py : galaxie finie, objectifs (cible, explorer, anneaux et portes), mort au bord."""

from tests.test_navigateur_jeu import run


def test_galaxie_finie(page):
    """Une galaxie garde ses planètes dans son disque, toujours les mêmes ; chaque niveau y trouve sa cible, et ses
    anneaux sont dans la galaxie sans toucher de planète ; une photo ne vise jamais une planète friable."""
    r = run(
        page,
        """
        const tout = (m) => { const L = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) L.push(...P.planetesZone(m, i, j)); return L; };
        const g = P.GALAXIES[0], a = tout(P.creerMonde(g.graine, {}, null, g.rayon)), b = tout(P.creerMonde(g.graine, {}, null, g.rayon));
        const niveaux = P.NIVEAUX.map((n, i) => {
            const e = P.lancerNiveau(i), c = e.cible, o = n.objectif, R = e.g.rayon, L = tout(e.m).concat(e.m.trous);
            const voulues = o.cibles || (o.cible ? [o.cible] : []);
            const cible = voulues.every(([x, y], k) => { const c = e.cibles[k]; return c !== e.m.p0 && Math.hypot(c.x, c.y) + c.R <= R && Math.hypot(c.x - x, c.y - y) < 5; })
                && (!voulues.length || c === e.cibles[0]);
            const anneaux = e.anneaux.every((an) => Math.hypot(an.x, an.y) + an.r <= R && L.every((p) => Math.hypot(p.x - an.x, p.y - an.y) > (p.horizon || p.R) + an.r));
            const photo = !o.distance || e.cibles.every((c) => !c.friable); // une friable éclate : un seul essai (gacarrere, 11 déc.)
            return { id: n.id, ok: cible && anneaux && photo && e.m.decollage && e.m.cible === null };
        });
        return { n: a.length, deborde: Math.max(...a.map((p) => Math.hypot(p.x, p.y) + p.R)) - g.rayon,
                 memes: a.length === b.length && a.every((p, k) => p.x === b[k].x && p.y === b[k].y), niveaux,
                 ids: new Set(P.NIVEAUX.map((n) => n.id)).size === P.NIVEAUX.length };
        """,
    )
    assert r["n"] >= 20 and r["deborde"] <= 0 and r["memes"] and r["ids"]
    assert [n["id"] for n in r["niveaux"] if not n["ok"]] == []


# Harnais des niveaux : `aller(e, p)` place le joueur en orbite de départ autour de p et s'y accroche, puis avance
# d'un pas ; `suivre(e, s)` joue s secondes en suivant le niveau.
NIV = """
    const suivre = (e, s) => { for (let t = 0; t < s && !e.fin; t += DT) { P.pas(e.m); P.suivreNiveau(e, DT); } };
    const partir = (e) => { P.viser(e.m, 0, -300); P.decoller(e.m); suivre(e, DT); };
    const aller = (e, p, d = 3) => { Object.assign(e.m.joueur, { x: p.x, y: p.y - d * p.R, vx: 200, vy: 0 }); P.appuyer(e.m); suivre(e, DT); };
    const lacher = (e) => { P.lacher(e.m); suivre(e, DT); };
    const par = (id) => P.lancerNiveau(P.NIVEAUX.findIndex((n) => n.id === id));
    // Premier niveau d'un type, avec ou sans limite de distance à la cible.
    const niveau = (type, { distance } = {}) => P.lancerNiveau(P.NIVEAUX.findIndex((n) => n.objectif.type === type
        && (distance === undefined || !!n.objectif.distance === distance)));
"""


def test_niveau_cible_et_mort_au_bord(page):
    """Cible : sauts = décollage + lâchers ; « à moins de X » refuse une accroche trop lointaine.
    Mort : BORD.delai s hors de la galaxie."""
    r = run(
        page,
        NIV
        + """
        const e = niveau('cible', { distance: false }); partir(e); aller(e, e.m.p0); lacher(e); aller(e, e.cible);
        const d = niveau('cible', { distance: true }); partir(d); aller(d, d.cible, 1 + (d.o.distance + 40) / d.cible.R);
        const loin = { fin: d.fin, message: d.message }; lacher(d); aller(d, d.cible, 2);
        const b = P.lancerNiveau(0); partir(b); Object.assign(b.m.joueur, { x: b.g.rayon + 300, y: 0, vx: 0, vy: 0 });
        suivre(b, P.BORD.delai - 0.1); const vivant = !b.fin; suivre(b, 0.2);
        return { fin: e.fin, temps: e.temps, vmax: e.vmax, loin, proche: d.fin, vivant, mort: b.fin,
                 etoiles: [1, 2, 3, 9].map((s) => P.etoiles({ etoiles: ['sauts', 1, 2] }, { sauts: s })),
                 vite: [1400, 1200, 900].map((v) => P.etoiles({ etoiles: ['vitesse', 1300, 1150] }, { vmax: v })),
                 textes: [P.texteCritere('temps', 4), P.texteCritere('vitesse', 1300), P.texteCritere('sauts', 1, false)] };
        """,
    )
    assert r["fin"]["reussi"] and r["fin"]["sauts"] == 2
    assert r["temps"] > 0 and r["vmax"] > 0
    assert r["loin"]["fin"] is None and "Trop loin" in r["loin"]["message"]
    assert r["proche"]["reussi"] and r["proche"]["sauts"] == 2
    assert r["vivant"] and r["mort"] == {"reussi": False, "raison": "bord"}
    assert r["etoiles"] == [3, 2, 1, 1] and r["vite"] == [3, 2, 1]  # plus petit vaut mieux, sauf la vitesse
    assert r["textes"] == ["vol ≤ 4,0 s", "pointe ≥ 130 km/s", "1 saut"]


def test_niveau_plusieurs_cibles(page):
    """Plusieurs cibles : chacune une fois, dans l'ordre qu'on veut ; la photo garde le plus grand écart."""
    r = run(
        page,
        NIV
        + """
        const i = P.NIVEAUX.findIndex((n) => n.galaxie === 0), n = P.NIVEAUX[i], avant = n.objectif;
        const m0 = P.lancerNiveau(i).m, [a, b] = m0.planetes.filter((p) => !p.trou && p !== m0.p0).slice(0, 2);
        n.objectif = { type: 'cible', cibles: [[a.x, a.y], [b.x, b.y]], distance: 4 * Math.max(a.R, b.R) };
        const e = P.lancerNiveau(i); partir(e); const B = e.cibles[1], A = e.cibles[0];
        aller(e, B, 2); const une = { fin: e.fin, texte: P.texteObjectif(e), cible: e.cible === A }; lacher(e);
        aller(e, B, 3); const encore = e.fin; lacher(e);
        aller(e, A, 3); n.objectif = avant;
        return { une, encore, fin: e.fin, precision: Math.round(e.precision / A.R) };
        """,
    )
    assert r["une"]["fin"] is None and r["une"]["cible"]
    assert r["une"]["texte"].startswith("planètes entourées : 1/2, à moins de ")
    assert r["encore"] is None and r["fin"]["reussi"] and r["precision"] == 3


def test_niveau_orbite_tour_complet(page):
    """Niveau 1 : il faut un tour complet accroché à la cible ; lâcher en route remet le tour à zéro."""
    r = run(
        page,
        NIV
        + """
        const e = par('g1-16'), c = () => e.cible; partir(e); aller(e, c()); suivre(e, 0.3);
        const enCours = { fin: e.fin, tour: e.tour > 0.1 || e.tour < -0.1, texte: P.texteObjectif(e) };
        lacher(e); const apres = e.tour;
        aller(e, c()); for (let t = 0; t < 30 && !e.fin; t += DT) { P.pas(e.m); P.suivreNiveau(e, DT); }
        return { enCours, apres, fin: e.fin && e.fin.reussi, tour: Math.abs(e.tour) >= 2 * Math.PI };
        """,
    )
    assert r["enCours"]["fin"] is None and r["enCours"]["tour"] and r["enCours"]["texte"].startswith("tour complet : ")
    assert r["apres"] == 0 and r["fin"] and r["tour"]


def test_niveau_explorer(page):
    """Explorer : N planètes différentes ; la planète de départ et les doublons ne comptent pas."""
    r = run(
        page,
        NIV
        + """
        const e = niveau('explorer'), n = e.o.n; partir(e);
        const autres = e.m.planetes.filter((p) => p !== e.m.p0).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
        aller(e, e.m.p0); lacher(e); aller(e, autres[0]); lacher(e); aller(e, autres[0]); lacher(e);
        const apres = e.visitees.size, texte = P.texteObjectif(e);
        for (let k = 1; k < n; k++) { aller(e, autres[k]); if (!e.fin) lacher(e); }
        return { n, apres, texte, fin: e.fin };
        """,
    )
    assert r["apres"] == 1 and f"1/{r['n']}" in r["texte"]
    assert r["fin"]["reussi"] and r["fin"]["sauts"] == 1 + 3 + (
        r["n"] - 2
    )  # décollage, 3 lâchers, puis un par planète sauf la dernière


def test_niveau_anneaux_et_porte(page):
    """Anneaux : tous traversés, dans n'importe quel ordre ; une porte refuse le joueur trop lent.
    Un niveau peut limiter la force du décollage."""
    r = run(
        page,
        NIV
        + """
        const passer = (e, a, v) => { Object.assign(e.m.joueur, { x: a.x, y: a.y, vx: v, vy: 0 }); suivre(e, DT); };
        const e = par('g1-12'); partir(e); for (const a of [...e.anneaux].reverse()) passer(e, a, 0);
        const g = par('g2-1'); partir(g); const porte = g.anneaux[0]; porte.vmin = 1000; // aucune porte en jeu aujourd'hui
        passer(g, porte, porte.vmin - 50); const lent = { passe: porte.passe, message: g.message }; passer(g, porte, porte.vmin + 50);
        P.NIVEAUX[0].decollage = 300; const f = P.lancerNiveau(0); delete P.NIVEAUX[0].decollage; P.viser(f.m, 0, -2000);
        const a = { x: 0, y: 0, r: 100, rot: 0 }, ellipse = [P.dansAnneau(a, 90, 0), P.dansAnneau(a, 0, 30), P.dansAnneau(a, 0, 60)];
        const d = { ...a, rot: Math.PI / 2 }, debout = [P.dansAnneau(d, 0, 90), P.dansAnneau(d, 90, 0)];
        return { lent, fin: e.fin, porte: g.fin, force: f.m.force, ellipse, debout };
        """,
    )
    assert not r["lent"]["passe"] and "Trop lent" in r["lent"]["message"]
    assert r["fin"]["reussi"] and r["fin"]["sauts"] == 1 and r["porte"]["reussi"]
    assert r["force"] == 300
    assert r["ellipse"] == [True, True, False]  # vu en perspective : on le passe dans l'ellipse, pas dans le cercle
    assert r["debout"] == [True, False]  # tourné d'un quart de tour : grand axe vertical


def test_trou_noir_regles(page):
    """Ignoré par l'accroche ; l'horizon aspire ; la trajectoire prédite, elle, ne change rien."""
    r = run(
        page,
        NIV
        + """
        const a = par('g2-1'); partir(a); const ta = a.m.trous[0];
        Object.assign(a.m.joueur, { x: ta.x, y: ta.y - 100, vx: 900, vy: 0 });
        const proche = P.planeteProche(a.m); P.appuyer(a.m);
        const ignore = proche !== ta && (!a.m.prise || a.m.prise.p !== ta);
        const c = par('g2-1'); partir(c); const tc = c.m.trous[0];
        // Sous le trou noir : la chute évite l'anneau.
        Object.assign(c.m.joueur, { x: tc.x, y: tc.y + 200, vx: 0, vy: 0 }); P.prediction(c.m); const apresPred = !!c.m.aspire;
        suivre(c, 3);
        return { ignore, apresPred, chute: c.fin };
        """,
    )
    assert r["ignore"]
    assert not r["apresPred"] and r["chute"] == {"reussi": False, "raison": "trou"}


def test_consigne_et_echecs(page):
    """Fiche de départ : chaque niveau a sa consigne, qui donne la distance ou la vitesse demandée ; le décollage
    limité à part ; chaque cause d'échec a son texte."""
    r = run(
        page,
        NIV
        + """
        const c = (id) => P.consigne(P.NIVEAUX.find((n) => n.id === id));
        P.NIVEAUX[0].decollage = 300; const limite = c('g1-16'); delete P.NIVEAUX[0].decollage;
        // Chaque consigne existe ; celle d'un niveau « à moins de X » ou à porte en donne la valeur.
        const valeurs = P.NIVEAUX.filter((n) => !n.but || (n.objectif.distance && !n.but.includes(P.km(n.objectif.distance)))
            || (n.objectif.anneaux || []).some((a) => a[4] && !n.but.includes(P.kms(a[4])))).map((n) => n.id);
        return { cercle: c('g1-9'), limite, explorer: c('g1-13'), valeurs, raisons: Object.keys(P.ECHECS) };
        """,
    )
    assert r["limite"]["contrainte"] == "Moteur bridé : décollage limité à 30 km/s."
    assert r["cercle"]["contrainte"] == "" and r["explorer"]["but"] == "Faisons escale sur deux planètes."
    assert r["valeurs"] == [] and sorted(r["raisons"]) == ["bord", "trou"]


def test_carriere_amas_friables_etapes(page):
    """Carrière : on rebondit sur un caillou sans perdre de vitesse et on ne s'y accroche pas ; une friable s'effondre
    au lâcher (plus d'accroche), puis éclate en cailloux quand on s'est éloigné ; une expédition enchaîne ses étapes en vol et ne finit qu'à la dernière."""
    r = run(
        page,
        NIV
        + """
        const a = par('g3-11'), c = a.m.cailloux[0]; partir(a);
        Object.assign(a.m.joueur, { x: c.x - c.R - 10, y: c.y, vx: 300, vy: 0 }); suivre(a, 0.1);
        const rebond = [Math.round(a.m.joueur.vx), Math.round(a.m.joueur.vy)], prise = P.planeteProche(a.m);
        const f = par('g3-12'), q = f.m.planetes.find((p) => p.friable); partir(f); aller(f, q); const tenue = f.m.prise && f.m.prise.p === q;
        lacher(f); const apres = { mu: q.mu, accroche: (aller(f, q), f.m.prise && f.m.prise.p === q) };
        const nc = f.m.cailloux.length, avant = f.m.planetes.includes(q); lacher(f);
        Object.assign(f.m.joueur, { x: q.x + 4 * q.R, y: q.y, vx: 0, vy: 0 }); suivre(f, DT);
        const autour = f.m.cailloux.slice(nc).filter((c) => Math.hypot(c.x - q.x, c.y - q.y) <= 2 * q.R).length;
        const eclat = { avant, apres: f.m.planetes.includes(q), assez: autour >= 5 };
        const n1 = P.NIVEAUX.find((n) => n.id === 'g3-11'), sauve = n1.objectif; // aucun niveau n'a d'étapes aujourd'hui
        n1.objectif = { type: 'etapes', etapes: [{ type: 'cible', cible: [1877, 344], but: 'A' },
            { type: 'anneaux', anneaux: [[-350, -950, 90, 0]], but: 'B' }] };
        const e = par('g3-11'), etapes = []; let message = ''; partir(e);
        for (const o of e.n.objectif.etapes) {
            if (o.type === 'cible') aller(e, e.cible);
            else { lacher(e); const an = e.anneaux[0]; Object.assign(e.m.joueur, { x: an.x - 5, y: an.y, vx: 200, vy: 0 }); suivre(e, DT); }
            etapes.push([e.etape, !!e.fin]); if (etapes.length === 1) message = e.message;
            if (!e.fin) lacher(e);
        }
        return { rebond, caillou: !!prise && prise.caillou, tenue, apres, eclat, etapes, reussi: e.fin && e.fin.reussi,
                 texte: (() => { const x = par('g3-11'); n1.objectif = sauve; return P.texteObjectif(x); })(), message };
        """,
    )
    assert r["rebond"] == [-300, 0] and not r["caillou"]
    assert r["tenue"] and r["apres"] == {"mu": 0, "accroche": False}
    assert r["eclat"] == {"avant": True, "apres": False, "assez": True}
    assert r["etapes"] == [[1, False], [1, True]] and r["reussi"]
    assert r["texte"] == "étape 1 sur 2 : planète entourée" and r["message"] == "Étape 1 réussie. B"


def test_carnet_carte_et_album(page):
    """Carnet : une accroche est relevée une fois, gardée dans localStorage ; une famille photographiée entre une
    fois dans l'album ; on compte toutes les planètes de la galaxie ; s'accrocher à moins de PHOTO rayons
    photographie, plus loin non."""
    r = run(
        page,
        NIV
        + """
        const K = await import('/static/js/orbite/carnet.js'), M = await import('/static/js/orbite/remarquables.js');
        const e = P.lancerNiveau(0); partir(e); const q = e.m.planetes.find((p) => !p.trou && p !== e.m.p0);
        aller(e, q); const accroche = e.accrochees.includes(q);
        localStorage.removeItem('orbite-carnet'); const A = await import('/static/js/orbite/atlas.js');
        const meme = e.m.planetes.find((p) => !p.trou && p !== q && A.famille(p) === A.famille(q));
        const familles = [K.photographierFamille(9, q), K.photographierFamille(9, meme), K.nbAlbum(9)];
        const nouveau = [K.relever(0, q), K.relever(0, q)], garde = JSON.parse(localStorage.getItem('orbite-carnet')).releves[0];
        const g = P.lancerNiveau(0), rq = g.remarquables[0]; partir(g);
        aller(g, rq, P.PHOTO + 0.5); const loin = g.photos.length; lacher(g); suivre(g, 0.5);
        aller(g, rq, P.PHOTO - 0.5); const une = g.photos.map((p) => p.remarquable);
        return { accroche, familles, fam: A.FAMILLES[A.famille(q)], taille: K.tailleAlbum(0), nouveau, garde: garde.includes(`${Math.round(q.x)},${Math.round(q.y)}`), total: K.nbPlanetes(0),
                 une, loin, noms: g.remarquables.map((p) => p.remarquable),
                 motifs: (await import('/static/js/orbite/niveaux.js')).GALAXIES.every((G) => G.remarquables.every((q) => q.motif in M.MOTIFS)) };
        """,
    )
    assert r["accroche"] and r["nouveau"] == [True, False] and r["garde"] and r["total"] == 23
    assert r["une"] == ["l'Œil"] and r["loin"] == 0
    assert r["noms"] == ["l'Œil", "la Naine aux anneaux"] and r["taille"] == 6
    assert r["motifs"]
    assert r["familles"] == [r["fam"], None, 1]


def test_album_objets(page):
    """Objets du ciel : chaque objet entre par son geste (anneau franchi, trou noir frôlé, caillou heurté,
    fissurée photographiée) ; anneau, trou noir et astéroïde une fois pour tout le jeu, la fissurée dans l'album de la
    Carrière."""
    r = run(
        page,
        NIV
        + """
        const K = await import('/static/js/orbite/carnet.js');
        const a = par('g1-8'); partir(a); const an = a.anneaux[0]; Object.assign(a.m.joueur, { x: an.x - 5, y: an.y, vx: 200, vy: 0 }); suivre(a, DT);
        const t = par('g2-1'); partir(t); const tr = t.m.trous[0]; Object.assign(t.m.joueur, { x: tr.x, y: tr.y - tr.horizon - 60, vx: 900, vy: 0 }); suivre(t, DT);
        const c = par('g3-11'), k = c.m.cailloux[0]; partir(c); Object.assign(c.m.joueur, { x: k.x - k.R - 10, y: k.y, vx: 300, vy: 0 }); suivre(c, 0.1);
        const f = par('g3-12'); partir(f); aller(f, f.m.planetes.find((p) => p.friable), 2);
        const w = par('g5-1'), cw = w.m.cornes[0]; partir(w); Object.assign(w.m.joueur, { x: cw.bx - cw.ux * 3, y: cw.by - cw.uy * 3, vx: cw.ux * 400, vy: cw.uy * 400 }); suivre(w, 0.05);
        const q = par('g4-12'), qc = q.m.cometes[0], qt = P.tete(qc, q.m.t); partir(q); Object.assign(q.m.joueur, { x: qt.x - qc.ux * 200, y: qt.y - qc.uy * 200, vx: 0, vy: 0 }); suivre(q, 0.02);
        localStorage.removeItem('orbite-carnet'); const premier = K.noterObjet('trou'), second = K.noterObjet('trou');
        return { anneau: a.objets, trou: t.objets, caillou: c.objets, friable: f.objets, corne: w.objets, comete: q.objets, notes: [premier, second, K.objetVu('trou')],
                 propres: [0, 1, 2].map(K.propres), tailles: [0, 1, 2].map(K.tailleAlbum) };
        """,
    )
    assert "anneau" in r["anneau"] and "trou" in r["trou"] and "caillou" in r["caillou"] and "friable" in r["friable"]
    assert "corne" in r["corne"] and "comete" in r["comete"]
    assert (
        r["notes"] == ["trou noir", None, True] and r["propres"] == [[], [], ["friable"]] and r["tailles"] == [6, 6, 7]
    )

"""Physique du bac à sable (app/static/js/orbite/), testée dans Chromium : les modules sont importés dans la page,
chaque test exécute un morceau du banc d'origine (orbit-hopper, prototypes/bac-a-sable-banc.mjs, partie
« Cohérence ») et renvoie des nombres que Python vérifie, avec les mêmes seuils que le banc."""

JS = "/static/js/orbite/"  # la fixture `page` (Chromium sur le serveur de test) est dans conftest.py


def run(page, body: str):
    """Exécute `body` (corps d'une fonction async) avec la physique en portée sous le nom P, comme dans le banc."""
    return page.evaluate(
        f"""async () => {{
            const mods = await Promise.all(
                ["comete", "corne", "gravite", "monde", "orbite", "physique", "niveau", "niveaux", "unites"].map((m) => import("{JS}" + m + ".js")));
            const P = Object.assign({{}}, ...mods);
            const DT = P.PHYS.dt;
            const run = (m, s) => {{ for (let t = 0; t < s; t += DT) P.pas(m); }};
            const seule = (cfg) => P.creerMonde(1, cfg, [P.planete(0, 0, 30, 0)]);
            {body}
        }}"""
    )


def test_page_sans_erreur(page):
    assert page.locator("canvas#cv").is_visible()
    assert page.locator("#set").is_hidden()
    assert page.errors == []


def test_menus(page):
    """Entrée : le sommaire, trois boutons. « Niveaux » : seul le premier niveau est ouvert, les galaxies suivantes
    sont pliées ; un niveau choisi ouvre sa fiche de départ. « Album » : la page de garde, une galaxie s'ouvre, une
    autre pas encore. Jeu en pause et clavier ignoré tant qu'un menu est ouvert."""
    assert page.locator("#sommaire").is_visible()
    assert page.locator("#m-continuer").inner_text().split("\n") == ["Paré au décollage", "Le Berceau : Premier envol"]
    page.locator("#m-niveaux").click()
    lignes = page.locator("#n-galaxies .ligne")
    assert lignes.count() == 9 and lignes.nth(0).is_enabled() and lignes.nth(1).is_disabled()
    assert page.locator("#n-galaxies .ferme").all_inner_texts() == ["??? verrouillée"] * 4
    page.locator("#n-retour").click()
    page.locator("#m-album").click()
    pages = page.locator("#g-grille .page")
    assert pages.count() == 6 and pages.nth(1).is_enabled() and pages.nth(2).is_disabled()
    pages.nth(1).click()
    assert page.locator("#a-titre").inner_text() == "Le Berceau"
    page.locator("#a-retour").click()
    pages.nth(0).click()
    assert page.locator("#a-titre").inner_text() == "Objets du ciel"
    page.locator("#a-retour").click()
    page.locator("#g-retour").click()
    page.locator("#m-niveaux").click()
    lignes.nth(0).click()
    assert (
        page.locator("#p-rang").inner_text() == "Nouvelle galaxie"
        and page.locator("#p-nom").inner_text() == "Le Berceau"
    )
    page.locator("#p-entrer").click()
    assert page.locator("#depart").is_visible() and not page.locator("#sommaire").is_visible()
    assert page.locator("#d-titre").inner_text() == "Le Berceau : Premier envol"
    page.keyboard.press("ArrowLeft")  # ignoré : la fiche est ouverte
    page.locator("#d-partir").click()
    assert not page.locator("#depart").is_visible()
    page.locator("#b-menu").click()
    assert page.locator("#sommaire").is_visible()
    page.locator("#m-continuer").click()
    page.locator("#p-entrer").click()
    page.locator("#d-partir").click()
    assert page.errors == []


def test_tout_deverrouiller(page):
    """« ?tout » dans l'adresse : tous les niveaux et toutes les galaxies s'ouvrent, sans rien écrire."""
    page.goto(page.url.split("?")[0] + "?tout")
    page.locator("#m-niveaux").click()
    lignes = page.locator("#n-galaxies .ligne")
    n = page.evaluate("async () => (await import('/static/js/orbite/niveaux.js')).NIVEAUX.length")
    assert lignes.count() == n and all(lignes.nth(k).is_enabled() for k in range(n))
    assert page.evaluate("localStorage.getItem('orbite-progression')") is None
    page.goto(page.url.split("?")[0])


def test_sommaire_reprend_le_niveau_en_cours(page):
    """Sommaire ouvert en plein vol dans un niveau éloigné, puis l'album : « Reprendre » rend ce niveau, là où on
    l'a laissé (avant : le premier niveau sans étoile)."""
    page.goto(page.url.split("?")[0] + "?tout")
    page.locator("#m-niveaux").click()
    page.locator("#n-galaxies .ligne").nth(20).click()
    titre = page.locator("#niveau").inner_text()
    if page.locator("#p-entrer").is_visible():
        page.locator("#p-entrer").click()
    page.locator("#d-partir").click()
    for _ in range(8):
        page.keyboard.press("ArrowUp")
    page.keyboard.press("Space")
    page.wait_for_timeout(300)
    page.locator("#b-menu").click()
    page.locator("#m-album").click()
    page.locator("#g-retour").click()
    assert titre.split(" · ")[-1] in page.locator("#m-continuer").inner_text()
    page.locator("#m-continuer").click()
    assert not page.locator("dialog[open]").count() and page.locator("#niveau").inner_text() == titre
    page.goto(page.url.split("?")[0])


def test_entree_de_galaxie(page):
    """Avant le niveau 1 d'une galaxie : « Nouvelle galaxie » la première fois, rien (pas de numéro) une fois ce
    niveau réussi ; le bouton fait ce qu'on lui a donné."""
    r = page.evaluate("""async () => {
      const { passage } = await import('/static/js/orbite/passage.js');
      const { NIVEAUX } = await import('/static/js/orbite/niveaux.js');
      const i = NIVEAUX.findIndex((n) => n.galaxie === 1), t = (id) => document.getElementById(id).textContent;
      let entre = false, lu = [];
      for (const prog of [{}, { [NIVEAUX[i].id]: 1 }]) {
        passage(i, prog, () => { entre = true; });
        lu.push(t('p-rang'), t('p-nom'));
        document.getElementById('p-entrer').click(); document.getElementById('passage').close();
      }
      passage(0, {}, () => {}); lu.push(t('p-nom')); document.getElementById('passage').close();
      return [...lu, t('p-entrer'), entre];
    }""")
    assert r == [
        "Nouvelle galaxie",
        "Le Gouffre",
        "",
        "Le Gouffre",
        "Le Berceau",
        "Entrer dans le Berceau",
        True,
    ]
    assert page.errors == []


def test_tenir_puis_lacher_sur_l_orbite_de_depart(page):
    """Chiffres du journal (3 déc.) : depuis l'orbite de départ, 188 px/s, 298 sur le cercle tenu, 221 une fois sorti."""
    depart, info = run(
        page, "const m = P.creerMonde(1); const v0 = P.vitesse(m); P.appuyer(m); run(m, 0.5); return [v0, P.lacher(m)];"
    )
    assert round(depart) == 188
    assert round(info["v"]) == 298 and round(info["sortie"]) == 221


def test_vol_libre_energie_conservee(page):
    orbite, monde = run(
        page,
        """const m = seule({}); const E0 = P.energie(m); let pire = 0;
        for (let t = 0; t < 60; t += DT) { P.pas(m); pire = Math.max(pire, Math.abs(P.energie(m) / E0 - 1)); }
        let pire2 = 0;
        for (let i = 0; i < 200; i++) {
            const w = P.creerMonde(1); const a = (i / 200) * 2 * Math.PI, v = 150 + (i % 7) * 90;
            w.joueur.vx = Math.cos(a) * v; w.joueur.vy = Math.sin(a) * v;
            const E = P.energie(w), ech = Math.abs(E) + v * v;
            for (let t = 0; t < 6; t += DT) { P.pas(w); if (w.chocs) break; pire2 = Math.max(pire2, Math.abs(P.energie(w) - E) / ech); }
        }
        return [pire, pire2];""",
    )
    assert orbite < 1e-3  # orbite de départ, 60 s
    assert monde < 2e-3  # 200 lancers de 6 s dans le vrai monde


def test_gravite_renforcee_suit_la_formule(page):
    for pire, err in run(
        page,
        """return [1.5, 2.5, 4].map((k) => {
            const m = seule({ action: 'gravite', k }); const p = m.planetes[0];
            const r0 = P.distance(m, p), v0 = P.vitesse(m);
            P.appuyer(m); const E0 = P.energie(m); let pire = 0;
            while (P.distance(m, p) > 1.4 * p.R && m.t < 5) { P.pas(m); pire = Math.max(pire, Math.abs(P.energie(m) / E0 - 1)); }
            const r1 = P.distance(m, p); P.lacher(m);
            const attendu = Math.sqrt(v0 * v0 + 2 * (k - 1) * p.mu * (1 / r1 - 1 / r0));
            let vR0 = NaN; for (let t = 0; t < 5; t += DT) { P.pas(m); if (P.distance(m, p) >= r0) { vR0 = P.vitesse(m); break; } }
            return [pire, Math.abs(vR0 / attendu - 1)];
        });""",
    ):
        assert pire < 1e-3 and err < 5e-3


def test_corde_conserve_le_moment_cinetique(page):
    for pire, err in run(
        page,
        """return [60, 120, 240].map((tr) => {
            const m = seule({ action: 'corde', treuil: tr }); const p = m.planetes[0];
            const v0 = P.vitesse(m); P.appuyer(m); const L0 = m.prise.L;
            const h0 = m.joueur.x * m.joueur.vy - m.joueur.y * m.joueur.vx; let pire = 0;
            while (m.prise.L > m.prise.p.R + 12 && m.t < 10) { P.pas(m); pire = Math.max(pire, Math.abs((m.joueur.x * m.joueur.vy - m.joueur.y * m.joueur.vx) / h0 - 1)); }
            const L = P.distance(m, p), j = m.joueur, vt = Math.abs(j.x * j.vy - j.y * j.vx) / L;
            return [pire, Math.abs(vt / (v0 * L0 / L) - 1)];
        });""",
    ):
        assert pire < 5e-3 and err < 5e-3


def test_contacts_gardent_la_vitesse(page):
    for chocs, err in run(
        page,
        """return ['rebond', 'glisse'].map((choc) => {
            const m = seule({ choc });
            m.joueur.x = 0; m.joueur.y = -60; m.joueur.vx = 120; m.joueur.vy = 500;
            let vAvant = 0; while (!m.chocs && m.t < 2) { vAvant = P.vitesse(m); P.pas(m); }
            return [m.chocs, Math.abs(P.vitesse(m) / vAvant - 1)];
        });""",
    ):
        assert chocs > 0 and err < 0.01


def test_trajectoire_predite_est_la_vraie(page):
    pire = run(
        page,
        """let pire = 0;
        for (const cfg of [{ action: 'gravite' }, { action: 'corde' }]) for (let d = 0.1; d < 1.2; d += 0.1) {
            const m = P.creerMonde(1, cfg); P.appuyer(m); run(m, d);
            const pts = P.prediction(m); P.lacher(m);
            for (let i = 0; i < pts.length; i += 2) { P.pas(m); if (m.chocs) break; pire = Math.max(pire, Math.hypot(m.joueur.x - pts[i], m.joueur.y - pts[i + 1])); }
        }
        return pire;""",
    )
    assert pire < 0.5


def test_orbite_imposee_exacte(page):
    """Kepler pur (loin = 1), 800 appuis : pas de saut, trajectoire = ellipse, jamais sous la surface, sens gardé."""
    r = run(
        page,
        """let saut = 0, ecartR = 0, ecartE = 0, sous = 0, sens = 0, cercles = 0;
        for (const taille of ['distance', 'vitesse']) for (let i = 0; i < 400; i++) {
            const m = seule({ action: 'orbite', taille, loin: 1 }); const p = m.planetes[0];
            const ang = (i / 400) * 2 * Math.PI, d = (1.3 + (i % 9) * 0.8) * p.R, v = 80 + (i % 13) * 40, dir = ((i * 37) % 360) * Math.PI / 180;
            m.joueur.x = Math.cos(ang) * d; m.joueur.y = Math.sin(ang) * d; m.joueur.vx = Math.cos(dir) * v; m.joueur.vy = Math.sin(dir) * v;
            const x0 = m.joueur.x, y0 = m.joueur.y, h0 = x0 * m.joueur.vy - y0 * m.joueur.vx;
            P.appuyer(m); const o = m.prise;
            saut = Math.max(saut, Math.hypot(m.joueur.x - x0, m.joueur.y - y0));
            if (Math.sign(m.joueur.x * m.joueur.vy - m.joueur.y * m.joueur.vx) !== Math.sign(h0 || 1)) sens++;
            const K = o.K, E0 = 0.5 * P.vitesse(m) ** 2 - K / P.distance(m, p);
            let rmin = Infinity, rmax = 0;
            for (let t = 0; t < 4; t += DT) { P.pas(m); if (!m.prise) break; const r = P.distance(m, p); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); ecartE = Math.max(ecartE, Math.abs((0.5 * P.vitesse(m) ** 2 - K / r) / E0 - 1)); }
            if (rmin < o.a * (1 - o.e) * (1 - 1e-9) || rmax > o.a * (1 + o.e) * (1 + 1e-9)) ecartR++;
            if (rmin < p.R + 3) sous++;
        }
        for (const d of [1.5, 3, 6]) { const m = seule({ action: 'orbite' }); const p = m.planetes[0]; m.joueur.x = 0; m.joueur.y = -d * p.R; m.joueur.vx = 300; m.joueur.vy = 0; P.appuyer(m); if (m.prise.e < 1e-9) cercles++; }
        return { saut, ecartR, ecartE, sous, sens, cercles };""",
    )
    assert r["saut"] < 1e-6
    assert r["ecartE"] < 1e-9 and r["ecartR"] == 0
    assert r["sous"] == 0 and r["sens"] == 0
    assert r["cercles"] == 3  # arrivée perpendiculaire = orbite ronde


def test_ralentissement_au_loin(page):
    """Même ovale, vitesse = v_accroche·(v_Kepler/v_accroche)^loin, durée du tour conforme."""
    for hors, ecart_v, ecart_t in run(
        page,
        """return [0.5, 0].map((loin) => {
            let horsOvale = 0, ecartV = 0, ecartT = 0;
            for (let i = 0; i < 60; i++) {
                const m = seule({ action: 'orbite', loin }); const p = m.planetes[0];
                const ang = (i / 60) * 2 * Math.PI, d = (2 + (i % 7) * 2.5) * p.R, v = 120 + (i % 5) * 60, dir = ang + Math.PI / 2 + 0.2 + (i % 4) * 0.25;
                m.joueur.x = Math.cos(ang) * d; m.joueur.y = Math.sin(ang) * d; m.joueur.vx = Math.cos(dir) * v; m.joueur.vy = Math.sin(dir) * v;
                P.appuyer(m); const o = m.prise;
                const b = o.a * Math.sqrt(1 - o.e * o.e), cw = Math.cos(o.w), sw = Math.sin(o.w);
                let tour = 0, angPrec = Math.atan2(m.joueur.y, m.joueur.x), tFin = NaN;
                for (let t = 0; t < o.periode * 1.2 + 1; t += DT) {
                    P.pas(m); if (!m.prise) break;
                    const X = m.joueur.x - p.x, Y = o.sens * (m.joueur.y - p.y), xp = X * cw + Y * sw, yp = -X * sw + Y * cw;
                    horsOvale = Math.max(horsOvale, Math.abs(((xp + o.a * o.e) / o.a) ** 2 + (yp / b) ** 2 - 1));
                    const r = Math.hypot(X, Y), vk = Math.sqrt(o.K * (2 / r - 1 / o.a)), vAtt = o.vRef * (vk / o.vRef) ** loin;
                    ecartV = Math.max(ecartV, Math.abs(P.vitesse(m) / vAtt - 1));
                    const an = Math.atan2(m.joueur.y, m.joueur.x); let da = an - angPrec; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI)); tour += Math.abs(da); angPrec = an;
                    if (tour >= 2 * Math.PI && !Number.isFinite(tFin)) tFin = m.t;
                }
                if (Number.isFinite(tFin)) ecartT = Math.max(ecartT, Math.abs(tFin / o.periode - 1));
            }
            return [horsOvale, ecartV, ecartT];
        });""",
    ):
        assert hors < 1e-6 and ecart_v < 1e-6 and ecart_t < 5e-3


def test_s_accrocher_ne_ralentit_jamais(page):
    n, ralentis = run(
        page,
        """let ralentis = 0, n = 0;
        for (const d of [1.5, 3, 6, 9, 14, 19]) for (const v of [60, 120, 200, 300, 450, 700]) for (let k = 0; k < 24; k++) {
            const m = seule({ action: 'orbite' }); const a = (k / 24) * 2 * Math.PI, dir = a + 1.2 + (k % 5) * 0.3;
            m.joueur.x = Math.cos(a) * d * 30; m.joueur.y = Math.sin(a) * d * 30; m.joueur.vx = Math.cos(dir) * v; m.joueur.vy = Math.sin(dir) * v;
            if (!P.appuyer(m)) continue; n++; if (P.vitesse(m) < v * (1 - 1e-9)) ralentis++;
        }
        return [n, ralentis];""",
    )
    assert n > 800 and ralentis == 0


def test_zones_mortes_de_l_accroche(page):
    """Accroche à 30 rayons (défaut) : moins de 10 % d'un carré de 16 000 px sans planète à accrocher (3 mondes)."""
    for part in run(
        page,
        """return [1, 2, 3].map((seed) => {
            const m = P.creerMonde(seed); let hors = 0, n = 0;
            for (let x = -8000; x <= 8000; x += 80) for (let y = -8000; y <= 8000; y += 80) {
                n++; m.joueur.x = x; m.joueur.y = y; P.actualiserMonde(m); if (!P.planeteProche(m)) hors++;
            }
            return hors / n;
        });""",
    ):
        assert part < 0.1


def test_monde_sans_bord_espacement_et_cibles(page):
    trop_pres, hors_fourchette, deborde = run(
        page,
        """let tropPres = 0, sansCible = 0, deborde = 0;
        for (const seed of [1, 2, 3]) {
            const m = P.creerMonde(seed); const tous = [];
            for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) tous.push(...P.planetesZone(m, i, j));
            for (const a of tous) for (const b of tous) {
                if (b === a) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 1500) continue;
                if (d < Math.max(3 * a.R + 9 * b.R, 3 * b.R + 9 * a.R) + 20) tropPres++;
            }
            let ici = m.p0;
            for (let k = 0; k < 60; k++) {
                const c = m.cible, d = Math.hypot(c.x - ici.x, c.y - ici.y);
                if (d < P.CIBLE.min || d > P.CIBLE.max) { sansCible++; deborde = Math.max(deborde, P.CIBLE.min - d, d - P.CIBLE.max); }
                m.joueur.x = c.x; m.joueur.y = c.y - 3 * c.R; P.actualiserMonde(m); m.visitees.add(c); ici = c; m.cible = P.choisirCible(m, c);
            }
        }
        return [tropPres, sansCible, deborde];""",
    )
    assert trop_pres == 0
    assert hors_fourchette <= 5 and deborde < 300  # 180 cibles d'affilée dans 1 000–1 600 px


def test_depart_stable(page):
    """Sans rien faire, on reste 60 s sur l'orbite de départ (rayon à ±2 %), dans 100 mondes."""
    stables = run(
        page,
        """let stables = 0;
        for (let s = 1; s <= 100; s++) {
            const m = P.creerMonde(s); const p = m.p0; let mn = Infinity, mx = 0;
            for (let t = 0; t < 60; t += DT) { P.pas(m); const r = P.distance(m, p); mn = Math.min(mn, r); mx = Math.max(mx, r); }
            if (mn > 0.98 * 3 * p.R && mx < 1.02 * 3 * p.R) stables++;
        }
        return stables;""",
    )
    assert stables == 100


def test_decollage(page):
    """Posé au départ, on vise sans bouger ; la force (vitesse hors attraction) est plafonnée à 800 px/s ;
    trop faible, on reste posé."""
    r = run(
        page,
        """
        const m = P.creerMonde(1); P.poser(m); const x0 = m.joueur.x, y0 = m.joueur.y;
        const accroche = P.appuyer(m);
        P.viser(m, 0, -3000); const vise = m.force; run(m, 0.5);
        const immobile = Math.hypot(m.joueur.x - x0, m.joueur.y - y0);
        const pred = P.prediction(m).length, toujoursPose = m.decollage;
        P.viser(m, 0, -10); const faible = P.decoller(m);
        P.viser(m, 300, -400); const parti = P.decoller(m); run(m, 0.2);
        const bouge = Math.hypot(m.joueur.x - x0, m.joueur.y - y0), sortie = P.vitesseSortie(m, m.p0);
        P.poser(m);
        return { accroche, vise, immobile, pred, toujoursPose, faible, parti, bouge,
                 sortie, retour: m.decollage && m.joueur.x === x0 && m.joueur.y === y0 && P.vitesse(m) === 0,
                 surface: P.distance(m, m.p0) - m.p0.R };
        """,
    )
    assert not r["accroche"] and r["vise"] == 800 and r["immobile"] == 0
    assert r["pred"] > 0 and r["toujoursPose"]
    assert not r["faible"] and r["parti"] and r["bouge"] > 50
    assert abs(r["sortie"] - 500) < 1  # la force choisie est la vitesse une fois sorti de l'attraction
    assert r["retour"] and r["surface"] == 3


def test_reinitialiser_progression(page):
    """Réglages → « Réinitialiser ma progression » : les étoiles sont effacées et la page revient au sommaire."""
    page.evaluate("localStorage.setItem('orbite-progression', JSON.stringify({ 'g1-16': 3 }))")
    page.reload()
    page.locator("#m-continuer").click()
    page.locator("#d-partir").click()
    page.once("dialog", lambda d: d.accept())
    page.locator("#b-set").click()
    with page.expect_navigation():
        page.locator("#s-raz").click()
    assert page.evaluate("localStorage.getItem('orbite-progression')") is None
    assert page.locator("#sommaire").is_visible()


def test_cometes(page):
    """Comètes : la tête parcourt sa corde, loin hors de la galaxie, puis recommence ; en vol libre, la queue souffle en s'éloignant
    de la tête jusqu'au courant, et rien hors de la queue ; une tête qui entre dans l'ovale tenu casse l'orbite, une tête
    déjà dedans à l'accroche ne casse rien."""
    r = run(
        page,
        """const loin = (c) => { const m = seule({}); m.cometes = [c]; m.decollage = false; return m; };
        const H = 2000 + P.COMETE.queue + P.COMETE.hors, T = (2 * H) / 400, roule = P.comete([0, 0, 30, 400], 2000);
        const dedans = [0, 2, 5, T / 2 - 0.01, T / 2 + 0.01, 17].every((t) => Math.hypot(P.tete(roule, t).x, P.tete(roule, t).y) <= H + 0.01);
        const periode = Math.hypot(P.tete(roule, 3).x - P.tete(roule, 3 + T).x, P.tete(roule, 3).y - P.tete(roule, 3 + T).y);
        const fixe = P.comete([-1000, 1000, 0, 0], 5000), a = loin(fixe), b = loin(fixe);
        Object.assign(a.joueur, { x: -1300, y: 1000, vx: 0, vy: 0 }); run(a, 1);
        Object.assign(b.joueur, { x: -1300, y: 1300, vx: 0, vy: 0 }); run(b, 1);
        const orbite = (c) => { const m = loin(c); Object.assign(m.joueur, { x: 0, y: -90, vx: Math.sqrt(m.planetes[0].mu / 90), vy: 0 }); P.appuyer(m); run(m, 3); return { prise: !!m.prise, casse: m.casse || null }; };
        return { dedans, periode, poussee: [a.joueur.vx, a.joueur.vy], hors: Math.hypot(b.joueur.vx, b.joueur.vy), courant: P.COMETE.courant,
          loin: orbite(P.comete([0, -1500, 0, 0], 5000)), traverse: orbite(P.comete([0, -700, 90, 300], 5000)),
          deja: orbite(P.comete([0, 30, 0, 0], 5000)) };""",
    )
    assert r["dedans"] and r["periode"] < 1e-6  # la tête reste dans le disque agrandi, revient toutes les T s
    # la queue souffle vers l'arrière de la comète
    assert abs(r["poussee"][0] + r["courant"]) < 1 and abs(r["poussee"][1]) < 1e-9 and r["hors"] == 0
    assert r["loin"] == {"prise": True, "casse": None}
    assert r["traverse"] == {"prise": False, "casse": "comete"}
    assert r["deja"] == {"prise": True, "casse": None}  # une tête déjà dans l'ovale n'empêche pas de s'accrocher


def test_trou_de_ver_sens_unique(page):
    """Par le pavillon : ressorti du col, à CORNE.v dans le sens de la corne, quelle que soit l'arrivée ; par le col :
    rien ; une orbite qui passe dans le pavillon est éjectée pareil ; la trajectoire prévue montre l'éjection."""
    r = run(
        page,
        """
        const essai = (x, y, vx, vy) => {
            const m = P.creerMonde(1, {}, [P.planete(-5000, 0, 30, 0)]); m.cornes = [P.corne([0, 0, 0])];
            Object.assign(m.joueur, { x, y, vx, vy }); m.prise = null;
            for (let k = 0; k < 120; k++) P.pas(m);
            return [Math.round(m.joueur.vx), Math.round(m.joueur.vy), !!m.ejecte];
        };
        const m = P.creerMonde(1, {}, [P.planete(-5000, 0, 30, 0)]); m.cornes = [P.corne([0, 0, 0])];
        Object.assign(m.joueur, { x: -160, y: 50, vx: 300, vy: -100 }); m.prise = null;
        const pts = P.prediction(m), vu = pts.some((v, i) => i % 2 === 0 && v > 300);
        const o = P.creerMonde(1, {}, [P.planete(0, 0, 30, 0)]), p = o.planetes[0]; o.cornes = [P.corne([110, 0, 0])];
        Object.assign(o.joueur, { x: -1, y: -90, vx: Math.sqrt(p.mu / 90), vy: 0 }); o.prise = null; P.appuyer(o);
        const tenue = o.prise && o.prise.mode; let t = 0; for (; t < 20 && o.prise; t += DT) P.pas(o);
        return { pavillon: essai(-160, 50, 300, -100), biais: essai(-130, -60, 150, 200), col: essai(160, 0, -300, 0),
                 prevu: vu, intact: [m.joueur.x, m.joueur.vx, !!m.ejecte], orbite: [tenue, !!o.ejecte, o.casse, Math.round(o.joueur.vx)] };
    """,
    )
    assert r["pavillon"] == [1200, 0, True] and r["biais"] == [1200, 0, True]
    assert r["col"] == [-300, 0, False]
    assert r["prevu"] and r["intact"] == [-160, 300, False]
    assert r["orbite"] == ["orbite", True, "corne", 1200]

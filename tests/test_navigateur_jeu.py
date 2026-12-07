"""Règles du jeu (app/static/js/orbite/), testées dans Chromium : les modules JS sont importés dans la page
et chaque test renvoie des valeurs que Python vérifie. Reprend les tests Vitest d'orbit-hopper."""

import pytest
from playwright.sync_api import sync_playwright

from app.tasks import _browser, _server

JS = "/static/js/orbite/"


@pytest.fixture(scope="module")
def page():
    with _server() as url, sync_playwright() as p:
        browser = _browser(p)
        pg = browser.new_page()
        pg.errors = []
        pg.on("pageerror", lambda e: pg.errors.append(str(e)))
        pg.goto(url + "/", wait_until="networkidle")
        yield pg
        browser.close()


def run(page, body: str):
    """Exécute `body` (corps d'une fonction async) avec les modules rng, physics, level et game en portée."""
    return page.evaluate(
        f"""async () => {{
            const [rng, physics, level, game] = await Promise.all(
                ["rng", "physics", "level", "game"].map((m) => import("{JS}" + m + ".js")));
            const {{ createRng }} = rng;
            const {{ distance, orbitPosition, launchVelocity, isInsideOrbit, angleFrom }} = physics;
            const {{ firstPlanet, nextPlanet, WORLD_WIDTH }} = level;
            const {{ Game, LAUNCH_SPEED, MAX_FLIGHT_TIME }} = game;
            const planet = (x, y) => ({{ x, y, radius: 20, orbitRadius: 60, angularSpeed: 2, hue: 0 }});
            // Partie avec deux planètes alignées verticalement, joueur en vol de 0 vers 1.
            const flyingGame = (vel = {{ x: 0, y: -LAUNCH_SPEED }}) => {{
                const g = new Game(1);
                g.phase = "playing";
                g.planets = [planet(240, 0), planet(240, -250)];
                g.stars = [];
                g.player = {{ mode: "flight", from: 0, pos: {{ x: 240, y: -60 }}, vel, time: 0 }};
                return g;
            }};
            const generate = (seed, count) => {{
                const r = createRng(seed);
                const ps = [firstPlanet()];
                for (let i = 1; i < count; i++) ps.push(nextPlanet(r, ps[i - 1], i));
                return ps;
            }};
            {body}
        }}"""
    )


def test_page_sans_erreur(page):
    assert page.locator("canvas#jeu").is_visible()
    assert page.errors == []


# ——— rng et physique ———


def test_rng_deterministe_et_dans_0_1(page):
    a, b, vals = run(
        page,
        """const a = createRng(123), b = createRng(123), r = createRng(7);
        return [[a(), a(), a()], [b(), b(), b()], Array.from({ length: 1000 }, r)];""",
    )
    assert a == b
    assert all(0 <= v < 1 for v in vals)


def test_position_sur_orbite(page):
    pos, angle = run(
        page,
        """const p = { x: 100, y: 100, radius: 20, orbitRadius: 50, angularSpeed: 2, hue: 0 };
        const pos = orbitPosition(p, 0);
        return [pos, angleFrom(p, pos)];""",
    )
    assert pos == {"x": 150, "y": 100}
    assert angle == pytest.approx(0)


def test_lancement_tangent_dans_le_sens_de_rotation(page):
    for radial, norme, avance in run(
        page,
        """const p = { x: 100, y: 100, radius: 20, orbitRadius: 50, angularSpeed: 2, hue: 0 };
        return [0, 1, 2.5, -2].map((angle) => {
            const pos = orbitPosition(p, angle), v = launchVelocity(p, angle, 400);
            const ahead = orbitPosition(p, angle + p.angularSpeed * 1e-3);
            return [(pos.x - p.x) * v.x + (pos.y - p.y) * v.y, Math.hypot(v.x, v.y),
                    (ahead.x - pos.x) * v.x + (ahead.y - pos.y) * v.y];
        });""",
    ):
        assert radial == pytest.approx(0, abs=1e-6)  # perpendiculaire au rayon
        assert norme == pytest.approx(400)
        assert avance > 0


def test_rotation_negative_inverse_le_lancement(page):
    v1, v2 = run(
        page,
        """const p = { x: 0, y: 0, radius: 20, orbitRadius: 50, angularSpeed: 2, hue: 0 };
        return [launchVelocity(p, 0, 1).y, launchVelocity({ ...p, angularSpeed: -2 }, 0, 1).y];""",
    )
    assert v2 == pytest.approx(-v1)


def test_champ_de_capture(page):
    dedans, dehors = run(
        page,
        """const p = { x: 100, y: 100, radius: 20, orbitRadius: 50, angularSpeed: 2, hue: 0 };
        return [isInsideOrbit({ x: 140, y: 100 }, p), isInsideOrbit({ x: 151, y: 100 }, p)];""",
    )
    assert dedans and not dehors


# ——— génération de niveau ———


def test_niveau_reproductible(page):
    assert run(page, "return JSON.stringify(generate(99, 20)) === JSON.stringify(generate(99, 20));")


def test_planetes_empilees_dans_l_ecran_sans_chevauchement(page):
    largeur, planetes = run(page, "return [WORLD_WIDTH, generate(5, 100)];")
    for prev, p in zip(planetes, planetes[1:], strict=False):
        assert p["y"] < prev["y"]
        assert p["x"] - p["orbitRadius"] >= 0 and p["x"] + p["orbitRadius"] <= largeur
        assert ((p["x"] - prev["x"]) ** 2 + (p["y"] - prev["y"]) ** 2) ** 0.5 > p["orbitRadius"] + prev["orbitRadius"]


def test_chaque_saut_est_faisable(page):
    """Pour chaque paire de planètes, simule les 360 angles de lancement : au moins un doit atteindre l'orbite."""
    impossibles = run(
        page,
        """const reachable = (a, b) => {
            for (let k = 0; k < 360; k++) {
                const angle = (k / 360) * Math.PI * 2;
                let pos = orbitPosition(a, angle);
                const v = launchVelocity(a, angle, LAUNCH_SPEED);
                for (let t = 0; t < MAX_FLIGHT_TIME; t += 1 / 120) {
                    pos = { x: pos.x + v.x / 120, y: pos.y + v.y / 120 };
                    if (pos.x < -40 || pos.x > WORLD_WIDTH + 40) break;
                    if (distance(pos, b) <= b.orbitRadius) return true;
                }
            }
            return false;
        };
        const ko = [];
        for (const seed of [1, 2, 3, 42, 2026]) {
            const ps = generate(seed, 60);
            for (let i = 1; i < ps.length; i++) if (!reachable(ps[i - 1], ps[i])) ko.push(`graine ${seed}, saut ${i}`);
        }
        return ko;""",
    )
    assert impossibles == []


def test_rotation_accelere_avec_la_progression(page):
    debut, fin = run(
        page,
        """const ps = generate(8, 60);
        const avg = (xs) => xs.reduce((s, p) => s + Math.abs(p.angularSpeed), 0) / xs.length;
        return [avg(ps.slice(1, 10)), avg(ps.slice(40))];""",
    )
    assert fin > debut


# ——— règles de la partie ———


def test_demarre_en_attente_puis_se_lance(page):
    avant, apres = run(
        page,
        """const g = new Game(1);
        const avant = [g.phase, g.player.mode, g.lives, g.planets.length];
        g.action();
        return [avant, [g.phase, g.player.mode, g.events]];""",
    )
    assert avant[:3] == ["ready", "orbit", 3] and avant[3] > 5
    assert apres == ["playing", "flight", ["launch"]]


def test_capture_et_points(page):
    player, score, events = run(page, "const g = flyingGame(); g.update(0.5); return [g.player, g.score, g.events];")
    assert player["mode"] == "orbit" and player["planet"] == 1
    assert score == 10 and "capture" in events


def test_etoile_ramassee(page):
    taken, score = run(
        page,
        """const g = flyingGame(); g.stars = [{ x: 240, y: -120, taken: false }];
        g.update(0.5); return [g.stars[0].taken, g.score];""",
    )
    assert taken and score == 10 + 5


def test_sortie_d_ecran_coute_une_vie(page):
    lives, player, events = run(
        page,
        "const g = flyingGame({ x: LAUNCH_SPEED, y: 0 }); g.update(1); return [g.lives, g.player, g.events];",
    )
    assert lives == 2 and player["mode"] == "orbit" and player["planet"] == 0 and "lost" in events


def test_fin_de_partie_puis_rejouer(page):
    fin, rejoue = run(
        page,
        """const g = flyingGame({ x: LAUNCH_SPEED, y: 0 }); g.lives = 1; g.update(1);
        const fin = [g.phase, g.events]; g.action();
        return [fin, [g.phase, g.lives, g.score]];""",
    )
    assert fin[0] == "over" and "gameover" in fin[1]
    assert rejoue == ["playing", 3, 0]


def test_pas_de_points_sur_une_planete_deja_atteinte(page):
    assert run(page, "const g = flyingGame(); g.highest = 1; g.update(0.5); return g.score;") == 0

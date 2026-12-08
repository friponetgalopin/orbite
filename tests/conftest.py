import pytest
from fastapi.testclient import TestClient

from app import config, db
from app.main import app


@pytest.fixture
def data_dir(tmp_path, monkeypatch):
    """Base temporaire : chaque test part d'un DATA_DIR vide."""
    monkeypatch.setattr(config, "DATA_DIR", tmp_path)
    monkeypatch.setattr(config, "DB_PATH", tmp_path / "test.sqlite3")
    db.init()
    return tmp_path


@pytest.fixture
def client(data_dir):
    with TestClient(app) as c:
        yield c


@pytest.fixture
def conn(data_dir):
    c = db.connect()
    yield c
    c.close()


@pytest.fixture(scope="module")
def page():
    """Chromium ouvert sur l'accueil, servi par un vrai serveur (tests navigateur du jeu)."""
    from playwright.sync_api import sync_playwright

    from app.tasks import _browser, _server

    with _server() as url, sync_playwright() as p:
        browser = _browser(p)
        pg = browser.new_page()
        pg.errors = []
        pg.on("pageerror", lambda e: pg.errors.append(str(e)))
        pg.goto(url + "/", wait_until="networkidle")
        yield pg
        browser.close()

import json
import sqlite3
from contextlib import closing
from pathlib import Path

import pytest
from bs4 import BeautifulSoup

from zhugeshensuan.huangli_english import CJK_RE
from zhugeshensuan.seo import AUSPICIOUS_2027_SLUGS

FORBIDDEN_SCHEMA_KEYS = {"aggregateRating", "review", "offers", "price"}


def _json_ld_blocks(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    return [
        json.loads(tag.get_text())
        for tag in soup.find_all("script", attrs={"type": "application/ld+json"})
    ]


def _assert_no_forbidden_keys(node) -> None:
    if isinstance(node, dict):
        assert not (FORBIDDEN_SCHEMA_KEYS & set(node.keys()))
        assert node.get("@type") != "MedicalWebPage"
        for value in node.values():
            _assert_no_forbidden_keys(value)
    elif isinstance(node, list):
        for item in node:
            _assert_no_forbidden_keys(item)


def test_auspicious_2027_hub_and_guides_render_seo_safely(client, app):
    paths = ["/auspicious-dates-2027"] + [
        f"/auspicious-dates-2027/{slug}" for slug in AUSPICIOUS_2027_SLUGS
    ]
    seen_titles: set[str] = set()
    seen_descriptions: set[str] = set()

    for path in paths:
        response = client.get(path, headers={"Host": "attacker.example"})
        assert response.status_code == 200, f"{path} returned {response.status_code}"
        html = response.get_data(as_text=True)
        soup = BeautifulSoup(html, "html.parser")

        assert "attacker.example" not in html
        assert ".example" not in html
        assert "yellow calendar" not in html.lower()
        assert not CJK_RE.search(soup.get_text(" ", strip=True)), f"CJK leaked on {path}"

        title = soup.title.get_text(strip=True)
        assert 10 < len(title) <= 60, f"title length out of bounds on {path}: {title}"
        assert title not in seen_titles
        seen_titles.add(title)

        desc_tag = soup.find("meta", attrs={"name": "description"})
        assert desc_tag and desc_tag.get("content")
        desc = desc_tag["content"]
        assert 40 <= len(desc) <= 160, f"description length out of bounds on {path}: {desc}"
        assert desc not in seen_descriptions
        seen_descriptions.add(desc)

        canonical = soup.find("link", attrs={"rel": "canonical"})
        assert canonical and canonical["href"] == f"https://getwiseoracle.com{path}"

        assert not soup.find("link", attrs={"rel": "alternate", "hreflang": True})

        og_image = soup.find("meta", attrs={"property": "og:image"})
        assert (
            og_image
            and og_image["content"] == "https://getwiseoracle.com/static/images/og-wise-oracle.png"
        )
        twitter_card = soup.find("meta", attrs={"name": "twitter:card"})
        assert twitter_card and twitter_card["content"] == "summary_large_image"

        blocks = _json_ld_blocks(html)
        assert blocks and blocks[0]["@type"] == "WebPage"
        assert blocks[0]["url"] == f"https://getwiseoracle.com{path}"
        for block in blocks:
            _assert_no_forbidden_keys(block)

    # Confirm signing-contracts prominently displays the non-legal-advice notice
    signing_html = client.get("/auspicious-dates-2027/signing-contracts").get_data(as_text=True)
    assert "not legal advice" in signing_html.lower()
    assert "qualified legal professional" in signing_html.lower()

    # Confirm zero writes to huangli_daily in runtime.db
    runtime_db = Path(app.config["RUNTIME_DB_PATH"])
    if runtime_db.exists():
        with closing(sqlite3.connect(runtime_db)) as conn:
            tables = {
                row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")
            }
            if "huangli_daily" in tables:
                count = conn.execute("SELECT COUNT(*) FROM huangli_daily").fetchone()[0]
                assert count == 0, f"Expected 0 DB rows from 2027 guides, found {count}"


def test_auspicious_2027_unknown_slug_returns_404(client):
    assert client.get("/auspicious-dates-2027/unknown-event").status_code == 404


def test_daily_almanac_and_footer_link_to_2027_guides(client):
    almanac_html = client.get("/daily-almanac").get_data(as_text=True)
    assert 'href="/auspicious-dates-2027"' in almanac_html
    assert 'href="/auspicious-dates-2027/wedding"' in almanac_html
    home_html = client.get("/").get_data(as_text=True)
    assert 'href="/auspicious-dates-2027"' in home_html


@pytest.mark.parametrize("slug", AUSPICIOUS_2027_SLUGS)
def test_auspicious_2027_detail_has_full_lunar_dates_and_deep_links(client, slug):
    html = client.get(f"/auspicious-dates-2027/{slug}").get_data(as_text=True)
    assert "Lunar Month, Day " in html
    assert "Full day →" in html
    assert "/daily-almanac?date=2027-" in html
    assert "Clashes with:" in html
    assert "entertainment, cultural exploration, and self-reflection" in html.lower()

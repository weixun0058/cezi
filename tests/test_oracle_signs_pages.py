import json

import pytest
from bs4 import BeautifulSoup


def _soup(client, path, **kwargs):
    response = client.get(path, **kwargs)
    assert response.status_code == 200, path
    return BeautifulSoup(response.get_data(as_text=True), "html.parser")


def _json_keys(value):
    if isinstance(value, dict):
        for key, nested in value.items():
            yield key
            yield from _json_keys(nested)
    elif isinstance(value, list):
        for nested in value:
            yield from _json_keys(nested)


def test_english_signs_index_renders_all_384_links_and_seo(client):
    soup = _soup(client, "/oracle-signs")

    assert len(soup.find_all("h1")) == 1
    assert "384" in soup.find("h1").get_text(strip=True)
    assert soup.find("link", rel="canonical")["href"] == "https://getwiseoracle.com/oracle-signs"
    alternates = {
        link["hreflang"]: link["href"] for link in soup.find_all("link", attrs={"rel": "alternate"})
    }
    assert alternates == {
        "en": "https://getwiseoracle.com/oracle-signs",
        "zh-Hant": "https://getwiseoracle.com/zh-hant/signs",
        "x-default": "https://getwiseoracle.com/oracle-signs",
    }
    assert soup.find("meta", property="og:image")["content"] == (
        "https://getwiseoracle.com/static/images/og-wise-oracle.png"
    )
    hrefs = {a.get("href") for a in soup.find_all("a")}
    assert "/oracle-signs/1" in hrefs
    assert "/oracle-signs/88" in hrefs
    assert "/oracle-signs/384" in hrefs
    assert "/ask-oracle" in hrefs


def test_traditional_chinese_signs_index_renders_all_384_links_and_seo(client):
    soup = _soup(client, "/zh-hant/signs")

    assert len(soup.find_all("h1")) == 1
    assert "諸葛神算" in soup.find("h1").get_text(strip=True)
    assert soup.find("link", rel="canonical")["href"] == "https://getwiseoracle.com/zh-hant/signs"
    hrefs = {a.get("href") for a in soup.find_all("a")}
    assert "/zh-hant/signs/1" in hrefs
    assert "/zh-hant/signs/88" in hrefs
    assert "/zh-hant/signs/384" in hrefs
    assert "/zh-hant/divination" in hrefs


@pytest.mark.parametrize("sign_number", [1, 88, 384])
def test_english_sign_detail_pages_have_unique_seo_and_no_forbidden_fields(client, sign_number):
    soup = _soup(
        client,
        f"/oracle-signs/{sign_number}",
        headers={"Host": "attacker.example"},
    )

    assert len(soup.find_all("h1")) == 1
    assert f"#{sign_number}" in soup.find("h1").get_text(strip=True)
    title = soup.title.get_text(strip=True)
    assert len(title) <= 60
    assert soup.find("meta", attrs={"name": "description"})["content"].strip()
    assert soup.find("link", rel="canonical")["href"] == (
        f"https://getwiseoracle.com/oracle-signs/{sign_number}"
    )
    assert "attacker.example" not in str(soup)

    alternates = {
        link["hreflang"]: link["href"] for link in soup.find_all("link", attrs={"rel": "alternate"})
    }
    assert alternates == {
        "en": f"https://getwiseoracle.com/oracle-signs/{sign_number}",
        "zh-Hant": f"https://getwiseoracle.com/zh-hant/signs/{sign_number}",
        "x-default": f"https://getwiseoracle.com/oracle-signs/{sign_number}",
    }

    graphs = [
        json.loads(script.string) for script in soup.find_all("script", type="application/ld+json")
    ]
    assert {graph["@type"] for graph in graphs} == {"WebPage"}
    keys = set(_json_keys(graphs))
    for forbidden in ("aggregateRating", "review", "offers", "price", "MedicalWebPage"):
        assert forbidden not in keys

    raw_html = str(soup)
    assert '"gua_type"' not in raw_html
    assert '"fortune"' not in raw_html

    hrefs = {a.get("href") for a in soup.find_all("a")}
    assert "/ask-oracle" in hrefs
    assert "/oracle-signs" in hrefs
    if sign_number > 1:
        assert f"/oracle-signs/{sign_number - 1}" in hrefs
    if sign_number < 384:
        assert f"/oracle-signs/{sign_number + 1}" in hrefs


@pytest.mark.parametrize("sign_number", [1, 88, 384])
def test_traditional_chinese_sign_detail_pages_render_traditional_content(client, sign_number):
    soup = _soup(client, f"/zh-hant/signs/{sign_number}")

    assert len(soup.find_all("h1")) == 1
    assert f"第 {sign_number} 籤" in soup.find("h1").get_text(strip=True)
    assert soup.find("link", rel="canonical")["href"] == (
        f"https://getwiseoracle.com/zh-hant/signs/{sign_number}"
    )
    hrefs = {a.get("href") for a in soup.find_all("a")}
    assert "/zh-hant/divination" in hrefs
    assert "/zh-hant/signs" in hrefs


def test_sign_detail_pages_wire_lazy_matrix_preview_and_tool_funnel(client):
    zh_html = client.get("/zh-hant/signs/27").get_data(as_text=True)
    zh_soup = BeautifulSoup(zh_html, "html.parser")
    zh_btn = zh_soup.find(id="sign-matrix-demo-btn")
    assert zh_btn is not None
    assert zh_btn["data-sign-number"] == "27"
    assert zh_btn["data-lang"] == "zh-hant"
    assert zh_soup.find(id="sign-matrix-stage") is not None
    assert "js/oracle_matrix.js?v=" in zh_html
    assert "js/sign_detail_matrix.js?v=" in zh_html
    zh_hrefs = {a.get("href") for a in zh_soup.find_all("a")}
    assert {"/zh-hant/divination", "/zh-hant/almanac", "/zh-hant/bazi"}.issubset(zh_hrefs)

    en_html = client.get("/oracle-signs/27").get_data(as_text=True)
    en_soup = BeautifulSoup(en_html, "html.parser")
    en_btn = en_soup.find(id="sign-matrix-demo-btn")
    assert en_btn is not None
    assert en_btn["data-sign-number"] == "27"
    assert en_btn["data-lang"] == "en"
    assert en_soup.find(id="sign-matrix-stage") is not None
    assert "js/oracle_matrix.js?v=" in en_html
    assert "js/sign_detail_matrix.js?v=" in en_html
    en_hrefs = {a.get("href") for a in en_soup.find_all("a")}
    assert {
        "/ask-oracle",
        "/daily-almanac",
        "/auspicious-dates-2027",
        "/birth-chart-reading",
    }.issubset(en_hrefs)


@pytest.mark.parametrize(
    "path",
    [
        "/oracle-signs/0",
        "/oracle-signs/385",
        "/zh-hant/signs/0",
        "/zh-hant/signs/385",
    ],
)
def test_out_of_range_sign_pages_return_404(client, path):
    assert client.get(path).status_code == 404

"""英文页面路由。

URL 结构（D2 已确认：/ 作为英文首页，旧中文路由保持 301）：
  /                         → 英文首页
  /ask-oracle               → 英文算事页
  /daily-almanac            → 英文黄历页
  /birth-chart-reading      → 英文论命页
  /articles                 → 英文文章列表
  /articles/<slug>          → 英文文章详情
  /privacy                  → 隐私政策
  /terms                    → 使用条款
  /disclaimer               → 免责声明
  /about                    → 关于
  /contact                  → 联系

英文 API 走 /api/en/* 前缀（D12 已确认），由各 API 蓝图处理（W4/W5/W6 实施）。

W3 阶段：路由 + 占位模板（最小可渲染）。
W7 阶段：完整前端实现。
"""

import sqlite3
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Blueprint, abort, current_app, g, render_template
from markupsafe import Markup

from ..huangli_english import AUSPICIOUS_YEAR
from ..seo import (
    build_article_seo,
    build_articles_index_seo,
    build_auspicious_guide_seo,
    build_auspicious_hub_seo,
    build_page_seo,
    build_sign_detail_seo,
    build_signs_index_seo,
)

pages_en_bp = Blueprint("pages_en", __name__)


def _load_initial_daily_almanac() -> dict | None:
    try:
        timezone_name = current_app.config.get("DEFAULT_TIMEZONE", "Asia/Shanghai")
        today_str = datetime.now(ZoneInfo(timezone_name)).strftime("%Y-%m-%d")
        record = current_app.extensions["huangli"].get_daily_huangli(today_str)
        if not record:
            return None
        return current_app.extensions["huangli_en"].translate_daily(
            dict(record), scenario="", debug=False
        )
    except (ValueError, OSError, sqlite3.Error, KeyError):
        return None


def _render_en(template_name: str, seo_key: str, *, seo=None, **context):
    """渲染英文模板，统一注入 current_lang='en' 和 html_lang='en'。

    输入：
        template_name: 英文模板名（如 "index.html"）
        context: 额外模板变量
    输出：
        Flask 渲染响应
    """
    g.lang = "en"
    return render_template(
        f"en/{template_name}",
        current_lang="en",
        html_lang="en",
        contact_email=current_app.config["CONTACT_EMAIL"],
        seo=seo or build_page_seo(current_app.config["SITE_BASE_URL"], seo_key),
        **context,
    )


@pages_en_bp.get("/")
def en_index():
    """英文首页"""
    latest_articles = current_app.extensions["articles"].list_public()[:3]
    return _render_en("index.html", "en.home", latest_articles=latest_articles)


@pages_en_bp.get("/ask-oracle")
def en_ask_oracle():
    """英文算事页（Ask the Oracle）"""
    related_articles = current_app.extensions["articles"].list_public()[:3]
    return _render_en("ask_oracle.html", "en.oracle", related_articles=related_articles)


@pages_en_bp.get("/oracle-signs")
def en_oracle_signs_index():
    """英文 384 签公开图鉴目录页"""
    signs_map = current_app.extensions["english_signs"]
    ordered = [signs_map[number] for number in sorted(signs_map)]
    groups = []
    for start in range(0, len(ordered), 48):
        chunk = ordered[start : start + 48]
        if chunk:
            groups.append(
                {
                    "id": f"signs-{chunk[0]['sign_number']}-{chunk[-1]['sign_number']}",
                    "label": f"{chunk[0]['sign_number']}–{chunk[-1]['sign_number']}",
                    "signs": [
                        {
                            "sign_number": sign["sign_number"],
                            "preview": next(
                                (
                                    line.strip()
                                    for line in str(sign.get("sign_text", "")).splitlines()
                                    if line.strip()
                                ),
                                "",
                            ),
                        }
                        for sign in chunk
                    ],
                }
            )
    seo = build_signs_index_seo(current_app.config["SITE_BASE_URL"], language="en")
    return _render_en(
        "oracle_signs_index.html",
        "en.oracle",
        seo=seo,
        groups=groups,
        total_signs=len(ordered),
    )


@pages_en_bp.get("/oracle-signs/<int:sign_number>")
def en_oracle_sign_detail(sign_number: int):
    """英文单签公开文化解读页"""
    signs_map = current_app.extensions["english_signs"]
    sign = signs_map.get(sign_number)
    if sign is None:
        abort(404)
    prev_sign = sign_number - 1 if (sign_number - 1) in signs_map else None
    next_sign = sign_number + 1 if (sign_number + 1) in signs_map else None
    seo = build_sign_detail_seo(
        current_app.config["SITE_BASE_URL"],
        sign=sign,
        language="en",
    )
    return _render_en(
        "oracle_sign_detail.html",
        "en.oracle",
        seo=seo,
        sign=sign,
        verse_lines=[
            line.strip() for line in str(sign.get("sign_text", "")).splitlines() if line.strip()
        ],
        prev_sign=prev_sign,
        next_sign=next_sign,
    )


@pages_en_bp.get("/daily-almanac")
def en_daily_almanac():
    """英文黄历页（Daily Chinese Almanac）"""
    return _render_en(
        "daily_almanac.html",
        "en.almanac",
        initial_almanac=_load_initial_daily_almanac(),
    )


@pages_en_bp.get("/auspicious-dates-2027")
def en_auspicious_2027_hub():
    """2027 英文吉日专题汇总页"""
    huangli_en = current_app.extensions["huangli_en"]
    huangli = current_app.extensions["huangli"]
    bundle = huangli_en.build_annual_auspicious_calendar(huangli, year=AUSPICIOUS_YEAR)
    guides = [bundle["guides"][slug] for slug in bundle["guide_order"]]
    seo = build_auspicious_hub_seo(current_app.config["SITE_BASE_URL"], year=AUSPICIOUS_YEAR)
    return _render_en(
        "auspicious_dates_hub.html",
        "en.almanac",
        seo=seo,
        year=AUSPICIOUS_YEAR,
        lunar_new_year=bundle["lunar_new_year"],
        guides=guides,
        responsible_use=bundle["responsible_use"],
    )


@pages_en_bp.get("/auspicious-dates-2027/<slug>")
def en_auspicious_2027_detail(slug: str):
    """2027 英文单场景吉日专题页"""
    huangli_en = current_app.extensions["huangli_en"]
    huangli = current_app.extensions["huangli"]
    guide = huangli_en.get_annual_guide(huangli, slug, year=AUSPICIOUS_YEAR)
    if guide is None:
        abort(404)
    other_guides = [
        item
        for item in huangli_en.list_annual_guides(huangli, year=AUSPICIOUS_YEAR)
        if item["slug"] != slug
    ]
    seo = build_auspicious_guide_seo(
        current_app.config["SITE_BASE_URL"],
        slug=guide["slug"],
        title=guide["title"],
        description=guide["description"],
        year=AUSPICIOUS_YEAR,
    )
    return _render_en(
        "auspicious_dates_detail.html",
        "en.almanac",
        seo=seo,
        guide=guide,
        other_guides=other_guides,
    )


@pages_en_bp.get("/birth-chart-reading")
def en_birth_chart():
    """英文论命页（Birth Chart Reading）"""
    return _render_en("birth_chart.html", "en.bazi")


@pages_en_bp.get("/articles")
def en_articles():
    """英文文章列表"""
    articles = current_app.extensions["articles"].list_public()
    seo = build_articles_index_seo(current_app.config["SITE_BASE_URL"], has_articles=bool(articles))
    return _render_en("articles.html", "en.articles", seo=seo, articles=articles)


@pages_en_bp.get("/articles/<slug>")
def en_article_detail(slug: str):
    """英文文章详情

    输入：
        slug: 文章 URL 标识（如 "what-is-bazi"）
    """
    article = current_app.extensions["articles"].get_public(slug)
    if article is None:
        abort(404)
    return _render_en(
        "article_detail.html",
        "en.articles",
        seo=build_article_seo(current_app.config["SITE_BASE_URL"], article),
        article=article,
        article_html=Markup(article.body_html),
    )


@pages_en_bp.get("/privacy")
def en_privacy():
    """隐私政策"""
    return _render_en("privacy.html", "en.privacy")


@pages_en_bp.get("/terms")
def en_terms():
    """使用条款"""
    return _render_en("terms.html", "en.terms")


@pages_en_bp.get("/disclaimer")
def en_disclaimer():
    """免责声明"""
    return _render_en("disclaimer.html", "en.disclaimer")


@pages_en_bp.get("/about")
def en_about():
    """关于"""
    return _render_en("about.html", "en.about")


@pages_en_bp.get("/contact")
def en_contact():
    """联系"""
    return _render_en("contact.html", "en.contact")

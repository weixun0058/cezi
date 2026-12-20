"""Read-only quality audit CLI for Wise Oracle English translations (RET-005).

Reports mechanical defects, literal Chinglish, deterministic phrasing, residual
fortune/tier labels, and CJK leakage across the 384 English oracle signs,
Huangli terms, and core English templates.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EN_SIGNS_PATH = ROOT / "data" / "content" / "oracle_signs_en.json"
ZH_SIGNS_PATH = ROOT / "data" / "content" / "oracle_signs_reinterpreted.json"
HUANGLI_TERMS_PATH = ROOT / "data" / "content" / "huangli_terms_en.json"
EN_TEMPLATES_DIR = ROOT / "frontend" / "templates" / "en"

SIGN_FIELDS = (
    "sign_text",
    "interpretation1",
    "career",
    "wealth",
    "love",
    "health",
    "study",
    "general",
)
CJK_RE = re.compile(r"[\u4e00-\u9fff]")
CIRCLED_RE = re.compile(r"[①②③④⑤⑥⑦⑧⑨⑩]")
PATTERNS = {
    "fortune_word": re.compile(r"\bfortune\b", re.I),
    "favorable_tier_label": re.compile(
        r"\b(very favorable|supremely favorable|extremely favorable|moderately unfavorable|"
        r"cautionary sign|unfavorable sign)\b",
        re.I,
    ),
    "chinglish_small_people": re.compile(r"\bsmall people\b", re.I),
    "chinglish_cold_war": re.compile(r"\bcold war\b", re.I),
    "chinglish_cold_evil": re.compile(r"\bcold evil\b", re.I),
    "chinglish_good_doctor": re.compile(r"\bgood doctor\b", re.I),
    "predicts_word": re.compile(r"\bpredicts?\b", re.I),
    "deterministic_guarantee": re.compile(r"\b(will definitely|guaranteed to)\b", re.I),
}


def audit_signs(en_signs: list[dict]) -> dict[str, list[dict]]:
    findings: dict[str, list[dict]] = {
        "starts_with_ellipsis": [],
        "very_short_lt_80": [],
        "circled_nums": [],
        "cjk_chars": [],
        **{name: [] for name in PATTERNS},
    }
    for sign in en_signs:
        number = sign.get("sign_number")
        for field in SIGN_FIELDS:
            text = str(sign.get(field, "") or "")
            stripped = text.strip()
            if stripped.startswith("...") or stripped.startswith("…"):
                findings["starts_with_ellipsis"].append(
                    {"sign_number": number, "field": field, "snippet": stripped[:120]}
                )
            if field != "sign_text" and len(stripped) < 80:
                findings["very_short_lt_80"].append(
                    {
                        "sign_number": number,
                        "field": field,
                        "len": len(stripped),
                        "snippet": stripped,
                    }
                )
            if CIRCLED_RE.search(text):
                findings["circled_nums"].append(
                    {"sign_number": number, "field": field, "snippet": stripped[:120]}
                )
            if CJK_RE.search(text):
                findings["cjk_chars"].append(
                    {"sign_number": number, "field": field, "snippet": stripped[:120]}
                )
            for name, pattern in PATTERNS.items():
                if pattern.search(text):
                    findings[name].append(
                        {"sign_number": number, "field": field, "snippet": stripped[:120]}
                    )
    return findings


def audit_huangli_terms(terms: dict) -> dict:
    gods = terms.get("gods", {})
    categories = terms.get("activity_categories", {})
    cjk_leaks = []
    for key, entry in gods.items():
        if CJK_RE.search(str(entry.get("name", ""))) or CJK_RE.search(
            str(entry.get("explanation", ""))
        ):
            cjk_leaks.append(f"gods.{key}")
    for key, entry in categories.items():
        if CJK_RE.search(str(entry.get("label", ""))):
            cjk_leaks.append(f"activity_categories.{key}")
    return {
        "gods_count": len(gods),
        "categories_count": len(categories),
        "excluded_count": len(terms.get("excluded_activities", {})),
        "cjk_leaks": cjk_leaks,
    }


def audit_templates(templates_dir: Path) -> dict:
    hits = {}
    for path in sorted(templates_dir.glob("*.html")):
        text = path.read_text(encoding="utf-8")
        if "yellow calendar" in text.lower():
            hits[path.name] = "yellow calendar"
    return {"checked_files": len(list(templates_dir.glob("*.html"))), "hits": hits}


def run_audit() -> dict:
    en_signs = json.loads(EN_SIGNS_PATH.read_text(encoding="utf-8"))
    terms = json.loads(HUANGLI_TERMS_PATH.read_text(encoding="utf-8"))
    sign_findings = audit_signs(en_signs)
    return {
        "signs_total": len(en_signs),
        "sign_counts": {k: len(v) for k, v in sign_findings.items()},
        "sign_findings": sign_findings,
        "huangli": audit_huangli_terms(terms),
        "templates": audit_templates(EN_TEMPLATES_DIR),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit Wise Oracle English translations.")
    parser.add_argument("--json-out", type=Path, help="Optional path to save full JSON report.")
    args = parser.parse_args()

    report = run_audit()
    print(f"Audited {report['signs_total']} English oracle signs:")
    for key, count in report["sign_counts"].items():
        print(f"  {key}: {count}")
    print(f"Huangli terms: {report['huangli']}")
    print(f"English templates: {report['templates']}")

    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Wrote detailed JSON report to {args.json_out}")


if __name__ == "__main__":
    main()

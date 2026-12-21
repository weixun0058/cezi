from pathlib import Path

from zhugeshensuan.oracle_matrix import (
    PUNCTUATION_MARKS,
    OracleMatrixService,
    load_oracle_matrix_safe,
)

ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "data" / "reference" / "original_oracle_signs.json"
SIGNS_HANT_PATH = ROOT / "data" / "content" / "oracle_signs_reinterpreted_hant.json"
EXPECTED_SIGN_24_BREAKS = [
    {"after_char": 3, "mark": "，"},
    {"after_char": 6, "mark": "，"},
    {"after_char": 9, "mark": "，"},
    {"after_char": 12, "mark": "。"},
]


def test_oracle_matrix_service_loads_exact_sign_24_and_384():
    service = load_oracle_matrix_safe(MATRIX_PATH)
    assert service.is_loaded

    trace24 = service.get_lookup_trace(24)
    assert trace24 is not None
    assert trace24["sign_number"] == 24
    assert trace24["start_index"] == 24
    assert trace24["first_character_index"] == 408
    assert trace24["termination_index"] == 5016
    assert trace24["termination_reason"] == "placeholder"
    assert trace24["raw_text"] == "意孜孜心戚戚要平安防出入"
    assert trace24["steps"][0]["role"] == "leading_placeholder"
    assert trace24["steps"][1]["page_number"] == 5
    assert trace24["steps"][1]["column"] == 1
    assert trace24["steps"][1]["row"] == 8
    assert trace24["steps"][1]["value"] == "意"
    assert trace24["steps"][-1]["role"] == "terminator"
    assert len(trace24["pages"]) == 51
    assert all(
        isinstance(trace24["pages"][str(page)], str) and len(trace24["pages"][str(page)]) == 100
        for page in range(1, 52)
    )
    assert trace24["pages"]["5"][7] == "意"

    trace384 = service.get_lookup_trace(384)
    assert trace384 is not None
    assert trace384["termination_reason"] == "dictionary_end"
    assert len(trace384["raw_text"]) == 33


def test_oracle_matrix_punctuation_breaks_all_signs():
    service = load_oracle_matrix_safe(MATRIX_PATH, SIGNS_HANT_PATH)
    assert service.is_loaded

    trace24 = service.get_lookup_trace(24)
    assert trace24 is not None
    assert trace24["punctuation_breaks"] == EXPECTED_SIGN_24_BREAKS

    for sign_number in range(1, 385):
        trace = service.get_lookup_trace(sign_number)
        assert trace is not None, f"Missing trace for sign #{sign_number}"
        breaks = trace["punctuation_breaks"]
        raw_len = len(trace["raw_text"])
        assert breaks, f"Empty punctuation_breaks for sign #{sign_number}"
        prev = 0
        for item in breaks:
            after_char = item["after_char"]
            mark = item["mark"]
            assert (
                prev < after_char <= raw_len
            ), f"Invalid after_char {after_char} for sign #{sign_number} (len={raw_len})"
            assert mark in PUNCTUATION_MARKS, f"Invalid mark {mark!r} for sign #{sign_number}"
            prev = after_char


def test_oracle_matrix_gracefully_handles_missing_file(tmp_path):
    service = load_oracle_matrix_safe(tmp_path / "missing.json")
    assert not service.is_loaded
    assert service.get_lookup_trace(24) is None
    assert OracleMatrixService(None).get_lookup_trace(1) is None

    no_punct_service = load_oracle_matrix_safe(MATRIX_PATH, tmp_path / "missing_punct.json")
    assert no_punct_service.is_loaded
    assert no_punct_service.get_lookup_trace(24)["punctuation_breaks"] == []


def test_oracle_matrix_api_returns_200_and_404(client):
    resp = client.get("/api/oracle-matrix/24")
    assert resp.status_code == 200
    payload = resp.get_json()
    assert payload["success"] is True
    assert payload["data"]["raw_text"] == "意孜孜心戚戚要平安防出入"
    assert payload["data"]["punctuation_breaks"] == EXPECTED_SIGN_24_BREAKS
    assert "pages" in payload["data"]
    assert "steps" in payload["data"]

    for bad in ("0", "385", "999"):
        bad_resp = client.get(f"/api/oracle-matrix/{bad}")
        assert bad_resp.status_code == 404


def test_divination_templates_wire_matrix_script_and_stage(client):
    for path in ("/zh-hant/divination", "/zh-hans/divination", "/ask-oracle"):
        html = client.get(path).get_data(as_text=True)
        assert "js/oracle_matrix.js" in html

    zh_html = client.get("/zh-hant/divination").get_data(as_text=True)
    assert 'id="oracleMatrixStage"' in zh_html
    assert "js/oracle_matrix.js?v=" in zh_html
    assert "css/style.css?v=" in zh_html
    en_html = client.get("/ask-oracle").get_data(as_text=True)
    assert 'id="oracle-matrix-stage"' in en_html
    assert "js/oracle_matrix.js?v=" in en_html
    assert "css/wise_oracle.css?v=" in en_html

from pathlib import Path

from zhugeshensuan.oracle_matrix import OracleMatrixService, load_oracle_matrix_safe

ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "data" / "reference" / "original_oracle_signs.json"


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


def test_oracle_matrix_gracefully_handles_missing_file(tmp_path):
    service = load_oracle_matrix_safe(tmp_path / "missing.json")
    assert not service.is_loaded
    assert service.get_lookup_trace(24) is None
    assert OracleMatrixService(None).get_lookup_trace(1) is None


def test_oracle_matrix_api_returns_200_and_404(client):
    resp = client.get("/api/oracle-matrix/24")
    assert resp.status_code == 200
    payload = resp.get_json()
    assert payload["success"] is True
    assert payload["data"]["raw_text"] == "意孜孜心戚戚要平安防出入"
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
    en_html = client.get("/ask-oracle").get_data(as_text=True)
    assert 'id="oracle-matrix-stage"' in en_html

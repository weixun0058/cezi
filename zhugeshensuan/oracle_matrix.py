"""Read-only 12,700-character classical Zhuge Shensuan lookup matrix service."""

from __future__ import annotations

import difflib
import json
import logging
from pathlib import Path

LOGGER = logging.getLogger(__name__)

TOTAL_CELLS = 12700
PAGE_SIZE = 100
TOTAL_PAGES = TOTAL_CELLS // PAGE_SIZE
STEP_SIZE = 384
PUNCTUATION_MARKS = frozenset("，。、？！；：,.?!;:")


def _build_punctuation_breaks(raw_text: str, punctuated_text: str) -> list[dict]:
    """Map punctuation marks from a punctuated sign text onto 1-based raw_text indices."""
    if not raw_text or not punctuated_text:
        return []

    clean_chars: list[str] = []
    raw_breaks: dict[int, str] = {}
    for ch in punctuated_text:
        if ch.isspace():
            continue
        if ch in PUNCTUATION_MARKS:
            if clean_chars:
                raw_breaks[len(clean_chars)] = ch
            continue
        clean_chars.append(ch)

    if not raw_breaks:
        return []

    raw_len = len(raw_text)
    if len(clean_chars) == raw_len:
        return [
            {"after_char": idx, "mark": raw_breaks[idx]}
            for idx in sorted(raw_breaks)
            if 1 <= idx <= raw_len
        ]

    matcher = difflib.SequenceMatcher(None, "".join(clean_chars), raw_text)
    index_map: dict[int, int] = {}
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for offset in range(i2 - i1):
                index_map[i1 + offset + 1] = j1 + offset + 1
        elif tag in ("replace", "delete"):
            span_a = i2 - i1
            for offset in range(span_a):
                if j2 > j1:
                    frac = (offset + 1) / span_a
                    mapped = j1 + round(frac * (j2 - j1))
                else:
                    mapped = j1
                index_map[i1 + offset + 1] = max(1, min(raw_len, mapped))

    projected: dict[int, str] = {}
    for clean_idx in sorted(raw_breaks):
        target_idx = index_map.get(clean_idx)
        if target_idx is None:
            continue
        target_idx = max(1, min(raw_len, target_idx))
        projected[target_idx] = raw_breaks[clean_idx]

    return [{"after_char": idx, "mark": projected[idx]} for idx in sorted(projected)]


def _cell_coords(global_index: int) -> tuple[int, str, int, int, int]:
    """Convert 1-based global index into (page_number, page_range, slot, column, row)."""
    zero_based = global_index - 1
    page_number = zero_based // PAGE_SIZE + 1
    page_start = (page_number - 1) * PAGE_SIZE + 1
    page_end = page_start + PAGE_SIZE - 1
    slot = zero_based % PAGE_SIZE
    column = slot // 10 + 1
    row = slot % 10 + 1
    return page_number, f"{page_start}-{page_end}", slot, column, row


class OracleMatrixService:
    """In-memory lookup index for the 12,700-cell manuscript matrix and 384 signs."""

    def __init__(
        self,
        payload: dict | None = None,
        punctuated_texts: dict[int, str] | None = None,
    ):
        self._pages: dict[int, list[str]] = {}
        self._signs: dict[int, dict] = {}
        punct_map = punctuated_texts or {}
        if not isinstance(payload, dict):
            return

        signs = payload.get("signs")
        if not isinstance(signs, list):
            return

        for sign in signs:
            if not isinstance(sign, dict):
                continue
            sign_number = sign.get("sign_number")
            if not isinstance(sign_number, int) or not 1 <= sign_number <= STEP_SIZE:
                continue

            evidence = sign.get("evidence") or []
            steps: list[dict] = []
            for entry in evidence:
                if not isinstance(entry, dict):
                    continue
                global_index = entry.get("global_index")
                if not isinstance(global_index, int) or not 1 <= global_index <= TOTAL_CELLS:
                    continue
                value = str(entry.get("value") or "○")
                role = str(entry.get("role") or "character")
                page_number, page_range, slot, column, row = _cell_coords(global_index)

                page_cells = self._pages.get(page_number)
                if page_cells is None:
                    page_cells = ["○"] * PAGE_SIZE
                    self._pages[page_number] = page_cells
                page_cells[slot] = value

                steps.append(
                    {
                        "global_index": global_index,
                        "page_number": page_number,
                        "page_range": page_range,
                        "column": column,
                        "row": row,
                        "value": value,
                        "role": role,
                    }
                )

            raw_text = str(sign.get("raw_text") or "")
            self._signs[sign_number] = {
                "sign_number": sign_number,
                "start_index": sign.get("start_index"),
                "first_character_index": sign.get("first_character_index"),
                "termination_index": sign.get("termination_index"),
                "termination_reason": sign.get("termination_reason") or "",
                "raw_text": raw_text,
                "punctuation_breaks": _build_punctuation_breaks(
                    raw_text, punct_map.get(sign_number, "")
                ),
                "step_size": STEP_SIZE,
                "total_cells": TOTAL_CELLS,
                "total_pages": TOTAL_PAGES,
                "steps": steps,
            }

    @property
    def is_loaded(self) -> bool:
        return bool(self._signs)

    def get_lookup_trace(self, sign_number: int) -> dict | None:
        """Return compact lookup steps and visited 10x10 pages for one sign (1..384)."""
        if isinstance(sign_number, bool) or not isinstance(sign_number, int):
            return None
        if not 1 <= sign_number <= STEP_SIZE:
            return None
        entry = self._signs.get(sign_number)
        if entry is None:
            return None

        max_page = max((step["page_number"] for step in entry["steps"]), default=1)
        pages = {
            str(page_num): "".join(self._pages.get(page_num, ["○"] * PAGE_SIZE))
            for page_num in range(1, max_page + 1)
        }
        return {
            **entry,
            "pages": pages,
        }


def _load_punctuated_texts(punctuated_path: Path | None) -> dict[int, str]:
    """Load sign_number -> punctuated sign_text mapping, degrading gracefully on errors."""
    if punctuated_path is None:
        return {}
    try:
        items = json.loads(Path(punctuated_path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        LOGGER.warning("Punctuated oracle signs file not found: %s", punctuated_path)
        return {}
    except (json.JSONDecodeError, OSError, ValueError) as exc:
        LOGGER.warning("Failed to load punctuated oracle signs from %s: %s", punctuated_path, exc)
        return {}
    if not isinstance(items, list):
        LOGGER.warning("Punctuated oracle signs file is not a list: %s", punctuated_path)
        return {}
    result: dict[int, str] = {}
    for item in items:
        if not isinstance(item, dict):
            continue
        sign_number = item.get("sign_number")
        sign_text = item.get("sign_text")
        if (
            not isinstance(sign_number, bool)
            and isinstance(sign_number, int)
            and 1 <= sign_number <= STEP_SIZE
            and isinstance(sign_text, str)
        ):
            result[sign_number] = sign_text
    return result


def load_oracle_matrix_safe(
    json_path: Path, punctuated_path: Path | None = None
) -> OracleMatrixService:
    """Load original_oracle_signs.json safely, degrading gracefully if missing."""
    try:
        raw = json.loads(Path(json_path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        LOGGER.warning("Original oracle matrix file not found: %s", json_path)
        return OracleMatrixService(None)
    except (json.JSONDecodeError, OSError, ValueError) as exc:
        LOGGER.warning("Failed to load original oracle matrix from %s: %s", json_path, exc)
        return OracleMatrixService(None)
    punctuated_texts = _load_punctuated_texts(punctuated_path)
    service = OracleMatrixService(raw, punctuated_texts=punctuated_texts)
    LOGGER.info(
        "Loaded oracle matrix with %d signs (%d punctuated texts) from %s",
        len(service._signs),
        len(punctuated_texts),
        json_path,
    )
    return service

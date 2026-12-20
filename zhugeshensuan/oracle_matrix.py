"""Read-only 12,700-character classical Zhuge Shensuan lookup matrix service."""

from __future__ import annotations

import json
import logging
from pathlib import Path

LOGGER = logging.getLogger(__name__)

TOTAL_CELLS = 12700
PAGE_SIZE = 100
TOTAL_PAGES = TOTAL_CELLS // PAGE_SIZE
STEP_SIZE = 384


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

    def __init__(self, payload: dict | None = None):
        self._pages: dict[int, list[str]] = {}
        self._signs: dict[int, dict] = {}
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

            self._signs[sign_number] = {
                "sign_number": sign_number,
                "start_index": sign.get("start_index"),
                "first_character_index": sign.get("first_character_index"),
                "termination_index": sign.get("termination_index"),
                "termination_reason": sign.get("termination_reason") or "",
                "raw_text": str(sign.get("raw_text") or ""),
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


def load_oracle_matrix_safe(json_path: Path) -> OracleMatrixService:
    """Load original_oracle_signs.json safely, degrading gracefully if missing."""
    try:
        raw = json.loads(Path(json_path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        LOGGER.warning("Original oracle matrix file not found: %s", json_path)
        return OracleMatrixService(None)
    except (json.JSONDecodeError, OSError, ValueError) as exc:
        LOGGER.warning("Failed to load original oracle matrix from %s: %s", json_path, exc)
        return OracleMatrixService(None)
    service = OracleMatrixService(raw)
    LOGGER.info("Loaded oracle matrix with %d signs from %s", len(service._signs), json_path)
    return service

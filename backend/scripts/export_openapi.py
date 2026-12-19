"""Export the FastAPI OpenAPI schema deterministically for TypeScript contract codegen."""

from __future__ import annotations

import json
from pathlib import Path

from app.main import app

OUT_PATH = Path(__file__).resolve().parents[1] / "openapi.json"


def export_openapi() -> Path:
    schema = app.openapi()
    OUT_PATH.write_text(json.dumps(schema, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return OUT_PATH


if __name__ == "__main__":
    dest = export_openapi()
    print(f"Exported OpenAPI schema -> {dest}")

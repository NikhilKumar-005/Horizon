"""Convert TypeScript seeded demo student records into validated Python-readable JSON."""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

from pydantic import TypeAdapter
from schemas.student import StudentProfile

REPO_ROOT = Path(__file__).resolve().parents[2]
TS_ENTRY = REPO_ROOT / "src" / "data" / "demoStudents.ts"
OUT_PATH = REPO_ROOT / "backend" / "data" / "seed_students.json"
ESBUILD_BIN = REPO_ROOT / "node_modules" / ".bin" / "esbuild"


def export_seed_students() -> int:
    if not ESBUILD_BIN.exists():
        raise FileNotFoundError(f"Missing esbuild binary at {ESBUILD_BIN}")

    with tempfile.NamedTemporaryFile(suffix=".mjs", delete=True) as tmp:
        subprocess.run(
            [
                str(ESBUILD_BIN),
                str(TS_ENTRY),
                "--bundle",
                "--format=esm",
                "--platform=node",
                f"--outfile={tmp.name}",
            ],
            check=True,
        )
        node_script = (
            f"import {{ DEMO_STUDENTS, DEMO_UNIVERSITY_NAME }} from {json.dumps(tmp.name)};"
            "console.log(JSON.stringify("
            "{ university: DEMO_UNIVERSITY_NAME, students: DEMO_STUDENTS }));"
        )
        result = subprocess.run(
            ["node", "--input-type=module", "-e", node_script],
            check=True,
            capture_output=True,
            text=True,
        )

    payload = json.loads(result.stdout)
    students_adapter = TypeAdapter(list[StudentProfile])
    validated = students_adapter.validate_python(payload["students"])
    serialized = [student.model_dump(by_alias=True, exclude_none=True) for student in validated]

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(
        json.dumps(
            {
                "version": "1.0.0",
                "university": payload["university"],
                "students": serialized,
            },
            indent=2,
            ensure_ascii=False,
        )
        + "\n",
        encoding="utf-8",
    )
    return len(validated)


if __name__ == "__main__":
    count = export_seed_students()
    print(f"Exported and validated {count} seed students -> {OUT_PATH}")

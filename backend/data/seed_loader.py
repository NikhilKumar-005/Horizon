import json
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, ConfigDict
from schemas.student import StudentProfile

_SEED_PATH = Path(__file__).resolve().parent / "seed_students.json"


class SeedStudentsFile(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    version: str
    university: str
    students: tuple[StudentProfile, ...]


@lru_cache(maxsize=1)
def load_seed_students() -> tuple[StudentProfile, ...]:
    raw = json.loads(_SEED_PATH.read_text(encoding="utf-8"))
    parsed = SeedStudentsFile.model_validate(raw)
    return parsed.students


def get_login_personas() -> tuple[StudentProfile, ...]:
    return tuple(student for student in load_seed_students() if student.is_login_persona)


def find_student_by_id(student_id: str) -> StudentProfile | None:
    return next((student for student in load_seed_students() if student.id == student_id), None)

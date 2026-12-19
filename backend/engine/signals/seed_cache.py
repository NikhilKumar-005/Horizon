from functools import lru_cache

from data.seed_loader import load_seed_students
from schemas.signals import ProfileSignalAggregation
from schemas.student import StudentProfile

from engine.signals.profile_signals import aggregate_profile_signals


@lru_cache(maxsize=1)
def load_seed_signals() -> tuple[dict[str, StudentProfile], dict[str, ProfileSignalAggregation]]:
    """Pre-aggregate immutable seeded demo profiles once at startup (read-only)."""
    students = load_seed_students()
    by_id: dict[str, StudentProfile] = {}
    agg_by_id: dict[str, ProfileSignalAggregation] = {}
    for student in students:
        by_id[student.id] = student
        agg_by_id[student.id] = aggregate_profile_signals(student)
    return by_id, agg_by_id


def get_cached_seed_signals(student: StudentProfile) -> ProfileSignalAggregation:
    """Return cached signals only when matching an unmodified static seed profile."""
    by_id, agg_by_id = load_seed_signals()
    baseline = by_id.get(student.id)
    if baseline is not None and baseline == student:
        return agg_by_id[student.id]
    return aggregate_profile_signals(student)

from __future__ import annotations
import os
from pathlib import Path
from typing import List

PROJECT_ROOT = Path(__file__).resolve().parent.parent


def get_db_url() -> str:
    return os.getenv("HORIZON_DB_URL", f"sqlite:///{PROJECT_ROOT / 'horizon.db'}")


def get_allowed_domains() -> List[str]:
    raw = os.getenv("HORIZON_ALLOWED_DOMAINS", "demo-university.edu")
    return [d.strip().lower() for d in raw.split(",") if d.strip()]


def is_lab_enabled() -> bool:
    return os.getenv("HORIZON_LAB", "0") == "1"


def is_demo_enabled() -> bool:
    return os.getenv("HORIZON_DEMO", "0") == "1"


def is_cookie_secure() -> bool:
    return os.getenv("HORIZON_COOKIE_SECURE", "0") == "1"


def get_cors_origins() -> List[str]:
    raw = os.getenv("HORIZON_CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return [o.strip() for o in raw.split(",") if o.strip()]


DEMO_VERIFICATION_CODE = "123456"
SESSION_COOKIE_NAME = "horizon_session"
SESSION_TTL_DAYS = 14
MAX_DISCOVERIES = 2
DEFAULT_UNIVERSITY = "Horizon University"
DEFAULT_CITY = "Horizon City"

import json
import logging
import sys
from typing import Any


def get_privacy_logger() -> logging.Logger:
    logger = logging.getLogger("horizon.api")
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter("%(message)s"))
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
        logger.propagate = False
    return logger


def log_api_event(
    *,
    request_id: str,
    method: str,
    route: str,
    status_code: int,
    duration_ms: int,
    counts: dict[str, int] | None = None,
    reason: str | None = None,
) -> None:
    """Emit structured metadata logs without ever recording user text or personal fields."""
    payload: dict[str, Any] = {
        "event": "horizon_api_request",
        "request_id": request_id,
        "method": method,
        "route": route,
        "status_code": status_code,
        "duration_ms": duration_ms,
    }
    if counts:
        payload["counts"] = counts
    if reason:
        payload["reason"] = reason
    get_privacy_logger().info(json.dumps(payload, sort_keys=True))

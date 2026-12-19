import asyncio
import time
import uuid
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager

from core.config import get_settings
from core.logging import log_api_event
from core.rate_limit import SlidingWindowRateLimiter
from core.security import MAX_REQUEST_BODY_BYTES, SECURITY_HEADERS, extract_client_ip
from data.seed_loader import load_seed_students
from engine.signals.lexicons import load_lexicons, load_nlp
from engine.signals.scenarios import load_scenarios
from engine.signals.seed_cache import load_seed_signals
from fastapi import FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.analyze import router as analyze_router
from api.demo import router as demo_router
from api.health import router as health_router
from api.match import router as match_router
from api.whatif import router as whatif_router


@asynccontextmanager
async def _lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Warm read-only spaCy pipeline, lexicons, scenarios, and seed students once."""
    load_nlp()
    load_lexicons()
    load_scenarios()
    load_seed_students()
    load_seed_signals()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="HORIZON Compatibility Engine API",
        version="0.1.0",
        description=(
            "Privacy-first, deterministic signal extraction and 6-stage compatibility engine. "
            "In-memory only; zero numeric scores exposed to student UIs."
        ),
        lifespan=_lifespan,
    )
    app.state.rate_limiter = SlidingWindowRateLimiter(
        max_requests=settings.rate_limit_per_minute, window_seconds=60.0
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
        allow_credentials=False,
    )

    @app.middleware("http")
    async def privacy_guard_middleware(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        req_id = uuid.uuid4().hex[:12]
        start_ns = time.monotonic_ns()
        route = request.url.path

        content_length = request.headers.get("content-length")
        if (
            content_length
            and content_length.isdigit()
            and int(content_length) > MAX_REQUEST_BODY_BYTES
        ):
            resp = JSONResponse(
                status_code=413,
                content={"error": "payload_too_large", "requestId": req_id},
            )
            log_api_event(
                request_id=req_id,
                method=request.method,
                route=route,
                status_code=413,
                duration_ms=0,
                reason="payload_too_large",
            )
            return resp

        if route.startswith("/v1"):
            limiter: SlidingWindowRateLimiter = app.state.rate_limiter
            decision = limiter.check(f"{extract_client_ip(request)}:{route[:12]}")
            if not decision.allowed:
                resp = JSONResponse(
                    status_code=429,
                    content={"error": "rate_limit_exceeded", "requestId": req_id},
                    headers={"Retry-After": str(decision.retry_after_seconds)},
                )
                log_api_event(
                    request_id=req_id,
                    method=request.method,
                    route=route,
                    status_code=429,
                    duration_ms=0,
                    reason="rate_limit_exceeded",
                )
                return resp

        try:
            response = await asyncio.wait_for(
                call_next(request), timeout=settings.request_timeout_seconds
            )
        except TimeoutError:
            duration_ms = int((time.monotonic_ns() - start_ns) / 1_000_000)
            log_api_event(
                request_id=req_id,
                method=request.method,
                route=route,
                status_code=504,
                duration_ms=duration_ms,
                reason="request_timeout",
            )
            return JSONResponse(
                status_code=504,
                content={"error": "request_timeout", "requestId": req_id},
            )

        for key, value in SECURITY_HEADERS.items():
            response.headers.setdefault(key, value)
        response.headers.setdefault("X-Request-Id", req_id)

        duration_ms = int((time.monotonic_ns() - start_ns) / 1_000_000)
        log_api_event(
            request_id=req_id,
            method=request.method,
            route=route,
            status_code=response.status_code,
            duration_ms=duration_ms,
        )
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, _exc: RequestValidationError
    ) -> JSONResponse:
        # Never reflect raw user input strings in validation error payloads
        return JSONResponse(status_code=422, content={"error": "invalid_request_payload"})

    @app.exception_handler(Exception)
    async def generic_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(status_code=500, content={"error": "internal_server_error"})

    app.include_router(health_router)
    app.include_router(analyze_router)
    app.include_router(match_router)
    app.include_router(whatif_router)
    app.include_router(demo_router)
    return app


app = create_app()

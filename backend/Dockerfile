FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    HORIZON_ENV=production \
    SIMILARITY_PROVIDER=rule \
    PORT=8000

RUN addgroup --system horizon && adduser --system --ingroup horizon horizon

WORKDIR /app

# Install runtime dependencies and spaCy en_core_web_sm wheel at build time (CPU only)
COPY pyproject.toml ./
COPY app ./app
COPY api ./api
COPY core ./core
COPY engine ./engine
COPY schemas ./schemas
COPY data ./data

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir . \
    && python -c "import spacy; spacy.load('en_core_web_sm')" \
    && chown -R horizon:horizon /app

USER horizon

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.getenv(\"PORT\", \"8000\")}/health', timeout=3)" || exit 1

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]

.PHONY: install lint typecheck test check precompute eval run

UV := uv
VENV_BIN := .venv/bin

install:
	$(UV) venv --python 3.12 .venv
	$(UV) pip install --python $(VENV_BIN)/python -e ".[dev]"

lint:
	$(VENV_BIN)/ruff check .

typecheck:
	$(VENV_BIN)/mypy

test:
	$(VENV_BIN)/pytest

check: lint typecheck test

precompute:
	$(VENV_BIN)/python -m scripts.precompute_demo

eval:
	$(VENV_BIN)/python -m scripts.generate_eval_report

run:
	$(VENV_BIN)/uvicorn app.main:app --reload --port 8000

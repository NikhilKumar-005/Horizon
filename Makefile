.PHONY: install check test build lint typecheck backend-check precompute eval docker-build run-backend run-frontend

install:
	npm ci
	$(MAKE) -C backend install

lint:
	npm run lint
	$(MAKE) -C backend lint

typecheck:
	npm run typecheck
	$(MAKE) -C backend typecheck

test:
	npm test
	$(MAKE) -C backend test

build:
	npm run build

backend-check:
	$(MAKE) -C backend check

check: lint typecheck test build

precompute:
	$(MAKE) -C backend precompute

eval:
	cd backend && .venv/bin/python -m scripts.generate_eval_report

docker-build:
	docker build -t horizon-backend:local ./backend

run-backend:
	$(MAKE) -C backend run

run-frontend:
	npm run dev

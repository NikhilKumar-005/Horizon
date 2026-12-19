# Contributing to HORIZON

Thank you for helping improve HORIZON!

## Development Workflow

1. Match the pinned Node version (`.nvmrc`: Node `24`):
   ```bash
   nvm use
   npm ci
   npm run dev
   ```
2. Respect the **feature folder rules**:
   - Place feature UI in `src/features/<feature>/`, shared UI primitives in `src/components/ui/`, matching logic in `src/engine/`, and data seeds in `src/data/`.
   - Do not import across features directly (`eslint.config.js` enforces `no-restricted-imports`).
   - Keep modules focused (`<= ~300` lines) and preserve zero numeric percentages/scores in student-facing UI.
   - Never introduce gender, profile photo, or `VITE_` API secret variables.
3. Run all checks before opening a PR:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

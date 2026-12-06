# asf-e9-test

Minimal test application for end-to-end deployment tests (build → GHCR → Render) of the AI Software Factory platform.

- `GET /` — HTML home page with the deployed commit
- `GET /asf-version.json` — `{ "commit": "<sha>" }` (the commit is injected at build time: `docker build --build-arg COMMIT=<sha>`)
- `GET /health` — `ok`

No dependencies, no database.

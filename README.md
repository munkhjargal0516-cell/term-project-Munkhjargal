# Seoul Metro Fare & Route Board

Client-side prototype (24-station shortest-path router, line-color badges, Elder View with high contrast & voice readout, CSV/JSON/SQL export) paired with PostgreSQL 16 scripts (`sql/schema.sql`, `sql/seed.sql`) and `.env.example`.

Note: `Public_Transportation_Cost_Optimizer.pptx` in the repo is the earlier Flask API prototype deck (`POST /api/compare`, 10 corridors).

## Environment & Run
1. Copy `.env.example` to `.env` (keep `DB_PASSWORD` empty locally; never commit `.env`).
2. Create DB & load schema/seed:
   `/opt/homebrew/opt/postgresql@16/bin/psql -d term_project_db -f sql/schema.sql`
   `/opt/homebrew/opt/postgresql@16/bin/psql -d term_project_db -f sql/seed.sql`
3. Open `src/index.html` in a browser.

## Demo Scenarios
1. Konkuk Univ. -> Gangnam (student fare, route swap, monthly/semester totals).
2. Elder View + 65+ Senior free subway eligibility vs. bus/transfer rules.
3. Transit pass break-even (Climate Card vs. K-Pass).
4. Invalid/same-station or out-of-range input validation.

## Video
No separate video is attached — the interface is intentionally self-explanatory with preset scenarios, plain-English steps, and Elder View voice readout, so a walkthrough adds redundant overhead..

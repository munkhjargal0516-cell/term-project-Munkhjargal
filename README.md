# PulseBoard
Interactive workspace for managing features, options, and bug checks with search, filtering, priority sorting, favorites, undo/rollback, and JSON export, backed by PostgreSQL 16 SQL scripts.

## Runtime Environment
- Database: PostgreSQL 16
- Frontend: HTML5, CSS3, Vanilla JavaScript (ES6+)

## How to Run
1. Create schema:
   `/opt/homebrew/opt/postgresql@16/bin/psql -d term_project_db -f sql/schema.sql`
2. Load initial data:
   `/opt/homebrew/opt/postgresql@16/bin/psql -d term_project_db -f sql/seed.sql`
3. Connection settings:
   `cp .env.example .env` (keep `DB_PASSWORD=` empty or set locally; never commit `.env`)
4. Run app:
   `open src/index.html`

## Demo Situations
1. Normal run & verify: Add an item, filter/sort, favorite, export JSON, and verify rows with `SELECT * FROM items;`.
2. Concurrent transactions [DB]: Open two `psql` sessions, run `BEGIN; UPDATE items SET priority = 5 WHERE id = 1;` in session 1, attempt update in session 2, then `COMMIT;` in session 1.
3. Invalid input: Submit an empty title in the UI or run an out-of-range `priority` (e.g., `99`) in `psql` to confirm `CHECK` blocks it.
4. Interruption & rollback [DB]: Run `BEGIN; DELETE FROM items;` then `ROLLBACK;` (or interrupt before `COMMIT`) and confirm seed rows remain.

## Demo Video
TBD — Upload to YouTube (Unlisted) or Google Drive (Anyone with the link can view) and replace this link.

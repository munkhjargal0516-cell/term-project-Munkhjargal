# Seoul Metro Fare & Route Board — User Scenarios

## 1. Overview
This document defines user scenarios for the **Seoul Metro Fare & Route Board** term project (`munkhjargal0516-cell/term-project`), pairing a client-side 24-station route and fare interface (`src/index.html`, `src/app.js`, `src/styles.css`) with PostgreSQL 16 database artifacts (`sql/schema.sql`, `sql/seed.sql`, `.env.example`).

## 2. Scenario A — Normal Run (Commuter Route & Monthly Pass Comparison)
- **Actor:** University commuter in Seoul.
- **Preconditions:** `src/index.html` is opened in a browser; reference transit tables are loaded.
- **Steps:**
  1. Select **Konkuk Univ.** as the starting station and **Gangnam** as the destination.
  2. Toggle round-trip / transfer options and rider category.
  3. Inspect the recommended transfer steps, line-color badges, single-trip fare, and K-Pass vs. Climate Card monthly estimates.
- **Expected Result:** Displays a valid multi-line route summary, accurate fare calculation, and updated trip log totals with no console errors.

## 3. Scenario B — Accessibility / Elder View (Senior Fare & Voice Readout)
- **Actor:** Older commuter (65+) needing simplified reading and audio guidance.
- **Preconditions:** App is loaded in the browser.
- **Steps:**
  1. Enable **Elder View**.
  2. Select origin and destination stations and trigger the plain-English route readout.
- **Expected Result:** High-contrast, simplified layout appears and reads out the route and transfer steps clearly.

## 4. Scenario C — Exception Case (Invalid / Same-Station & Out-of-Range Input)
- **Actor:** Commuter or QA tester entering invalid parameters.
- **Preconditions:** Route planner is active.
- **Steps:**
  1. Select the same station for both origin and destination (or submit missing/out-of-range fare/trip inputs).
- **Expected Result:** The UI blocks invalid fare calculation, displays a clear validation message/state, and does not corrupt previously logged trips.

## 5. Scenario D — Database Verification & Rollback Check [DB]
- **Actor:** Course grader / database engineer.
- **Preconditions:** PostgreSQL 16 is installed; `.env` is configured from `.env.example` with local credentials.
- **Steps:**
  1. Run `sql/schema.sql` on an empty database to create tables, `PK`/`FK`/`UNIQUE`/`CHECK` constraints, and indexes.
  2. Load fictional seed data from `sql/seed.sql`.
  3. Execute a sample transaction and test an intentional failure/rollback (`BEGIN` ... `ROLLBACK`) to confirm atomicity and constraint enforcement.
- **Expected Result:** Schema and seed load cleanly; invalid writes are rejected by constraints, and rolled-back transactions leave no partial rows.

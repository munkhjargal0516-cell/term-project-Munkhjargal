# User Scenarios — PulseBoard

## Scenario 1 (Normal): Triage & Export Items
1. User opens PulseBoard and views seeded items.
2. User filters by `Feature`, sorts by priority high-to-low, stars a favorite, and exports JSON.

## Scenario 2 (Exception): Invalid Priority / Rollback
1. User or SQL client attempts an invalid `priority` (outside 1–5) or interrupts a `DELETE` inside a transaction.
2. Database rejects invalid input via `CHECK` or rolls back uncommitted changes.

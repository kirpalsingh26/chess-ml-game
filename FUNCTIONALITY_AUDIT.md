# CHECKMATE Functionality Audit

## Critical issues found

1. The play page only allowed moves for `userColor`, so there was no actual same-device two-player mode.
2. The engine selector had AI modes but no `local` game mode.
3. Undo always removed two plies, including in local play.
4. The selected square and drag path could interact outside the active turn.
5. The active game restore effect could race the persistence effect and restore stale/default state.
6. Theme selection existed as UI but had no implemented state or persistence.
7. The sound toggle persisted neither state nor default across refresh.
8. The Next.js development server rejected `127.0.0.1` HMR resources, making client handlers appear unresponsive in browser testing.
9. Local guest saves could be sent to Supabase paths, despite guest gameplay being browser-local.
10. Draw and resign text incorrectly described Stockfish in local play.
11. Stockfish searches had no bounded timeout, allowing a worker failure to leave the UI calculating indefinitely.
12. AI moves were not validated against chess.js before being applied.

## Repair approach

- Added `local` to `EngineMode`.
- Made local mode accept moves from whichever side is on turn.
- Added one-ply undo for local mode and preserved two-ply AI undo.
- Persisted active positions, move history, mode, style, difficulty, time control and orientation.
- Added persistent sound and theme settings.
- Allowed local development origins in Next.js.
- Kept guest game records browser-local.
- Added a bounded Stockfish timeout and legal-move validation before applying returned AI moves.
- Preserved the existing chess board and premium UI.

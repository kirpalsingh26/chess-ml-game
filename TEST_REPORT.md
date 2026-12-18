# Test Report

## Automated Python tests

- Command: `.venv/bin/python -m pytest ai_engine/tests -q`
- Result: **16 passed**
- Areas covered: opening lookup, personas, evaluator, terminal positions, API health/status/style endpoints, invalid FEN/style, analyze, valid move legality, and performance.

## Build validation

- Command: `npm run build`
- Result: successful Next.js production build.

## Live service verification

- FastAPI health endpoint: model loaded, opening variations 3865.
- Opening move: `e2e4`, source opening book.
- Next.js `/play`: HTTP 200 from the existing local server.
- FastAPI unauthenticated move request: HTTP 200; opening move `e2e4`.
- Next.js navbar no longer shows a login/sign-in prerequisite.

## Measured inference

- Opening lookup: 0.165 ms average, 5 samples.
- Middlegame FastAI: 14.823 ms average.
- Endgame FastAI: 10.621 ms average.
- Check position FastAI: 10.348 ms average.

These are local CPU measurements and are not a deployment latency guarantee.

## Browser verification

The existing Next.js server was reachable at port 3000 and `/play` returned HTTP 200. Automated browser interaction was not available in the current tool environment, so complete human play, console, and network interaction testing was not performed and is not claimed.

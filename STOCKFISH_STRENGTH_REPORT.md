# Stockfish 19 Strength Upgrade Report

## Engine configuration

- Browser: Stockfish 19 WASM full single-threaded build.
- Native backend: Stockfish 19 UCI.
- Native hash: 128 MB; native threads: up to 4 based on available CPU cores.
- Maximum: `UCI_LimitStrength=false`, `Skill Level=20`, depth 24, 3000 ms.
- Lower levels use genuine `UCI_LimitStrength=true` and `UCI_Elo` values.
- The FastAI artifact remains installed but does not replace Stockfish maximum results.
- GPLv3 notice: `public/stockfish/Copying.txt`
- Additional GPL/Source details: `THIRD_PARTY_LICENSES.md`

## Measured native benchmark

| Position | Result | Legal | Depth | Nodes | Time |
|---|---|---:|---:|---:|---:|
| Starting position | `e2e4` | Yes | 24 | 4.50M | 2243 ms |
| Mate in one | `b1b8` | Yes | 24 | 4837 | 8 ms |
| Endgame | `d4c5` | Yes | 24 | 439K | 47 ms |

| Difficulty | Starting move | Limit strength | Skill | Depth | Nodes | Time |
|---|---|---|---:|---:|---:|---:|
| Beginner | `c2c4` | true | 3 | 8 | 46.6K | 24 ms |
| Easy | `c2c3` | true | 6 | 10 | 124.6K | 54 ms |
| Medium | `c2c4` | true | 10 | 12 | 373.9K | 165 ms |
| Hard | `g1f3` | true | 16 | 16 | 1.31M | 611 ms |
| Expert | `e2e4` | true | 19 | 20 | 4.21M | 2009 ms |

## Maximum versus Medium match

A 24-ply maximum-versus-medium match was measured.

- Result at the sampled 24-ply limit: unfinished (`*`)
- Illegal moves: 0
- Average move time: 1455.8 ms
- Maximum and Medium sides both used native Stockfish 19 UCI searches

## Browser verification

- Stockfish 19 returned `Nf6` after `e4`.
- The calculating indicator cleared after the move.
- The move was added to notation and persisted locally.
- FastAI mode remains a separate optional experimental mode.

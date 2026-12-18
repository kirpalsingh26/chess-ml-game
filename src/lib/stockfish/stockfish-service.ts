import { StockfishDifficulty, STOCKFISH_LEVELS, EngineEvaluation } from "./types";

export class StockfishService {
  private worker: Worker | null = null;
  private isReady: boolean = false;
  private isSearching: boolean = false;
  private initPromise: Promise<void> | null = null;
  private currentResolve: ((result: { bestMove: string; evalScore: number }) => void) | null = null;
  private currentReject: ((error: Error) => void) | null = null;
  private onEvalCallback: ((evalInfo: EngineEvaluation) => void) | null = null;
  private lastEvaluation: EngineEvaluation = {
    depth: 0,
    scoreCp: 0,
    mate: null,
    bestMove: "",
  };

  constructor() {
    // Lazy initialized on client side
  }

  public async init(): Promise<void> {
    if (typeof window === "undefined") return;
    if (this.isReady && this.worker) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise<void>((resolve, reject) => {
      try {
        const wasmSupported =
          typeof WebAssembly === "object" &&
          typeof WebAssembly.validate === "function" &&
          WebAssembly.validate(Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00));

        const scriptUrl = "/stockfish/stockfish-19.js";

        try {
          this.worker = new Worker(scriptUrl);
        } catch {
          // Fallback to stockfish.js if wasm worker instantiation failed
          this.worker = new Worker("/stockfish/stockfish-19.js");
        }

        const timeout = setTimeout(() => {
          if (!this.isReady) {
            this.isReady = true; // Proceed anyway
            resolve();
          }
        }, 4000);

        this.worker.onmessage = (event: MessageEvent) => {
          const line = typeof event.data === "string" ? event.data : String(event.data);
          this.handleEngineOutput(line);

          if (line === "uciok" || line === "readyok") {
            clearTimeout(timeout);
            this.isReady = true;
            resolve();
          }
        };

        this.worker.onerror = (err) => {
          console.warn("[Stockfish Worker Warning]", err);
          clearTimeout(timeout);
          // If worker errored during setup, reject or fallback
          reject(new Error("Failed to initialize Stockfish worker: " + err.message));
        };

        this.worker.postMessage("uci");
        this.worker.postMessage("isready");
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    });

    return this.initPromise;
  }

  private handleEngineOutput(line: string) {
    // Parse info line: "info depth 8 seldepth 12 score cp 32 nodes 14205 nps 315666 time 45 pv e2e4 c7c5"
    if (line.startsWith("info ")) {
      const depthMatch = line.match(/\bdepth (\d+)/);
      const scoreCpMatch = line.match(/\bscore cp (-?\d+)/);
      const scoreMateMatch = line.match(/\bscore mate (-?\d+)/);
      const pvMatch = line.match(/\bpv\s+(.+)$/);

      const depth = depthMatch ? parseInt(depthMatch[1], 10) : this.lastEvaluation.depth;
      let scoreCp: number | null = scoreCpMatch ? parseInt(scoreCpMatch[1], 10) : this.lastEvaluation.scoreCp;
      let mate: number | null = scoreMateMatch ? parseInt(scoreMateMatch[1], 10) : null;

      if (scoreMateMatch) {
        scoreCp = mate! > 0 ? 10000 - mate! * 100 : -10000 - mate! * 100;
      }

      const pvMoves = pvMatch ? pvMatch[1].trim().split(/\s+/) : [];
      const primaryMove = pvMoves[0] || this.lastEvaluation.bestMove;

      this.lastEvaluation = {
        depth,
        scoreCp,
        mate,
        bestMove: primaryMove,
        pv: pvMoves,
      };

      if (this.onEvalCallback) {
        this.onEvalCallback(this.lastEvaluation);
      }
    }

    // Parse bestmove: "bestmove e7e5 ponder g1f3"
    if (line.startsWith("bestmove")) {
      const parts = line.split(" ");
      const bestMove = parts[1] || "";
      this.isSearching = false;

      if (this.currentResolve) {
        const resolve = this.currentResolve;
        this.currentResolve = null;
        this.currentReject = null;
        this.onEvalCallback = null;
        resolve({
          bestMove,
          evalScore: this.lastEvaluation.scoreCp || 0,
        });
      }
    }
  }

  public async setDifficulty(difficulty: StockfishDifficulty): Promise<void> {
    await this.init();
    if (!this.worker) return;

    const config = STOCKFISH_LEVELS[difficulty];
    const maximum = difficulty === "maximum";
    this.worker.postMessage(`setoption name UCI_LimitStrength value ${maximum ? "false" : "true"}`);
    if (maximum) {
      this.worker.postMessage("setoption name Skill Level value 20");
    } else {
      const eloMap: Record<Exclude<StockfishDifficulty, "maximum">, number> = {
        beginner: 1320,
        easy: 1500,
        medium: 1700,
        hard: 2100,
        expert: 2600,
      };
      this.worker.postMessage(`setoption name UCI_Elo value ${eloMap[difficulty]}`);
      this.worker.postMessage(`setoption name Skill Level value ${config.skillLevel}`);
    }
    this.worker.postMessage("setoption name Threads value 1");
    this.worker.postMessage("setoption name Hash value 128");

    if (config.skillLevel === 20) {
      // Maximum strength: maximum nodes and unconstrained tactical calculation
      this.worker.postMessage("setoption name Slow Mover value 100");
    }
  }

  public async getBestMove(
    fen: string,
    difficulty: StockfishDifficulty = "maximum",
    onEvalUpdate?: (evalInfo: EngineEvaluation) => void
  ): Promise<{ bestMove: string; evalScore: number }> {
    await this.init();
    if (!this.worker) {
      throw new Error("Stockfish worker is unavailable.");
    }

    // If already searching, cancel previous search to avoid duplicate/overlapping searches
    if (this.isSearching) {
      this.stop();
    }

    const config = STOCKFISH_LEVELS[difficulty];
    await this.setDifficulty(difficulty);

    return new Promise<{ bestMove: string; evalScore: number }>((resolve, reject) => {
      this.isSearching = true;
      this.currentResolve = resolve;
      this.currentReject = reject;
      this.onEvalCallback = onEvalUpdate || null;
      const timeout = window.setTimeout(() => {
        this.stop();
        reject(new Error("Stockfish search timed out"));
      }, config.movetimeMs + 5000);
      const resolveAndClear = (result: { bestMove: string; evalScore: number }) => {
        window.clearTimeout(timeout);
        resolve(result);
      };
      this.currentResolve = (result) => {
        resolveAndClear(result);
      };

      // Reset previous position evaluation
      this.lastEvaluation = {
        depth: 0,
        scoreCp: 0,
        mate: null,
        bestMove: "",
      };

      this.worker!.postMessage(`position fen ${fen}`);

      if (difficulty === "maximum") {
        // Maximum strength: compute to full depth
        this.worker!.postMessage(`go depth ${config.depth} movetime ${config.movetimeMs}`);
      } else {
        // Controlled depth and time budget
        this.worker!.postMessage(`go depth ${config.depth} movetime ${config.movetimeMs}`);
      }
    });
  }

  public async analyzePosition(
    fen: string,
    depth: number = 14,
    timeMs: number = 1000
  ): Promise<EngineEvaluation> {
    await this.init();
    if (!this.worker) {
      throw new Error("Stockfish worker is unavailable.");
    }

    if (this.isSearching) {
      this.stop();
    }

    this.worker.postMessage("setoption name Skill Level value 20");
    this.worker.postMessage(`position fen ${fen}`);

    return new Promise<EngineEvaluation>((resolve) => {
      this.isSearching = true;
      let finalEval: EngineEvaluation = {
        depth: 0,
        scoreCp: 0,
        mate: null,
        bestMove: "",
      };

      const originalHandler = this.currentResolve;
      this.currentResolve = (result) => {
        finalEval.bestMove = result.bestMove;
        finalEval.scoreCp = result.evalScore;
        resolve(finalEval);
      };

      this.onEvalCallback = (live) => {
        finalEval = { ...live };
      };

      this.worker!.postMessage(`go depth ${depth} movetime ${timeMs}`);
    });
  }

  public stop(): void {
    if (this.worker && this.isSearching) {
      try {
        this.worker.postMessage("stop");
      } catch {}
      this.isSearching = false;
      if (this.currentReject) {
        this.currentReject(new Error("Engine search stopped"));
        this.currentResolve = null;
        this.currentReject = null;
      }
    }
  }

  public terminate(): void {
    this.stop();
    if (this.worker) {
      try {
        this.worker.postMessage("quit");
        this.worker.terminate();
      } catch {}
      this.worker = null;
      this.isReady = false;
      this.initPromise = null;
    }
  }
}

// Global default singleton for play page
export const stockfish = new StockfishService();

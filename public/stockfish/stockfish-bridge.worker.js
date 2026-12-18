// CHECKMATE — Stockfish WebAssembly Web Worker Bridge
// Runs entirely off the main thread in a dedicated browser Web Worker.

let wasmSupported = false;
try {
  wasmSupported =
    typeof WebAssembly === "object" &&
    typeof WebAssembly.validate === "function" &&
    WebAssembly.validate(Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00));
} catch (e) {
  wasmSupported = false;
}

// Load Stockfish engine script
try {
  if (wasmSupported) {
    importScripts("/stockfish/stockfish.wasm.js");
  } else {
    importScripts("/stockfish/stockfish.js");
  }
} catch (err) {
  try {
    importScripts("/stockfish/stockfish.js");
  } catch (fallbackErr) {
    postMessage({ type: "error", message: "Failed to load Stockfish engine script: " + String(fallbackErr) });
  }
}

// The global Stockfish instance in the worker context receives commands via postMessage
// When Stockfish is loaded via importScripts in a worker context, it hooks into self.onmessage
// or provides a global stockfish callback depending on emscripten build.
// Let's ensure a robust bi-directional message listener.

self.onmessage = function (event) {
  const data = event.data;
  if (!data) return;

  if (typeof data === "string") {
    // Direct UCI command
    if (typeof Stockfish !== "undefined" && typeof Stockfish === "function") {
      // If exported as constructor
    }
  }
};

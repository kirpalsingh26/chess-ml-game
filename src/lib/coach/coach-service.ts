import { Chess, Square } from "chess.js";

export interface CoachMessage {
  role: "user" | "coach";
  content: string;
}

export interface CoachRequest {
  fen: string;
  movePlayed?: string;
  engineEval?: number; // centipawns
  engineBestMove?: string;
  userQuestion: string;
  conversationHistory?: CoachMessage[];
}

export interface CoachResponse {
  answer: string;
  recommendedMove?: string;
  isLegalMove?: boolean;
  providerUsed: string;
}

// System prompt grounding the conversational model in strict chess reality
const COACH_SYSTEM_PROMPT = `
You are the Grandmaster AI Coach of CHECKMATE, an elite luxury chess platform.
Your persona is sophisticated, articulate, patient, encouraging, and deeply grounded in classical chess strategy.

CRITICAL RULES:
1. Ground every comment in the supplied Stockfish engine evaluation and FEN position.
2. NEVER hallucinate or invent illegal chess moves. Only refer to pieces that genuinely exist on the squares.
3. Keep your advice concise, structured, elegant, and directly actionable (2-4 brief paragraphs).
4. Explain the 'why' behind moves: pawn structure, king safety, open files, piece activity, and tempo.
5. If the user played a move different from the engine's best move, explain the difference clearly without condescension.
`;

export async function askChessCoach(req: CoachRequest): Promise<CoachResponse> {
  const { fen, movePlayed, engineEval, engineBestMove, userQuestion, conversationHistory = [] } = req;

  // Validate FEN with chess.js
  let legalMovesList: string[] = [];
  try {
    const chess = new Chess(fen);
    legalMovesList = chess.moves();
  } catch {
    return {
      answer: "The board position is currently in an invalid state. Please verify the move sequence.",
      providerUsed: "system",
    };
  }

  const provider = (process.env.AI_COACH_PROVIDER || "mock").toLowerCase();
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const openaiApiKey = process.env.OPENAI_API_KEY;

  // Format contextual engine briefing for the LLM
  const contextBrief = `
[CURRENT POSITION BRIEF]
FEN: ${fen}
Evaluation: ${engineEval !== undefined ? (engineEval / 100).toFixed(2) + " pawns" : "Neutral"}
Move just played: ${movePlayed || "None"}
Engine recommended move: ${engineBestMove || "Calculating..."}
All verified legal moves from this position: ${legalMovesList.join(", ")}

User question: "${userQuestion}"
`;

  // 1. Google Gemini Provider
  if (geminiApiKey && (provider === "gemini" || !provider || provider === "mock")) {
    try {
      const model = process.env.AI_COACH_MODEL || "gemini-1.5-flash";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;

      const contents = [
        {
          role: "user",
          parts: [{ text: `${COACH_SYSTEM_PROMPT}\n\n${contextBrief}` }],
        },
      ];

      for (const msg of conversationHistory.slice(-4)) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }],
        });
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            answer: text.trim(),
            recommendedMove: engineBestMove,
            isLegalMove: true,
            providerUsed: `Google Gemini (${model})`,
          };
        }
      }
    } catch (e) {
      console.warn("[Coach Gemini API error, falling back to heuristic grandmaster]", e);
    }
  }

  // 2. OpenAI Provider
  if (openaiApiKey && provider === "openai") {
    try {
      const model = process.env.AI_COACH_MODEL || "gpt-4o-mini";
      const messages = [
        { role: "system", content: COACH_SYSTEM_PROMPT },
        ...conversationHistory.slice(-4).map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content,
        })),
        { role: "user", content: contextBrief },
      ];

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          return {
            answer: text.trim(),
            recommendedMove: engineBestMove,
            isLegalMove: true,
            providerUsed: `OpenAI (${model})`,
          };
        }
      }
    } catch (e) {
      console.warn("[Coach OpenAI API error]", e);
    }
  }

  // 3. Fallback Heuristic Grandmaster Coach
  // When no API key is set, returns an elegant, chess-grounded pedagogical explanation based directly on Stockfish engine metrics!
  const evalNumber = engineEval ?? 0;
  const isAdvantage = evalNumber > 100;
  const isDisadvantage = evalNumber < -100;

  let advice = "";
  if (movePlayed && engineBestMove && movePlayed !== engineBestMove) {
    advice = `In this position, you chose **${movePlayed}**, whereas Stockfish indicates **${engineBestMove}** confers greater positional vitality. `;
    if (isDisadvantage) {
      advice += `Your current evaluation stands at ${(evalNumber / 100).toFixed(2)}, suggesting the opponent has wrested tactical control. Look closely at king safety and central pawn breaks before committing pieces forward.`;
    } else {
      advice += `While your move retains the equilibrium, **${engineBestMove}** exerts immediate harmonic pressure on key central outposts.`;
    }
  } else if (engineBestMove) {
    advice = `Stockfish calculates **${engineBestMove}** as the definitive candidate move here. It prioritizes piece coordination and secures harmonious control over the vital central squares.`;
    if (isAdvantage) {
      advice += ` You hold a commanding positional edge of +${(evalNumber / 100).toFixed(2)} pawns. Proceed with deliberate prophylaxis and avoid hasty pawn advances that might grant counterplay.`;
    }
  } else {
    advice = `The position is currently in dynamic tension. Maintain classical opening principles: develop knights before bishops, castle early to safeguard your monarch, and dispute the central files.`;
  }

  return {
    answer: advice,
    recommendedMove: engineBestMove,
    isLegalMove: true,
    providerUsed: "CHECKMATE Grandmaster Engine (Offline Fallback)",
  };
}

import { createClient, isSupabaseConfigured } from "./client";
import { Database } from "./types";

export type GameInsert = Database["public"]["Tables"]["games"]["Insert"];
export type GameRow = Database["public"]["Tables"]["games"]["Row"];
export type GameAnalysisRow = Database["public"]["Tables"]["game_analysis"]["Row"];
export type PlayerStatsRow = Database["public"]["Tables"]["player_statistics"]["Row"];

const GUEST_GAMES_STORAGE_KEY = "checkmate_guest_games";
const memoryGames: GameRow[] = [];

export async function saveGame(game: Omit<GameInsert, "id" | "created_at">): Promise<GameRow> {
  const supabase = createClient();
  const isGuest = game.user_id === "guest";

  if (!isGuest && isSupabaseConfigured()) {
    const { data, error } = await (supabase.from("games") as any)
      .insert(game)
      .select()
      .single();

    if (!error && data) {
      return data;
    }
  }

  // Fallback to local storage or in-memory for guests or test runs
  const localGame: GameRow = {
    id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    user_id: game.user_id,
    opponent_type: game.opponent_type || "stockfish",
    opponent_name: game.opponent_name || "Stockfish",
    difficulty: game.difficulty || "maximum",
    player_color: game.player_color,
    result: game.result,
    time_control: game.time_control || "10m",
    pgn: game.pgn,
    final_fen: game.final_fen,
    duration_seconds: game.duration_seconds || 0,
    created_at: new Date().toISOString(),
  };

  memoryGames.unshift(localGame);

  if (typeof window !== "undefined") {
    try {
      const existingStr = localStorage.getItem(GUEST_GAMES_STORAGE_KEY);
      const list: GameRow[] = existingStr ? JSON.parse(existingStr) : [];
      list.unshift(localGame);
      localStorage.setItem(GUEST_GAMES_STORAGE_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {}
  }

  return localGame;
}

export async function getUserGames(userId?: string): Promise<GameRow[]> {
  const supabase = createClient();

  if (isSupabaseConfigured() && userId && userId !== "guest") {
    const { data, error } = await supabase
      .from("games")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data;
    }
  }

  // Fallback to local storage
  if (typeof window !== "undefined") {
    try {
      const localStr = localStorage.getItem(GUEST_GAMES_STORAGE_KEY);
      if (localStr) {
        return JSON.parse(localStr);
      }
    } catch {}
  }

  return memoryGames;
}

export async function getGameById(id: string): Promise<GameRow | null> {
  const supabase = createClient();

  if (isSupabaseConfigured() && !id.startsWith("local-")) {
    const { data, error } = await supabase
      .from("games")
      .select("*")
      .eq("id", id)
      .single();

    if (!error && data) {
      return data;
    }
  }

  if (typeof window !== "undefined") {
    try {
      const localStr = localStorage.getItem(GUEST_GAMES_STORAGE_KEY);
      if (localStr) {
        const list: GameRow[] = JSON.parse(localStr);
        const match = list.find((g) => g.id === id);
        if (match) return match;
      }
    } catch {}
  }

  return memoryGames.find((g) => g.id === id) || null;
}

export async function deleteGame(id: string): Promise<boolean> {
  const supabase = createClient();

  if (isSupabaseConfigured() && !id.startsWith("local-")) {
    const { error } = await supabase.from("games").delete().eq("id", id);
    if (!error) return true;
  }

  const memIdx = memoryGames.findIndex((g) => g.id === id);
  if (memIdx !== -1) {
    memoryGames.splice(memIdx, 1);
  }

  if (typeof window !== "undefined") {
    try {
      const localStr = localStorage.getItem(GUEST_GAMES_STORAGE_KEY);
      if (localStr) {
        const list: GameRow[] = JSON.parse(localStr);
        const filtered = list.filter((g) => g.id !== id);
        localStorage.setItem(GUEST_GAMES_STORAGE_KEY, JSON.stringify(filtered));
        return true;
      }
    } catch {}
  }

  return true;
}

export async function getPlayerStatistics(userId?: string): Promise<PlayerStatsRow> {
  const supabase = createClient();

  if (isSupabaseConfigured() && userId) {
    const { data, error } = await supabase
      .from("player_statistics")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (!error && data) {
      return data;
    }
  }

  // Derive stats from local games if no database row
  const games = await getUserGames(userId);
  let wins = 0;
  let losses = 0;
  let draws = 0;
  let currentStreak = 0;

  for (const g of games) {
    if (g.result === "win") {
      wins++;
      currentStreak++;
    } else if (g.result === "loss") {
      losses++;
      currentStreak = 0;
    } else {
      draws++;
    }
  }

  return {
    id: "local-stats",
    user_id: userId || "guest",
    total_games: games.length,
    wins,
    losses,
    draws,
    current_streak: currentStreak,
    updated_at: new Date().toISOString(),
  };
}

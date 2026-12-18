export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          avatar_url: string | null;
          rating: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          avatar_url?: string | null;
          rating?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          avatar_url?: string | null;
          rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      games: {
        Row: {
          id: string;
          user_id: string;
          opponent_type: "stockfish" | "human" | "coach";
          opponent_name: string;
          difficulty: string;
          player_color: "w" | "b";
          result: "win" | "loss" | "draw";
          time_control: string;
          pgn: string;
          final_fen: string;
          duration_seconds: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          opponent_type?: "stockfish" | "human" | "coach";
          opponent_name?: string;
          difficulty?: string;
          player_color: "w" | "b";
          result: "win" | "loss" | "draw";
          time_control?: string;
          pgn: string;
          final_fen: string;
          duration_seconds?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          opponent_type?: "stockfish" | "human" | "coach";
          opponent_name?: string;
          difficulty?: string;
          player_color?: "w" | "b";
          result?: "win" | "loss" | "draw";
          time_control?: string;
          pgn?: string;
          final_fen?: string;
          duration_seconds?: number;
          created_at?: string;
        };
      };
      game_analysis: {
        Row: {
          id: string;
          game_id: string;
          white_accuracy: number;
          black_accuracy: number;
          average_centipawn_loss: number;
          blunders: number;
          mistakes: number;
          inaccuracies: number;
          analysis_data: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          white_accuracy: number;
          black_accuracy: number;
          average_centipawn_loss: number;
          blunders: number;
          mistakes: number;
          inaccuracies: number;
          analysis_data: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          white_accuracy?: number;
          black_accuracy?: number;
          average_centipawn_loss?: number;
          blunders?: number;
          mistakes?: number;
          inaccuracies?: number;
          analysis_data?: Json;
          created_at?: string;
        };
      };
      player_statistics: {
        Row: {
          id: string;
          user_id: string;
          total_games: number;
          wins: number;
          losses: number;
          draws: number;
          current_streak: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          total_games?: number;
          wins?: number;
          losses?: number;
          draws?: number;
          current_streak?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          total_games?: number;
          wins?: number;
          losses?: number;
          draws?: number;
          current_streak?: number;
          updated_at?: string;
        };
      };
      coach_conversations: {
        Row: {
          id: string;
          user_id: string;
          game_id: string | null;
          messages: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          game_id?: string | null;
          messages: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          game_id?: string | null;
          messages?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

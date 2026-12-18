"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/lib/supabase/auth-context";
import { getUserGames, getPlayerStatistics, GameRow, PlayerStatsRow } from "@/lib/supabase/games-service";
import { sounds } from "@/lib/sounds";
import {
  Trophy,
  TrendingUp,
  Percent,
  Swords,
  Flame,
  Target,
  Sparkles,
  BookOpen,
  History,
  ArrowRight,
  ShieldCheck,
  User,
} from "lucide-react";

export default function DashboardPage() {
  const { user, profile, isConfigured } = useAuth();
  const [games, setGames] = useState<GameRow[]>([]);
  const [stats, setStats] = useState<PlayerStatsRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getUserGames(user?.id), getPlayerStatistics(user?.id)]).then(
      ([gamesList, statsData]) => {
        setGames(gamesList);
        setStats(statsData);
        setLoading(false);
      }
    );
  }, [user]);

  const playerName = profile?.username || user?.email?.split("@")[0] || "Guest Player";
  const playerRating = profile?.rating || 1845;

  const totalGames = stats?.total_games || games.length || 0;
  const wins = stats?.wins || 0;
  const losses = stats?.losses || 0;
  const draws = stats?.draws || 0;
  const streak = stats?.current_streak || 0;
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        {/* Welcome Profile Header Card */}
        <div className="bg-white border border-[#E9E6DE] rounded-3xl p-6 sm:p-8 shadow-luxury-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#22221F] text-white flex items-center justify-center font-sans text-xl sm:text-2xl font-bold tracking-widest border border-[#B69A65]/40 shadow-xs">
              {playerName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#22221F]">
                  Welcome, {playerName}
                </h1>
                <span className="px-2 py-0.5 rounded text-[11px] font-sans font-semibold tracking-wider bg-[#F0EDE5] text-[#22221F] border border-[#E9E6DE]">
                  Guest Player
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#85837B] font-sans mt-1">
                {isConfigured
                  ? "Connected to Supabase PostgreSQL • Session Persistent"
                  : "Local Play Mode • Connect Supabase to sync progress across devices"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <Link
              href="/play"
              onClick={() => sounds.playUiClick()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs"
            >
              <Swords className="w-3.5 h-3.5 text-[#B69A65]" />
              <span>Play Against AI</span>
            </Link>

            <Link
              href="/analysis"
              onClick={() => sounds.playUiClick()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#85837B]" />
              <span>Analyze Game</span>
            </Link>
          </div>
        </div>

        {/* QUICK ACTIONS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            href="/play"
            onClick={() => sounds.playUiClick()}
            className="p-4 rounded-2xl bg-white border border-[#E9E6DE] hover:border-[#B69A65] shadow-luxury-subtle transition-all duration-200 group flex items-center justify-between"
          >
            <div>
              <span className="text-[10px] text-[#85837B] uppercase tracking-wider font-semibold block">Action</span>
              <span className="font-serif text-sm font-semibold text-[#22221F] group-hover:text-[#B69A65] transition-colors">
                Play Stockfish
              </span>
            </div>
            <Swords className="w-4 h-4 text-[#85837B] group-hover:text-[#B69A65]" />
          </Link>

          <Link
            href="/analysis"
            onClick={() => sounds.playUiClick()}
            className="p-4 rounded-2xl bg-white border border-[#E9E6DE] hover:border-[#B69A65] shadow-luxury-subtle transition-all duration-200 group flex items-center justify-between"
          >
            <div>
              <span className="text-[10px] text-[#85837B] uppercase tracking-wider font-semibold block">Action</span>
              <span className="font-serif text-sm font-semibold text-[#22221F] group-hover:text-[#B69A65] transition-colors">
                Game Review
              </span>
            </div>
            <Sparkles className="w-4 h-4 text-[#85837B] group-hover:text-[#B69A65]" />
          </Link>

          <Link
            href="/history"
            onClick={() => sounds.playUiClick()}
            className="p-4 rounded-2xl bg-white border border-[#E9E6DE] hover:border-[#B69A65] shadow-luxury-subtle transition-all duration-200 group flex items-center justify-between"
          >
            <div>
              <span className="text-[10px] text-[#85837B] uppercase tracking-wider font-semibold block">Action</span>
              <span className="font-serif text-sm font-semibold text-[#22221F] group-hover:text-[#B69A65] transition-colors">
                Match Archives
              </span>
            </div>
            <History className="w-4 h-4 text-[#85837B] group-hover:text-[#B69A65]" />
          </Link>

          <Link
            href="/learn"
            onClick={() => sounds.playUiClick()}
            className="p-4 rounded-2xl bg-white border border-[#E9E6DE] hover:border-[#B69A65] shadow-luxury-subtle transition-all duration-200 group flex items-center justify-between"
          >
            <div>
              <span className="text-[10px] text-[#85837B] uppercase tracking-wider font-semibold block">Action</span>
              <span className="font-serif text-sm font-semibold text-[#22221F] group-hover:text-[#B69A65] transition-colors">
                Masterclasses
              </span>
            </div>
            <BookOpen className="w-4 h-4 text-[#85837B] group-hover:text-[#B69A65]" />
          </Link>
        </div>

        {/* ELEGANT STATISTICS CARDS (Large numbers, small labels) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Rating */}
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 sm:p-6 shadow-luxury-subtle">
            <div className="flex items-center justify-between text-[#85837B] mb-2">
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em]">
                Current Rating
              </span>
              <TrendingUp className="w-4 h-4 text-[#B69A65]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-dmsans text-3xl sm:text-4xl font-bold text-[#22221F]">
                {playerRating}
              </span>
              <span className="text-xs font-dmsans text-[#6C9277] font-semibold">
                ELO
              </span>
            </div>
            <span className="text-[11px] text-[#85837B] font-sans block mt-1">
              FIDE Classical Standard
            </span>
          </div>

          {/* Win Rate */}
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 sm:p-6 shadow-luxury-subtle">
            <div className="flex items-center justify-between text-[#85837B] mb-2">
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em]">
                Win Rate
              </span>
              <Percent className="w-4 h-4 text-[#B69A65]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-dmsans text-3xl sm:text-4xl font-bold text-[#22221F]">
                {winRate}%
              </span>
              <span className="text-xs font-dmsans text-[#85837B]">
                {wins}W / {losses}L / {draws}D
              </span>
            </div>
            <span className="text-[11px] text-[#85837B] font-sans block mt-1">
              {totalGames} recorded encounters
            </span>
          </div>

          {/* Winning Streak */}
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 sm:p-6 shadow-luxury-subtle">
            <div className="flex items-center justify-between text-[#85837B] mb-2">
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em]">
                Active Streak
              </span>
              <Flame className="w-4 h-4 text-[#B69A65]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-dmsans text-3xl sm:text-4xl font-bold text-[#22221F]">
                {streak}
              </span>
              <span className="text-xs font-sans text-[#85837B]">
                Consecutive wins
              </span>
            </div>
            <span className="text-[11px] text-[#85837B] font-sans block mt-1">
              Maintained across recent matches
            </span>
          </div>

          {/* Games Played */}
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 sm:p-6 shadow-luxury-subtle">
            <div className="flex items-center justify-between text-[#85837B] mb-2">
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em]">
                Total Matches
              </span>
              <Trophy className="w-4 h-4 text-[#B69A65]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-dmsans text-3xl sm:text-4xl font-bold text-[#22221F]">
                {totalGames}
              </span>
              <span className="text-xs font-sans text-[#B69A65] font-semibold">
                Completed
              </span>
            </div>
            <span className="text-[11px] text-[#85837B] font-sans block mt-1">
              Stored in Supabase PostgreSQL
            </span>
          </div>
        </div>

        {/* RECENT MATCHES TABLE */}
        <div className="bg-white border border-[#E9E6DE] rounded-3xl p-6 sm:p-8 shadow-luxury-subtle">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#22221F]">
                Recent Encounters
              </h3>
              <p className="text-xs text-[#85837B] font-sans mt-0.5">
                Archival record of official match outcomes and Stockfish reviews
              </p>
            </div>

            <Link
              href="/history"
              className="text-xs font-medium text-[#22221F] hover:text-[#B69A65] transition-colors"
            >
              View Full History →
            </Link>
          </div>

          {games.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#85837B] space-y-2">
              <p>No recent matches found.</p>
              <Link
                href="/play"
                className="inline-block text-[#22221F] font-semibold hover:text-[#B69A65]"
              >
                Start a game against Stockfish →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#E9E6DE] text-[11px] uppercase tracking-wider text-[#85837B]">
                    <th className="pb-3 pl-2">Result</th>
                    <th className="pb-3">Opponent</th>
                    <th className="pb-3">Color</th>
                    <th className="pb-3">Difficulty</th>
                    <th className="pb-3">Time</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 pr-2 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E6DE]/60">
                  {games.slice(0, 5).map((game) => (
                    <tr key={game.id} className="hover:bg-[#F8F7F3]/70 transition-colors">
                      <td className="py-3.5 pl-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            game.result === "win"
                              ? "bg-[#6C9277]/15 text-[#6C9277]"
                              : game.result === "draw"
                              ? "bg-[#85837B]/15 text-[#85837B]"
                              : "bg-[#9A3838]/15 text-[#9A3838]"
                          }`}
                        >
                          {game.result}
                        </span>
                      </td>
                      <td className="py-3.5 font-serif font-medium text-[#22221F]">
                        {game.opponent_name}
                      </td>
                      <td className="py-3.5 text-[#85837B] capitalize">
                        {game.player_color === "w" ? "White" : "Black"}
                      </td>
                      <td className="py-3.5 text-[#22221F] capitalize">
                        {game.difficulty}
                      </td>
                      <td className="py-3.5 text-[#85837B] font-dmsans">
                        {game.time_control}
                      </td>
                      <td className="py-3.5 text-[#85837B] font-dmsans">
                        {new Date(game.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 pr-2 text-right">
                        <Link
                          href={`/analysis?gameId=${game.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B69A65] hover:text-[#22221F] transition-colors"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Analyze</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

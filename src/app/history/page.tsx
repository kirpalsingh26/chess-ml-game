"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/lib/supabase/auth-context";
import { getUserGames, deleteGame, GameRow } from "@/lib/supabase/games-service";
import { sounds } from "@/lib/sounds";
import {
  Clock,
  Swords,
  Trash2,
  Eye,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
} from "lucide-react";

export default function HistoryPage() {
  const { user } = useAuth();
  const [games, setGames] = useState<GameRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserGames(user?.id).then((list) => {
      setGames(list);
      setLoading(false);
    });
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you wish to delete this game record?")) return;
    sounds.playUiClick();
    const ok = await deleteGame(id);
    if (ok) {
      setGames((prev) => prev.filter((g) => g.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E9E6DE] pb-5 gap-3">
          <div>
            <h1 className="font-serif text-3xl font-medium text-[#22221F]">
              Match Archives
            </h1>
            <p className="text-xs text-[#85837B] font-sans mt-0.5">
              Comprehensive log of past classical and rapid encounters. Replay moves or request Stockfish analysis.
            </p>
          </div>

          <Link
            href="/play"
            onClick={() => sounds.playUiClick()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs"
          >
            <Swords className="w-3.5 h-3.5 text-[#B69A65]" />
            <span>Launch Match</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-12 text-center text-xs text-[#85837B]">
            Loading match archives...
          </div>
        ) : games.length === 0 ? (
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-12 text-center space-y-3 shadow-luxury-subtle">
            <h3 className="font-serif text-xl font-medium text-[#22221F]">
              No Recorded Encounters Yet
            </h3>
            <p className="text-xs text-[#85837B] font-sans max-w-sm mx-auto">
              Play matches against Stockfish AI or challenge opening positions to build your personal chess archive.
            </p>
            <div className="pt-2">
              <Link
                href="/play"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#22221F] text-white rounded-xl text-xs font-medium"
              >
                <span>Play First Match</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#B69A65]" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E9E6DE] rounded-2xl shadow-luxury-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E9E6DE] bg-[#F8F7F3]/40 text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider">
                    <th className="py-3.5 pl-6">Result</th>
                    <th className="py-3.5">Opponent</th>
                    <th className="py-3.5">Color</th>
                    <th className="py-3.5">Tier</th>
                    <th className="py-3.5">Time</th>
                    <th className="py-3.5">Date</th>
                    <th className="py-3.5 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E6DE]/60 text-xs font-sans">
                  {games.map((g) => {
                    const isWin = g.result === "win";
                    const isDraw = g.result === "draw";

                    return (
                      <tr key={g.id} className="hover:bg-[#F8F7F3]/60 transition-colors">
                        <td className="py-4 pl-6">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                              isWin
                                ? "bg-[#6C9277]/15 text-[#6C9277] border border-[#6C9277]/20"
                                : isDraw
                                ? "bg-[#85837B]/15 text-[#85837B] border border-[#85837B]/20"
                                : "bg-[#9A3838]/15 text-[#9A3838] border border-[#9A3838]/20"
                            }`}
                          >
                            {g.result}
                          </span>
                        </td>

                        <td className="py-4 font-serif font-medium text-[#22221F]">
                          {g.opponent_name}
                        </td>

                        <td className="py-4 capitalize text-[#85837B]">
                          {g.player_color === "w" ? "White" : "Black"}
                        </td>

                        <td className="py-4 capitalize font-medium text-[#22221F]">
                          {g.difficulty}
                        </td>

                        <td className="py-4 text-[#85837B] font-dmsans">
                          {g.time_control}
                        </td>

                        <td className="py-4 text-[#85837B] font-dmsans">
                          {new Date(g.created_at).toLocaleDateString()}
                        </td>

                        <td className="py-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/analysis?gameId=${g.id}`}
                              onClick={() => sounds.playUiClick()}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8F7F3] hover:bg-[#FFFFFF] border border-[#E9E6DE] text-[#22221F] text-[11px] font-medium transition-all shadow-2xs"
                              title="Run Stockfish Analysis"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#B69A65]" />
                              <span>Analyze</span>
                            </Link>

                            <button
                              onClick={() => handleDelete(g.id)}
                              className="p-1.5 rounded-lg text-[#85837B] hover:text-[#9A3838] hover:bg-[#9A3838]/10 transition-colors"
                              title="Delete record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

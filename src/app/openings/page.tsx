"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CHESS_OPENINGS, Opening } from "@/lib/openings-data";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { sounds } from "@/lib/sounds";
import {
  BookOpen,
  ArrowRight,
  Shield,
  Compass,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function OpeningsPage() {
  const [selectedOpening, setSelectedOpening] = useState<Opening>(CHESS_OPENINGS[0]);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const categories = ["All", "Open Games", "Semi-Open", "Closed Games", "Flank Openings"];

  const filteredOpenings = CHESS_OPENINGS.filter((op) => {
    if (categoryFilter === "All") return true;
    return op.category === categoryFilter;
  });

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E9E6DE] pb-6 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E9E6DE] shadow-xs text-xs font-sans text-[#85837B] mb-2">
              <Compass className="w-3.5 h-3.5 text-[#B69A65]" />
              <span className="uppercase text-[10px] tracking-widest font-semibold text-[#22221F]">
                Theory & Tradition
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#22221F]">
              The Classical Repertoire
            </h1>
            <p className="text-xs sm:text-sm text-[#85837B] font-sans mt-1 max-w-xl">
              Immerse yourself in foundational chess architectures refined across centuries of
              master competition.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-xl border border-[#E9E6DE] shadow-luxury-subtle">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  sounds.playUiClick();
                  setCategoryFilter(cat);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium font-sans transition-all ${
                  categoryFilter === cat
                    ? "bg-[#22221F] text-white shadow-xs"
                    : "text-[#85837B] hover:text-[#22221F] hover:bg-[#F8F7F3]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Interactive Opening Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Opening List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredOpenings.map((opening) => {
              const isSelected = selectedOpening.id === opening.id;
              return (
                <div
                  key={opening.id}
                  onClick={() => {
                    sounds.playUiClick();
                    setSelectedOpening(opening);
                  }}
                  className={`cursor-pointer p-5 rounded-2xl border transition-all duration-200 text-left ${
                    isSelected
                      ? "bg-white border-[#B69A65] shadow-luxury-card ring-1 ring-[#B69A65]/30"
                      : "bg-white/70 hover:bg-white border-[#E9E6DE] hover:border-[#B7B09F] shadow-luxury-subtle"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-serif text-base font-semibold text-[#22221F]">
                      {opening.name}
                    </span>
                    <span className="text-[10px] font-dmsans font-bold px-2 py-0.5 rounded bg-[#F8F7F3] border border-[#E9E6DE] text-[#22221F]">
                      {opening.eco}
                    </span>
                  </div>

                  <div className="text-xs font-dmsans text-[#85837B] mb-2 font-medium">
                    {opening.moves}
                  </div>

                  {/* Win rates miniature indicator */}
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E9E6DE]/60">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden flex bg-[#E9E6DE]">
                      <div
                        className="bg-[#22221F]"
                        style={{ width: `${opening.whiteWinRate}%` }}
                        title={`White win: ${opening.whiteWinRate}%`}
                      />
                      <div
                        className="bg-[#B7B09F]"
                        style={{ width: `${opening.drawRate}%` }}
                        title={`Draw: ${opening.drawRate}%`}
                      />
                      <div
                        className="bg-[#85837B]"
                        style={{ width: `${opening.blackWinRate}%` }}
                        title={`Black win: ${opening.blackWinRate}%`}
                      />
                    </div>
                    <span className="text-[10px] text-[#85837B] font-sans">
                      {opening.whiteWinRate}% W / {opening.blackWinRate}% B
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Selected Opening Deep Dive & Interactive Board */}
          <div className="lg:col-span-7 bg-white border border-[#E9E6DE] rounded-2xl p-6 sm:p-8 shadow-luxury-subtle space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E9E6DE] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-semibold text-[#B69A65] uppercase tracking-wider">
                    {selectedOpening.category}
                  </span>
                  <span className="text-[#E9E6DE]">•</span>
                  <span className="text-xs font-dmsans font-bold text-[#22221F]">
                    {selectedOpening.eco}
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-[#22221F] mt-1">
                  {selectedOpening.name}
                </h2>
                <div className="text-xs font-dmsans font-semibold text-[#85837B] mt-0.5">
                  {selectedOpening.moves}
                </div>
              </div>

              <Link
                href="/play"
                onClick={() => sounds.playUiClick()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs"
              >
                <span>Practice Position</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#B69A65]" />
              </Link>
            </div>

            {/* Board Preview */}
            <div className="w-full flex justify-center py-2">
              <div className="w-full max-w-[420px]">
                <ChessBoard
                  fen={selectedOpening.fen}
                  turn="w"
                  selectedSquare={null}
                  legalMoves={[]}
                  lastMove={null}
                  inCheckSquare={null}
                  onSquareClick={() => {}}
                  onPieceDrop={() => {}}
                  interactive={false}
                />
              </div>
            </div>

            {/* Master Win Rates Breakdown */}
            <div className="p-4 bg-[#F8F7F3] rounded-xl border border-[#E9E6DE] space-y-2">
              <div className="flex items-center justify-between text-xs font-sans">
                <span className="font-semibold text-[#22221F]">
                  Master Database Win Distribution
                </span>
                <span className="text-[#85837B] text-[11px]">
                  FIDE 2500+ Elo encouters
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden flex bg-[#E9E6DE]">
                <div
                  className="bg-[#22221F]"
                  style={{ width: `${selectedOpening.whiteWinRate}%` }}
                />
                <div
                  className="bg-[#B7B09F]"
                  style={{ width: `${selectedOpening.drawRate}%` }}
                />
                <div
                  className="bg-[#85837B]"
                  style={{ width: `${selectedOpening.blackWinRate}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-dmsans text-[#85837B] pt-0.5">
                <span>White Win: {selectedOpening.whiteWinRate}%</span>
                <span>Draw: {selectedOpening.drawRate}%</span>
                <span>Black Win: {selectedOpening.blackWinRate}%</span>
              </div>
            </div>

            {/* Description & Narrative */}
            <div className="space-y-2">
              <h3 className="font-serif text-base font-semibold text-[#22221F]">
                Historical & Tactical Overview
              </h3>
              <p className="text-xs sm:text-sm text-[#85837B] font-sans leading-relaxed">
                {selectedOpening.description}
              </p>
            </div>

            {/* Strategic Themes */}
            <div className="space-y-2 pt-2 border-t border-[#E9E6DE]">
              <h3 className="font-serif text-base font-semibold text-[#22221F]">
                Strategic Plans & Themes
              </h3>
              <ul className="space-y-2">
                {selectedOpening.strategicThemes.map((theme, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-[#22221F] font-sans">
                    <CheckCircle2 className="w-4 h-4 text-[#B69A65] shrink-0 mt-0.5" />
                    <span>{theme}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Maneuver Callout */}
            <div className="p-4 rounded-xl bg-[#F0EDE5]/60 border border-[#E9E6DE] text-xs">
              <span className="font-semibold text-[#22221F] font-serif block mb-1">
                Thematic Key Maneuver
              </span>
              <p className="text-[#85837B] font-sans leading-relaxed">
                {selectedOpening.keyManeuver}
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

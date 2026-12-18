"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChessPiece } from "@/components/chess/ChessPiece";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { sounds } from "@/lib/sounds";
import {
  ArrowRight,
  Shield,
  Sparkles,
  Compass,
  Award,
  BookOpen,
  Cpu,
  Feather,
} from "lucide-react";

export default function HomePage() {
  // Iconic Immortal Position: Kasparov vs Topalov, Wijk aan Zee 1999 (Rxd4!! sacrifice)
  const [heroFen] = useState("r1b2r1k/pp1p1pp1/1b1p2B1/n1q1p1N1/8/2P5/P1Q2PPP/R1B2RK1 w - - 0 1");
  const [selectedPieceShowcase, setSelectedPieceShowcase] = useState<"k" | "q" | "r" | "b" | "n" | "p">("k");

  const pieceShowcaseDetails = {
    k: {
      name: "The Sovereign (King)",
      subtitle: "The anchor of destiny",
      description:
        "Crowned with a minimalist cross finial, our King embodies quiet authority. Every line is balanced with mathematical restraint.",
    },
    q: {
      name: "The Regent (Queen)",
      subtitle: "The supreme harmonizer",
      description:
        "Sculpted with five delicate coronet points and an elongated waist, commanding the full expanse of sixty-four squares.",
    },
    r: {
      name: "The Bastion (Rook)",
      subtitle: "The architectural pillar",
      description:
        "Carved with classical four-cleft battlements and a solid flared base, symbolizing unyielding fortress geometry.",
    },
    b: {
      name: "The Prelate (Bishop)",
      subtitle: "The diagonal laser",
      description:
        "Featuring the traditional mitre slash and champagne finial pearl, slicing through complex pawn structures with surgical poise.",
    },
    n: {
      name: "The Cavalier (Knight)",
      subtitle: "The geometric acrobat",
      description:
        "Chiseled with an arched neck, disciplined mane curves, and keen alert gaze, leaping over battlements with effortless grace.",
    },
    p: {
      name: "The Vanguard (Pawn)",
      subtitle: "The soul of chess",
      description:
        "Spherical head atop a clean collar and broad base. Humble in stature, yet bearing the potential of royal metamorphosis.",
    },
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="flex-1 flex flex-col items-center">
        {/* HERO SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 sm:px-8 pt-12 sm:pt-20 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8 text-center lg:text-left">
              {/* Refined Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E9E6DE] shadow-xs text-xs font-sans tracking-wide text-[#85837B]">
                <span className="w-2 h-2 rounded-full bg-[#B69A65]" />
                <span className="uppercase text-[10px] tracking-[0.2em] font-semibold text-[#22221F]">
                  Haute Échecs
                </span>
                <span className="text-[#E9E6DE]">•</span>
                <span>The Minimalist Light Edition</span>
              </div>

              {/* Hero Heading */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#22221F] leading-[1.12]">
                Every Move <br />
                <span className="italic font-normal">Tells a Story.</span>
              </h1>

              {/* Subtitle */}
              <p className="font-sans text-base sm:text-lg text-[#85837B] leading-relaxed max-w-xl mx-auto lg:mx-0">
                Experience the timeless game of chess, thoughtfully redesigned for the modern
                player. Understated luxury, tactile geometry, and calm strategic clarity.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/play"
                  onClick={() => sounds.playUiClick()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-sm font-medium tracking-wide transition-all duration-200 shadow-xs hover:shadow-md active:scale-[0.985] group"
                >
                  <span>Play Now</span>
                  <ArrowRight className="w-4 h-4 text-[#B69A65] transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/openings"
                  onClick={() => sounds.playUiClick()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] rounded-xl text-sm font-medium tracking-wide transition-all duration-200 shadow-xs"
                >
                  <BookOpen className="w-4 h-4 text-[#85837B]" />
                  <span>Explore Openings</span>
                </Link>
              </div>

              {/* Social Proof / Metrics */}
              <div className="pt-6 border-t border-[#E9E6DE] grid grid-cols-3 gap-6 text-left">
                <div>
                  <div className="font-dmsans text-2xl font-bold text-[#22221F]">2,400+</div>
                  <div className="font-sans text-[11px] text-[#85837B] uppercase tracking-wider mt-0.5">
                    Engine Elo
                  </div>
                </div>
                <div>
                  <div className="font-dmsans text-2xl font-bold text-[#22221F]">0.0s</div>
                  <div className="font-sans text-[11px] text-[#85837B] uppercase tracking-wider mt-0.5">
                    Distractions
                  </div>
                </div>
                <div>
                  <div className="font-dmsans text-2xl font-bold text-[#22221F]">100%</div>
                  <div className="font-sans text-[11px] text-[#85837B] uppercase tracking-wider mt-0.5">
                    Tactile Focus
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Board Hero Visual */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-full max-w-[500px]">
                {/* Subtle soft backdrop accent glow */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-[#B69A65]/10 via-[#F0EDE5]/40 to-transparent rounded-3xl blur-2xl -z-10" />

                <div className="relative">
                  <ChessBoard
                    fen={heroFen}
                    turn="w"
                    selectedSquare="g5"
                    legalMoves={["f7", "e6", "h7"]}
                    lastMove={{ from: "g1", to: "f1" }}
                    inCheckSquare={null}
                    onSquareClick={() => {}}
                    onPieceDrop={() => {}}
                    interactive={false}
                  />

                  {/* Editorial Position Caption Pill */}
                  <div className="absolute -bottom-4 right-4 bg-white/95 backdrop-blur-md border border-[#E9E6DE] rounded-xl px-4 py-2 shadow-luxury-card flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-[#6C9277]" />
                    <div className="text-left">
                      <span className="block text-[11px] font-serif font-medium text-[#22221F]">
                        The Kasparov Immortal
                      </span>
                      <span className="block text-[10px] text-[#85837B] font-sans">
                        Wijk aan Zee • Position after 24. Rxd4!!
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: THE STAUNTON ARTWORK SHOWCASE */}
        <section className="w-full bg-white border-y border-[#E9E6DE] py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.2em]">
                Sculptural Integrity
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#22221F] mt-2 mb-3">
                Crafted in the Staunton Heritage
              </h2>
              <p className="text-sm text-[#85837B] font-sans leading-relaxed">
                Hand-drawn bespoke SVG vectors proportioned according to 19th-century British
                master craftsmen. Rendered in satin alabaster and obsidian charcoal.
              </p>
            </div>

            {/* Piece Selector Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
              {(["k", "q", "r", "b", "n", "p"] as const).map((p) => {
                const isSelected = selectedPieceShowcase === p;
                return (
                  <button
                    key={p}
                    onClick={() => {
                      sounds.playUiClick();
                      setSelectedPieceShowcase(p);
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-200 text-xs font-medium font-sans ${
                      isSelected
                        ? "bg-[#22221F] text-white border-[#22221F] shadow-xs"
                        : "bg-[#F8F7F3] text-[#22221F] border-[#E9E6DE] hover:border-[#B7B09F]"
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center">
                      <ChessPiece type={p} color={isSelected ? "w" : "b"} size={20} />
                    </div>
                    <span className="capitalize">
                      {p === "k"
                        ? "King"
                        : p === "q"
                        ? "Queen"
                        : p === "r"
                        ? "Rook"
                        : p === "b"
                        ? "Bishop"
                        : p === "n"
                        ? "Knight"
                        : "Pawn"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Piece Showcase Card */}
            <div className="max-w-3xl mx-auto bg-[#F8F7F3] border border-[#E9E6DE] rounded-2xl p-8 sm:p-10 shadow-luxury-subtle flex flex-col sm:flex-row items-center gap-8 sm:gap-12">
              <div className="flex items-center gap-6">
                {/* White specimen */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border border-[#E9E6DE] p-4 flex items-center justify-center shadow-xs">
                  <ChessPiece type={selectedPieceShowcase} color="w" size={72} />
                </div>
                {/* Black specimen */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border border-[#E9E6DE] p-4 flex items-center justify-center shadow-xs">
                  <ChessPiece type={selectedPieceShowcase} color="b" size={72} />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <span className="text-[10px] font-sans font-semibold text-[#B69A65] uppercase tracking-wider">
                  {pieceShowcaseDetails[selectedPieceShowcase].subtitle}
                </span>
                <h3 className="font-serif text-2xl font-medium text-[#22221F]">
                  {pieceShowcaseDetails[selectedPieceShowcase].name}
                </h3>
                <p className="text-xs sm:text-sm text-[#85837B] font-sans leading-relaxed">
                  {pieceShowcaseDetails[selectedPieceShowcase].description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: EDITORIAL PHILOSOPHY & PILLARS */}
        <section className="w-full max-w-7xl mx-auto px-6 sm:px-8 py-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.2em]">
              The Four Disciplines
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#22221F] mt-2 mb-3">
              Designed for Deliberate Contemplation
            </h2>
            <p className="text-sm text-[#85837B] font-sans leading-relaxed">
              Every detail is calibrated to eliminate sensory agitation and foster deep positional
              thought.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1 */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-7 shadow-luxury-subtle hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-center justify-center text-[#22221F]">
                  <Feather className="w-5 h-5 text-[#B69A65]" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#22221F]">
                  Tactile Light Theme
                </h3>
                <p className="text-xs text-[#85837B] font-sans leading-relaxed">
                  Drawn from warm alabaster stone and natural linen fibers. Soft on the eyes during
                  prolonged classical matches without harsh glare.
                </p>
              </div>
              <div className="pt-6 border-t border-[#E9E6DE] mt-6 flex items-center justify-between text-[11px] text-[#85837B] font-sans">
                <span>Refined #F8F7F3</span>
                <span className="text-[#B69A65] font-serif italic">Neutral Light</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-7 shadow-luxury-subtle hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-center justify-center text-[#22221F]">
                  <Cpu className="w-5 h-5 text-[#B69A65]" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#22221F]">
                  Quiet Intelligence
                </h3>
                <p className="text-xs text-[#85837B] font-sans leading-relaxed">
                  Minimax evaluation enhanced by positional piece-square heuristics. Four calibrated
                  opponent tiers from apprentice to Grandmaster AI.
                </p>
              </div>
              <div className="pt-6 border-t border-[#E9E6DE] mt-6 flex items-center justify-between text-[11px] text-[#85837B] font-sans">
                <span>Alpha-Beta Pruning</span>
                <span className="text-[#B69A65] font-serif italic">Heuristic Engine</span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-7 shadow-luxury-subtle hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-center justify-center text-[#22221F]">
                  <Sparkles className="w-5 h-5 text-[#B69A65]" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#22221F]">
                  Acoustic Resonance
                </h3>
                <p className="text-xs text-[#85837B] font-sans leading-relaxed">
                  Synthesized through the Web Audio API with realistic wooden knock harmonics and
                  velvet felt dampening for an organic tabletop sensation.
                </p>
              </div>
              <div className="pt-6 border-t border-[#E9E6DE] mt-6 flex items-center justify-between text-[11px] text-[#85837B] font-sans">
                <span>Zero Latency</span>
                <span className="text-[#B69A65] font-serif italic">Pure Synthesis</span>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-7 shadow-luxury-subtle hover:shadow-luxury-hover transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-center justify-center text-[#22221F]">
                  <Compass className="w-5 h-5 text-[#B69A65]" />
                </div>
                <h3 className="font-serif text-lg font-medium text-[#22221F]">
                  Curated Repertoires
                </h3>
                <p className="text-xs text-[#85837B] font-sans leading-relaxed">
                  Examine eight immortal classical opening systems. From the tactical tempest of the
                  Sicilian Najdorf to the noble dignity of the Queen&apos;s Gambit.
                </p>
              </div>
              <div className="pt-6 border-t border-[#E9E6DE] mt-6 flex items-center justify-between text-[11px] text-[#85837B] font-sans">
                <span>Classical Canon</span>
                <span className="text-[#B69A65] font-serif italic">Grandmaster Theory</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: INVITATION TO PLAY BANNER */}
        <section className="w-full max-w-7xl mx-auto px-6 sm:px-8 pb-20">
          <div className="bg-white border border-[#E9E6DE] rounded-3xl p-10 sm:p-14 shadow-luxury-card text-center relative overflow-hidden">
            {/* Background luxury watermarks */}
            <div className="absolute -left-12 -bottom-12 opacity-5 pointer-events-none">
              <ChessPiece type="k" color="b" size={260} />
            </div>
            <div className="absolute -right-12 -top-12 opacity-5 pointer-events-none">
              <ChessPiece type="q" color="b" size={260} />
            </div>

            <div className="max-w-xl mx-auto space-y-5 relative z-10">
              <span className="text-[10px] font-sans font-semibold text-[#B69A65] uppercase tracking-[0.25em]">
                The Board Is Set
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#22221F]">
                Claim Your Seat at the Table
              </h2>
              <p className="text-xs sm:text-sm text-[#85837B] font-sans leading-relaxed">
                Whether you seek a quiet game against Candidate Master Genevieve or a rigorous test
                against Deep Sovereign, the sixty-four squares await.
              </p>

              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/play"
                  onClick={() => sounds.playUiClick()}
                  className="px-8 py-3.5 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-sm font-medium tracking-wide transition-all shadow-xs hover:shadow-md"
                >
                  Enter Match Room
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => sounds.playUiClick()}
                  className="px-8 py-3.5 bg-[#F8F7F3] hover:bg-[#F0EDE5] border border-[#E9E6DE] text-[#22221F] rounded-xl text-sm font-medium tracking-wide transition-all"
                >
                  View Player Dashboard
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

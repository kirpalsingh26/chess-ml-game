"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CHESS_LESSONS, Lesson } from "@/lib/lessons-data";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { sounds } from "@/lib/sounds";
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  Clock,
  Layers,
} from "lucide-react";

export default function LearnPage() {
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(CHESS_LESSONS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Strategy", "Tactics", "Endgame"];

  const filteredLessons = CHESS_LESSONS.filter((l) => {
    if (selectedCategory === "All") return true;
    return l.category === selectedCategory;
  });

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E9E6DE] pb-6 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E9E6DE] shadow-xs text-xs font-sans text-[#85837B] mb-2">
              <GraduationCap className="w-3.5 h-3.5 text-[#B69A65]" />
              <span className="uppercase text-[10px] tracking-widest font-semibold text-[#22221F]">
                Academy of Chess
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#22221F]">
              Strategic Masterclasses
            </h1>
            <p className="text-xs sm:text-sm text-[#85837B] font-sans mt-1 max-w-xl">
              Elevate your positional cognition through timeless tactical concepts, endgame
              geometry, and grandmaster principles.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-xl border border-[#E9E6DE] shadow-luxury-subtle">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  sounds.playUiClick();
                  setSelectedCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-sans transition-all ${
                  selectedCategory === cat
                    ? "bg-[#22221F] text-white shadow-xs"
                    : "text-[#85837B] hover:text-[#22221F] hover:bg-[#F8F7F3]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Masterclass Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Lesson Modules List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredLessons.map((lesson) => {
              const isSelected = selectedLesson.id === lesson.id;
              return (
                <div
                  key={lesson.id}
                  onClick={() => {
                    sounds.playUiClick();
                    setSelectedLesson(lesson);
                  }}
                  className={`cursor-pointer p-5 rounded-2xl border transition-all duration-200 text-left ${
                    isSelected
                      ? "bg-white border-[#B69A65] shadow-luxury-card ring-1 ring-[#B69A65]/30"
                      : "bg-white/70 hover:bg-white border-[#E9E6DE] hover:border-[#B7B09F] shadow-luxury-subtle"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-sans font-semibold text-[#B69A65] uppercase tracking-wider">
                      {lesson.category} • {lesson.level}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-[#85837B] font-dmsans">
                      <Clock className="w-3 h-3" />
                      {lesson.readTime}
                    </span>
                  </div>

                  <h3 className="font-serif text-base font-semibold text-[#22221F] leading-snug">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-[#85837B] font-sans mt-1 line-clamp-2">
                    {lesson.subtitle}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed Lesson Showcase */}
          <div className="lg:col-span-7 bg-white border border-[#E9E6DE] rounded-2xl p-6 sm:p-8 shadow-luxury-subtle space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E6DE] pb-4">
              <div>
                <span className="text-xs font-sans font-semibold text-[#B69A65] uppercase tracking-wider">
                  {selectedLesson.category} • {selectedLesson.level} • {selectedLesson.readTime} study
                </span>
                <h2 className="font-serif text-2xl font-medium text-[#22221F] mt-1">
                  {selectedLesson.title}
                </h2>
                <p className="text-xs text-[#85837B] font-sans mt-0.5">
                  {selectedLesson.subtitle}
                </p>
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

            {/* Board Diagram */}
            <div className="w-full flex justify-center py-2">
              <div className="w-full max-w-[420px]">
                <ChessBoard
                  fen={selectedLesson.fen}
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

            {/* Core Principle / Concept Callout */}
            <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-[#B69A65] shrink-0 mt-0.5" />
              <div>
                <span className="font-serif font-semibold text-xs text-[#22221F] block mb-1">
                  Core Formulation
                </span>
                <p className="text-xs text-[#22221F] font-sans leading-relaxed">
                  {selectedLesson.concept}
                </p>
              </div>
            </div>

            {/* In-depth Analysis */}
            <div className="space-y-2">
              <h3 className="font-serif text-base font-semibold text-[#22221F]">
                Grandmaster Commentary
              </h3>
              <p className="text-xs sm:text-sm text-[#85837B] font-sans leading-relaxed">
                {selectedLesson.explanation}
              </p>
            </div>

            {/* Key Golden Rule Takeaway */}
            <div className="p-4 rounded-xl bg-[#F0EDE5]/60 border border-[#E9E6DE] flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#6C9277] shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-[#22221F] font-serif block">
                  Axiom of Play
                </span>
                <p className="text-[#85837B] font-sans mt-0.5">
                  &ldquo;{selectedLesson.keyTakeaway}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

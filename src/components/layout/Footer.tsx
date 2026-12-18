import React from "react";
import Link from "next/link";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#E9E6DE] bg-white mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand & Editorial Manifesto */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" target="_self" className="inline-flex items-center gap-2 group">
              <span className="font-serif text-xl tracking-[0.2em] font-medium text-[#22221F] uppercase group-hover:text-[#B69A65] transition-colors">
                CHECKMATE<span className="text-[#B69A65]">.</span>
              </span>
            </Link>
            <p className="font-serif italic text-sm text-[#85837B] max-w-md leading-relaxed">
              &ldquo;Chess is the art which expresses the science of logic.&rdquo;
              <span className="block not-italic font-sans text-xs text-[#22221F] mt-1.5 font-medium">
                — Mikhail Botvinnik, 6th World Chess Champion
              </span>
            </p>
            <p className="text-xs text-[#85837B] max-w-md leading-relaxed font-sans pt-2">
              Designed as a sanctuary for deliberate strategy. Handcrafted with minimal aesthetics,
              tactile piece geometry, and whisper-quiet digital poise.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3 font-sans text-xs">
            <h4 className="text-[11px] font-semibold text-[#22221F] uppercase tracking-[0.18em]">
              Exploration
            </h4>
            <ul className="space-y-2 text-[#85837B]">
              <li>
                <Link href="/play" target="_self" className="hover:text-[#22221F] transition-colors">
                  Live Play vs Grandmaster AI
                </Link>
              </li>
              <li>
                <Link href="/openings" target="_self" className="hover:text-[#22221F] transition-colors">
                  Classical Opening Repertoire
                </Link>
              </li>
              <li>
                <Link href="/learn" target="_self" className="hover:text-[#22221F] transition-colors">
                  Tactical & Positional Mastery
                </Link>
              </li>
              <li>
                <Link href="/dashboard" target="_self" className="hover:text-[#22221F] transition-colors">
                  Player Performance & Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Philosophy / Standards */}
          <div className="space-y-3 font-sans text-xs">
            <h4 className="text-[11px] font-semibold text-[#22221F] uppercase tracking-[0.18em]">
              Standards
            </h4>
            <ul className="space-y-2 text-[#85837B]">
              <li>FIDE Standard Rules (chess.js)</li>
              <li>Hand-Drawn Staunton Geometry</li>
              <li>Acoustic Wooden Haptic Audio</li>
              <li>Zero Advertisements & Pure Focus</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#E9E6DE] flex flex-col sm:flex-row items-center justify-between text-xs text-[#85837B] gap-4 font-sans">
          <p>© {new Date().getFullYear()} CHECKMATE Haute Échecs. Crafted with understated refinement.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#22221F] cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-[#22221F] cursor-pointer transition-colors">Architecture</span>
            <span className="hover:text-[#22221F] cursor-pointer transition-colors">Heritage</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

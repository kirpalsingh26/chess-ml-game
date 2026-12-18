"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Volume2, VolumeX, Settings } from "lucide-react";
import { sounds } from "@/lib/sounds";

interface NavbarProps {
  onOpenSettings?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    const savedSound = localStorage.getItem("checkmate_sound_enabled");
    if (savedSound !== null) {
      const enabled = savedSound === "true";
      sounds.toggleSound(enabled);
      setSoundOn(enabled);
    }
    // Enforce pure luxury light theme and clear any legacy dark mode settings
    document.documentElement.classList.remove("dark");
    if (localStorage.getItem("checkmate_theme")) {
      localStorage.removeItem("checkmate_theme");
    }
  }, []);

  const toggleSound = () => {
    const nextState = sounds.toggleSound();
    setSoundOn(nextState);
    localStorage.setItem("checkmate_sound_enabled", String(nextState));
    if (nextState) sounds.playUiClick();
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Only intercept standard primary click without modifier keys (Cmd/Ctrl/Shift/Alt)
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      sounds.playUiClick();
      if (pathname !== "/") {
        router.push("/");
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      sounds.playUiClick();
    }
  };

  const navItems = [
    { label: "Play", href: "/play" },
    { label: "Analysis", href: "/analysis" },
    { label: "Learn", href: "/learn" },
    { label: "Openings", href: "/openings" },
    { label: "Dashboard", href: "/dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 bg-[#F8F7F3]/90 backdrop-blur-md transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between bg-white border border-[#E9E6DE] rounded-2xl px-5 sm:px-7 py-3 shadow-[0_2px_20px_-2px_rgba(34,34,31,0.03)]">
        {/* Left: Brand / Logo */}
        <Link
          href="/"
          target="_self"
          className="group flex items-center gap-3 focus:outline-none cursor-pointer"
          onClick={handleLogoClick}
        >
          <div className="relative w-8 h-8 rounded-lg bg-[#22221F] flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="w-4.5 h-4.5 text-[#F8F7F3]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 4v4M10 6h4" />
              <path d="M6 9l2 8h8l2-8-3.5 3L12 7l-2.5 5L6 9z" />
              <path d="M6 19h12" />
            </svg>
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#B69A65]" />
          </div>

          <div className="flex flex-col">
            <span className="font-serif text-lg tracking-[0.2em] font-medium text-[#22221F] uppercase transition-colors group-hover:text-[#B69A65]">
              CHECKMATE<span className="text-[#B69A65]">.</span>
            </span>
            <span className="text-[9px] tracking-[0.25em] text-[#85837B] uppercase font-sans -mt-1 hidden sm:block">
              Haute Échecs
            </span>
          </div>
        </Link>

        {/* Center: Navigation Links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                target="_self"
                onClick={() => sounds.playUiClick()}
                className={`relative px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "text-[#22221F] bg-[#F8F7F3] font-semibold"
                    : "text-[#85837B] hover:text-[#22221F] hover:bg-[#F8F7F3]/70"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#B69A65]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Sound / Settings / Play */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onOpenSettings && (
            <button
              onClick={() => {
                sounds.playUiClick();
                onOpenSettings();
              }}
              aria-label="Settings"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#E9E6DE] text-[#85837B] hover:text-[#22221F] hover:border-[#B7B09F] bg-white transition-all duration-200"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            aria-label="Toggle Sound"
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#E9E6DE] text-[#85837B] hover:text-[#22221F] hover:border-[#B7B09F] bg-white transition-all duration-200"
            title={soundOn ? "Mute sound" : "Enable sound"}
          >
            {soundOn ? <Volume2 className="w-4 h-4 text-[#22221F]" /> : <VolumeX className="w-4 h-4 text-[#85837B]" />}
          </button>

          <Link
            href="/play"
            target="_self"
            onClick={() => sounds.playUiClick()}
            className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl bg-[#22221F] hover:bg-[#333330] text-white text-xs font-medium transition-all shadow-xs"
          >
            Play Now
          </Link>
        </div>
      </div>
    </header>
  );
};

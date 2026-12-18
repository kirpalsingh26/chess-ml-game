"use client";

import React, { useState } from "react";
import { CoachMessage, CoachResponse } from "@/lib/coach/coach-service";
import { sounds } from "@/lib/sounds";
import {
  Sparkles,
  Send,
  X,
  MessageSquare,
  HelpCircle,
  Lightbulb,
  Shield,
  Bot,
} from "lucide-react";

interface CoachPanelProps {
  fen: string;
  movePlayed?: string;
  engineEval?: number;
  engineBestMove?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const CoachPanel: React.FC<CoachPanelProps> = ({
  fen,
  movePlayed,
  engineEval,
  engineBestMove,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      role: "coach",
      content:
        "Greetings. I am your Grandmaster Coach. Whenever you are uncertain about a move, piece harmony, or tactical threat, ask me freely.",
    },
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    "What is the best move here?",
    "Why is my current move weak?",
    "Explain the pawn structure",
    "Is there any tactical threat?",
  ];

  const handleSend = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    sounds.playUiClick();
    const userMsg: CoachMessage = { role: "user", content: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fen,
          movePlayed,
          engineEval,
          engineBestMove,
          userQuestion: q,
          conversationHistory: messages,
        }),
      });

      if (res.ok) {
        const data: CoachResponse = await res.json();
        setMessages((prev) => [
          ...prev,
          { role: "coach", content: data.answer },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "coach",
            content:
              "I apologize, my calculation was momentarily interrupted. Please ask again.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "coach",
          content:
            "The coaching channel is momentarily unreachable. The match remains active.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm sm:max-w-md bg-white border border-[#E9E6DE] rounded-3xl shadow-luxury-hover flex flex-col h-[520px] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E9E6DE] bg-[#F8F7F3]/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#22221F] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4 text-[#B69A65]" />
          </div>
          <div>
            <h3 className="font-serif text-sm font-semibold text-[#22221F]">
              Grandmaster Coach
            </h3>
            <span className="text-[10px] text-[#85837B] font-sans">
              Grounded in Stockfish calculations
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            sounds.playUiClick();
            onClose();
          }}
          className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] hover:bg-white transition-colors"
          title="Close Coach"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs">
        {messages.map((m, idx) => {
          const isUser = m.role === "user";
          return (
            <div
              key={idx}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed ${
                  isUser
                    ? "bg-[#22221F] text-white rounded-br-xs"
                    : "bg-[#F8F7F3] text-[#22221F] border border-[#E9E6DE] rounded-bl-xs"
                }`}
              >
                {m.content}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="p-3 rounded-2xl bg-[#F8F7F3] border border-[#E9E6DE] text-[#85837B] text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B69A65] animate-pulse" />
              <span className="font-serif italic text-xs">Coach is contemplating...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Suggestions */}
      <div className="px-4 py-2 border-t border-[#E9E6DE]/60 bg-[#F8F7F3]/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="whitespace-nowrap px-2.5 py-1 rounded-lg text-[10px] font-medium bg-white hover:bg-[#F0EDE5] border border-[#E9E6DE] text-[#85837B] hover:text-[#22221F] transition-all"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputQuery);
        }}
        className="p-3 border-t border-[#E9E6DE] bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask about this position..."
          disabled={loading}
          className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] text-xs font-sans text-[#22221F] focus:outline-none focus:border-[#B69A65]"
        />
        <button
          type="submit"
          disabled={!inputQuery.trim() || loading}
          className="p-2 rounded-xl bg-[#22221F] hover:bg-[#333330] text-white disabled:opacity-30 transition-all"
        >
          <Send className="w-3.5 h-3.5 text-[#B69A65]" />
        </button>
      </form>
    </div>
  );
};

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/lib/supabase/auth-context";
import { sounds } from "@/lib/sounds";
import { ArrowRight, Lock, Mail, AlertCircle, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playUiClick();
    setErrorMsg(null);
    setLoading(true);

    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-md bg-white border border-[#E9E6DE] rounded-3xl p-8 sm:p-10 shadow-luxury-card space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#22221F] text-white flex items-center justify-center font-serif text-lg font-bold">
              ♟
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#22221F]">
              Welcome Back
            </h1>
            <p className="text-xs text-[#85837B] font-sans">
              Enter your credentials to access your rated games and progress.
            </p>
          </div>

          {!isConfigured && (
            <div className="p-3.5 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-start gap-2.5 text-xs text-[#85837B]">
              <ShieldCheck className="w-4 h-4 text-[#B69A65] shrink-0 mt-0.5" />
              <span>
                Supabase backend ready. Configure{" "}
                <code className="text-[#22221F] font-mono text-[11px]">.env.local</code> with your
                Supabase credentials to enable cloud persistence.
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#9A3838]/10 border border-[#9A3838]/20 flex items-center gap-2 text-xs text-[#9A3838]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="master@checkmate.io"
                  className="w-full px-3.5 py-2.5 pl-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] text-xs font-sans text-[#22221F] focus:outline-none focus:border-[#B69A65] transition-colors"
                />
                <Mail className="w-4 h-4 text-[#85837B] absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-[#85837B] hover:text-[#22221F] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 pl-10 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE] text-xs font-sans text-[#22221F] focus:outline-none focus:border-[#B69A65] transition-colors"
                />
                <Lock className="w-4 h-4 text-[#85837B] absolute left-3.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs hover:shadow-sm active:scale-[0.985] flex items-center justify-center gap-2"
            >
              <span>{loading ? "Authenticating..." : "Sign In to Account"}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B69A65]" />
            </button>
          </form>

          <div className="text-center text-xs text-[#85837B] pt-2 border-t border-[#E9E6DE]">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/signup"
              className="text-[#22221F] font-semibold hover:text-[#B69A65] transition-colors"
            >
              Register here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

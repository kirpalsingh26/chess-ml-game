"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { sounds } from "@/lib/sounds";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playUiClick();
    setErrorMsg(null);
    setLoading(true);

    if (!isSupabaseConfigured()) {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => router.push("/login"), 1500);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    setLoading(false);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/login"), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-md bg-white border border-[#E9E6DE] rounded-3xl p-8 sm:p-10 shadow-luxury-card space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#22221F]">
              Set New Password
            </h1>
            <p className="text-xs text-[#85837B] font-sans">
              Choose a strong, secure passphrase for your CHECKMATE account.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#9A3838]/10 border border-[#9A3838]/20 flex items-center gap-2 text-xs text-[#9A3838]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {success ? (
            <div className="p-4 rounded-2xl bg-[#6C9277]/10 border border-[#6C9277]/20 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#6C9277] mx-auto" />
              <h3 className="font-serif text-base font-semibold text-[#22221F]">
                Password Updated
              </h3>
              <p className="text-xs text-[#85837B] font-sans">
                Redirecting you to the sign in portal...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    minLength={6}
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
                className="w-full py-3 px-4 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs hover:shadow-sm active:scale-[0.985]"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";
import { createClientSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabaseConfigured) {
      setError(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
      );
      return;
    }

    const supabase = createClientSupabase();
    if (!supabase) {
      setError("Unable to initialize authentication client.");
      return;
    }

    setLoading(true);
    try {
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (authError) {
        throw new Error(authError.message);
      }

      if (authData.user) {
        const { data: profile, error: profError } = await supabase
          .from("admin_profiles")
          .select("id")
          .eq("id", authData.user.id)
          .maybeSingle();

        if (profError) {
          throw new Error(`Profile check error: ${profError.message}`);
        }
        if (!profile) {
          throw new Error(
            `Signed in, but this user (${authData.user.id}) is not registered in admin_profiles.`
          );
        }
      }

      window.location.assign("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F7F8] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFC928] text-[#171717] border border-[#E6B21A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#171717]">
            Namma Auto Mudipu — Driver Admin
          </h1>
          <p className="text-sm text-[#667085]">
            Sign in to manage rides, bookings, fares, and website content.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs space-y-4"
        >
          {!supabaseConfigured && (
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              <strong>Setup Required:</strong> Configure Supabase credentials in{" "}
              <code>.env.local</code> and run the SQL migrations in{" "}
              <code>supabase/migrations/</code> to enable driver authentication.
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-semibold text-[#171717]"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="driver@example.com"
              className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-base sm:text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold text-[#171717]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-12 w-full rounded-lg border border-[#E5E7EB] px-3.5 text-base sm:text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Sign In</span>
          </Button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#171717]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

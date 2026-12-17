"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
          },
        });
        if (authError) throw authError;
        if (!data.session) {
          setNotice("Check your email to confirm your account, then sign in.");
          return;
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authError) throw authError;
      }

      const requested = searchParams.get("next");
      const destination =
        requested && requested.startsWith("/") && !requested.startsWith("//")
          ? requested
          : "/";
      router.replace(destination);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
      if (authError) throw authError;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in failed.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <section className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-low p-7 shadow-xl">
        <div className="mb-7">
          <p className="font-mono text-mono-sm uppercase tracking-widest text-secondary">CodeMind AI</p>
          <h1 className="mt-3 font-heading text-headline-lg">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-body-md text-on-surface-variant">
            {mode === "signup"
              ? "Create a personal workspace for repository analysis and developer memory."
              : "Sign in to access your repositories, reviews, and personal Hindsight memory."}
          </p>
        </div>

        {!configured && (
          <p className="mb-4 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm text-on-surface">
            Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local, then restart Next.js.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-label-md">
            Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-md border border-outline-variant bg-surface px-3 py-3 text-body-md outline-none focus:border-secondary"
            />
          </label>
          <label className="block space-y-1.5 text-label-md">
            Password
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-md border border-outline-variant bg-surface px-3 py-3 text-body-md outline-none focus:border-secondary"
            />
          </label>
          {error && <p role="alert" className="rounded-md border border-error/40 p-3 text-sm text-error">{error}</p>}
          {notice && <p role="status" className="rounded-md border border-secondary/40 p-3 text-sm">{notice}</p>}
          <button
            type="submit"
            disabled={!configured || loading}
            className="w-full rounded-md bg-primary px-4 py-3 text-label-lg text-on-primary disabled:opacity-50"
          >
            {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-outline">
          <span className="h-px flex-1 bg-outline-variant" />
          OR
          <span className="h-px flex-1 bg-outline-variant" />
        </div>
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={!configured || loading}
          className="w-full rounded-md border border-outline-variant px-4 py-3 text-label-lg hover:bg-surface-container disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm text-on-surface-variant">
          {mode === "login" ? (
            <>
              <Link href="/forgot-password" className="hover:text-secondary">Forgot password?</Link>
              <Link href="/signup" className="hover:text-secondary">Create account</Link>
            </>
          ) : (
            <Link href="/login" className="hover:text-secondary">Already have an account? Sign in</Link>
          )}
        </div>
      </section>
    </main>
  );
}

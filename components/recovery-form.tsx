"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function RecoveryForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (authError) throw authError;
      setMessage("If an account exists for this email, a password reset link has been sent.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send reset email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <section className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-low p-7">
        <h1 className="font-heading text-headline-lg">Reset your password</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">Enter your account email to receive a reset link.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block space-y-1.5 text-label-md">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-md border border-outline-variant bg-surface px-3 py-3" />
          </label>
          {error && <p role="alert" className="text-sm text-error">{error}</p>}
          {message && <p role="status" className="text-sm text-secondary">{message}</p>}
          <button disabled={loading} className="w-full rounded-md bg-primary px-4 py-3 text-label-lg text-on-primary disabled:opacity-50">
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
        <Link href="/login" className="mt-5 inline-block text-sm text-secondary">Back to sign in</Link>
      </section>
    </main>
  );
}

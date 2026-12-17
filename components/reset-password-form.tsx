"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.updateUser({ password });
      if (authError) throw authError;
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <section className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-low p-7">
        <h1 className="font-heading text-headline-lg">Choose a new password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block space-y-1.5 text-label-md">
            New password
            <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-outline-variant bg-surface px-3 py-3" />
          </label>
          {error && <p role="alert" className="text-sm text-error">{error}</p>}
          <button disabled={loading} className="w-full rounded-md bg-primary px-4 py-3 text-label-lg text-on-primary disabled:opacity-50">
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}

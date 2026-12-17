
"use client";

import { useState } from "react";
import { GitBranch, Loader2, Link2 } from "lucide-react";

type RepositoryInfo = {
    name: string;
    description: string | null;
    url: string;
    default_branch: string;
    stars: number;
    languages: string[];
    file_count: number;
    files: string[];
    truncated: boolean;
};

export function ConnectRepositoryForm() {
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [repository, setRepository] = useState<RepositoryInfo | null>(null);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");
        setRepository(null);

        try {
            const baseUrl =
                process.env.NEXT_PUBLIC_CODEMIND_API_URL?.replace(/\/$/, "") ??
                "http://localhost:8000";

            const response = await fetch(
                `${baseUrl}/api/v1/repositories/connect`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Could not connect repository.");
            }

            setRepository(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="mb-6 rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-2">
                <GitBranch className="size-5" />
                <h2 className="font-semibold">Connect a GitHub Repository</h2>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                <input
                    type="url"
                    required
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://github.com/owner/repository"
                    className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                    {loading ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Link2 className="size-4" />
                    )}
                    {loading ? "Connecting..." : "Connect"}
                </button>
            </form>

            {error && (
                <p className="mt-3 text-sm text-red-500">{error}</p>
            )}

            {repository && (
                <div className="mt-5 rounded-lg border border-border p-4">
                    <h3 className="font-semibold">{repository.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {repository.description || "No description provided."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                        <span>⭐ {repository.stars} stars</span>
                        <span>📁 {repository.file_count} files</span>
                        <span>Branch: {repository.default_branch}</span>
                    </div>

                    <p className="mt-3 text-sm">
                        Languages: {repository.languages.join(", ") || "Not detected"}
                    </p>

                    <h4 className="mt-4 text-sm font-semibold">Detected files</h4>
                    <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                        {repository.files.map((file) => (
                            <li key={file}>{file}</li>
                        ))}
                    </ul>

                    {repository.truncated && (
                        <p className="mt-2 text-xs text-amber-600">
                            GitHub truncated the file tree. Not all files are shown.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}

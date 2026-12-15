"use client";

import { useMemo, useState } from "react";
import { Box, Search } from "lucide-react";
import type { RepoStatus, Repository } from "@/lib/types";
import { card } from "@/components/ui";

const STATUS: Record<RepoStatus, { label: string; className: string; dot?: string }> = {
  connected: {
    label: "Connected (Mock)",
    className: "bg-success-container text-on-success-container",
    dot: "bg-success",
  },
  indexing: {
    label: "Indexing Memory (Mock)",
    className: "bg-warning-container text-on-warning-container",
    dot: "bg-warning",
  },
  not_connected: {
    label: "Not Connected",
    className: "border border-outline-variant bg-surface-container-high text-on-surface-variant",
  },
};

export function RepositoryTable({ repositories }: { repositories: Repository[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return repositories;
    return repositories.filter(
      (r) => r.name.toLowerCase().includes(q) || r.languages.some((l) => l.toLowerCase().includes(q)),
    );
  }, [query, repositories]);

  return (
    <>
      <section aria-label="Repository filters" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <label htmlFor="repo-search" className="sr-only">
            Filter repositories
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-outline"
            aria-hidden="true"
          />
          <input
            id="repo-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by repository or language..."
            className="w-full rounded-sm border border-outline-variant bg-surface-container-low py-2 pl-9 pr-3 text-body-md placeholder:text-outline focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
        <span className="text-body-sm tabular-nums text-on-surface-variant" aria-live="polite">
          Showing {filtered.length} of {repositories.length} sample repositories
        </span>
      </section>

      <section aria-label="Repositories list" className={`${card} w-full overflow-x-auto`}>
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-outline-variant bg-surface-container">
            <tr className="text-label-md text-on-surface-variant">
              <th scope="col" className="px-4 py-3">Repository Name</th>
              <th scope="col" className="px-4 py-3">Main Programming Languages</th>
              <th scope="col" className="px-4 py-3">Connection Status</th>
              <th scope="col" className="px-4 py-3 text-right">Learned Rules</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {filtered.map((repo) => {
              const status = STATUS[repo.status];
              const inactive = repo.status === "not_connected";
              return (
                <tr key={repo.name} className="transition-colors hover:bg-surface-container">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Box className={`size-5 ${inactive ? "text-outline" : "text-secondary"}`} aria-hidden="true" />
                      <div>
                        <p className="font-mono text-mono-md">{repo.name}</p>
                        <p className="text-body-sm text-outline">{repo.lastActivity}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {repo.languages.map((lang, i) => (
                        <span
                          key={lang}
                          className={`rounded-full border border-outline-variant bg-surface-container-high px-2.5 py-0.5 text-label-sm ${
                            i === 0 ? "text-on-surface" : "text-on-surface-variant"
                          }`}
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-label-sm ${status.className}`}>
                      {status.dot ? <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" /> : null}
                      {status.label}
                    </span>
                  </td>
                  <td className={`px-4 py-4 text-right font-mono text-mono-md tabular-nums ${inactive ? "text-outline" : ""}`}>
                    {repo.learnedRules}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-body-md text-on-surface-variant">
                  No repositories match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </>
  );
}

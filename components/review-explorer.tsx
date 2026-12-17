"use client";

import { useState } from "react";
import { BrainCircuit, Download } from "lucide-react";
import type { Review } from "@/lib/types";
import { InlineCode, PageHeader, SEVERITY_TEXT, SeverityBadge, buttonSecondary, card } from "@/components/ui";

export function ReviewExplorer({ reviews, initialPr }: { reviews: Review[]; initialPr?: number }) {
  const [selectedPr, setSelectedPr] = useState(initialPr);
  const selected = reviews.find((r) => r.number === selectedPr);

  function exportJson() {
    const blob = new Blob([JSON.stringify(reviews, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codemind-reviews.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        title="Code Reviews"
        description="Pull request review queue, severity classification, and inline Hindsight-backed findings."
        actions={
          <button type="button" onClick={exportJson} className={buttonSecondary}>
            <Download className="size-4" aria-hidden="true" />
            Export JSON
          </button>
        }
      />

      <section aria-label="Pull request review list" className={`${card} w-full overflow-x-auto`}>
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-outline-variant bg-surface-container">
            <tr className="text-label-md text-on-surface-variant">
              <th scope="col" className="px-4 py-3">Pull Request Title</th>
              <th scope="col" className="px-4 py-3">Repository</th>
              <th scope="col" className="px-4 py-3">Language</th>
              <th scope="col" className="px-4 py-3">Severity</th>
              <th scope="col" className="px-4 py-3">Review Findings</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {reviews.map((r) => {
              const active = r.number === selectedPr;
              return (
                <tr
                  key={r.number}
                  aria-selected={active}
                  className={`transition-colors ${active ? "bg-surface-container hover:bg-surface-container-high" : "hover:bg-surface-container"}`}
                >
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedPr(r.number)}
                      aria-pressed={active}
                      className="flex flex-col items-start gap-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span className="text-body-md">{r.title}</span>
                      <span className="font-mono text-mono-sm tabular-nums text-outline">
                        Review #{r.number} · @{r.author}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-4 font-mono text-mono-sm text-on-surface-variant">{r.repository}</td>
                  <td className="px-4 py-4 text-body-sm">{r.language}</td>
                  <td className="px-4 py-4">
                    <SeverityBadge severity={r.severity} />
                  </td>
                  <td className="px-4 py-4 text-body-sm text-on-surface-variant">
                    {r.findings.length} {r.findings.length === 1 ? "finding" : "findings"} (
                    <InlineCode text={r.summary} codeClassName="text-secondary" />)
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {selected ? (
        <section aria-label="Selected review findings" aria-live="polite" className={`${card} flex flex-col gap-5 p-6`}>
          <header className="flex flex-col justify-between gap-3 border-b border-outline-variant pb-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-mono-sm text-secondary">PR #{selected.number}</span>
                <h2 className="font-heading text-headline-sm">{selected.title}</h2>
              </div>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                {selected.repository} · {selected.language} · {selected.findings.length}{" "}
                {selected.findings.length === 1 ? "finding" : "findings"} matched against your personal Hindsight memories
              </p>
            </div>
            <div className="self-start sm:self-auto">
              <SeverityBadge severity={selected.severity} suffix="Severity" />
            </div>
          </header>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {selected.findings.map((f) => (
              <article key={f.location} className="flex flex-col gap-2.5 rounded-md border border-outline-variant bg-surface-container p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="break-all font-mono text-mono-sm text-primary">{f.location}</span>
                  <span className={`text-label-sm ${SEVERITY_TEXT[f.severity]}`}>{f.severity}</span>
                </div>
                <p className="text-pretty text-body-md leading-relaxed">
                  <InlineCode text={f.message} codeClassName="text-secondary" />
                </p>
                <div className="flex items-start gap-2 border-t border-outline-variant pt-2">
                  <BrainCircuit className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
                  <span className="text-body-sm text-secondary">{f.rule}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

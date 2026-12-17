"use client";

import { useRef, useState } from "react";
import type { MemorySnapshot, ScopedMemory } from "@/lib/types";
import { InlineCode, card } from "@/components/ui";

const TABS = [
  { id: "conventions", label: "Saved Personal Feedback" },
  { id: "repo-memories", label: "Repository Memories" },
  { id: "language-prefs", label: "Language Preferences" },
  { id: "decisions", label: "Historical Decisions" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function ScopedGrid({ items }: { items: ScopedMemory[] }) {
  if (items.length === 0) {
    return <p className="rounded-md border border-outline-variant p-5 text-body-sm text-on-surface-variant">No memories in this section yet.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {items.map((m) => (
        <article key={m.title} className={`${card} flex flex-col gap-2 p-5`}>
          <span className="font-mono text-mono-sm text-secondary">{m.scope}</span>
          <h2 className="font-heading text-headline-sm">{m.title}</h2>
          <p className="text-pretty text-body-md leading-relaxed text-on-surface-variant">
            <InlineCode text={m.description} />
          </p>
        </article>
      ))}
    </div>
  );
}

export function MemoryTabs({ memory }: { memory: MemorySnapshot }) {
  const [active, setActive] = useState<TabId>("conventions");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setActive(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div
        role="tablist"
        aria-label="Hindsight memory sections"
        className="inline-flex flex-wrap items-center gap-1 self-start rounded-md border border-outline-variant bg-surface-container-low p-1"
      >
        {TABS.map((tab, i) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`cursor-pointer rounded-sm px-3.5 py-1.5 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                selected
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <section role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} tabIndex={0}>
        {active === "conventions" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {memory.conventions.length === 0 ? (
              <p className="rounded-md border border-outline-variant p-5 text-body-sm text-on-surface-variant">No personal feedback has been saved yet. Approve or reject a recommendation after a review.</p>
            ) : memory.conventions.map((c) => (
              <article key={c.id} className={`${card} flex flex-col gap-3 p-5`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-secondary">
                    Rule {c.id} · {c.category}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-label-sm tabular-nums ${
                      c.confidence >= 90
                        ? "bg-success-container text-on-success-container"
                        : "bg-warning-container text-on-warning-container"
                    }`}
                  >
                    {c.confidence > 0 ? `${c.confidence}% confidence` : "Personal Hindsight memory"}
                  </span>
                </div>
                <h2 className="font-heading text-headline-sm">{c.title}</h2>
                <p className="text-pretty text-body-md leading-relaxed text-on-surface-variant">
                  <InlineCode text={c.description} />
                </p>
                <p className="font-mono text-mono-sm text-outline">Saved in your personal memory bank</p>
              </article>
            ))}
          </div>
        ) : null}

        {active === "repo-memories" ? <ScopedGrid items={memory.repositoryMemories} /> : null}
        {active === "language-prefs" ? <ScopedGrid items={memory.languagePreferences} /> : null}

        {active === "decisions" ? (
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline-variant bg-surface-container">
                <tr className="text-label-md text-on-surface-variant">
                  <th scope="col" className="px-4 py-3">PR &amp; Repo</th>
                  <th scope="col" className="px-4 py-3">Decision</th>
                  <th scope="col" className="px-4 py-3">Memory Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {memory.decisions.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-5 text-sm text-on-surface-variant">No historical decisions saved yet.</td></tr>
                ) : memory.decisions.map((d) => (
                  <tr key={d.pr}>
                    <td className="px-4 py-3.5 font-mono text-mono-sm">{d.pr}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-label-sm ${
                          d.decision === "Accepted"
                            ? "bg-success-container text-on-success-container"
                            : "bg-surface-container-high text-on-surface-variant"
                        }`}
                      >
                        {d.decision}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-body-sm text-on-surface-variant">{d.impact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

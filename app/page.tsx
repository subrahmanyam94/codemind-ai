import Link from "next/link";
import { Bug, BrainCircuit, FolderGit2, GitMerge, Play } from "lucide-react";
import { getServerMemoryHighlights, getServerMetrics, getServerReviews } from "@/lib/api-server";
import { InlineCode, PageHeader, SeverityBadge, buttonPrimary, buttonSecondary, card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [metrics, reviews, highlights] = await Promise.all([getServerMetrics(), getServerReviews(), getServerMemoryHighlights()]);

  const kpis = [
    {
      label: "Code Reviews Completed",
      value: metrics.pullRequestsReviewed.toLocaleString("en-US"),
      note: `${metrics.pullRequestsTrend}`,
      noteClass: "text-success",
      icon: GitMerge,
      iconClass: "text-secondary",
    },
    {
      label: "Issues Detected",
      value: metrics.issuesDetected.toLocaleString("en-US"),
      note: `${metrics.criticalIssues} critical`,
      noteClass: "text-warning",
      icon: Bug,
      iconClass: "text-primary",
    },
    {
      label: "Connected Repositories",
      value: String(metrics.connectedRepositories),
      note: `${metrics.languages} languages`,
      noteClass: "text-on-surface-variant",
      icon: FolderGit2,
      iconClass: "text-info",
    },
    {
      label: "Personal Memory Items",
      value: String(metrics.learnedConventions),
      note: "Personal Hindsight Memory",
      noteClass: "text-secondary",
      icon: BrainCircuit,
      iconClass: "text-secondary",
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Multi-language AI code review telemetry and Hindsight persistent memory overview."
        actions={
          <>
            <Link href="/settings" className={buttonSecondary}>
              Integration Status
            </Link>
            <Link href="/reviews" className={buttonPrimary}>
              <Play className="size-4" aria-hidden="true" />
              Inspect Reviews
            </Link>
          </>
        }
      />

      <section aria-label="Key metrics" className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, note, noteClass, icon: Icon, iconClass }) => (
          <article key={label} className={`${card} flex h-full flex-col justify-between gap-3 p-5`}>
            <header className="flex items-center justify-between gap-3">
              <h2 className="text-label-md text-on-surface-variant">{label}</h2>
              <Icon className={`size-5 ${iconClass}`} aria-hidden="true" />
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-heading text-display-lg-mobile tabular-nums lg:text-display-lg">{value}</p>
              <span className={`text-body-sm tabular-nums ${noteClass}`}>{note}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-headline-sm">Recent Code Reviews</h2>
              <p className="text-body-sm text-on-surface-variant">Latest review activity saved to your account</p>
            </div>
            <Link href="/reviews" className="shrink-0 text-label-md text-secondary transition-colors hover:text-primary">
              View all reviews
            </Link>
          </div>

          <div className={`${card} w-full overflow-x-auto`}>
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-outline-variant bg-surface-container">
                <tr className="text-label-md text-on-surface-variant">
                  <th scope="col" className="px-4 py-3">Review</th>
                  <th scope="col" className="px-4 py-3">Repository</th>
                  <th scope="col" className="px-4 py-3">Language</th>
                  <th scope="col" className="px-4 py-3">Severity</th>
                  <th scope="col" className="px-4 py-3 text-right">Findings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {reviews.map((r) => (
                  <tr key={r.number} className="transition-colors hover:bg-surface-container">
                    <td className="px-4 py-3.5">
                      <Link href={`/reviews?pr=${r.number}`} className="flex flex-col gap-0.5 hover:underline">
                        <span className="text-body-md">{r.title}</span>
                        <span className="font-mono text-mono-sm tabular-nums text-outline">
                          Review #{r.number} · {r.reviewedAgo}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant">{r.repository}</td>
                    <td className="px-4 py-3.5 text-body-sm text-on-surface-variant">{r.language}</td>
                    <td className="px-4 py-3.5">
                      <SeverityBadge severity={r.severity} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-mono-md tabular-nums">{r.findings.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:col-span-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-headline-sm">Hindsight Memory</h2>
              <p className="text-body-sm text-on-surface-variant">Recently recalled developer feedback</p>
            </div>
            <Link href="/memory" className="shrink-0 text-label-md text-secondary transition-colors hover:text-primary">
              Explore memory
            </Link>
          </div>

          <div className={`${card} divide-y divide-outline-variant`}>
            {highlights.map((h, index) => (
              <div key={`${h.scope}-${index}`} className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-secondary">{h.scope}</span>
                  <span className="text-label-sm tabular-nums text-on-surface-variant">{h.confidence > 0 ? `${h.confidence}% confidence` : "Personal memory"}</span>
                </div>
                <p className="text-pretty text-body-md leading-relaxed">
                  <InlineCode text={h.text} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

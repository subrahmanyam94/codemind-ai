import type { Metadata } from "next";
import { PageHeader, card } from "@/components/ui";
import { API_CONFIGURED, USING_MOCK_DATA } from "@/lib/config";
import { ConnectionCards } from "@/components/connection-cards";

export const metadata: Metadata = { title: "Settings" };

const ENDPOINTS = [
  { path: "GET /api/v1/metrics", purpose: "Dashboard KPIs" },
  { path: "GET /api/v1/repositories", purpose: "Repo sync status" },
  { path: "GET /api/v1/reviews", purpose: "PR findings feed" },
  { path: "GET /api/v1/memory", purpose: "Hindsight rules" },
];

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="External service configuration. Provider connection controls are placeholders; backend credentials are configured through server environment variables."
      />

      <ConnectionCards />

      <section aria-label="FastAPI backend integration" className={`${card} flex flex-col gap-4 p-6`}>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-headline-sm">FastAPI Backend Contract</h2>
            <p className="text-body-sm text-on-surface-variant">
              Set <code className="font-mono text-mono-sm text-secondary">NEXT_PUBLIC_CODEMIND_API_URL</code> to swap the
              sample API provider for FastAPI endpoints. Dashboard and activity feeds still use demo fixtures.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-info-container px-2.5 py-0.5 text-label-sm text-on-info-container sm:self-auto">
            {USING_MOCK_DATA ? "Mock Provider Active" : API_CONFIGURED ? "FastAPI API Connected" : "API Not Configured"}
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ENDPOINTS.map((e) => (
            <li key={e.path} className="rounded-sm border border-outline-variant bg-surface-container p-3">
              <p className="font-mono text-mono-sm text-secondary">{e.path}</p>
              <p className="mt-1 text-body-sm text-on-surface-variant">{e.purpose}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

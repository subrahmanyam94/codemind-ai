"use client";

import { useState } from "react";
import { BrainCircuit, Code2, Zap } from "lucide-react";
import { buttonPrimary, buttonSecondary, card } from "@/components/ui";

const input =
  "w-full rounded-sm border border-outline-variant bg-surface-container px-3 py-2 font-mono text-mono-sm placeholder:text-outline focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const label = "mb-1 block text-label-sm text-on-surface-variant";

function ConnectionCard({
  icon,
  title,
  subtitle,
  footnote,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  footnote: string;
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className={`${card} flex h-full flex-col justify-between gap-5 p-5`}>
      <div className="flex flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-sm border border-outline-variant bg-surface-container">
              {icon}
            </div>
            <div>
              <h2 className="font-heading text-headline-sm">{title}</h2>
              <p className="text-body-sm text-on-surface-variant">{subtitle}</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full border border-outline-variant bg-surface-container-high px-2.5 py-0.5 text-label-sm text-on-surface-variant">
            Not Connected
          </span>
        </header>
        <div className="flex flex-col gap-3">{children}</div>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
        <span className="text-body-sm text-outline">{footnote}</span>
        {action}
      </footer>
    </article>
  );
}

export function ConnectionCards() {
  const [notice, setNotice] = useState<string | null>(null);
  const backendMissing = (service: string) =>
    setNotice(`${service} requires the FastAPI backend. Configure NEXT_PUBLIC_CODEMIND_API_URL to enable it.`);

  return (
    <section aria-label="External service connections" className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <ConnectionCard
          icon={<Code2 className="size-5" aria-hidden="true" />}
          title="GitHub App"
          subtitle="PR webhooks & diff comments"
          footnote="Requires FastAPI backend"
          action={
            <button type="button" onClick={() => backendMissing("GitHub App")} className={`${buttonPrimary} px-3.5 text-label-md`}>
              Connect GitHub App
            </button>
          }
        >
          <div>
            <label htmlFor="gh-app-id" className={label}>GitHub App ID</label>
            <input id="gh-app-id" type="text" inputMode="numeric" placeholder="e.g. 948201" className={input} />
          </div>
          <div>
            <label htmlFor="gh-webhook" className={label}>Webhook Callback</label>
            <input
              id="gh-webhook"
              type="text"
              readOnly
              value="/api/v1/webhooks/github"
              className={`${input} bg-surface-container-lowest text-on-surface-variant`}
            />
          </div>
        </ConnectionCard>

        <ConnectionCard
          icon={<Zap className="size-5 text-secondary" aria-hidden="true" />}
          title="Groq Inference"
          subtitle="Low-latency LLM code analysis"
          footnote="Stored server-side only"
          action={
            <button type="button" onClick={() => backendMissing("Groq configuration")} className={`${buttonSecondary} px-3.5 text-label-md`}>
              Save Config
            </button>
          }
        >
          <div>
            <label htmlFor="groq-model" className={label}>Inference Model</label>
            <select id="groq-model" className={input} defaultValue="llama-3.3-70b-versatile">
              <option>llama-3.3-70b-versatile</option>
              <option>qwen-2.5-coder-32b</option>
            </select>
          </div>
          <div>
            <label htmlFor="groq-key" className={label}>API Key (Backend Env)</label>
            <input id="groq-key" type="password" autoComplete="off" placeholder="GROQ_API_KEY (not set)" className={input} />
          </div>
        </ConnectionCard>

        <ConnectionCard
          icon={<BrainCircuit className="size-5 text-secondary" aria-hidden="true" />}
          title="Hindsight Cloud"
          subtitle="Persistent convention memory"
          footnote="Mock memory active"
          action={
            <button type="button" onClick={() => backendMissing("Hindsight Cloud")} className={`${buttonSecondary} px-3.5 text-label-md`}>
              Test Connection
            </button>
          }
        >
          <div>
            <label htmlFor="hs-namespace" className={label}>Memory Namespace</label>
            <input id="hs-namespace" type="text" defaultValue="codemind-team-prod" className={input} />
          </div>
          <div>
            <label htmlFor="hs-endpoint" className={label}>Hindsight API URL</label>
            <input id="hs-endpoint" type="url" placeholder="https://api.hindsight.cloud/v1" className={input} />
          </div>
        </ConnectionCard>
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-body-sm text-warning">
        {notice}
      </p>
    </section>
  );
}

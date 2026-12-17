import type { Severity } from "@/lib/types";
import { API_CONFIGURED, USING_MOCK_DATA } from "@/lib/config";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-outline-variant pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-display-lg-mobile text-balance lg:text-headline-lg">
            {title}
          </h1>

          <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-high px-2.5 py-0.5 text-secondary"
          >
            <span
              className={`size-1.5 rounded-full ${USING_MOCK_DATA || !API_CONFIGURED ? "bg-warning" : "bg-success"
                }`}
              aria-hidden="true"
            />

            <span className="text-label-sm">
              {USING_MOCK_DATA
                ? "Sample Data · Mock Preview"
                : API_CONFIGURED ? "API Connected · Personal Data" : "API Not Configured"}
            </span>
          </span>
        </div>

        <p className="text-pretty text-body-md text-on-surface-variant">
          {description}
        </p>
      </div>

      {actions ? (
        <div className="flex shrink-0 items-center gap-3">{actions}</div>
      ) : null}
    </header>
  );
}


const SEVERITY_STYLES: Record<Severity, string> = {
  critical: "bg-error-container text-on-error-container",
  high: "bg-warning-container text-on-warning-container",
  medium: "bg-info-container text-on-info-container",
  low: "bg-success-container text-on-success-container",
  none: "bg-surface-container-high text-on-surface-variant",
};

export const SEVERITY_TEXT: Record<Severity, string> = {
  critical: "text-error",
  high: "text-warning",
  medium: "text-info",
  low: "text-success",
  none: "text-outline",
};

export function SeverityBadge({ severity, suffix }: { severity: Severity; suffix?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm ${SEVERITY_STYLES[severity]}`}
    >
      {severity}
      {suffix ? ` ${suffix}` : null}
    </span>
  );
}

export function InlineCode({ text, codeClassName = "text-primary" }: { text: string; codeClassName?: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className={`font-mono text-mono-sm ${codeClassName}`}>
            {part}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-sm bg-primary-container px-4 py-2 text-label-lg text-on-primary-container transition-colors duration-150 hover:bg-inverse-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-sm border border-outline-variant bg-surface-container px-4 py-2 text-label-lg text-on-surface transition-colors duration-150 hover:border-outline hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const card = "rounded-md border border-outline-variant bg-surface-container-low";

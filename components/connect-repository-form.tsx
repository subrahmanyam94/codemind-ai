"use client";

import { useState } from "react";
import { AlertTriangle, FileCode2, GitBranch, Loader2, Link2, SearchCode } from "lucide-react";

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

type RepositoryFinding = {
    file: string;
    location: string;
    severity: string;
    message: string;
    rule: string;
};

type AnalysisResult = {
    status: string;
    repository: {
        name: string;
        url: string;
        default_branch: string;
        stars: number;
        file_count: number;
        analyzed_file_count: number;
        truncated_tree: boolean;
    };
    model: string;
    memory_used: boolean;
    memory_count: number;
    severity: string;
    finding_count: number;
    findings: RepositoryFinding[];
    limitations: string[];
};

const severityStyles: Record<string, string> = {
    critical: "border-red-500/30 bg-red-500/10 text-red-600",
    high: "border-orange-500/30 bg-orange-500/10 text-orange-600",
    medium: "border-amber-500/30 bg-amber-500/10 text-amber-600",
    low: "border-blue-500/30 bg-blue-500/10 text-blue-600",
    none: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
};

export function ConnectRepositoryForm() {
    const [url, setUrl] = useState("");
    const [githubToken, setGithubToken] = useState("");
    const [creatingPr, setCreatingPr] = useState<string | null>(null);
    const [prMessage, setPrMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState("");
    const [repository, setRepository] = useState<RepositoryInfo | null>(null);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    const baseUrl =
        process.env.NEXT_PUBLIC_CODEMIND_API_URL?.replace(/\/$/, "") ??
        "http://localhost:8000";

    async function handleConnect(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");
        setRepository(null);
        setAnalysis(null);

        try {
            const response = await fetch(`${baseUrl}/api/v1/repositories/connect`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url, github_token: githubToken || null }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || "Could not connect repository.");
            setRepository(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function handleAnalyze() {
        setAnalyzing(true);
        setError("");
        setAnalysis(null);

        try {
            const response = await fetch(`${baseUrl}/api/v1/repositories/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url, max_files: 8, github_token: githubToken || null }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || "Repository analysis failed.");
            setAnalysis(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setAnalyzing(false);
        }
    }

    return (
        <section className="mb-6 rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center gap-2">
                <GitBranch className="size-5" />
                <h2 className="font-semibold">Connect a GitHub Repository</h2>
            </div>

            <div className="mb-3 space-y-1">
                <label htmlFor="github-token" className="text-xs font-medium text-muted-foreground">GitHub token (optional; needed for private repos and creating draft fix PRs)</label>
                <input
                    id="github-token"
                    type="password"
                    autoComplete="off"
                    value={githubToken}
                    onChange={(event) => setGithubToken(event.target.value)}
                    placeholder="Fine-grained token with repository Contents + Pull requests access"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground">Sent only with your request; use HTTPS in deployment. Do not paste tokens on shared devices.</p>
            </div>
            <form onSubmit={handleConnect} className="flex flex-col gap-3 sm:flex-row">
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
                    disabled={loading || analyzing}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                    {loading ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
                    {loading ? "Connecting..." : "Connect"}
                </button>
            </form>

            {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}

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
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={handleAnalyze}
                            disabled={analyzing || loading}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                        >
                            {analyzing ? <Loader2 className="size-4 animate-spin" /> : <SearchCode className="size-4" />}
                            {analyzing ? "Analyzing source files..." : "Analyze repository"}
                        </button>
                        <span className="text-xs text-muted-foreground">
                            Reviews up to 8 supported source files.
                        </span>
                    </div>
                    <h4 className="mt-4 text-sm font-semibold">Detected files (first 200)</h4>
                    <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                        {repository.files.map((file) => <li key={file}>{file}</li>)}
                    </ul>
                    {repository.truncated && (
                        <p className="mt-2 text-xs text-amber-600">
                            GitHub truncated the file tree. Not all files are shown.
                        </p>
                    )}
                </div>
            )}

            {analysis && (
                <div className="mt-5 space-y-4 rounded-lg border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="font-semibold">Repository analysis complete</h3>
                            <p className="text-xs text-muted-foreground">
                                {analysis.repository.name} · {analysis.repository.analyzed_file_count} files analyzed · {analysis.model}
                            </p>
                        </div>
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${severityStyles[analysis.severity] || severityStyles.none}`}>
                            {analysis.severity} severity
                        </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-lg bg-muted/40 p-3">
                            <p className="text-xs text-muted-foreground">Findings</p>
                            <p className="text-2xl font-semibold">{analysis.finding_count}</p>
                        </div>
                        <div className="rounded-lg bg-muted/40 p-3">
                            <p className="text-xs text-muted-foreground">Files reviewed</p>
                            <p className="text-2xl font-semibold">{analysis.repository.analyzed_file_count}</p>
                        </div>
                        <div className="rounded-lg bg-muted/40 p-3">
                            <p className="text-xs text-muted-foreground">Hindsight memories</p>
                            <p className="text-2xl font-semibold">{analysis.memory_count}</p>
                        </div>
                    </div>

                    {analysis.memory_used && (
                        <p className="text-xs text-emerald-600">
                            Hindsight developer feedback was included in this analysis.
                        </p>
                    )}

                    {analysis.findings.length === 0 ? (
                        <p className="rounded-lg border border-border p-4 text-sm">
                            No actionable findings were returned for the analyzed files.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {analysis.findings.map((finding, index) => (
                                <article key={`${finding.file}-${finding.location}-${index}`} className="rounded-lg border border-border p-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold capitalize ${severityStyles[finding.severity] || severityStyles.low}`}>
                                            {finding.severity}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                            <FileCode2 className="size-3" /> {finding.file}
                                        </span>
                                        <span className="text-xs text-muted-foreground">{finding.location}</span>
                                    </div>
                                    <p className="mt-2 text-sm">{finding.message}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">Recommendation: {finding.rule}</p>
                                    <button
                                        type="button"
                                        disabled={!githubToken || creatingPr !== null}
                                        onClick={async () => {
                                            setCreatingPr(`${finding.file}-${index}`);
                                            setPrMessage("");
                                            try {
                                                const response = await fetch(`${baseUrl}/api/v1/repositories/create-fix-pr`, {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        url,
                                                        github_token: githubToken,
                                                        path: finding.file,
                                                        finding: `${finding.severity}: ${finding.message} Recommended: ${finding.rule}`,
                                                    }),
                                                });
                                                const data = await response.json();
                                                if (!response.ok) throw new Error(data.detail || "Could not create draft PR.");
                                                setPrMessage(data.url ? `Draft PR created: ${data.url}` : data.message || "No safe fix was generated.");
                                            } catch (err) {
                                                setPrMessage(err instanceof Error ? err.message : "Draft PR creation failed.");
                                            } finally {
                                                setCreatingPr(null);
                                            }
                                        }}
                                        className="mt-3 rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary disabled:opacity-40"
                                    >
                                        {creatingPr === `${finding.file}-${index}` ? "Preparing draft PR..." : "Generate fix + draft PR"}
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}

                    {prMessage && <p role="status" className="break-all text-xs text-muted-foreground">{prMessage}</p>}
                    <div className="space-y-1 border-t border-border pt-3">
                        <p className="flex items-center gap-2 text-xs font-semibold">
                            <AlertTriangle className="size-3" /> Analysis scope
                        </p>
                        {analysis.limitations.map((item) => (
                            <p key={item} className="text-xs text-muted-foreground">• {item}</p>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

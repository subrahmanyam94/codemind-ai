
"use client";

import { useState } from "react";
import {
    type CodeReviewResponse,
} from "@/lib/api-client";
import {
    submitCodeReview,
    approveConvention,
    rejectRecommendation,
} from "@/lib/api-client";

export default function ReviewCodePage() {
    const [code, setCode] = useState("");
    const [language, setLanguage] = useState("Python");
    const [repository, setRepository] = useState("codemind-ai");
    const [result, setResult] = useState<CodeReviewResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [approvingIndex, setApprovingIndex] = useState<number | null>(null);
    const [approvedFindings, setApprovedFindings] = useState<number[]>([]);
    const [error, setError] = useState("");
    const [rejectedFindings, setRejectedFindings] = useState<number[]>([]);
    async function handleReview() {
        if (!code.trim()) {
            setError("Please enter some code to review.");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);
        setApprovedFindings([]);
        setRejectedFindings([]);
        try {
            const response = await submitCodeReview(code, language, repository);
            setResult(response);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Review failed.");
        } finally {
            setLoading(false);
        }
    }

    async function handleApproveConvention(
        convention: string,
        index: number
    ) {
        setApprovingIndex(index);
        setError("");

        try {
            await approveConvention(convention, language, repository);

            setApprovedFindings((previous) => [...previous, index]);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to approve convention."
            );
        } finally {
            setApprovingIndex(null);
        }
    }

    async function handleRejectRecommendation(
        recommendation: string,
        index: number
    ) {
        try {
            setApprovingIndex(index);

            await rejectRecommendation(
                recommendation,
                language,
                repository
            );

            setRejectedFindings((previous) => [...previous, index]);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to save rejection."
            );
        } finally {
            setApprovingIndex(null);
        }
    }
    return (
        <main className="mx-auto max-w-5xl space-y-6 p-8">
            <div>
                <h1 className="text-3xl font-bold">AI Code Review</h1>
                <p className="mt-2 text-muted-foreground">
                    Submit source code and let CodeMind AI analyze it using Groq.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                    <span className="text-sm font-medium">Programming language</span>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full rounded-md border bg-background p-3"
                    >
                        {["Python", "JavaScript", "TypeScript", "Java", "Go", "C++", "C#", "PHP", "Rust", "SQL"].map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </label>

                <label className="space-y-2">
                    <span className="text-sm font-medium">Repository</span>
                    <input
                        value={repository}
                        onChange={(e) => setRepository(e.target.value)}
                        className="w-full rounded-md border bg-background p-3"
                        placeholder="Repository name"
                    />
                </label>
            </div>

            <label className="block space-y-2">
                <span className="text-sm font-medium">Source code</span>
                <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here..."
                    className="min-h-72 w-full rounded-md border bg-background p-4 font-mono text-sm"
                    spellCheck={false}
                />
            </label>

            <button
                onClick={handleReview}
                disabled={loading || !code.trim()}
                className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? "Analyzing code..." : "Review Code"}
            </button>

            {error && (
                <p className="rounded-md border border-red-500 p-4 text-red-600">
                    {error}
                </p>
            )}

            {result && (
                <section className="space-y-4 rounded-lg border p-6">
                    <div>
                        <h2 className="text-xl font-semibold">Review Results</h2>
                        <p className="mt-2">{result.review.summary}</p>
                        <p className="mt-2 text-sm">
                            Overall severity: <strong>{result.review.severity.toUpperCase()}</strong>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Model: {result.model}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Hindsight memory: {result.memory_used ? "Used" : "Not used"}
                            {" · "}
                            {result.memory_count} memories retrieved
                        </p>
                    </div>

                    <h3 className="font-semibold">
                        Findings ({result.review.findings.length})
                    </h3>

                    {result.review.findings.length === 0 ? (
                        <p>No actionable issues were identified.</p>
                    ) : (
                        result.review.findings.map((finding, index) => (
                            <article key={index} className="space-y-2 rounded-md border p-4">
                                <div className="flex flex-wrap justify-between gap-2">
                                    <strong>{finding.location}</strong>
                                    <span className="text-sm font-semibold">
                                        {finding.severity.toUpperCase()}
                                    </span>
                                </div>
                                <p>{finding.message}</p>
                                <p className="text-sm text-muted-foreground">
                                    Recommendation: {finding.rule}
                                </p>
                                <button
                                    onClick={() => handleApproveConvention(finding.rule, index)}
                                    disabled={
                                        approvingIndex === index ||
                                        approvedFindings.includes(index)
                                    }
                                    className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
                                >
                                    {approvedFindings.includes(index)
                                        ? "Convention Approved"
                                        : approvingIndex === index
                                            ? "Saving..."
                                            : "Approve as Team Convention"}
                                </button>
                                <button

                                    onClick={() =>
                                        handleRejectRecommendation(finding.rule, index)
                                    }
                                    disabled={
                                        approvingIndex === index ||
                                        approvedFindings.includes(index) ||
                                        rejectedFindings.includes(index)
                                    }

                                    className="ml-2 rounded-md border border-red-500 px-4 py-2 text-sm disabled:opacity-50"
                                >
                                    {rejectedFindings.includes(index) ? "Rejected" : "Reject"}
                                </button>
                            </article>
                        ))
                    )}
                </section>
            )}
        </main>
    );
}

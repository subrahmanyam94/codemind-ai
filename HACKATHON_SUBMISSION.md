# CodeMind AI — Hackathon Submission

## Project summary

**CodeMind AI** is an AI code-review agent that analyzes selected files from a GitHub repository and uses Hindsight persistent memory to adapt reviews based on developer-approved conventions and rejected recommendations.

## Problem

Generic code review tools can repeat suggestions a developer has already rejected and may not consistently apply a team's coding preferences. Reviewing a repository also requires navigating files and interpreting findings in context.

## Solution

CodeMind AI connects a public GitHub repository, selects a bounded set of supported source files, and reviews them with Groq. Before reviewing each language group, it recalls relevant developer feedback from Hindsight. Developers can approve a convention or reject a recommendation; the backend retains that feedback for later recall.

## Core workflow

1. Enter a GitHub repository URL in the Repositories page.
2. Inspect repository metadata and detected file paths.
3. Start repository analysis.
4. Review findings with severity, file path, location, explanation, and recommendation.
5. Approve or reject recommendations in the existing feedback workflow to update persistent Hindsight memory.
6. Run a later review to demonstrate memory-informed behavior.

## Technology

- Next.js, React, TypeScript and Tailwind CSS
- Python and FastAPI
- Groq API for LLM-based structured code review
- Hindsight for persistent memory recall and retention
- GitHub REST API for repository metadata, trees, source blobs and draft pull requests

## What makes it adaptive

Hindsight is used as persistent feedback memory, not just as a one-time prompt. The application retains developer-approved conventions and rejected recommendations, recalls relevant feedback during later reviews, and provides that context to the review model. The prompt distinguishes positive and negative feedback and explicitly protects genuine bug/security findings from being suppressed by a rejection.

## Demonstrable capabilities

- Public and token-authorized private GitHub repository metadata and source-file retrieval.
- Bounded multi-file review with file-level findings.
- Severity aggregation and visible analysis limitations.
- Hindsight recall during reviews.
- Retention of approved conventions and rejected recommendations.
- Existing single-snippet review workflow.

## Scope and honest limitations

This is a working prototype, not a production security scanner. Repository analysis currently reviews at most 12 selected files (8 by default), truncates each file to 20,000 characters, and supplies bounded neighboring-file context. This is not whole-program static data-flow analysis. Private repository access requires a user-supplied GitHub fine-grained token per request. AI-generated fixes can be submitted as draft PRs, but require human review and testing. Tenant-isolated memory and production authentication are not implemented.

The dashboard contains demonstration metrics and sample activity. Those fixtures must not be presented as live GitHub or Hindsight statistics.

## Demo links

- Source repository: https://github.com/subrahmanyam94/codemind-ai
- Implementation pull request: https://github.com/subrahmanyam94/codemind-ai/pull/2

Add the final deployed application URL and demo-video URL here after deployment and recording. Do not submit localhost URLs as public demo links.

## Demo evidence checklist

- [ ] Public deployment URL tested from an incognito browser.
- [ ] Backend health endpoint reachable in deployed environment.
- [ ] Repository analysis completed against a public test repository.
- [ ] Hindsight memory recall and retention demonstrated with non-sensitive example feedback.
- [ ] Demo video recorded and uploaded.
- [ ] README and submission form contain the final public URLs.
- [ ] Each team member's required social/content deliverable completed, if applicable.

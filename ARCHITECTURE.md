# CodeMind AI — Architecture

## Product overview

CodeMind AI is a repository-aware code review prototype. It retrieves a bounded set of source files from a public GitHub repository, asks Groq to review each selected file, and uses Hindsight to recall developer feedback that can influence future reviews.

## Components

- **Next.js frontend** — repository URL entry, repository metadata, analysis trigger, findings and limitations.
- **FastAPI backend** — validates requests, retrieves GitHub repository data, orchestrates analysis and exposes review/memory endpoints.
- **GitHub REST API** — public repository metadata, recursive Git tree and source blobs.
- **Groq** — structured code-review output.
- **Hindsight** — persistent developer feedback recall and retention.

## Request flow

```mermaid
flowchart TD
    A[Developer enters public GitHub URL] --> B[Next.js Repositories page]
    B --> C[FastAPI repository analysis endpoint]
    C --> D[GitHub REST API: metadata and tree]
    D --> E[Filter and select supported source files]
    E --> F[Recall relevant Hindsight feedback by language]
    F --> G[Groq reviews each selected file]
    G --> H[Aggregate findings and severity]
    H --> I[Frontend displays report and scope]
    J[Developer approves convention or rejects suggestion] --> K[FastAPI memory endpoint]
    K --> L[Hindsight persistent bank]
    L --> F
```

## Repository selection and limits

The current implementation:
- Accepts public GitHub repository URLs only.
- Selects up to 8 files by default; API requests may specify 1–12.
- Supports selected programming-language and configuration extensions.
- Excludes common dependency/build directories and files over 200 KB.
- Sends up to 20,000 characters per selected file to the model.
- Prefers paths under `src/`, `app/`, `backend/`, and `api/`.
- Reviews files independently, not as a whole-program call graph.

The GitHub tree can be truncated by GitHub for very large repositories. The response exposes that condition. The current analyzer does not recursively fetch every repository file or guarantee full coverage.

## Hindsight memory design

The backend uses one Hindsight bank named `codemind-ai-approved-conventions`.

- Approved conventions are retained as positive developer feedback.
- Rejected recommendations are retained as negative feedback.
- Before a review, relevant memories are recalled using a query containing repository and language context.
- The review prompt instructs the model to apply relevant approved conventions, avoid repeating relevant rejected suggestions, and never suppress genuine bugs or security issues solely because a recommendation was rejected.

The current implementation uses a shared bank and query-based relevance; it does not yet enforce separate per-organization or per-repository memory access controls. Do not put secrets or sensitive source code in this shared prototype memory bank.

## API surface

- `GET /health` — basic backend liveness.
- `POST /api/v1/repositories/connect` — public repository metadata and first 200 paths.
- `POST /api/v1/repositories/analyze` — bounded repository analysis.
- `POST /api/v1/review-code` — single-snippet review.
- `POST /api/v1/memory/approve` — retain approved convention.
- `POST /api/v1/memory/reject` — retain rejected recommendation.

Dashboard metrics, sample repositories, and sample review records are demonstration fixtures, not live activity.

## Current non-goals

Private-repository OAuth, cross-file data-flow analysis, automated code edits, pull-request creation, scheduled scans, multi-tenant memory isolation, and production authentication are not implemented.

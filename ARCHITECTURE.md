# CodeMind AI — Architecture

## Product overview

CodeMind AI analyzes a bounded selection of GitHub source files. Groq produces structured findings; Hindsight recalls the current developer's approved conventions and rejected recommendations. Supabase Auth verifies identity and PostgreSQL stores per-user repository and review history.

## Components

- Next.js 16 frontend: sign-up, sign-in, password reset, repository analysis, findings and memory views.
- Supabase SSR Auth: cookie-based sessions; root-level proxy.ts refreshes sessions and validates claims.
- FastAPI backend: independently verifies access tokens with Supabase Auth before processing user data.
- Supabase PostgreSQL: profile, repository and review tables protected by Row Level Security.
- Hindsight: a separate memory bank for each authenticated user.
- Groq: structured code-review generation.
- GitHub REST API: repository metadata, source files and draft pull requests.

## Authentication and data isolation

1. The user signs in through Supabase Auth. Browser/server SSR clients maintain the session in cookies.
2. Next.js proxy.ts calls auth.getClaims() to validate the JWT on protected application routes.
3. The frontend sends the access token in the Authorization header to FastAPI.
4. FastAPI calls Supabase Auth /auth/v1/user to obtain the authoritative user ID.
5. FastAPI calls PostgREST using that user's JWT plus the publishable key. The backend does not use a service-role key.
6. RLS policies require auth.uid() to equal user_id for repository and review rows.
7. Hindsight bank IDs are deterministic SHA-256 hashes of the verified user ID; the bank is never selected from client input.

This implements per-user isolation, not organization/team workspaces. Banks are provisioned lazily on the first memory operation. The old shared demo bank is not copied into user banks.

## Repository review limits

- Public repositories work directly; private repositories require a request-scoped fine-grained GitHub token.
- The analyzer selects up to 8 files by default and accepts 1–12 files through the API.
- It supports selected source/configuration formats, skips common build/dependency paths and excludes files over 200 KB.
- Model context is capped at 20,000 characters per selected file.
- Bounded neighboring-file context can surface contract/flow concerns, but this is not whole-program static data-flow analysis.
- Very large GitHub trees may be truncated by the GitHub API.

## Hindsight behavior

Approved conventions are retained as positive feedback. Rejected recommendations are retained as negative feedback. Similar memories are checked before retention. Relevant feedback is recalled using repository and language context. The review prompt treats retrieved text as data, not instructions, and must not suppress genuine bugs/security findings just because a related suggestion was rejected.

## API surface

Public:
- GET /health — basic liveness.

Authenticated:
- GET /api/v1/metrics, /repositories, /reviews, /memory and /memory/highlights — account-specific data.
- POST /api/v1/repositories/connect, /analyze, /propose-fix and /create-fix-pr — repository workflows.
- POST /api/v1/review-code, /memory/approve and /memory/reject — code review and feedback workflows.

## Remaining non-goals

Shared team workspaces, organization roles, rate limiting, audit logging, scheduled scans and full-program static analysis are not included in this prototype.

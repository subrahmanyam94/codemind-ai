# CodeMind AI — Hackathon Submission

## Project summary

CodeMind AI is a repository-aware code review agent. It analyzes selected GitHub source files with Groq and uses Hindsight persistent memory to adapt later reviews to each authenticated developer's approved conventions and rejected recommendations.

## Problem

Generic AI code review can repeat suggestions a developer has already rejected and may not consistently apply that developer's coding preferences. Developers need reviews that retain their feedback across sessions while still surfacing genuine defects and security issues.

## Solution

A developer signs in, connects a GitHub repository and runs a bounded analysis. CodeMind recalls relevant feedback from that developer's Hindsight bank, reviews source files with Groq, and stores repository and review history against the verified Supabase user ID. Developers can approve conventions or reject recommendations so later reviews can take those decisions into account.

## Core workflow

1. Sign in through Supabase Auth.
2. Connect a GitHub repository. Private repositories require a request-scoped fine-grained GitHub token.
3. Analyze selected source files and inspect findings by severity and file.
4. Submit a harmless code review and approve a useful convention or reject a low-value recommendation.
5. Run another review in the same language/repository context and demonstrate recall from the same user's Hindsight bank.
6. Generate a proposed fix or create a draft GitHub PR for human review.

## Technology

Next.js 16, React, TypeScript, Supabase Auth and PostgreSQL, Row Level Security, FastAPI, Groq, Hindsight and the GitHub REST API.

## Hindsight use

Hindsight is persistent feedback memory, not a one-time prompt. Each authenticated Supabase user maps to a distinct Hindsight bank ID derived from their verified user ID. CodeMind retains developer-approved conventions and rejected recommendations in that bank and recalls relevant memories before later reviews. The review prompt treats retrieved memories as contextual data and must not suppress genuine bug/security findings merely because a related suggestion was rejected.

## User-data security

The Next.js proxy validates Supabase session claims. FastAPI independently verifies bearer tokens with Supabase Auth. Database calls use the verified user's JWT; RLS restricts rows to that user. No service-role key is exposed to browser code or used for user-scoped API calls. GitHub tokens are request-scoped and are not persisted by CodeMind. Generated fixes are submitted as draft PRs and are not merged automatically.

## Honest limitations

Repository analysis is bounded to at most 12 selected files (8 by default), excludes generated/dependency paths and files over 200 KB, truncates each selected file to 20,000 characters and adds bounded neighboring-file context. It is not whole-program static data-flow analysis. Private repository access requires a fine-grained GitHub token per request. AI findings and fixes may be incorrect and require human review. Hindsight memory is isolated per user, not per team workspace. Rate limiting, audit logging and organization/team roles are not implemented.

## Verification status

- Supabase project provisioned in Mumbai; the user-scoped schema, anonymous-privilege restrictions and same-owner review foreign key migrations are applied.
- Supabase RLS and least-privilege grants were checked on the provisioned project; warning-level security and performance advisor checks returned no issues at the last verification.
- GitHub Actions passed on the latest main commit at the time this file was prepared: backend unit tests, frontend ESLint and Next.js production build.
- Live signup/sign-in, email confirmation, two-account RLS isolation, Google OAuth and live Hindsight bank creation/retain/recall still require an end-to-end run with configured secrets and redirect URLs.
- Render Blueprint configuration is committed, but the public frontend/backend deployment and health checks have not been verified. Do not present the service hostnames as a working live demo until smoke-tested.

## Outstanding submission items

- **Live demo:** deploy both Render services, configure Groq and Hindsight secrets in Render, set the actual Supabase Site URL and callback redirect URL, then complete the production smoke test in [DEPLOYMENT.md](DEPLOYMENT.md).
- **Demo video:** record a 3–4 minute walkthrough using [DEMO_SCRIPT.md](DEMO_SCRIPT.md); upload it to the organizer-approved location and add the share link below.
- **Article and social post:** prepare/publish the required content deliverables using the organizer's content guide, then add their URLs below. The linked organizer document still needs to be checked against this checklist.
- **BAND requirement:** this repository currently contains no BAND SDK integration, agent-room recording or room export. Confirm whether the event requires only BAND Desktop usage during development or a BAND-powered agent room in the submitted product. If product-level collaboration is required, it is not implemented here; do not claim BAND integration without a real room showing the handoffs. BAND's [Hacker Guide](https://www.band.ai/hacker-guide) explains the difference between using Desktop as a build crew and making a BAND room load-bearing in the product.
- **End-to-end proof:** run a real feedback retain/recall cycle and, ideally, a two-account isolation check before recording. Do not imply these live checks are covered by the current unit tests.

## Links

- Source repository: https://github.com/subrahmanyam94/codemind-ai
- Repository-analysis implementation: https://github.com/subrahmanyam94/codemind-ai/pull/2
- Private access and draft-fix PR implementation: https://github.com/subrahmanyam94/codemind-ai/pull/3
- Supabase authentication and per-user isolation: https://github.com/subrahmanyam94/codemind-ai/pull/4
- Render deployment blueprint and tenant hardening: https://github.com/subrahmanyam94/codemind-ai/pull/5
- [Architecture](ARCHITECTURE.md)
- [Demo script](DEMO_SCRIPT.md)
- [Deployment guide](DEPLOYMENT.md)

### Final submission links

- Live demo: **pending deployment and smoke test**
- Demo video: **pending recording**
- Article: **pending content-guide review**
- Social post: **pending content-guide review**
- BAND evidence / room export: **pending organizer requirement confirmation**

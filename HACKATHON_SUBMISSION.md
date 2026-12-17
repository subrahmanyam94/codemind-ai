# CodeMind AI — Hackathon Submission

## Project summary

CodeMind AI is a repository-aware code review agent. It analyzes selected GitHub source files with Groq and uses Hindsight persistent memory to adapt later reviews to each authenticated developer's approved conventions and rejected recommendations.

## Problem

Generic code review tools can repeat suggestions a developer has already rejected and may not consistently apply coding preferences. Repository reviews also require understanding relationships and contracts across files.

## Solution

A developer signs in, connects a GitHub repository and runs a bounded analysis. CodeMind recalls feedback from that user's Hindsight bank, reviews files with Groq, and stores repository and review history against the verified Supabase user ID. Developers can approve conventions or reject recommendations so later reviews adapt.

## Core workflow

1. Sign in through Supabase Auth.
2. Connect a GitHub repository (private repositories require a request-scoped fine-grained token).
3. Analyze selected source files and inspect findings by severity and file.
4. Approve or reject a recommendation.
5. Run another review to demonstrate that the same user's Hindsight feedback is recalled.
6. Generate a proposed fix or create a draft PR for human review.

## Technology

Next.js 16, React, TypeScript, Supabase Auth and PostgreSQL, Row Level Security, FastAPI, Groq, Hindsight and the GitHub REST API.

## Hindsight use

Hindsight is persistent feedback memory, not a one-time prompt. Each authenticated Supabase user maps to a distinct Hindsight bank ID derived from their verified user ID. CodeMind retains developer-approved conventions and rejected recommendations in that bank and recalls relevant memories before later reviews. The review prompt distinguishes positive and negative feedback and does not suppress genuine bug/security findings merely because related feedback was rejected.

## User-data security

The Next.js proxy validates Supabase session claims. FastAPI independently verifies bearer tokens with Supabase Auth. Database calls use the verified user's JWT; RLS restricts rows to that user. No service-role key is exposed to browser code or used for user-scoped API calls.

## Honest limitations

Repository analysis is bounded to at most 12 selected files (8 by default), truncates files to 20,000 characters and adds bounded neighboring-file context. It is not whole-program static data-flow analysis. Private repository access requires a fine-grained GitHub token per request. AI fixes remain draft PRs and require human review. Memory is isolated per user, not per team workspace.

The Supabase project has been provisioned in Mumbai. Both the user-scoped schema and least-privilege grants migrations are applied. Backend unit tests, frontend ESLint and the Next.js production build pass in CI. Live signup/sign-in, two-account RLS isolation, OAuth, and Hindsight bank creation still need an end-to-end test with configured runtime secrets and redirect URLs. Public deployment and the demo video are not yet complete.

## Links

- Source: https://github.com/subrahmanyam94/codemind-ai
- Implementation pull request: pending
- Live demo: pending
- Demo video: pending

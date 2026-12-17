# Deployment Guide

## 1. Supabase

Supabase project: [codemind-ai](https://supabase.com/dashboard/project/jikbulqhrzefpeoocldi), region Mumbai (ap-south-1), project ref `jikbulqhrzefpeoocldi`. Both schema migrations are already applied:
- `20261217000000_user_scoped_data.sql` creates user-owned profile, repository and review tables and enables RLS.
- `20261217010000_restrict_anonymous_table_access.sql` removes app-table and identity-sequence privileges from anon/public and restricts authenticated table privileges to CRUD.

The project URL is `https://jikbulqhrzefpeoocldi.supabase.co`. Its publishable key is `sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z`; this key is intended for browser apps and relies on RLS. It is not a secret key.

In Supabase Authentication settings:
- Set Site URL to the frontend's production origin.
- Add redirect URLs for http://localhost:3000/auth/callback and https://YOUR-FRONTEND-DOMAIN/auth/callback.
- Enable email/password authentication.
- Google is optional: enable the Google provider and configure the OAuth client ID and secret in Supabase.

Copy the project URL and publishable key. Do not use a service-role or secret key in browser code.

## 2. Backend

Use a Python host such as Render:
- Repository: subrahmanyam94/codemind-ai
- Root directory: backend
- Runtime: Python 3.12
- Build: pip install -r requirements.txt
- Start: uvicorn app.main:app --host 0.0.0.0 --port $PORT

Set backend secrets/environment values in the hosting dashboard:

| Variable | Value |
|---|---|
| GROQ_API_KEY | Secret Groq API key |
| GROQ_MODEL | openai/gpt-oss-120b (optional) |
| HINDSIGHT_API_KEY | Secret Hindsight API key |
| HINDSIGHT_BASE_URL | https://api.hindsight.vectorize.io |
| SUPABASE_URL | https://jikbulqhrzefpeoocldi.supabase.co |
| SUPABASE_PUBLISHABLE_KEY | sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z |
| CORS_ORIGINS | Exact frontend origin |

FastAPI validates tokens with Supabase Auth and calls PostgREST using the user's JWT. Do not configure a service-role key for this integration. GitHub tokens are request-scoped and are not stored by CodeMind.

Verify https://YOUR-BACKEND-DOMAIN/health returns {"status":"ok"}.

## 3. Frontend

Import the repository into Vercel with Next.js and repository root.

Environment variables:

| Variable | Value |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | https://jikbulqhrzefpeoocldi.supabase.co |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z |
| NEXT_PUBLIC_CODEMIND_API_URL | Public backend origin |
| NEXT_PUBLIC_USE_MOCK_DATA | false |

Install command: pnpm install --no-frozen-lockfile
Build command: pnpm build

Add the production frontend origin to backend CORS_ORIGINS and redeploy the backend after changing it.

## 4. Smoke test

1. Confirm unauthenticated page access redirects to sign-in.
2. Create two accounts and verify they cannot see each other's repositories or reviews.
3. Connect a small public repo and run an analysis.
4. Refresh and sign in again; confirm the result remains in that account's history.
5. Approve a harmless convention in account A and confirm account B does not recall it.
6. Test sign-out, email confirmation and password reset. Test Google only after provider configuration.
7. Test private repository access and draft PR creation with a restricted fine-grained token.

Rate limiting, audit logging, organization/team workspaces and a full production security review are not included in this prototype.

# Deployment Guide

## 1. Supabase

Supabase project: [codemind-ai](https://supabase.com/dashboard/project/jikbulqhrzefpeoocldi), region Mumbai (ap-south-1), project ref `jikbulqhrzefpeoocldi`. All three schema migrations are already applied:
- `20261217000000_user_scoped_data.sql` creates user-owned profile, repository and review tables and enables RLS.
- `20261217010000_restrict_anonymous_table_access.sql` removes app-table and identity-sequence privileges from anon/public and restricts authenticated table privileges to CRUD.
- `20261217020000_enforce_repository_review_owner.sql` enforces same-user ownership between a repository and its related reviews.

The project URL is `https://jikbulqhrzefpeoocldi.supabase.co`. Its publishable key is `sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z`; this key is intended for browser apps and relies on RLS. It is not a secret key.

After the frontend deploys, configure Supabase Authentication > URL Configuration:
- Site URL: `https://codemind-ai-web-subrahmanyam94.onrender.com`.
- Redirect URLs: `http://localhost:3000/auth/callback` and `https://codemind-ai-web-subrahmanyam94.onrender.com/auth/callback`.
- Enable email/password authentication.
- Google is optional: enable the Google provider and configure its OAuth client ID and secret in Supabase.

Never use a service-role or secret key in browser code.

## 2. Deploy both services with Render

The repository contains `render.yaml`, a Render Blueprint that defines:
- `codemind-ai-api-subrahmanyam94`: FastAPI backend (Python 3.12) in Singapore.
- `codemind-ai-web-subrahmanyam94`: Next.js frontend (Node.js 22) in Singapore.
- Both services use Render's Free web-service plan and deploy from `main` after GitHub checks pass.

Deployment steps:
1. Open the [Render dashboard](https://dashboard.render.com/blueprints).
2. Select **New Blueprint Instance** and connect `subrahmanyam94/codemind-ai`.
3. Select the `main` branch and the repository's `render.yaml`.
4. When Render prompts for secret values, enter your **Groq API key** and **Hindsight API key** directly into Render. Do not put them in GitHub, this chat, or a frontend environment variable.
5. Let the Blueprint create both services. The public hostnames are based on the service names declared in `render.yaml`.
6. Check that the web service's `NEXT_PUBLIC_CODEMIND_API_URL` matches the API service's actual public URL and the API service's `CORS_ORIGINS` matches the web service's actual public URL. If Render assigned a different hostname, correct these two environment values in the Render Dashboard and redeploy the affected services.

Backend secrets and configuration in the Blueprint:

| Variable | Source |
|---|---|
| `GROQ_API_KEY` | Secret prompt in Render |
| `GROQ_MODEL` | `openai/gpt-oss-120b` |
| `HINDSIGHT_API_KEY` | Secret prompt in Render |
| `HINDSIGHT_BASE_URL` | `https://api.hindsight.ai` |
| `SUPABASE_URL` | `https://jikbulqhrzefpeoocldi.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `CORS_ORIGINS` | Frontend origin |

Frontend configuration is included in `render.yaml`: Supabase URL/key, backend API URL and mock mode disabled.

Verify the API's `https://YOUR-BACKEND-DOMAIN/health` returns `{"status":"ok"}`. Open `https://YOUR-FRONTEND-DOMAIN/login` to test the UI.

## 3. Production smoke test

1. Confirm unauthenticated page access redirects to sign-in.
2. Create two accounts and verify they cannot see each other's repositories or reviews.
3. Connect a small public repo and run an analysis.
4. Refresh and sign in again; confirm the result remains in that account's history.
5. Approve a harmless convention in account A and confirm account B does not recall it.
6. Test sign-out, email confirmation and password reset. Test Google only after provider configuration.
7. Test private repository access and draft PR creation with a restricted fine-grained token.
8. Confirm Render logs show no missing Groq, Hindsight or Supabase settings and that secrets never appear in logs.

## 4. Operational notes

Render Free web services may spin down when idle, so the first request after inactivity can be slow. For a time-critical public demo, warm the app before presenting it. Rate limiting, audit logging, organization/team workspaces and a full production security review remain outside this prototype's scope.

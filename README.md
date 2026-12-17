# CodeMind AI

![Backend and frontend checks](https://github.com/subrahmanyam94/codemind-ai/actions/workflows/backend-tests.yml/badge.svg?branch=main)

CodeMind AI is a repository-aware code review agent. It uses Groq for analysis and Hindsight to remember each developer's approved conventions and rejected recommendations. Supabase Auth, PostgreSQL and Row Level Security keep account data separated.

## Submission and demo materials

- [Submission readiness checklist](HACKATHON_SUBMISSION.md)
- [Technical article draft](article.md)
- [Article title ideas](ARTICLE_TITLE_IDEAS.md)
- [LinkedIn post draft](linkedin-post.md)
- [LinkedIn comment templates](LINKEDIN_COMMENTS.md)
- [Reddit link-post draft](REDDIT_POST.md)
- [Video script and recording checklist](VIDEO_SCRIPT.md)
- [YouTube thumbnail prompt](YOUTUBE_THUMBNAIL_PROMPT.md)
- [Architecture and data-flow notes](ARCHITECTURE.md)
- [Deployment guide](DEPLOYMENT.md)

## Core workflow

1. Sign up or sign in.
2. Connect a GitHub repository. Private repositories require a fine-grained token for that request.
3. Analyze a bounded selection of source files and inspect findings by file and severity.
4. Approve a convention or reject a recommendation; the feedback is retained in the signed-in user's Hindsight bank.
5. Later reviews recall only that user's memories.
6. Generate a proposed fix or create a draft GitHub PR for human review. CodeMind never merges automatically.

The analyzer reviews up to 8 files by default (API accepts 1–12), skips generated/dependency paths and files larger than 200 KB, and sends at most 20,000 characters from each selected file to the model. Neighboring-file context is bounded; this is not whole-program static data-flow analysis.

## Authentication and data isolation

- Supabase Auth provides email/password, confirmation, password reset, and optional Google OAuth.
- Next.js 16 uses the Supabase SSR proxy to refresh and validate sessions on protected routes.
- FastAPI independently verifies incoming access tokens with Supabase Auth.
- PostgREST requests use the verified user's JWT and the publishable key. The backend does not use a service-role key.
- Row Level Security restricts profiles, repositories and reviews to auth.uid().
- Hindsight bank IDs are derived from authenticated user IDs, so feedback is isolated per user (not per shared team workspace).

The previous shared demo Hindsight bank is not migrated into individual user banks.

## Supabase setup

The connected project is [codemind-ai in Mumbai](https://supabase.com/dashboard/project/jikbulqhrzefpeoocldi) (project ref: `jikbulqhrzefpeoocldi`). Its initial schema migration has been applied. The publishable key is included in the example environment files; it is designed for browser use and is protected by RLS.

Configure Supabase Authentication > URL Configuration:
- Site URL: `http://localhost:3000` during local development (replace with the deployed frontend origin in production).
- Redirect URLs: `http://localhost:3000/auth/callback` and `https://YOUR-FRONTEND-DOMAIN/auth/callback`.
- Email/password sign-in is used by the app. Google sign-in requires enabling the Google provider and supplying its OAuth credentials in Supabase.

The schema migrations are:
- `supabase/migrations/20261217000000_user_scoped_data.sql` — user-owned tables and RLS policies.
- `supabase/migrations/20261217010000_restrict_anonymous_table_access.sql` — removes app-table access from anon/public and limits authenticated SQL privileges to CRUD.
- `supabase/migrations/20261217020000_enforce_repository_review_owner.sql` — enforces that a review can reference only a repository owned by the same user.

All three migrations have been applied to the connected project.

## Local development

Frontend .env.local:

```env
NEXT_PUBLIC_SUPABASE_URL=https://jikbulqhrzefpeoocldi.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z
NEXT_PUBLIC_CODEMIND_API_URL=http://localhost:8000
NEXT_PUBLIC_USE_MOCK_DATA=false
```

From the repository root:

```powershell
pnpm install --no-frozen-lockfile
pnpm dev
```

Backend backend/.env:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BASE_URL=https://api.hindsight.ai
SUPABASE_URL=https://jikbulqhrzefpeoocldi.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_ita0i32yEgzjR38HLnq2-A_VM6Qbz4Z
CORS_ORIGINS=http://localhost:3000
```

From backend:

```powershell
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Health check: http://127.0.0.1:8000/health. Tests: `python -m unittest discover -s tests -v` (from backend), then `pnpm lint` and `pnpm build` (from root).

To run the optional live Hindsight smoke test, set `CODEMIND_TEST_USER_ID` to your own Supabase Auth user UUID in `backend/.env`, configure the Hindsight API key, then run `python test_hindsight.py` from `backend`. This writes a test memory to that user's Hindsight bank.

Set NEXT_PUBLIC_USE_MOCK_DATA=true only when deliberately previewing sample UI. Never present sample figures as live GitHub activity or Hindsight memories. Never commit .env files, tokens or credentials.

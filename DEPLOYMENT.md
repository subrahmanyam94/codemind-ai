# Deployment Guide

This guide describes a deployment path for the Next.js frontend and FastAPI backend. A public deployment is not created by this repository alone; you must connect the repository to your hosting accounts and configure secrets there.

## 1. Deploy the backend

A Python web host such as Render can run the FastAPI service.

- Repository: `subrahmanyam94/codemind-ai`
- Root directory: `backend`
- Runtime: Python 3.12
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

Set these environment variables in the backend host:

| Variable | Value |
|---|---|
| `GROQ_API_KEY` | Secret Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` (optional; this is the code default) |
| `HINDSIGHT_API_KEY` | Secret Hindsight API key |
| `HINDSIGHT_BASE_URL` | `https://api.hindsight.vectorize.io` |
| `CORS_ORIGINS` | Exact public frontend origin, e.g. `https://your-app.vercel.app` |

Private repository access is supplied per request using a GitHub fine-grained token with access only to the selected repository. Enable HTTPS at the hosting provider. Do not place GitHub tokens in frontend environment variables or source code.

After deployment, verify `https://YOUR-BACKEND-DOMAIN/health` returns JSON with `status: ok`.

## 2. Deploy the frontend

Import the same GitHub repository into Vercel.

- Framework preset: Next.js
- Root directory: repository root
- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm build`

Set the frontend environment variable:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_CODEMIND_API_URL` | Public backend origin, e.g. `https://your-api.onrender.com` |

Redeploy after changing environment variables. Add the resulting Vercel origin to the backend's `CORS_ORIGINS`, then redeploy the backend.

## 3. Production smoke test

1. Open the frontend in a private/incognito browser window.
2. Confirm the Repositories page loads.
3. Connect a small public GitHub repository.
4. Run analysis and verify findings are displayed.
5. Test a non-sensitive approve/reject feedback action and confirm Hindsight retention succeeds.
6. Inspect browser console and backend logs for CORS, API, or provider errors.
7. Confirm no API keys appear in browser bundles, logs, screenshots, or the public repository.

## 4. Submission links

Record the final public URLs in `HACKATHON_SUBMISSION.md`:
- Frontend URL
- Backend health URL (optional for judges)
- Demo video URL

Do not use localhost links in the submission. Do not commit provider secrets. Private-repository support, authentication, and multi-tenant memory isolation are not part of this prototype.

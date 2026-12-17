# CodeMind AI

![Backend and frontend checks](https://github.com/subrahmanyam94/codemind-ai/actions/workflows/backend-tests.yml/badge.svg?branch=main)

CodeMind AI reviews source code with Groq and uses Hindsight persistent memory to apply developer-approved conventions and avoid repeating rejected recommendations.

## Repository-level analysis

The Repositories page supports public GitHub repositories and private repositories when you supply a GitHub fine-grained token for that request:

1. Enter a repository URL, such as `https://github.com/owner/repository`.
2. Select **Connect** to inspect repository metadata and its file tree.
3. Select **Analyze repository** to review a bounded selection of source files.
4. Review findings grouped by file, severity, and recommendation.

The current analyzer:
- Reviews up to 8 files by default (API accepts 1–12).
- Supports selected source and configuration formats.
- Skips common generated/dependency directories and files larger than 200 KB.
- Sends at most 20,000 characters from each selected file to the model.
- Recalls relevant Hindsight memories by programming language.
- Adds bounded neighboring-file context to each review to flag cross-file contract and flow concerns; this is not whole-program static data-flow analysis.
- Supports private repositories using a per-request GitHub fine-grained token.
- Can generate a proposed fix and create a **draft** pull request for human review. It never merges automatically.
- Production user authentication and tenant-isolated Hindsight memory are not implemented.

The file list is selected heuristically, prioritizing `src/`, `app/`, `backend/`, and `api/`. A successful analysis is not a guarantee that every issue in the repository has been found.

## Project documentation

- [Architecture and request flow](ARCHITECTURE.md)
- [Deployment guide and production smoke test](DEPLOYMENT.md)
- [Hackathon submission summary](HACKATHON_SUBMISSION.md)
- [Live demo recording script](DEMO_SCRIPT.md)
- [Security policy and prototype limitations](SECURITY.md)
- [Contribution and test workflow](CONTRIBUTING.md)

## Local development

### Backend

From the `backend` directory:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env` (do not commit this file):

```env
GROQ_API_KEY=your_groq_api_key
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BASE_URL=https://api.hindsight.vectorize.io
```

Start the API from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

API health check: `http://127.0.0.1:8000/health` (returns a basic liveness response).

Interactive API docs: `http://127.0.0.1:8000/docs`

### Frontend

In a second terminal, from the repository root:

```powershell
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The local frontend API URL is configured in `.env.local`:

```env
NEXT_PUBLIC_CODEMIND_API_URL=http://localhost:8000
```

Restart the frontend after changing environment variables.

### Backend unit tests

From the `backend` directory:

```powershell
python -m unittest discover -s tests -v
```

## Environment and demo data

The dashboard's headline metrics, sample repositories, reviews, and memory examples are demonstration data. They are not live GitHub activity or a live count of Hindsight memories. Repository analysis uses the repository URL submitted in the Repositories page.

Never commit `.env`, API keys, or access tokens.

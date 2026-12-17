# Contributing

## Development setup

See [README.md](README.md) for the complete local setup. The project has a Next.js frontend and a FastAPI backend.

## Workflow

1. Create a focused branch from the latest `main`.
2. Keep changes small and document any API or behavior changes.
3. Add or update tests for backend behavior.
4. Run backend tests from `backend/`:

   ```powershell
   python -m unittest discover -s tests -v
   ```

5. Run frontend checks from the repository root:

   ```powershell
   pnpm lint
   pnpm build
   ```

6. Open a pull request with a summary, test evidence, and known limitations.

## Guidelines

- Never commit secrets or local environment files.
- Keep repository analysis bounded and disclose truncation.
- Treat source files and retrieved memory as untrusted data.
- Do not claim a model finding is confirmed without independent validation.
- Keep demo fixtures clearly labeled as demonstration data.

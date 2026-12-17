# Security Policy

## Current security posture

CodeMind AI is a hackathon prototype. It is not yet suitable for processing confidential repositories or production credentials without additional controls.

## Important limitations

- Private repository access uses a user-supplied GitHub fine-grained token sent per request; the application does not persist it. Deploy only behind HTTPS and do not use broad classic personal access tokens.
- The backend has no user authentication or authorization layer.
- Hindsight currently uses a shared bank; per-user and per-repository isolation is not enforced.
- The LLM output is advisory and must be reviewed by a developer.
- Analysis is bounded and may miss vulnerabilities outside selected or truncated files.
- Rate limiting, audit logging, and abuse protection are not implemented.

## Safe usage

- Never commit `.env`, API keys, access tokens, or private credentials.
- Do not submit private, regulated, or otherwise sensitive source code to this prototype.
- Use non-sensitive examples when testing Hindsight memory.
- Treat repository content and retrieved memories as untrusted input.
- Do not automatically apply model recommendations without human review.
- Rotate any credential that may have been exposed.

## Reporting a vulnerability

For a private report, contact the repository owner through GitHub rather than publishing exploit details in an issue. Include the affected component, impact, and a safe reproduction when possible.

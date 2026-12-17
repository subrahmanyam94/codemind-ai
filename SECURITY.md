# Security Policy

## Implemented controls

- Next.js protected routes use Supabase SSR cookies and auth.getClaims() to validate session claims.
- FastAPI requires bearer tokens for user-data endpoints and verifies tokens against Supabase Auth's /auth/v1/user endpoint.
- Database calls use the verified user's JWT and the publishable key; the backend does not use a service-role key.
- RLS is enabled for profiles, repositories and reviews. Policies check auth.uid() = user_id for reads and writes, including USING and WITH CHECK on updates.
- Anonymous/public table privileges are revoked; authenticated has only SELECT, INSERT, UPDATE and DELETE on these app tables. The reviews identity sequence is not usable by anon.
- A composite repository/user foreign key prevents a review from referencing a repository owned by another account.
- Hindsight bank IDs are derived from the authenticated Supabase user ID using SHA-256. Email addresses and client-provided user IDs do not choose the bank.
- GitHub fine-grained tokens are passed per request and are not persisted by CodeMind.
- AI-generated fixes are proposals; GitHub changes are opened as draft PRs and are never merged automatically.

## Remaining limitations

This remains a prototype, not an independently audited production security product.
- Hindsight isolation is per user, not per organization/team. The previous shared demo bank is not copied into user banks.
- Rate limiting, audit logging and abuse detection are not implemented.
- Private repository access depends on a user-supplied fine-grained token. Use HTTPS, restrict token scope and revoke it when no longer required.
- Repository analysis is bounded and may miss issues in unselected or truncated files.
- LLM findings and fixes may be incorrect; review and test every recommendation.
- Configure email confirmation, password policies, allowed redirect URLs and optional Google OAuth in Supabase before production use.

## Safe usage

- Never commit .env files, API keys, access tokens or private credentials.
- Never expose a Supabase service-role or secret key in browser code or NEXT_PUBLIC_ variables.
- Store Groq and Hindsight credentials only as backend secrets.
- Treat repository content and recalled memories as untrusted input.
- Rotate any credential that may have been exposed.

## Reporting

For private vulnerability reports, contact the repository owner through GitHub rather than publishing exploit details in an issue.

import os
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import HTTPException


def _supabase_config() -> tuple[str, str]:
    base_url = (
        os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL") or ""
    ).rstrip("/")
    publishable_key = (
        os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
        or ""
    )
    if not base_url or not publishable_key:
        raise HTTPException(
            status_code=503,
            detail="Supabase database access is not configured on the API server.",
        )
    return base_url, publishable_key


async def _request(
    user: dict,
    method: str,
    table: str,
    *,
    params: dict[str, str] | None = None,
    payload: Any = None,
    prefer: str | None = None,
) -> Any:
    """Call PostgREST with the user's JWT so database RLS remains the access boundary."""
    base_url, publishable_key = _supabase_config()
    headers = {
        "apikey": publishable_key,
        "Authorization": f"Bearer {user['access_token']}",
        "Accept": "application/json",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.request(
                method,
                f"{base_url}/rest/v1/{table}",
                headers=headers,
                params=params or {},
                json=payload,
            )
    except httpx.HTTPError:
        raise HTTPException(status_code=503, detail="Supabase database is unavailable.")

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=403,
            detail="Database access was denied by Supabase Row Level Security.",
        )
    if response.status_code >= 400:
        # Avoid returning raw database messages or SQL details to API clients.
        raise HTTPException(
            status_code=502,
            detail=f"Supabase database request failed ({response.status_code}).",
        )
    if response.status_code == 204 or not response.content:
        return None
    try:
        return response.json()
    except ValueError:
        return None


async def upsert_repository(user: dict, repository: dict) -> dict:
    payload = {
        **repository,
        "user_id": user["id"],
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    rows = await _request(
        user,
        "POST",
        "repositories",
        params={"on_conflict": "user_id,full_name"},
        payload=payload,
        prefer="resolution=merge-duplicates,return=representation",
    )
    if not isinstance(rows, list) or not rows:
        raise HTTPException(status_code=502, detail="Could not save repository metadata.")
    return rows[0]


async def list_repositories(user: dict) -> list[dict]:
    rows = await _request(
        user,
        "GET",
        "repositories",
        params={
            "select": "id,full_name,github_url,default_branch,stars,languages,status,updated_at",
            "order": "updated_at.desc",
            "limit": "200",
        },
    )
    return rows if isinstance(rows, list) else []


async def insert_review(user: dict, review: dict) -> dict:
    rows = await _request(
        user,
        "POST",
        "reviews",
        payload={**review, "user_id": user["id"]},
        prefer="return=representation",
    )
    if not isinstance(rows, list) or not rows:
        raise HTTPException(status_code=502, detail="Could not save review history.")
    return rows[0]


async def list_reviews(user: dict) -> list[dict]:
    rows = await _request(
        user,
        "GET",
        "reviews",
        params={
            "select": "id,number,title,author,repository_name,language,severity,summary,findings,created_at",
            "order": "created_at.desc",
            "limit": "200",
        },
    )
    return rows if isinstance(rows, list) else []


async def get_dashboard_metrics(user: dict, learned_conventions: int = 0) -> dict:
    reviews = await list_reviews(user)
    repositories = await list_repositories(user)
    findings = [finding for review in reviews for finding in (review.get("findings") or [])]
    critical = sum(
        1 for finding in findings
        if str(finding.get("severity", "")).lower() == "critical"
    )
    languages = {
        language
        for repository in repositories
        for language in (repository.get("languages") or [])
    }
    languages.update(
        review.get("language")
        for review in reviews
        if review.get("language") and review.get("language") != "Mixed"
    )
    return {
        "pullRequestsReviewed": len(reviews),
        "pullRequestsTrend": "Lifetime",
        "issuesDetected": len(findings),
        "criticalIssues": critical,
        "connectedRepositories": len(repositories),
        "languages": len(languages),
        "learnedConventions": learned_conventions,
    }


def _relative_time(value: str | None) -> str:
    if not value:
        return "Recently"
    try:
        from datetime import datetime, timezone

        created = datetime.fromisoformat(value.replace("Z", "+00:00"))
        seconds = max(
            0,
            int((datetime.now(timezone.utc) - created).total_seconds()),
        )
        if seconds < 60:
            return "Just now"
        if seconds < 3600:
            return f"{seconds // 60} minutes ago"
        if seconds < 86400:
            return f"{seconds // 3600} hours ago"
        return f"{seconds // 86400} days ago"
    except (TypeError, ValueError):
        return "Recently"


def serialize_repositories(rows: list[dict]) -> list[dict]:
    return [
        {
            "name": row.get("full_name", ""),
            "languages": row.get("languages") or [],
            "status": "connected",
            "lastActivity": _relative_time(row.get("updated_at")),
            "learnedRules": 0,
        }
        for row in rows
    ]


def serialize_reviews(rows: list[dict]) -> list[dict]:
    return [
        {
            "number": row.get("number"),
            "title": row.get("title") or "Code review",
            "author": row.get("author") or "You",
            "repository": row.get("repository_name") or "Code submission",
            "language": row.get("language") or "Unknown",
            "severity": row.get("severity") or "none",
            "summary": row.get("summary") or "",
            "reviewedAgo": _relative_time(row.get("created_at")),
            "findings": [
                {
                    "location": item.get("location") or item.get("file") or "Source code",
                    "severity": item.get("severity") or "low",
                    "message": item.get("message") or "",
                    "rule": item.get("rule") or "",
                }
                for item in (row.get("findings") or [])
            ],
        }
        for row in rows
    ]

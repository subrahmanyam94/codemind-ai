import os

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    """Validate a Supabase access token with GoTrue and return its authoritative user ID."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Sign in and retry.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    supabase_url = (
        os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL") or ""
    ).rstrip("/")
    publishable_key = (
        os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
        or ""
    )
    if not supabase_url or not publishable_key:
        raise HTTPException(
            status_code=503,
            detail="Supabase authentication is not configured on the API server.",
        )

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                f"{supabase_url}/auth/v1/user",
                headers={
                    "apikey": publishable_key,
                    "Authorization": f"Bearer {credentials.credentials}",
                },
            )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=503,
            detail="Supabase authentication service is temporarily unavailable.",
        )

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=401,
            detail="Your session is invalid or expired. Sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if response.status_code != 200:
        raise HTTPException(
            status_code=503,
            detail="Could not verify the Supabase session.",
        )

    try:
        user = response.json()
        user_id = str(user["id"])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(status_code=401, detail="Supabase returned an invalid user.")

    return {
        "id": user_id,
        "email": user.get("email"),
        "access_token": credentials.credentials,
    }

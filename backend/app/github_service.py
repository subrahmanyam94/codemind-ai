
import re
import httpx
from fastapi import HTTPException

GITHUB_API = "https://api.github.com"


def parse_github_url(url: str) -> tuple[str, str]:
    match = re.fullmatch(
        r"https?://github\.com/([^/\s]+)/([^/\s#?]+?)/?",
        url.strip(),
        re.IGNORECASE,
    )

    if not match:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid public GitHub repository URL.",
        )

    owner, repo = match.groups()
    repo = repo.removesuffix(".git")

    if repo in {"", ".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid repository name.")

    return owner, repo


async def inspect_repository(url: str):
    owner, repo = parse_github_url(url)
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeMind-AI",
    }

    async with httpx.AsyncClient(
        timeout=20,
        follow_redirects=True,
    ) as client:
        response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}",
            headers=headers,
        )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Repository not found or not publicly accessible.",
            )

        if response.status_code == 403:
            raise HTTPException(
                status_code=429,
                detail="GitHub API rate limit reached. Try again later.",
            )

        response.raise_for_status()
        data = response.json()

        if data.get("private"):
            raise HTTPException(
                status_code=403,
                detail="Private repositories require GitHub authentication.",
            )

        languages_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/languages",
            headers=headers,
        )
        languages_response.raise_for_status()

        tree_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/git/trees/"
            f"{data['default_branch']}?recursive=1",
            headers=headers,
        )
        tree_response.raise_for_status()
        tree = tree_response.json()

    files = [
        item["path"]
        for item in tree.get("tree", [])
        if item.get("type") == "blob"
    ]

    return {
        "name": data["full_name"],
        "description": data.get("description"),
        "url": data["html_url"],
        "default_branch": data["default_branch"],
        "stars": data["stargazers_count"],
        "languages": list(languages_response.json().keys()),
        "file_count": len(files),
        "files": files[:200],
        "truncated": tree.get("truncated", False),
    }

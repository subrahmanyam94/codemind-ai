import base64
import re
from urllib.parse import quote

import httpx
from fastapi import HTTPException

GITHUB_API = "https://api.github.com"

# Source files only. Generated output, dependencies, and binary assets are excluded.
SUPPORTED_EXTENSIONS = {
    ".py": "Python",
    ".pyi": "Python",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".java": "Java",
    ".go": "Go",
    ".rs": "Rust",
    ".rb": "Ruby",
    ".php": "PHP",
    ".cs": "C#",
    ".cpp": "C++",
    ".c": "C",
    ".h": "C",
    ".hpp": "C++",
    ".swift": "Swift",
    ".kt": "Kotlin",
    ".kts": "Kotlin",
    ".scala": "Scala",
    ".sql": "SQL",
    ".sh": "Shell",
    ".bash": "Shell",
    ".html": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".toml": "TOML",
}

IGNORED_PARTS = {
    "node_modules", ".git", ".next", "dist", "build", "coverage",
    "vendor", "__pycache__", ".venv", "venv", "target", "out",
    "storybook-static",
}


def parse_github_url(url: str) -> tuple[str, str]:
    match = re.fullmatch(
        r"https?://github\.com/([^/\s]+)/([^/\s#?]+?)/?",
        url.strip(),
        re.IGNORECASE,
    )

    if not match:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid GitHub repository URL.",
        )

    owner, repo = match.groups()
    repo = repo.removesuffix(".git")

    if repo in {"", ".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid repository name.")

    return owner, repo


def _language_for_path(path: str) -> str | None:
    name = path.rsplit("/", 1)[-1]
    if name.lower() in {"dockerfile", "makefile"}:
        return "Dockerfile" if name.lower() == "dockerfile" else "Makefile"

    dot = name.rfind(".")
    if dot == -1:
        return None
    return SUPPORTED_EXTENSIONS.get(name[dot:].lower())


def _is_candidate(path: str, size: int | None) -> bool:
    parts = set(path.split("/"))
    if parts & IGNORED_PARTS:
        return False
    if path.split("/")[-1].endswith((".min.js", ".min.css", ".map")):
        return False
    if size is not None and size > 200_000:
        return False
    return _language_for_path(path) is not None


async def _get_json(client: httpx.AsyncClient, url: str, headers: dict):
    response = await client.get(url, headers=headers)
    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Repository or requested GitHub resource was not found.",
        )
    if response.status_code == 403:
        remaining = response.headers.get("X-RateLimit-Remaining")
        try:
            payload = response.json()
        except ValueError:
            payload = {}
        rate_limited = remaining == "0" or "rate limit" in str(payload.get("message", "")).lower()
        if rate_limited:
            raise HTTPException(
                status_code=429,
                detail="GitHub API rate limit reached. Try again later.",
            )
        raise HTTPException(
            status_code=403,
            detail="GitHub denied access to this repository or resource.",
        )
    response.raise_for_status()
    return response.json()


async def inspect_repository(url: str, github_token: str | None = None):
    owner, repo = parse_github_url(url)
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeMind-AI",
    }
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"

    async with httpx.AsyncClient(timeout=25, follow_redirects=True) as client:
        data = await _get_json(
            client, f"{GITHUB_API}/repos/{owner}/{repo}", headers
        )
        languages = await _get_json(
            client, f"{GITHUB_API}/repos/{owner}/{repo}/languages", headers
        )
        tree = await _get_json(
            client,
            f"{GITHUB_API}/repos/{owner}/{repo}/git/trees/"
            f"{quote(data['default_branch'], safe='')}?recursive=1",
            headers,
        )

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
        "private": data.get("private", False),
        "languages": list(languages.keys()),
        "file_count": len(files),
        "files": files[:200],
        "truncated": tree.get("truncated", False),
    }


async def fetch_repository_sources(
    url: str,
    max_files: int = 8,
    max_file_chars: int = 20_000,
    github_token: str | None = None,
):
    """Fetch bounded text source files from a public or token-authorized repository."""
    owner, repo = parse_github_url(url)
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeMind-AI",
    }
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"

    async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
        metadata = await _get_json(
            client, f"{GITHUB_API}/repos/{owner}/{repo}", headers
        )
        tree = await _get_json(
            client,
            f"{GITHUB_API}/repos/{owner}/{repo}/git/trees/"
            f"{quote(metadata['default_branch'], safe='')}?recursive=1",
            headers,
        )

        candidates = [
            item for item in tree.get("tree", [])
            if item.get("type") == "blob"
            and _is_candidate(item.get("path", ""), item.get("size"))
        ]
        # Prefer application source over common generated/config noise.
        candidates.sort(key=lambda item: (
            0 if item["path"].startswith(("src/", "app/", "backend/", "api/")) else 1,
            item["path"].count("/"),
            item["path"],
        ))
        selected = candidates[:max_files]

        source_files = []
        for item in selected:
            blob = await _get_json(client, item["url"], headers)
            if blob.get("encoding") != "base64":
                continue
            try:
                raw = base64.b64decode(blob["content"], validate=False)
                content = raw.decode("utf-8")
            except (KeyError, ValueError, UnicodeDecodeError):
                continue

            if not content.strip():
                continue

            source_files.append({
                "path": item["path"],
                "language": _language_for_path(item["path"]) or "Unknown",
                "content": content[:max_file_chars],
                "truncated": len(content) > max_file_chars,
                "line_count": content.count("\n") + (1 if content else 0),
            })

    if not source_files:
        raise HTTPException(
            status_code=422,
            detail="No supported text source files were found in this repository.",
        )

    return {
        "name": metadata["full_name"],
        "url": metadata["html_url"],
        "default_branch": metadata["default_branch"],
        "stars": metadata["stargazers_count"],
        "private": metadata.get("private", False),
        "file_count": sum(1 for item in tree.get("tree", []) if item.get("type") == "blob"),
        "analyzed_file_count": len(source_files),
        "truncated_tree": tree.get("truncated", False),
        "files": source_files,
    }



async def create_fix_pull_request(
    owner: str,
    repo: str,
    token: str,
    files: list[dict],
    title: str,
    body: str,
):
    """Create a review branch and PR using a user-supplied, short-lived GitHub token."""
    if not files:
        raise ValueError("At least one proposed file change is required.")

    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "CodeMind-AI",
    }
    async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
        repo_response = await client.get(f"{GITHUB_API}/repos/{owner}/{repo}", headers=headers)
        if repo_response.status_code == 404:
            raise HTTPException(status_code=404, detail="Repository not found or token lacks access.")
        repo_response.raise_for_status()
        metadata = repo_response.json()
        if metadata.get("archived"):
            raise HTTPException(status_code=409, detail="Cannot create a fix PR for an archived repository.")

        branch = f"codemind/fix-{__import__('uuid').uuid4().hex[:8]}"
        base = metadata["default_branch"]
        ref_response = await client.get(
            f"{GITHUB_API}/repos/{owner}/{repo}/git/ref/heads/{quote(base, safe='')}",
            headers=headers,
        )
        ref_response.raise_for_status()
        base_sha = ref_response.json()["object"]["sha"]

        create_ref = await client.post(
            f"{GITHUB_API}/repos/{owner}/{repo}/git/refs",
            headers=headers,
            json={"ref": f"refs/heads/{branch}", "sha": base_sha},
        )
        create_ref.raise_for_status()

        committed = []
        for item in files:
            path = item["path"]
            current = await client.get(
                f"{GITHUB_API}/repos/{owner}/{repo}/contents/{quote(path, safe='/')}",
                headers=headers,
                params={"ref": base},
            )
            current.raise_for_status()
            current_sha = current.json()["sha"]
            import base64
            encoded = base64.b64encode(item["content"].encode("utf-8")).decode("ascii")
            write = await client.put(
                f"{GITHUB_API}/repos/{owner}/{repo}/contents/{quote(path, safe='/')}",
                headers=headers,
                json={
                    "message": f"CodeMind AI: propose fix for {path}",
                    "content": encoded,
                    "sha": current_sha,
                    "branch": branch,
                },
            )
            write.raise_for_status()
            committed.append(path)

        pr_response = await client.post(
            f"{GITHUB_API}/repos/{owner}/{repo}/pulls",
            headers=headers,
            json={
                "title": title[:250],
                "head": branch,
                "base": base,
                "body": body,
                "draft": True,
            },
        )
        pr_response.raise_for_status()
        pr = pr_response.json()
        return {
            "url": pr["html_url"],
            "number": pr["number"],
            "branch": branch,
            "files": committed,
            "state": pr["state"],
        }



async def fetch_repository_file(owner: str, repo: str, path: str, token: str):
    """Read one file from the authenticated user's selected repository."""
    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "CodeMind-AI",
    }
    async with httpx.AsyncClient(timeout=25, follow_redirects=True) as client:
        metadata = await _get_json(client, f"{GITHUB_API}/repos/{owner}/{repo}", headers)
        branch = metadata["default_branch"]
        data = await _get_json(
            client,
            f"{GITHUB_API}/repos/{owner}/{repo}/contents/{quote(path, safe='/')}?ref={quote(branch, safe='')}",
            headers,
        )
    if data.get("encoding") != "base64":
        raise HTTPException(status_code=422, detail="Selected file is not a supported text file.")
    try:
        content = base64.b64decode(data["content"]).decode("utf-8")
    except (KeyError, ValueError, UnicodeDecodeError):
        raise HTTPException(status_code=422, detail="Could not decode the selected source file.")
    return {"content": content, "branch": branch}

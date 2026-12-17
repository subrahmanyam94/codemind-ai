from fastapi import FastAPI, HTTPException, Depends
from starlette.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app.groq_service import review_code, generate_file_fix
from app.auth import get_current_user
from app.db_service import (
    get_dashboard_metrics, insert_review, list_repositories as db_list_repositories,
    list_reviews as db_list_reviews, serialize_repositories, serialize_reviews,
    upsert_repository,
)
import logging
import os
from app.github_service import inspect_repository, fetch_repository_sources, parse_github_url, create_fix_pull_request, fetch_repository_file
from app.hindsight_service import (
    list_user_memories,
    recall_memories,
    retain_approved_convention,
    retain_rejected_recommendation,
)

app = FastAPI(
    title="CodeMind AI",
    description="AI code review with per-user Hindsight memory",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeReviewRequest(BaseModel):
    code: str = Field(min_length=1, max_length=30000)
    language: str = Field(min_length=1, max_length=50)
    repository: str = Field(default="unknown", max_length=200)

class RepositoryConnectRequest(BaseModel):
    url: str = Field(min_length=10, max_length=500)
    github_token: str | None = Field(default=None, min_length=20, max_length=500)

class RepositoryAnalysisRequest(BaseModel):
    url: str = Field(min_length=10, max_length=500)
    max_files: int = Field(default=8, ge=1, le=12)
    github_token: str | None = Field(default=None, min_length=20, max_length=500)



class ConventionApprovalRequest(BaseModel):
    convention: str = Field(min_length=5, max_length=2000)
    language: str = Field(min_length=1, max_length=50)
    repository: str = Field(default="unknown", max_length=200)

class RecommendationRejectionRequest(BaseModel):
    recommendation: str = Field(min_length=5, max_length=2000)
    language: str = Field(min_length=1, max_length=50)
    repository: str = Field(default="unknown", max_length=200)

class ProposedFixRequest(BaseModel):
    code: str = Field(min_length=1, max_length=30000)
    language: str = Field(min_length=1, max_length=50)
    repository: str = Field(min_length=1, max_length=200)
    finding: str = Field(min_length=5, max_length=4000)

class FixPullRequestRequest(BaseModel):
    url: str = Field(min_length=10, max_length=500)
    github_token: str = Field(min_length=20, max_length=500)
    path: str = Field(min_length=1, max_length=500)
    title: str = Field(default="CodeMind AI proposed fix", min_length=5, max_length=250)
    finding: str = Field(min_length=5, max_length=4000)
# Demonstration data.
# These records are fictional and are not live GitHub or Hindsight data.

metrics = {
    "pullRequestsReviewed": 248,
    "pullRequestsTrend": "+18% this month",
    "issuesDetected": 573,
    "criticalIssues": 12,
    "connectedRepositories": 4,
    "languages": 8,
    "learnedConventions": 36,
}

repositories = [
    {
        "name": "acme/backend-api",
        "languages": ["Python", "TypeScript"],
        "status": "connected",
        "lastActivity": "Updated 12 minutes ago",
        "learnedRules": 14,
    },
    {
        "name": "acme/frontend-app",
        "languages": ["TypeScript", "JavaScript"],
        "status": "connected",
        "lastActivity": "Updated 35 minutes ago",
        "learnedRules": 11,
    },
    {
        "name": "acme/data-pipeline",
        "languages": ["Python", "SQL"],
        "status": "indexing",
        "lastActivity": "Indexing in progress",
        "learnedRules": 7,
    },
    {
        "name": "acme/legacy-services",
        "languages": ["Java", "Go"],
        "status": "not_connected",
        "lastActivity": "Not connected",
        "learnedRules": 0,
    },
]

reviews = [
    {
        "number": 142,
        "title": "Add authentication middleware",
        "author": "alex_dev",
        "repository": "acme/backend-api",
        "language": "Python",
        "severity": "high",
        "summary": "Potential security and validation issues",
        "reviewedAgo": "12 minutes ago",
        "findings": [
            {
                "location": "app/auth/middleware.py:42",
                "severity": "high",
                "message": "Authentication token expiration is not validated before accepting the request.",
                "rule": "Security convention: Always validate token expiration.",
            },
            {
                "location": "app/auth/middleware.py:67",
                "severity": "medium",
                "message": "Consider handling missing authorization headers explicitly.",
                "rule": "Team convention: Return consistent authentication errors.",
            },
        ],
    },
    {
        "number": 139,
        "title": "Optimize dashboard data fetching",
        "author": "sarah_codes",
        "repository": "acme/frontend-app",
        "language": "TypeScript",
        "severity": "medium",
        "summary": "Performance and code consistency suggestions",
        "reviewedAgo": "1 hour ago",
        "findings": [
            {
                "location": "src/hooks/useDashboard.ts:28",
                "severity": "medium",
                "message": "Multiple requests can be executed concurrently instead of sequentially.",
                "rule": "Performance convention: Parallelize independent API requests.",
            },
            {
                "location": "src/hooks/useDashboard.ts:51",
                "severity": "low",
                "message": "Consider defining an explicit return type for this hook.",
                "rule": "TypeScript convention: Prefer explicit public return types.",
            },
        ],
    },
    {
        "number": 136,
        "title": "Fix database connection handling",
        "author": "jordan_dev",
        "repository": "acme/backend-api",
        "language": "Python",
        "severity": "critical",
        "summary": "Potential resource leak",
        "reviewedAgo": "3 hours ago",
        "findings": [
            {
                "location": "app/database/connection.py:83",
                "severity": "critical",
                "message": "Database connections may remain open if an exception occurs.",
                "rule": "Database convention: Always release resources using context managers.",
            },
        ],
    },
    {
        "number": 131,
        "title": "Improve data transformation pipeline",
        "author": "morgan_ai",
        "repository": "acme/data-pipeline",
        "language": "Python",
        "severity": "low",
        "summary": "Minor maintainability improvements",
        "reviewedAgo": "Yesterday",
        "findings": [
            {
                "location": "pipeline/transform.py:19",
                "severity": "low",
                "message": "This transformation function could be split into smaller reusable functions.",
                "rule": "Team convention: Keep transformation functions focused.",
            },
        ],
    },
]

highlights = [
    {
        "scope": "TEAM-WIDE",
        "confidence": 96,
        "text": "Use structured logging instead of print statements in backend services.",
    },
    {
        "scope": "PYTHON · BACKEND-API",
        "confidence": 93,
        "text": "Use context managers for database connections and file operations.",
    },
    {
        "scope": "TYPESCRIPT · FRONTEND-APP",
        "confidence": 91,
        "text": "Prefer explicit interfaces for shared API response structures.",
    },
]

memory = {
    "conventions": [
        {
            "id": 1,
            "category": "Code Quality",
            "confidence": 96,
            "title": "Structured logging",
            "description": "Use structured logging instead of print statements in production backend services.",
            "reinforcements": 24,
        },
        {
            "id": 2,
            "category": "Python",
            "confidence": 94,
            "title": "Context managers",
            "description": "Use context managers to manage database connections, files, and other resources.",
            "reinforcements": 19,
        },
        {
            "id": 3,
            "category": "TypeScript",
            "confidence": 91,
            "title": "Explicit API interfaces",
            "description": "Define reusable TypeScript interfaces for shared API request and response structures.",
            "reinforcements": 16,
        },
        {
            "id": 4,
            "category": "Security",
            "confidence": 97,
            "title": "Input validation",
            "description": "Validate and sanitize external input at application boundaries.",
            "reinforcements": 27,
        },
    ],
    "repositoryMemories": [
        {
            "title": "Backend API conventions",
            "scope": "acme/backend-api",
            "description": "Prefer dependency injection for database access and keep route handlers thin.",
        },
        {
            "title": "Frontend component conventions",
            "scope": "acme/frontend-app",
            "description": "Keep shared UI components reusable and use explicit prop types.",
        },
    ],
    "languagePreferences": [
        {
            "title": "Python preferences",
            "scope": "PYTHON",
            "description": "Prefer type hints, descriptive function names, and focused functions.",
        },
        {
            "title": "TypeScript preferences",
            "scope": "TYPESCRIPT",
            "description": "Prefer strict typing, interfaces for shared contracts, and avoid unnecessary any types.",
        },
        {
            "title": "JavaScript preferences",
            "scope": "JAVASCRIPT",
            "description": "Prefer const by default and use async/await for asynchronous workflows.",
        },
    ],
    "decisions": [
        {
            "pr": "PR #142 · backend-api",
            "decision": "Accepted",
            "impact": "Reinforced the team's authentication token validation convention.",
        },
        {
            "pr": "PR #139 · frontend-app",
            "decision": "Accepted",
            "impact": "Strengthened the preference for explicit TypeScript return types.",
        },
        {
            "pr": "PR #136 · backend-api",
            "decision": "Modified",
            "impact": "Updated the database resource-management recommendation.",
        },
    ],
}


@app.get("/")
def root():
    return {
        "message": "CodeMind AI backend is running",
        "status": "healthy",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/v1/metrics")
async def get_metrics(user: dict = Depends(get_current_user)):
    memories = await run_in_threadpool(list_user_memories, user["id"])
    return await get_dashboard_metrics(user, learned_conventions=len(memories))


@app.get("/api/v1/repositories")
async def get_repositories(user: dict = Depends(get_current_user)):
    rows = await db_list_repositories(user)
    return serialize_repositories(rows)


@app.get("/api/v1/reviews")
async def get_reviews(user: dict = Depends(get_current_user)):
    rows = await db_list_reviews(user)
    return serialize_reviews(rows)


@app.get("/api/v1/memory")
async def get_memory(user: dict = Depends(get_current_user)):
    items = await run_in_threadpool(list_user_memories, user["id"])
    return {
        "conventions": [
            {
                "id": index,
                "category": "Developer feedback",
                "confidence": 0,
                "title": item[:80] or "Saved convention",
                "description": item,
                "reinforcements": 1,
            }
            for index, item in enumerate(items, start=1)
        ],
        "repositoryMemories": [],
        "languagePreferences": [],
        "decisions": [],
    }


@app.get("/api/v1/memory/highlights")
async def get_memory_highlights(user: dict = Depends(get_current_user)):
    items = await run_in_threadpool(
        recall_memories,
        user["id"],
        "Recently approved coding conventions and useful rejected recommendations",
    )
    return [
        {"scope": "PERSONAL MEMORY", "confidence": 0, "text": item}
        for item in items[:3]
    ]

logger = logging.getLogger(__name__)


@app.post("/api/v1/review-code")
async def create_code_review(
    request: CodeReviewRequest,
    user: dict = Depends(get_current_user),
):
    try:
        memories = await run_in_threadpool(
            recall_memories,
            user["id"],
            f"Approved coding conventions and developer-rejected review recommendations "
            f"for {request.language} in repository {request.repository}",
        )
        memory_context = "\n".join(memories)
        result = await run_in_threadpool(
            review_code,
            code=request.code,
            language=request.language,
            repository=request.repository,
            memory_context=memory_context,
        )
        await insert_review(
            user,
            {
                "repository_id": None,
                "repository_name": request.repository,
                "title": "Manual code review",
                "author": user.get("email") or "You",
                "source": "code",
                "language": request.language,
                "severity": str(result.get("severity", "none")).lower(),
                "summary": result.get("summary", ""),
                "findings": result.get("findings", []),
                "file_reviews": [],
                "memory_used": bool(memories),
                "memory_count": len(memories),
            },
        )
        return {
            "status": "success",
            "model": "Groq",
            "memory_used": bool(memories),
            "memory_count": len(memories),
            "review": result,
        }

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception:
        logger.exception("AI code review with Hindsight failed")
        raise HTTPException(
            status_code=502,
            detail="AI code review failed. Check backend logs.",
        )
@app.post("/api/v1/memory/approve")
def approve_convention(
    request: ConventionApprovalRequest,
    user: dict = Depends(get_current_user),
):
    try:
        content = (
            f"Approved developer convention for {request.language} "
            f"in repository {request.repository}: "
            f"{request.convention}"
        )

        result = retain_approved_convention(
            user_id=user["id"],
            content=content,
            context="Developer-approved personal coding convention",
        )

        return {
            "status": "success",
            **result,
        }

    except Exception:
        logger.exception("Failed to save approved convention")
        raise HTTPException(
            status_code=502,
            detail="Could not save approved convention.",
        )
@app.post("/api/v1/memory/reject")
def reject_recommendation(
    request: RecommendationRejectionRequest,
    user: dict = Depends(get_current_user),
):
    try:
        content = (
            f"Recommendation rejected for {request.language} "
            f"in repository {request.repository}: "
            f"{request.recommendation}"
        )

        result = retain_rejected_recommendation(
            user_id=user["id"],
            content=content,
            context="Developer-rejected code review recommendation",
        )

        return {
            "status": "success",
            **result,
        }

    except Exception:
        logger.exception("Failed to save rejected recommendation")
        raise HTTPException(
            status_code=502,
            detail="Could not save rejected recommendation.",
        )


@app.post("/api/v1/repositories/analyze")
async def analyze_repository(
    request: RepositoryAnalysisRequest,
    user: dict = Depends(get_current_user),
):
    """Analyze a bounded selection of source files from a GitHub repository."""
    try:
        repository = await fetch_repository_sources(
            request.url,
            max_files=request.max_files,
            github_token=request.github_token,
        )

        review_results = []
        memory_by_language = {}

        for source in repository["files"]:
            language = source["language"]
            if language not in memory_by_language:
                memories = await run_in_threadpool(
                    recall_memories,
                    user["id"],
                    f"Approved coding conventions and rejected review recommendations "
                    f"for {language} in repository {repository['name']}",
                )
                memory_by_language[language] = "\n".join(memories)

            numbered_code = "\n".join(
                f"{line_number}: {line}"
                for line_number, line in enumerate(
                    source["content"].splitlines(), start=1
                )
            )

            related_context = "\n\n".join(
                f"FILE: {other['path']}\nLANGUAGE: {other['language']}\n"
                f"{other['content'][:3000]}"
                for other in repository["files"]
                if other["path"] != source["path"]
            )[:12000]

            review = await run_in_threadpool(
                review_code,
                code=numbered_code,
                language=language,
                repository=f"{repository['name']} ({source['path']})",
                memory_context=memory_by_language[language],
                repository_context=related_context,
            )

            review_results.append({
                "file": source["path"],
                "language": language,
                "truncated": source["truncated"],
                "line_count": source["line_count"],
                "review": review,
            })

        severity_order = {"critical": 4, "high": 3, "medium": 2, "low": 1, "none": 0}
        findings = []
        for result in review_results:
            for finding in result["review"].get("findings", []):
                findings.append({
                    **finding,
                    "file": result["file"],
                })

        overall_severity = max(
            (str(item["review"].get("severity", "none")).lower()
             for item in review_results),
            key=lambda severity: severity_order.get(severity, 0),
            default="none",
        )
        if overall_severity not in severity_order:
            overall_severity = "none"

        response_payload = {
            "status": "success",
            "repository": {
                "name": repository["name"],
                "url": repository["url"],
                "default_branch": repository["default_branch"],
                "stars": repository["stars"],
                "file_count": repository["file_count"],
                "analyzed_file_count": repository["analyzed_file_count"],
                "truncated_tree": repository["truncated_tree"],
            },
            "model": "Groq",
            "memory_used": any(bool(value) for value in memory_by_language.values()),
            "memory_count": sum(
                len(value.splitlines()) for value in memory_by_language.values()
            ),
            "severity": overall_severity,
            "finding_count": len(findings),
            "findings": findings,
            "file_reviews": review_results,
            "limitations": [
                "Only a bounded selection of supported text source files is analyzed.",
                "Each file is reviewed independently; this is not full-program static data-flow analysis.",
            ],
        }
        saved_repository = await upsert_repository(
            user,
            {
                "full_name": repository["name"],
                "github_url": repository["url"],
                "default_branch": repository["default_branch"],
                "stars": repository["stars"],
                "languages": sorted({source["language"] for source in repository["files"]}),
                "is_private": repository.get("private", False),
                "status": "connected",
            },
        )
        await insert_review(
            user,
            {
                "repository_id": saved_repository["id"],
                "repository_name": repository["name"],
                "title": "Repository analysis",
                "author": user.get("email") or "You",
                "source": "repository",
                "language": (
                    repository["files"][0]["language"]
                    if len({source["language"] for source in repository["files"]}) == 1
                    else "Mixed"
                ),
                "severity": overall_severity,
                "summary": f"Analyzed {repository['analyzed_file_count']} files and found {len(findings)} issues.",
                "findings": findings,
                "file_reviews": review_results,
                "memory_used": any(bool(value) for value in memory_by_language.values()),
                "memory_count": sum(len(value.splitlines()) for value in memory_by_language.values()),
            },
        )
        return response_payload

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception:
        logger.exception("Repository analysis failed")
        raise HTTPException(
            status_code=502,
            detail="Repository analysis failed. Check backend logs.",
        )


@app.post("/api/v1/repositories/connect")
async def connect_repository(
    request: RepositoryConnectRequest,
    user: dict = Depends(get_current_user),
):
    result = await inspect_repository(request.url, request.github_token)
    await upsert_repository(
        user,
        {
            "full_name": result["name"],
            "github_url": result["url"],
            "default_branch": result["default_branch"],
            "stars": result["stars"],
            "languages": result["languages"],
            "is_private": result.get("private", False),
            "status": "connected",
        },
    )
    return result

  


@app.post("/api/v1/repositories/propose-fix")
async def propose_file_fix(
    request: ProposedFixRequest,
    user: dict = Depends(get_current_user),
):
    """Generate a proposed full-file fix for developer review; does not write to GitHub."""
    try:
        memories = await run_in_threadpool(
            recall_memories,
            user["id"],
            f"Approved conventions and rejected recommendations for {request.language} in {request.repository}",
        )
        fixed_code = await run_in_threadpool(
            generate_file_fix,
            code=request.code,
            language=request.language,
            repository=request.repository,
            finding=request.finding,
            memory_context="\n".join(memories),
        )
        return {
            "status": "success",
            "changed": fixed_code.strip() != request.code.strip(),
            "fixed_code": fixed_code,
            "requires_human_review": True,
        }
    except Exception:
        logger.exception("Proposed fix generation failed")
        raise HTTPException(status_code=502, detail="Could not generate a proposed fix.")


@app.post("/api/v1/repositories/create-fix-pr")
async def create_repository_fix_pr(
    request: FixPullRequestRequest,
    user: dict = Depends(get_current_user),
):
    """Generate a fix from the selected file and open a draft PR for human review."""
    try:
        owner, repo = parse_github_url(request.url)
        source = await fetch_repository_file(owner, repo, request.path, request.github_token)
        language = request.path.rsplit(".", 1)[-1]
        memories = await run_in_threadpool(
            recall_memories,
            user["id"],
            f"Approved conventions and rejected recommendations for {language} in {owner}/{repo}",
        )
        fixed_code = await run_in_threadpool(
            generate_file_fix,
            code=source["content"],
            language=language,
            repository=f"{owner}/{repo}",
            finding=request.finding,
            memory_context="\n".join(memories),
        )
        if fixed_code.strip() == source["content"].strip():
            return {
                "status": "no_change",
                "message": "The model could not produce a safe change from the available context. No PR was created.",
            }
        result = await create_fix_pull_request(
            owner=owner,
            repo=repo,
            token=request.github_token,
            files=[{"path": request.path, "content": fixed_code}],
            title=request.title,
            body=(
                "## CodeMind AI proposed fix\n\n"
                f"**Finding:** {request.finding}\n\n"
                "This is an AI-generated draft. Review the diff and run tests before merging."
            ),
        )
        return {"status": "success", **result}
    except HTTPException:
        raise
    except Exception:
        logger.exception("GitHub fix PR creation failed")
        raise HTTPException(status_code=502, detail="Could not create the draft pull request.")

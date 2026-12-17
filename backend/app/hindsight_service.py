
import hashlib
import os
import re
from functools import lru_cache

from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = "codemind-ai-approved-conventions"


def bank_id_for_repository(repository: str = "unknown") -> str:
    """Derive a stable, Hindsight-safe bank ID to prevent cross-repository memory mixing."""
    normalized = (repository or "unknown").strip().lower()
    digest = hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:20]
    return f"codemind-repo-{digest}"


@lru_cache(maxsize=1)
def get_hindsight_client() -> Hindsight:
    api_key = os.getenv("HINDSIGHT_API_KEY")
    base_url = os.getenv(
        "HINDSIGHT_BASE_URL",
        "https://api.hindsight.vectorize.io",
    )

    if not api_key:
        raise RuntimeError("HINDSIGHT_API_KEY is missing.")

    return Hindsight(
        base_url=base_url,
        api_key=api_key,
    )


def recall_memories(query: str, bank_id: str = BANK_ID):
    client = get_hindsight_client()

    result = client.recall(
        bank_id=bank_id,
        query=query,
    )

    return [memory.text for memory in result.results]


def normalize_memory(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return " ".join(text.split())


def is_duplicate_memory(content: str, existing_memories: list[str]) -> bool:
    new_words = set(normalize_memory(content).split())

    if not new_words:
        return False

    for existing in existing_memories:
        existing_words = set(normalize_memory(existing).split())

        if not existing_words:
            continue

        overlap = len(new_words & existing_words)
        similarity = overlap / len(new_words | existing_words)

        if similarity >= 0.85:
            return True

    return False


def retain_approved_convention(content: str, context: str, bank_id: str = BANK_ID):
    existing_memories = recall_memories(content, bank_id=bank_id)

    if is_duplicate_memory(content, existing_memories):
        return {
            "saved": False,
            "message": "A similar convention already exists.",
        }

    retain_memory(content, context, bank_id=bank_id)

    return {
        "saved": True,
        "message": "Approved convention saved to Hindsight.",
    }


def retain_rejected_recommendation(content: str, context: str, bank_id: str = BANK_ID):
    rejection_memory = (
        "Rejected review recommendation. "
        "Do not repeat this recommendation in similar situations "
        "without new supporting evidence. "
        f"Developer feedback: {content}"
    )

    existing_memories = recall_memories(rejection_memory, bank_id=bank_id)

    if is_duplicate_memory(rejection_memory, existing_memories):
        return {
            "saved": False,
            "message": "This rejection is already recorded.",
        }

    retain_memory(
        rejection_memory,
        context="Developer-rejected code review recommendation",
        bank_id=bank_id,
    )

    return {
        "saved": True,
        "message": "Rejected recommendation saved to Hindsight.",
    }


def retain_memory(
    content: str,
    context: str = "CodeMind AI code review",
    bank_id: str = BANK_ID,
):
    client = get_hindsight_client()

    return client.retain(
        bank_id=bank_id,
        content=content,
        context=context,
    )

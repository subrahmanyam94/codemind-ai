import hashlib
import os
import re
import threading
from functools import lru_cache

from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

_created_banks: set[str] = set()
_bank_lock = threading.Lock()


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


def _bank_id(user_id: str) -> str:
    # Do not put email addresses or other personal identifiers in external bank IDs.
    digest = hashlib.sha256(user_id.encode("utf-8")).hexdigest()[:32]
    return f"codemind-user-{digest}"


def _ensure_user_bank(user_id: str) -> str:
    bank_id = _bank_id(user_id)
    if bank_id in _created_banks:
        return bank_id

    with _bank_lock:
        if bank_id in _created_banks:
            return bank_id
        client = get_hindsight_client()
        try:
            client.create_bank(
                bank_id=bank_id,
                name="CodeMind AI personal developer memory",
                background=(
                    "Remember only this developer's explicitly approved coding "
                    "conventions and rejected review recommendations."
                ),
            )
        except Exception as exc:
            message = str(exc).lower()
            response = getattr(exc, "response", None)
            status_code = getattr(response, "status_code", None)
            # A bank created by another process is expected; do not hide
            # authentication, quota, or network errors.
            duplicate = status_code == 409 or any(
                marker in message for marker in ("409", "already exists", "conflict")
            )
            if not duplicate:
                raise
        _created_banks.add(bank_id)

    return bank_id


def recall_memories(user_id: str, query: str):
    client = get_hindsight_client()
    bank_id = _ensure_user_bank(user_id)
    result = client.recall(
        bank_id=bank_id,
        query=query,
    )
    return [memory.text for memory in result.results]


def list_user_memories(user_id: str, limit: int = 100) -> list[str]:
    client = get_hindsight_client()
    bank_id = _ensure_user_bank(user_id)
    result = client.list_memories(
        bank_id=bank_id,
        limit=max(1, min(limit, 100)),
        offset=0,
    )
    return [
        getattr(memory, "text", str(memory))
        for memory in getattr(result, "items", [])
    ]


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


def retain_approved_convention(user_id: str, content: str, context: str):
    existing_memories = recall_memories(user_id, content)
    if is_duplicate_memory(content, existing_memories):
        return {
            "saved": False,
            "message": "A similar convention already exists in your personal memory.",
        }

    retain_memory(user_id, content, context)
    return {
        "saved": True,
        "message": "Approved convention saved to your Hindsight memory.",
    }


def retain_rejected_recommendation(user_id: str, content: str, context: str):
    rejection_memory = (
        "Rejected review recommendation. "
        "Do not repeat this recommendation in similar situations "
        "without new supporting evidence. "
        f"Developer feedback: {content}"
    )
    existing_memories = recall_memories(user_id, rejection_memory)
    if is_duplicate_memory(rejection_memory, existing_memories):
        return {
            "saved": False,
            "message": "This rejection is already recorded in your personal memory.",
        }

    retain_memory(
        user_id,
        rejection_memory,
        context="Developer-rejected code review recommendation",
    )
    return {
        "saved": True,
        "message": "Rejected recommendation saved to your Hindsight memory.",
    }


def retain_memory(
    user_id: str,
    content: str,
    context: str = "CodeMind AI personal code review",
):
    client = get_hindsight_client()
    bank_id = _ensure_user_bank(user_id)
    return client.retain(
        bank_id=bank_id,
        content=content,
        context=context,
    )

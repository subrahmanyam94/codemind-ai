
import os
from functools import lru_cache

from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = "codemind-ai-team"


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


def retain_memory(content: str, context: str = "CodeMind AI code review"):
    client = get_hindsight_client()

    return client.retain(
        bank_id=BANK_ID,
        content=content,
        context=context,
    )


def recall_memories(query: str):
    client = get_hindsight_client()

    result = client.recall(
        bank_id=BANK_ID,
        query=query,
    )

    return [memory.text for memory in result.results]

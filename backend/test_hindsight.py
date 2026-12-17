"""Optional live smoke test for one authenticated CodeMind user's Hindsight bank.

Run from the backend directory after setting CODEMIND_TEST_USER_ID to a valid
Supabase Auth user UUID and configuring HINDSIGHT_API_KEY. This writes one
test memory to that user's personal Hindsight bank.
"""

import os
import sys

from app.hindsight_service import (
    get_hindsight_client,
    recall_memories,
    retain_memory,
)


def main() -> int:
    user_id = os.getenv("CODEMIND_TEST_USER_ID", "").strip()
    if not user_id:
        print(
            "Set CODEMIND_TEST_USER_ID to a valid Supabase Auth user UUID first.",
            file=sys.stderr,
        )
        return 2

    client = None
    try:
        client = get_hindsight_client()
        test_memory = (
            "CodeMind AI smoke-test convention: Python functions in this "
            "repository should include explicit type hints."
        )

        print("1. Storing a test memory in the selected user's Hindsight bank...")
        retain_memory(
            user_id=user_id,
            content=test_memory,
            context="Manual Hindsight connectivity smoke test",
        )

        print("2. Recalling the test memory from the same user's bank...")
        memories = recall_memories(
            user_id=user_id,
            query="What Python type-hint convention was saved by the CodeMind AI smoke test?",
        )

        if not memories:
            print("No memories were returned. Check the Hindsight API response and bank.")
            return 1

        print("Hindsight retain/recall completed. Retrieved memory text:")
        for memory in memories:
            print(f"- {memory}")
        return 0
    except Exception as exc:
        print(f"Hindsight smoke test failed: {exc}", file=sys.stderr)
        return 1
    finally:
        if client is not None:
            client.close()
            print("Hindsight client closed.")


if __name__ == "__main__":
    raise SystemExit(main())

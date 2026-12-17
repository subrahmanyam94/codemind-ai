
from app.hindsight_service import (
    get_hindsight_client,
    retain_memory,
    recall_memories,
)

if __name__ == "__main__":
    try:
        test_memory = (
            "CodeMind AI team convention: "
            "Python functions must include type hints "
            "and handle exceptions explicitly."
        )

        print("1. Storing test memory...")

        retain_memory(
            content=test_memory,
            context="CodeMind AI team coding convention",
        )

        print("2. Recalling test memory...")

        memories = recall_memories(
            "What explicit Python coding standards has the team established or approved? Exclude AI-generated review findings and unapproved suggestions."
        )

        if memories:
            print("\nSUCCESS! Retrieved memories:")
            for memory in memories:
                print("-", memory)
        else:
            print("\nNo memories returned.")

    finally:
        get_hindsight_client().close()
        print("\nHindsight client closed.")

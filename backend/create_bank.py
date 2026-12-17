
from app.hindsight_service import (
    get_hindsight_client,
    BANK_ID,
)

client = get_hindsight_client()

try:
    client.retain(
        bank_id=BANK_ID,
        content=(
            "Approved Python team convention: "
            "All Python functions must include "
            "type hints for parameters and return values."
        ),
        context="Developer-approved team coding convention",
    )

    print("Successfully stored approved Python convention.")

finally:
    client.close()

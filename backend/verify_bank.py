from app.hindsight_service import get_hindsight_client, BANK_ID

client = get_hindsight_client()

try:
    result = client.recall(
        bank_id=BANK_ID,
        query="What are the approved Python team conventions?",
    )

    print("Retrieved memories:")

    for memory in result.results:
        print("-", memory.text)

finally:
    client.close()
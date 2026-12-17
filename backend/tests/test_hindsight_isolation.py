import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

import app.hindsight_service as hindsight_service
from app.hindsight_service import _bank_id, is_duplicate_memory


class HindsightIsolationTests(unittest.TestCase):
    def setUp(self):
        hindsight_service._created_banks.clear()

    def tearDown(self):
        hindsight_service._created_banks.clear()

    def test_bank_id_is_stable_for_same_user(self):
        self.assertEqual(_bank_id("user-123"), _bank_id("user-123"))

    def test_different_users_receive_different_banks(self):
        self.assertNotEqual(_bank_id("user-123"), _bank_id("user-456"))

    def test_bank_id_does_not_expose_email_or_user_identifier(self):
        bank_id = _bank_id("developer@example.com")
        self.assertNotIn("@", bank_id)
        self.assertNotIn("developer", bank_id)
        self.assertTrue(bank_id.startswith("codemind-user-"))

    def test_duplicate_feedback_detection_remains_available(self):
        self.assertTrue(
            is_duplicate_memory(
                "Use explicit types for public functions",
                ["Use explicit types for public functions."],
            )
        )

    def test_user_bank_is_created_once_and_cached(self):
        client = Mock()
        with patch.object(hindsight_service, "get_hindsight_client", return_value=client):
            first = hindsight_service._ensure_user_bank("user-123")
            second = hindsight_service._ensure_user_bank("user-123")

        self.assertEqual(first, _bank_id("user-123"))
        self.assertEqual(second, first)
        client.create_bank.assert_called_once()
        self.assertEqual(client.create_bank.call_args.kwargs["bank_id"], first)

    def test_recall_reads_only_the_verified_users_bank(self):
        client = Mock()
        client.recall.return_value = SimpleNamespace(
            results=[SimpleNamespace(text="Use explicit types.")]
        )
        with patch.object(hindsight_service, "get_hindsight_client", return_value=client):
            memories = hindsight_service.recall_memories("user-123", "typing preference")

        self.assertEqual(memories, ["Use explicit types."])
        self.assertEqual(
            client.recall.call_args.kwargs["bank_id"],
            _bank_id("user-123"),
        )

    def test_retain_writes_to_the_verified_users_bank(self):
        client = Mock()
        with patch.object(hindsight_service, "get_hindsight_client", return_value=client):
            hindsight_service.retain_memory(
                "user-123",
                "Use explicit types.",
                "Developer-approved convention",
            )

        client.retain.assert_called_once_with(
            bank_id=_bank_id("user-123"),
            content="Use explicit types.",
            context="Developer-approved convention",
        )

    def test_list_memories_uses_current_sdk_items_shape(self):
        client = Mock()
        client.list_memories.return_value = SimpleNamespace(
            items=[SimpleNamespace(text="Use explicit types."), "another memory"]
        )
        with patch.object(hindsight_service, "get_hindsight_client", return_value=client):
            memories = hindsight_service.list_user_memories("user-123")

        self.assertEqual(memories, ["Use explicit types.", "another memory"])
        self.assertEqual(
            client.list_memories.call_args.kwargs["bank_id"],
            _bank_id("user-123"),
        )


if __name__ == "__main__":
    unittest.main()

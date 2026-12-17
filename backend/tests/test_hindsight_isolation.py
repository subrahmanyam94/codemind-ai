import unittest

from app.hindsight_service import _bank_id, is_duplicate_memory


class HindsightIsolationTests(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()

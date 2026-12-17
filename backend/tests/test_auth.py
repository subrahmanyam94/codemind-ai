import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.auth import get_current_user


class AuthenticationDependencyTests(unittest.IsolatedAsyncioTestCase):
    async def test_missing_bearer_token_is_rejected(self):
        with self.assertRaises(HTTPException) as error:
            await get_current_user(None)
        self.assertEqual(error.exception.status_code, 401)

    async def test_missing_supabase_configuration_is_not_anonymous_access(self):
        credentials = HTTPAuthorizationCredentials(
            scheme="Bearer",
            credentials="not-a-real-token",
        )
        with patch.dict(
            os.environ,
            {
                "SUPABASE_URL": "",
                "NEXT_PUBLIC_SUPABASE_URL": "",
                "SUPABASE_PUBLISHABLE_KEY": "",
                "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": "",
            },
            clear=False,
        ):
            with self.assertRaises(HTTPException) as error:
                await get_current_user(credentials)
        self.assertEqual(error.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()

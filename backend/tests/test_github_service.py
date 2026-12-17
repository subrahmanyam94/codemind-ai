import unittest

from fastapi import HTTPException

from app.github_service import (
    _is_candidate,
    _language_for_path,
    parse_github_url,
)


class ParseGithubUrlTests(unittest.TestCase):
    def test_accepts_repository_url(self):
        self.assertEqual(
            parse_github_url("https://github.com/Vectorize-io/hindsight"),
            ("Vectorize-io", "hindsight"),
        )

    def test_accepts_git_suffix_and_trailing_slash(self):
        self.assertEqual(
            parse_github_url("https://github.com/owner/project.git/"),
            ("owner", "project"),
        )

    def test_rejects_non_github_and_nested_urls(self):
        for url in (
            "https://example.com/owner/project",
            "https://github.com/owner/project/issues",
            "https://github.com/owner",
            "not-a-url",
        ):
            with self.subTest(url=url):
                with self.assertRaises(HTTPException) as error:
                    parse_github_url(url)
                self.assertEqual(error.exception.status_code, 400)


class SourceSelectionTests(unittest.TestCase):
    def test_detects_supported_languages(self):
        self.assertEqual(_language_for_path("src/main.py"), "Python")
        self.assertEqual(_language_for_path("app/page.tsx"), "TypeScript")
        self.assertEqual(_language_for_path("Dockerfile"), "Dockerfile")
        self.assertIsNone(_language_for_path("image.png"))

    def test_excludes_generated_and_dependency_files(self):
        self.assertFalse(_is_candidate("node_modules/pkg/index.js", 100))
        self.assertFalse(_is_candidate("dist/bundle.min.js", 100))
        self.assertFalse(_is_candidate("src/bundle.js.map", 100))
        self.assertFalse(_is_candidate("src/huge.py", 200_001))

    def test_accepts_regular_source_files(self):
        self.assertTrue(_is_candidate("backend/app/main.py", 1200))
        self.assertTrue(_is_candidate("src/components/page.tsx", 800))


if __name__ == "__main__":
    unittest.main()

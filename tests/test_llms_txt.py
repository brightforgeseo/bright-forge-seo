"""Regression coverage for the public agent-discovery file."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class LlmsTxtTests(unittest.TestCase):
    def test_file_lists_use_named_markdown_hyperlinks(self):
        text = (ROOT / "public" / "llms.txt").read_text(encoding="utf-8")
        items = [line for line in text.splitlines() if line.startswith("- ")]
        self.assertTrue(items, "llms.txt must expose useful resource links")
        for item in items:
            with self.subTest(item=item):
                self.assertRegex(
                    item,
                    r"^- \[[^\]\n]+\]\(https://brightforge\.com\.ph/[^\s)]*\)(?:: .*)?$",
                    "Resource entries must contain named Markdown hyperlinks",
                )

    def test_file_retains_site_heading_and_summary(self):
        text = (ROOT / "public" / "llms.txt").read_text(encoding="utf-8")
        self.assertEqual(text.splitlines()[0], "# Bright Forge SEO")
        self.assertEqual(len(re.findall(r"^# .+", text, re.MULTILINE)), 1)
        self.assertRegex(text, r"(?m)^> .+")
        self.assertIn("## Core services", text)
        self.assertIn("## Useful pages", text)
        self.assertNotIn("<html", text.lower())


if __name__ == "__main__":
    unittest.main()

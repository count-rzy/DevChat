"""Regressions for the scanner blind spot and nested vulnerable lock entries."""
import copy
import unittest

from scripts.check_vendor_advisories import check_versions


class VendorAdvisoryTests(unittest.TestCase):
    def setUp(self):
        self.packages = {
            "": {"dependencies": {"next": "16.5.3"}, "devDependencies": {"eslint-config-next": "16.5.3"}},
            **{"node_modules/" + name: {"version": "16.5.3"} for name in
               ("next", "eslint-config-next", "@next/env", "@next/eslint-plugin-next")},
            "node_modules/minimatch": {"version": "3.1.5"},
            "node_modules/tool/node_modules/minimatch": {"version": "11.0.31"},
        }

    def test_fixed_and_unaffected_minimatch_lines_pass(self):
        check_versions(self.packages)

    def test_vendor_vulnerable_next_fails_even_without_scanner_findings(self):
        for version in ("16.5.0", "16.5.1"):
            with self.subTest(version=version), self.assertRaises(ValueError):
                snapshot = copy.deepcopy(self.packages)
                snapshot[""]["dependencies"]["next"] = version
                check_versions(snapshot)

    def test_nested_vulnerable_minimatch_cannot_hide_behind_unaffected_root(self):
        self.packages["node_modules/tool/node_modules/minimatch"]["version"] = "11.0.10"
        with self.assertRaisesRegex(ValueError, "GHSA-p9q2"):
            check_versions(self.packages)

    def test_prerelease_and_unreviewed_release_line_require_review(self):
        for version in ("16.5.3-canary.1", "16.6.0"):
            with self.subTest(version=version), self.assertRaises(ValueError):
                snapshot = copy.deepcopy(self.packages)
                snapshot[""]["dependencies"]["next"] = version
                check_versions(snapshot)

    def test_stale_eslint_integration_fails(self):
        self.packages[""]["devDependencies"]["eslint-config-next"] = "16.5.0"
        with self.assertRaises(ValueError):
            check_versions(self.packages)

    def test_resolved_stale_next_dependency_fails(self):
        self.packages["node_modules/@next/env"]["version"] = "16.5.0"
        with self.assertRaises(ValueError):
            check_versions(self.packages)

"""Offline Crashlytics summary checks using the daily report's Python environment."""
import json
from pathlib import Path
import runpy
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock

daily = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/ops/poker-daily.py"))


class CrashlyticsSummary(unittest.IsolatedAsyncioTestCase):
    async def render(self, **fields):
        response = SimpleNamespace(is_error=False, content=[SimpleNamespace(text=json.dumps({
            "name": f"projects/test/apps/{daily['APP']}/reports/appSummary", **fields
        }))])
        client = SimpleNamespace(call_tool=AsyncMock(return_value=response))
        start = daily["datetime"](2026, 12, 28, tzinfo=daily["WARSAW"])
        return await daily["crash"](client, start, start + daily["timedelta"](days=1))

    async def test_native_groups_retain_zero_events_and_session_count(self):
        rows = await self.render(groups=[{"metrics": [{"eventsCount": "0", "totalSessionsCount": "18"}]}])
        self.assertIn("sesje 18,", rows[0])
        self.assertTrue(rows[0].endswith(" 0"))

    async def test_legacy_yaml_groups_do_not_invent_a_session_count(self):
        rows = await self.render(groups="- metrics:\n    - eventsCount: '3'\n")
        self.assertIn("sesje ?,", rows[0])
        self.assertTrue(rows[0].endswith(" 3"))

    async def test_no_data_is_distinct_from_zero_errors(self):
        for fields in ({}, {"groups": []}, {"groups": "[]"}):
            with self.subTest(fields=fields):
                self.assertEqual(await self.render(**fields), ["Crashlytics · brak danych"])

    async def test_reject_incomplete_or_ambiguous_totals(self):
        valid = {"eventsCount": "1"}
        for metrics in ([], [{}], [valid, valid], [{"eventsCount": -1}], [{"eventsCount": False}]):
            with self.subTest(metrics=metrics), self.assertRaises(ValueError):
                await self.render(groups=[{"metrics": metrics}])
        with self.assertRaises(ValueError):
            await self.render(groups=[{"metrics": [valid]}] * 2)

    async def test_other_app_is_not_an_empty_report(self):
        with self.assertRaises(ValueError):
            await self.render(name="projects/test/apps/other/reports/appSummary")


if __name__ == "__main__":
    unittest.main()

"""Read-only, aggregate Production poker diagnostics for a Warsaw calendar day."""
import argparse
import asyncio
import json
import os
import re
import subprocess
from collections import Counter
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import yaml
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

WARSAW = ZoneInfo("Europe/Warsaw")
APP = "1:418869484819:android:047ffd97eb5a0b7b3ccee6"
STREAMS = {"16550092184": "Android", "12328164534": "WWW"}
PREFIX = "[klog] ws_poker_activity_summary "
COUNTERS = ("guestJoins", "accountJoins", "guestActions", "accountActions",
            "humanHands", "busts", "rejectedResults")
EVENTS = {"first_open", "app_update"} | {"poker_" + name for name in """
guest_start sign_in_ok sign_in_failed terms_accepted join fold check call bet raise all_in
rejected bust replay_tap replay_ready bonus_claim leave guest_error replay_error ws_auth_error
socket_error protocol_error reconnect_attempt reconnect_error reconnect_auth_ok error
connect_delayed connect_ready connection_lost recovered_fast recovered_medium recovered_slow
connect_ready_fast connect_ready_medium connect_ready_slow connect_paused retry_now
ws_open_interrupted ws_hello_interrupted ws_token_interrupted ws_auth_interrupted
ws_snapshot_interrupted ws_live_interrupted
""".split()}
STATE = Path.home() / ".local/state/arcade-1511"


def summarize(lines, start, end):
    totals = Counter()
    covered = 0
    last = start
    windows = 0
    for line in lines:
        if not line.startswith(PREFIX):
            continue
        row = json.loads(line[len(PREFIX):])
        if not all(type(row.get(k)) is int and row[k] >= 0 for k in (*COUNTERS, "fromMs", "toMs")):
            raise ValueError("invalid window")
        begin, finish = row["fromMs"], row["toMs"]
        if not start < finish <= end:
            continue
        if begin >= finish or (windows and begin < last):
            raise ValueError("invalid or overlapping windows")
        totals.update({k: row[k] for k in COUNTERS})
        covered += finish - max(start, begin)
        last = finish
        windows += 1
    if not windows:
        return ["WS · brak podsumowań, aktywność nieznana"]
    return [f"WS · {windows} okien, pokrycie {covered / (end-start):.1%} okresu",
            f"  Wejścia gości {totals['guestJoins']}, kont {totals['accountJoins']}",
            f"  Przyjęte decyzje gości {totals['guestActions']}, kont {totals['accountActions']}",
            f"  Rozdania z człowiekiem {totals['humanHands']}, utraty stosu {totals['busts']}",
            f"  Odrzucone odpowiedzi (z powtórkami) {totals['rejectedResults']}"]


def journal(start, end):
    result = subprocess.run(["journalctl", "--no-pager", "-u", "ws-server.service", "-o", "cat",
                             "--grep", "^" + re.escape(PREFIX), "--since", f"@{int(start.timestamp())}",
                             "--until", f"@{int(end.timestamp()) + 1}"], timeout=25,
                            capture_output=True, text=True)
    # journalctl returns 1 for an empty --grep result on this host.
    if result.stderr or result.returncode not in (0, 1) or (result.returncode and result.stdout):
        raise RuntimeError("journal unavailable")
    return summarize(result.stdout.splitlines(), int(start.timestamp()*1000), int(end.timestamp()*1000))


async def call(client, tool, args):
    response = await client.call_tool(tool, args)
    if response.is_error:
        raise RuntimeError("report unavailable")
    return response.content[0].text


async def analytics(client, start, end):
    day = start.date().isoformat()
    lines = {k: [] for k in STREAMS}
    warnings = set()
    for dimension, metrics in [("newVsReturning", ["totalUsers", "sessions"]),
                               ("eventName", ["eventCount", "totalUsers"])]:
        data = json.loads(await call(client, "run_report", dict(
            property_id="509738221", date_ranges=[dict(start_date=day, end_date=day)],
            dimensions=["streamId", dimension], metrics=metrics,
            dimension_filter={"filter": {"field_name": "streamId",
                                        "in_list_filter": {"values": list(STREAMS)}}})))
        metadata = data["metadata"]
        if metadata["time_zone"] != WARSAW.key:
            raise ValueError("wrong reporting time zone")
        if any(metadata.get(k) for k in ("subject_to_thresholding", "data_loss_from_other_row",
                                         "sampling_metadatas", "data_truncation_reasons")):
            warnings.add("GA4 · możliwe progowanie, próbkowanie lub utrata danych")
        if data.get("row_count", 0) != len(data.get("rows", [])):
            raise ValueError("incomplete report")
        for row in data.get("rows", []):
            stream, key = [v["value"] for v in row["dimension_values"]]
            a, b = [int(v["value"]) for v in row["metric_values"]]
            if dimension == "newVsReturning":
                label = {"new": "nowi", "returning": "powracający"}.get(key, "bez klasyfikacji")
                lines[stream].append(f"  {label} · użytkownicy {a}, sesje {b}")
            elif key in EVENTS:
                lines[stream].append(f"  {key} · zdarzenia {a}, użytkownicy {b}")
    result = ["GA4 · tylko za zgodą, możliwe opóźnienie. Nie sumuj użytkowników między wierszami."]
    for stream, label in STREAMS.items():
        result.extend([label, *(lines[stream] or ["  Brak danych"])])
    return result + sorted(warnings)


async def crash(client, start, end):
    def utc(t):
        return t.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    report = yaml.safe_load(await call(client, "crashlytics_get_report", dict(
        appId=APP, report="appSummary", filter=dict(intervalStartTime=utc(start), intervalEndTime=utc(end)))))
    if not isinstance(report, dict) or not str(report.get("name", "")).endswith(f"/apps/{APP}/reports/appSummary"):
        raise ValueError("unexpected Crashlytics report")
    groups = report.get("groups", [])
    # Older Firebase CLI versions embedded YAML inside the outer report.
    if isinstance(groups, str):
        groups = yaml.safe_load(groups)
    if groups == []:
        return ["Crashlytics · brak danych"]
    # appSummary is requested for one interval without a time breakdown.
    match groups:
        case [{"metrics": [dict() as metrics]}]:
            pass
        case _:
            raise ValueError("expected one Crashlytics summary")

    def counter(key):
        value = str(metrics.get(key))
        if not re.fullmatch(r"[0-9]+", value):
            raise ValueError("invalid Crashlytics counter")
        return int(value)

    count = counter("eventsCount")
    sessions = counter("totalSessionsCount") if "totalSessionsCount" in metrics else "?"
    return [f"Crashlytics Android · raportowane sesje {sessions}, błędy łącznie (fatal, nonfatal, ANR) {count}"]


async def source(fn, config, start, end):
    with open(os.devnull, "w") as err:
        async with asyncio.timeout(60), stdio_client(StdioServerParameters(**config), errlog=err) as (r, w):
            async with ClientSession(r, w) as client:
                await client.initialize()
                return await fn(client, start, end)


async def main():
    now = datetime.now(WARSAW)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--date", type=date.fromisoformat, default=now.date() - timedelta(days=1))
    day = parser.parse_args().date
    if day > now.date():
        parser.error("future date")
    start = datetime.combine(day, time.min, WARSAW)
    end = min(start + timedelta(days=1), now)
    print(f"Arcade Poker · {day} · Europe/Warsaw · odczyt {now:%Y-%m-%d %H:%M}")
    config = json.loads((STATE / "clients.json").read_text())
    failed = False
    for name, fn in [("WS", None), ("analytics", analytics), ("crash", crash)]:
        try:
            rows = await source(fn, config[name], start, end) if fn else journal(start, end)
            print(*rows, sep="\n")
        except Exception as exc:
            failed = True
            print(f"{name} · odczyt niedostępny ({type(exc).__name__})")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))

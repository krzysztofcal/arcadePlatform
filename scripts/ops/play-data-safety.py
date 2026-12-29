"""Generate and validate the reviewed Play answers offline. Never contact Play."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LISTING = ROOT / "docs/play-store-listing"
# Offline comparison point only. Confirm the last filed declaration separately.
BASE = LISTING / "data-safety-2026-12-15-analytics.csv"
BASE_SHA = "0473ca4262b0ec3c0cff693ba434fa69161ae87703ecc775f12a68a66550f007"
TARGET = LISTING / "data-safety-2026-12-24-auth0.csv"


def changes():
    # Keep optional analytics purposes. Login attempts are also security events.
    for data in ("USER_INTERACTION", "APPROX_LOCATION"):
        yield f"PSL_DATA_USAGE_RESPONSES:PSL_{data}:DATA_USAGE_COLLECTION_PURPOSE", "PSL_FRAUD_PREVENTION_SECURITY", "", "true"
    yield "PSL_DATA_USAGE_RESPONSES:PSL_USER_INTERACTION:DATA_USAGE_COLLECTION_PURPOSE", "PSL_ACCOUNT_MANAGEMENT", "", "true"
    # Separate from deleting an account, players can withdraw an imported photo.
    yield "PSL_SUPPORT_DATA_DELETION_BY_USER", "DATA_DELETION_NO", "true", ""
    yield "PSL_SUPPORT_DATA_DELETION_BY_USER", "DATA_DELETION_YES", "", "true"
    yield "PSL_DATA_DELETION_URL", "", "", "https://play.kcswh.pl/legal/privacy.en.html#account-deletion"


def parse(raw):
    rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig"), newline=""), strict=True))
    if not rows or rows[0][:3] != ["Question ID (machine readable)", "Response ID (machine readable)",
                                   "Response value"]:
        raise SystemExit("Unexpected Play export header")
    index = {}
    for number, row in enumerate(rows[1:], 2):
        key = tuple(row[:2])
        if len(row) != 5 or not row[0] or key in index:
            raise SystemExit(f"Invalid or duplicate row at record {number}")
        index[key] = row
    return rows, index


def generate():
    raw = BASE.read_bytes()
    if hashlib.sha256(raw).hexdigest() != BASE_SHA:
        raise SystemExit("Review the changed Play baseline before regenerating")
    rows, index = parse(raw)
    for question, response, prior, value in changes():
        row = index.get((question, response))
        if not row or row[2] != prior:
            raise SystemExit(f"Unexpected baseline answer for {question} / {response}")
        row[2] = value
    out = io.StringIO(newline="")
    csv.writer(out).writerows(rows)
    # Match the Play export, including CRLF and no final newline.
    return out.getvalue().removesuffix("\r\n").encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--generate", action="store_true", help="create the new file without overwriting")
    mode.add_argument("--request", action="store_true", help="print the verified workflow input as JSON")
    mode.add_argument("--compare", type=Path, help="check an optional Play export by machine IDs")
    mode.add_argument("--compare-base", type=Path, help="check the previous declaration for drift")
    args = parser.parse_args()
    expected = generate()
    if args.generate:
        with TARGET.open("xb") as file:
            file.write(expected)
    if TARGET.read_bytes() != expected:
        raise SystemExit(f"{TARGET} differs from reviewed answers")
    if args.compare or args.compare_base:
        _, wanted = parse(BASE.read_bytes() if args.compare_base else expected)
        _, actual = parse((args.compare_base or args.compare).read_bytes())
        diff = [key for key in sorted(wanted.keys() | actual.keys())
                if key not in wanted or key not in actual or wanted[key][2] != actual[key][2]]
        if diff:
            raise SystemExit("Review changed or missing answers: " + repr(diff[:20]))
        print("Play export matches all answers")
    elif args.request:
        print(json.dumps(dict(operation="data-safety", csvPath=TARGET.relative_to(ROOT).as_posix(),
                              csvSha256=hashlib.sha256(expected).hexdigest())))
    else:
        for question, response, prior, value in changes():
            print(question, response, repr(prior), "->", repr(value))


if __name__ == "__main__":
    main()

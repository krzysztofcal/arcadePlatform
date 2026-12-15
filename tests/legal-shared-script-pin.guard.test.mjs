import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const legalDir = path.join(root, "legal");

const ACTIVE_ALIASES = [
  "terms.pl.html",
  "terms.en.html",
  "privacy.pl.html",
  "privacy.en.html",
];

// Immutable historical snapshots up to and including these versions are exempt.
const EXEMPT_THROUGH = {
  terms: { date: "2026-12-15", suffix: "a", num: 5 },
  privacy: { date: "2026-12-14", suffix: "a", num: 12 },
};

function parseVersionedLegalFilename(filename) {
  const match = filename.match(/^(terms|privacy)\.(\d{4}-\d{2}-\d{2})(?:-([a-z]+)(\d+))?\.[a-z]{2}\.html$/);
  if (!match) return null;
  return {
    kind: match[1],
    date: match[2],
    suffix: match[3] || "",
    num: match[4] ? Number(match[4]) : 0,
  };
}

function isNewerThanBaseline(parsed) {
  const base = EXEMPT_THROUGH[parsed.kind];
  if (parsed.date !== base.date) return parsed.date > base.date;
  if (parsed.suffix !== base.suffix) return parsed.suffix > base.suffix;
  return parsed.num > base.num;
}

function findPinnedSameOriginJsScripts(html, filename) {
  // Strip comments until stable so nested or overlapping markers cannot leave a partial "<!--".
  let withoutComments = html;
  for (let previous = ""; previous !== withoutComments;) {
    previous = withoutComments;
    withoutComments = withoutComments.replace(/<!--[\s\S]*?-->/g, "");
  }
  const pinned = [];
  for (const match of withoutComments.matchAll(/<script\b([^>]*)>/gi)) {
    const attrs = match[1];
    if (!/(?:^|\s)integrity\s*=/i.test(attrs)) continue;
    const srcMatch = attrs.match(/(?:^|\s)src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const src = srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3] ?? "";
    if (!src) continue;
    let resolved;
    try {
      resolved = new URL(src, `https://arcade.invalid/legal/${filename}`);
    } catch {
      continue;
    }
    if (resolved.origin === "https://arcade.invalid" && resolved.pathname.startsWith("/js/")) {
      pinned.push(src);
    }
  }
  return pinned;
}

test("active legal aliases do not pin integrity on same-origin /js/ scripts", async () => {
  for (const filename of ACTIVE_ALIASES) {
    const html = await readFile(path.join(legalDir, filename), "utf8");
    assert.match(html, /<script\b[^>]*\bsrc="\/js\/profile-client\.js"[^>]*>/i, `legal/${filename} must load /js/profile-client.js`);
    const pinned = findPinnedSameOriginJsScripts(html, filename);
    assert.deepEqual(pinned, [], `legal/${filename} must not pin SRI integrity on /js/ scripts`);
  }
});

test("versioned legal files newer than terms 2026-12-15-a5 and privacy 2026-12-14-a12 do not pin same-origin /js/ scripts", async () => {
  const entries = (await readdir(legalDir)).sort();
  for (const filename of entries) {
    const parsed = parseVersionedLegalFilename(filename);
    if (!parsed || !isNewerThanBaseline(parsed)) continue;
    const html = await readFile(path.join(legalDir, filename), "utf8");
    const pinned = findPinnedSameOriginJsScripts(html, filename);
    assert.deepEqual(pinned, [], `legal/${filename} must not pin SRI integrity on same-origin /js/ scripts`);
  }
});

test("version comparison and script pin detection cover future versions and relative /js/ paths", () => {
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("terms.2026-12-15-a5.pl.html")), false);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("terms.2026-12-15-a6.pl.html")), true);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("terms.2026-12-15-a10.en.html")), true);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("terms.2026-12-16-a1.pl.html")), true);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("privacy.2026-12-14-a12.en.html")), false);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("privacy.2026-12-14-a13.pl.html")), true);
  assert.equal(isNewerThanBaseline(parseVersionedLegalFilename("privacy.2026-12-15-a1.en.html")), true);

  assert.deepEqual(
    findPinnedSameOriginJsScripts(
      [
        '<!-- <script src="/js/ignored.js" integrity="sha256-abc"></script> -->',
        '<script src="https://cdn.jsdelivr.net/npm/x.js" integrity="sha256-cdn" crossorigin="anonymous"></script>',
        '<script src="/js/profile-client.js" data-integrity="ignored"></script>',
        '<script src="/js/profile-client.js" integrity="sha256-bad" crossorigin="anonymous" defer></script>',
        '<script integrity="sha256-rel" src="../js/analytics.js" defer></script>',
      ].join("\n"),
      "terms.2026-12-16-a1.pl.html"
    ),
    ["/js/profile-client.js", "../js/analytics.js"]
  );
});

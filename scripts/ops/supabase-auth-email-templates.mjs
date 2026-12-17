#!/usr/bin/env node
// Apply the versioned Auth email templates (#1518) to a Supabase project via the Management API.
// Usage: node scripts/ops/supabase-auth-email-templates.mjs --project stage|production [--apply] [--backup-dir <dir>]
// Without --apply it only reports which fields differ. Production requires OWNER GO.
// Token: SUPABASE_ACCESS_TOKEN or ~/.supabase/access-token (never printed).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { buildAuthEmailPatch } from "../../supabase/auth-email-templates/templates.mjs";

const PROJECTS = { stage: "krydukthwdvccggbyjfw", production: "otbqfijerkieoxwpxjnm" };

function arg(name) {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

const project = arg("--project");
const apply = process.argv.includes("--apply");
const backupDir = arg("--backup-dir");
if (!PROJECTS[project]) {
  console.error("usage: --project stage|production [--apply] [--backup-dir <dir>]");
  process.exit(2);
}
if (apply && !backupDir) {
  console.error("--apply requires --backup-dir (previous values are saved there first)");
  process.exit(2);
}

const token = process.env.SUPABASE_ACCESS_TOKEN || readFileSync(path.join(homedir(), ".supabase", "access-token"), "utf8").trim();
const url = `https://api.supabase.com/v1/projects/${PROJECTS[project]}/config/auth`;
const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

async function readConfig() {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GET auth config failed: ${res.status}`);
  return res.json();
}

const patch = buildAuthEmailPatch();
const before = await readConfig();
const changed = Object.keys(patch).filter((key) => before[key] !== patch[key]);
console.log(JSON.stringify({ project, changedFields: changed }));
if (!apply || changed.length === 0) process.exit(0);

mkdirSync(backupDir, { recursive: true, mode: 0o700 });
const backup = Object.fromEntries(Object.keys(patch).map((key) => [key, before[key]]));
const backupFile = path.join(backupDir, `${project}-auth-email-before-${new Date().toISOString().replace(/[:.]/g, "")}.json`);
writeFileSync(backupFile, JSON.stringify(backup, null, 2), { mode: 0o600 });

const res = await fetch(url, { method: "PATCH", headers, body: JSON.stringify(patch) });
if (!res.ok) throw new Error(`PATCH auth config failed: ${res.status}`);
const after = await readConfig();
const mismatched = Object.keys(patch).filter((key) => after[key] !== patch[key]);
console.log(JSON.stringify({ project, applied: true, backupFile, mismatched }));
process.exit(mismatched.length ? 1 : 0);

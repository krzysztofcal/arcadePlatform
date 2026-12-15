import assert from "node:assert/strict";
import test from "node:test";
import { AUTH_EMAIL_TEMPLATES, buildAuthEmailPatch } from "../supabase/auth-email-templates/templates.mjs";

test("auth email templates keep the Supabase confirmation link and are English-only", () => {
  for (const [name, template] of Object.entries(AUTH_EMAIL_TEMPLATES)) {
    assert.match(template.content, /href="\{\{ \.ConfirmationURL \}\}"/, name);
    assert.doesNotMatch(template.content, /lang="pl"/, name);
    assert.match(template.content, /lang="en"/, name);
    assert.doesNotMatch(template.content, /<script/i, name);
    assert.ok(template.subject.length > 0 && template.subject.length < 120, name);
  }
  assert.equal(Object.keys(buildAuthEmailPatch()).length, 8);
});

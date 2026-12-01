import assert from "node:assert/strict";
import test from "node:test";

process.env.XP_CORS_ALLOW = "https://arcade.test";
const { default: accountDelete } = await import("../netlify/functions/account-delete.mjs");

test("account deletion keeps its CORS preflight bodyless on the modern runtime", async () => {
  const request = new Request("https://arcade.test/.netlify/functions/account-delete", {
    method: "OPTIONS",
    headers: { origin: "https://arcade.test" },
  });
  const reply = await accountDelete(request, { requestId: "test-request" });
  assert.equal(reply.status, 204);
  assert.equal(reply.headers.get("access-control-allow-origin"), "https://arcade.test");
  assert.equal(await reply.text(), "");
});

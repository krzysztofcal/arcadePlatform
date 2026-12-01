import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const MINT_HANDLER = "netlify/functions/ws-mint-token.mjs";

function handlerText() {
  return fs.readFileSync(MINT_HANDLER, "utf8");
}

test("ws mint token handler does not import supabase-admin via any path", () => {
  const text = handlerText();
  assert.doesNotMatch(text, /(from|import)\s+["'][^"']*supabase-admin\.mjs["']/);
});

test("ws mint token handler has no direct postgres dependency", () => {
  const text = handlerText();
  assert.doesNotMatch(text, /(from|import)\s+["']postgres["']/);
});

test("ws mint token handler imports only the shared HTTP adapter and pure CORS helper", () => {
  const text = handlerText();
  const imports = [...text.matchAll(/(?:from|import)\s+["']([^"']*_shared\/[^"']+)["']/g)].map((match) => match[1]);
  assert.deepEqual(imports, ["./_shared/api-cors.mjs", "./_shared/with-legacy-handler.mjs"]);
  const adapter = fs.readFileSync(new URL("../netlify/functions/_shared/with-legacy-handler.mjs", import.meta.url), "utf8");
  const adapterImports = [...adapter.matchAll(/(?:from|import)\s+["']([^"']+)["']/g)].map((match) => match[1]);
  assert.deepEqual(adapterImports, ["@netlify/aws-lambda-compat"]);
});

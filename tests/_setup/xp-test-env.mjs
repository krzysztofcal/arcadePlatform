// Same defaults as scripts/test-all.mjs, so XP API tests also pass when run on their own.
// Import before any netlify/functions module: the CORS allowlist is read at module load.
process.env.NODE_ENV ||= "test";
process.env.XP_TEST_MODE ||= "1";
process.env.XP_CORS_ALLOW ||= "https://arcade.test";

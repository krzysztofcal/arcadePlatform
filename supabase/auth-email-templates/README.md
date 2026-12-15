# Supabase Auth email templates (#1518)

English templates (OWNER decision 2026-12-15) for sign-up confirmation, password reset, email change and magic link.
`templates.mjs` is the source of truth for Stage and Production.

- Dry run: `node scripts/ops/supabase-auth-email-templates.mjs --project stage|production`
- Apply: add `--apply --backup-dir <dir on the volume>`. Previous values are saved there before the PATCH,
  and the script re-reads the config to verify it. Production requires OWNER GO.
- Rollback: PATCH the saved backup JSON to `/v1/projects/<ref>/config/auth`.

Links use Supabase's `{{ .ConfirmationURL }}`, so redirects are unchanged. Sending still uses Supabase's built-in
email service (no custom SMTP): 2 auth emails per hour per project, best effort.

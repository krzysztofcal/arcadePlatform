// Supabase Auth email templates (#1518): English, Arcade Poker branding (OWNER chose English only, 2026-12-15).
// Source of truth for Stage and Production. Apply with scripts/ops/supabase-auth-email-templates.mjs.
// Links keep Supabase's {{ .ConfirmationURL }} so redirects (WWW and Android callback) are unchanged.

const ACCENT = "#2fe0a0";
const DARK = "#0a0f14";
const MUTED = "#5b6b7a";
const CONTACT = "contact@kcswh.pl";

function section({ lang, heading, intro, button, after }) {
  return [
    `<tr><td lang="${lang}" style="padding:24px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;color:${DARK};">`,
    `<h2 style="margin:0 0 12px 0;font-size:20px;line-height:1.3;">${heading}</h2>`,
    `<p style="margin:0 0 20px 0;font-size:15px;line-height:1.5;">${intro}</p>`,
    button ? `<p style="margin:0 0 20px 0;"><a href="{{ .ConfirmationURL }}" style="display:inline-block;background:${ACCENT};color:${DARK};font-weight:bold;font-size:15px;text-decoration:none;padding:12px 24px;border-radius:10px;">${button}</a></p>` : "",
    after ? `<p style="margin:0 0 8px 0;font-size:13px;line-height:1.5;color:${MUTED};">${after}</p>` : "",
    `</td></tr>`,
  ].join("\n");
}

function layout(en) {
  return [
    `<!DOCTYPE html>`,
    `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>`,
    `<body style="margin:0;padding:0;background:#eef2f5;">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f5;"><tr><td align="center" style="padding:24px 12px;">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;">`,
    `<tr><td style="background:${DARK};padding:20px 32px;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:bold;color:#ffffff;">&#9824; Arcade <span style="color:${ACCENT};">Poker</span></td></tr>`,
    section(en),
    `<tr><td style="padding:16px 32px 24px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:${MUTED};">`,
    `If the button does not work, copy this link into your browser:<br>`,
    `<a href="{{ .ConfirmationURL }}" style="color:${MUTED};word-break:break-all;">{{ .ConfirmationURL }}</a><br><br>`,
    `Questions: <a href="mailto:${CONTACT}" style="color:${MUTED};">${CONTACT}</a><br>`,
    `Arcade Poker &middot; KCSWH &middot; <a href="https://play.kcswh.pl" style="color:${MUTED};">play.kcswh.pl</a>`,
    `</td></tr>`,
    `</table></td></tr></table></body></html>`,
  ].join("\n");
}

const IGNORE_EN = "If this wasn't you, you can safely ignore this email.";
const EXPIRY_EN = "The link is valid for 1 hour.";

export const AUTH_EMAIL_TEMPLATES = {
  confirmation: {
    subject: "Confirm your email · Arcade Poker",
    content: layout(
      { lang: "en", heading: "Welcome to Arcade Poker!", intro: "Confirm your email address to finish creating your account. After confirming, return to the app or website and sign in.", button: "Confirm email address", after: `${EXPIRY_EN} ${IGNORE_EN}` },
    ),
  },
  recovery: {
    subject: "Reset your password · Arcade Poker",
    content: layout(
      { lang: "en", heading: "Reset your password", intro: "We received a request to reset the password for your account. Click the button to choose a new one.", button: "Choose a new password", after: `${EXPIRY_EN} ${IGNORE_EN}` },
    ),
  },
  email_change: {
    subject: "Confirm your new email · Arcade Poker",
    content: layout(
      { lang: "en", heading: "Confirm your new email", intro: "Confirm {{ .NewEmail }} as the new email address for your account.", button: "Confirm new email", after: `${EXPIRY_EN} If you didn't request this change, you can safely ignore this email.` },
    ),
  },
  magic_link: {
    subject: "Your sign-in link · Arcade Poker",
    content: layout(
      { lang: "en", heading: "Your sign-in link", intro: "Click the button to sign in to Arcade Poker. The link can be used only once.", button: "Sign in", after: `${EXPIRY_EN} ${IGNORE_EN}` },
    ),
  },
};

// Management API field names for each template.
export const AUTH_EMAIL_FIELDS = {
  confirmation: { subject: "mailer_subjects_confirmation", content: "mailer_templates_confirmation_content" },
  recovery: { subject: "mailer_subjects_recovery", content: "mailer_templates_recovery_content" },
  email_change: { subject: "mailer_subjects_email_change", content: "mailer_templates_email_change_content" },
  magic_link: { subject: "mailer_subjects_magic_link", content: "mailer_templates_magic_link_content" },
};

export function buildAuthEmailPatch() {
  const patch = {};
  for (const [name, fields] of Object.entries(AUTH_EMAIL_FIELDS)) {
    patch[fields.subject] = AUTH_EMAIL_TEMPLATES[name].subject;
    patch[fields.content] = AUTH_EMAIL_TEMPLATES[name].content;
  }
  return patch;
}

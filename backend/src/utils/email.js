import { config } from "../config/env.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendPasswordResetEmail({ to, resetUrl, ttlMinutes }) {
  if (!config.resendApiKey || !config.mailFrom) {
    if (config.isProd) {
      console.warn("[email] RESEND_API_KEY or MAIL_FROM not configured; skipping password reset email");
    }
    return { sent: false, reason: "not_configured" };
  }

  const safeUrl = escapeHtml(resetUrl);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.mailFrom,
      to: [to],
      subject: "Reset your SastraCode password",
      text: [
        "We received a request to reset your SastraCode password.",
        "",
        `Reset link (valid for ${ttlMinutes} minutes):`,
        resetUrl,
        "",
        "If you did not request this, you can safely ignore this email.",
      ].join("\n"),
      html: `<p>We received a request to reset your SastraCode password.</p>
<p><a href="${safeUrl}">Reset your password</a> (valid for ${Number(ttlMinutes)} minutes).</p>
<p>If you did not request this, you can safely ignore this email.</p>`,
    }),
  });

  if (!res.ok) {
    console.error(`[email] Resend returned HTTP ${res.status}`);
    return { sent: false, reason: "provider_error" };
  }

  return { sent: true };
}

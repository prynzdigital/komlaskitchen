import "server-only";

// Cloudflare Turnstile ("verify you're human") for the contact form.
// Switched on by setting TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY in Vercel.
export const turnstileSiteKey = () => process.env.TURNSTILE_SITE_KEY || "";
export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);

/**
 * @returns {Promise<{ ok: boolean, unavailable?: boolean, codes?: string[] }>}
 *   ok — Cloudflare confirmed a human; unavailable — Cloudflare couldn't be reached
 *   (we then fall back to the spam filter rather than blocking real customers).
 */
export async function verifyTurnstile(token, ip) {
  if (!token || typeof token !== "string" || token.length > 2048) return { ok: false, codes: ["missing-input-response"] };
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, unavailable: true };
    const data = await res.json();
    return { ok: data.success === true, codes: data["error-codes"] || [] };
  } catch {
    return { ok: false, unavailable: true };
  }
}

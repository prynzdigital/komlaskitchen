import { Resend } from "resend";
import { recordMessage } from "@/lib/crm";
import { getSettings } from "@/lib/siteData";
import { formToken, formTokenAge } from "@/lib/auth";
import { parseBlockedWords, scoreMessage, SPAM_THRESHOLD } from "@/lib/spamFilter";
import { turnstileEnabled, verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clientIp, cleanLine, cleanText, crossSite, escapeHtml, rateLimited, readJson, recipientList } from "@/lib/requestGuard";

const FROM_ADDRESS = "Komla's Kitchen <jacob@komlaskitchen.com>";

const fail = (error, status = 400) => Response.json({ error }, { status });

// The contact form asks for a signed token when it opens; messages posted
// without one (bots hitting the API directly) or sent within seconds go to Spam.
const MIN_FILL_MS = 3000;

export async function GET() {
  return Response.json({ token: formToken() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  try {
    if (crossSite(request)) return fail("Forbidden.", 403);
    if (rateLimited(request, "contact", { limit: 5, windowMs: 10 * 60 * 1000 })) {
      return fail("Too many messages from this device — please wait a few minutes or call us.", 429);
    }

    const parsed = await readJson(request);
    if (parsed.error) return fail(parsed.error, parsed.status);
    const body = parsed.body;

    // Hidden field real visitors never fill — bots that do get a silent "ok".
    if (cleanLine(body.website, 200)) return Response.json({ ok: true });

    const name = cleanLine(body.name, 120);
    const email = cleanLine(body.email, 200);
    const phone = cleanLine(body.phone, 40);
    const message = cleanText(body.message, 4000);

    if (!name || !email || !message) return fail("Please fill in your name, email and message.");
    if (!EMAIL_RE.test(email)) return fail("Please enter a valid email address.");

    // Cloudflare "verify you're human" check (when the Turnstile keys are set in Vercel).
    if (turnstileEnabled()) {
      const human = await verifyTurnstile(body.cfToken, clientIp(request));
      if (!human.ok && !human.unavailable) {
        return fail("The security check didn't go through — please wait a moment and press Send again.");
      }
    }

    const settings = await getSettings();

    // Sales / SEO / marketing filter. Suspected spam is kept in Admin → Messages → Spam
    // (never deleted, never emailed) and the sender just sees the normal "sent" message.
    const check = scoreMessage({ name, email, message }, parseBlockedWords(settings.spamWords));
    // A missing/forged token or a form "filled in" within seconds means a bot, whatever the text says.
    const age = formTokenAge(body.formToken);
    const botSign =
      age === null ? "Not sent from the website form" : age < MIN_FILL_MS ? "Sent seconds after opening the page" : null;
    const spam =
      botSign || check.spam
        ? { score: Math.max(check.score, SPAM_THRESHOLD), reasons: botSign ? [botSign, ...check.reasons] : check.reasons }
        : null;

    // Save to Admin → Messages first, then email the kitchen.
    let saved = null;
    try {
      saved = await recordMessage({ name, email, phone, message, spam });
    } catch (err) {
      console.error("Message save error:", err);
    }
    if (spam) return Response.json({ ok: true });

    const apiKey = process.env.RESEND_API_KEY;
    const notifyEmails = recipientList(
      settings.notifyEmails,
      process.env.CONTACT_NOTIFICATION_EMAIL || process.env.ORDER_NOTIFICATION_EMAIL
    );
    if (!apiKey || notifyEmails.length === 0) {
      if (saved) return Response.json({ ok: true });
      return fail("Messages are not configured yet.", 500);
    }

    const html = `
      <h2>New website message</h2>
      <p><strong>${escapeHtml(name)}</strong><br/>
      ${escapeHtml(email)}${phone ? ` · ${escapeHtml(phone)}` : ""}</p>
      <div style="margin-top:12px;padding:14px 16px;background:#f7f2ea;border-radius:8px;white-space:pre-wrap;">${escapeHtml(message)}</div>
      <p style="color:#777;font-size:12px;margin-top:16px;">Reply to this email to answer ${escapeHtml(name)} directly.</p>
    `;

    const result = await new Resend(apiKey).emails.send({
      from: FROM_ADDRESS,
      to: notifyEmails,
      replyTo: email,
      subject: `Website message from ${name.slice(0, 80)}`,
      html,
    });

    // The Resend SDK returns { data, error } rather than throwing.
    if (result.error) {
      console.error("Contact email error:", result.error);
      if (!saved) return fail("We couldn't send your message.", 500);
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Contact email error:", err);
    return fail("We couldn't send your message.", 500);
  }
}

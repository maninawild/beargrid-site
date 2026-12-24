import { attributionFields, budgets, openBudget, services } from "@/data/enquiry";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Accept one mailbox, never an address list or a display name.
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const maxBytes = 24 * 1024;
const limits = { name: 120, company: 160, need: 120, message: 2000, budget: 50, timeline: 160, email: 200 };

// Bound memory even when a client streams a body without Content-Length.
async function readEnquiry(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let length = 0;
  let text = "";
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      return "too-large";
    }
    text += decoder.decode(value, { stream: true });
  }
  const parsed: unknown = JSON.parse(text + decoder.decode());
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed as Record<string, unknown> : null;
}

// Best effort per warm instance. A shared limit belongs at the hosting edge.
const attempts = new Map<string, { count: number; expires: number }>();
function tooFrequent(email: string) {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
  const entry = attempts.get(email);
  if (entry) return ++entry.count > 3;
  if (attempts.size >= 1000) return true;
  attempts.set(email, { count: 1, expires: now + 60_000 });
  return false;
}

const recipient = "office@beargridsolutions.com";
const whatsappUrl = "https://wa.me/message/4OIGQ3FHUZQSD1";

function safe(value: unknown) {
  return String(value).replace(/[<>&"']/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "\"": "&quot;",
    "'": "&#39;",
  }[character] ?? character));
}

function logDeliveryError(error: unknown) {
  const smtpError = error as { code?: string; responseCode?: number; command?: string };
  console.error("Contact email delivery failed.", {
    code: smtpError?.code || "unknown",
    responseCode: smtpError?.responseCode || "unknown",
    command: smtpError?.command || "unknown",
  });
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ message: "Please use the Bear Grid contact form." }, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ message: "Expected JSON." }, { status: 415 });
  }
  const body = await readEnquiry(request).catch(() => null);
  if (body === "too-large") return NextResponse.json({ message: "Request too large." }, { status: 413 });
  const isNl = body?.locale === "nl";
  const message = (english: string, dutch: string) => isNl ? dutch : english;
  if (!body) return NextResponse.json({ message: "Please complete the form." }, { status: 400 });

  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ message: message("Thank you. We have received your enquiry and will contact you shortly.", "Dank u. We hebben uw aanvraag ontvangen en nemen binnenkort contact met u op.") });
  }

  const startedAt = body.startedAt;
  if (typeof startedAt !== "number" || !Number.isFinite(startedAt) || Date.now() - startedAt < 1500 || Date.now() - startedAt > 86_400_000) {
    return NextResponse.json({ message: message("Please refresh the page and try again.", "Vernieuw de pagina en probeer het opnieuw.") }, { status: 400 });
  }

  const invalid = Object.entries(limits).some(([field, max]) => {
    const value = body[field];
    return typeof value !== "string" || !value.trim() || value.length > max ||
      (field !== "message" && /[\r\n]/.test(value));
  });
  const locale = isNl ? 1 : 0;
  if (invalid || !services.some((pair) => pair[locale] === body.need) ||
      ![...budgets, openBudget[locale]].includes(String(body.budget))) {
    return NextResponse.json({ message: message("Please check the required fields.", "Controleer de verplichte velden.") }, { status: 400 });
  }

  const email = String(body.email).trim().toLowerCase();
  if (!emailPattern.test(email) || email.startsWith(".") || email.includes("..") || email.includes(".@") || String(body.message).trim().length < 20) {
    return NextResponse.json({ message: message("Please enter a valid email and a short project description.", "Vul een geldig e-mailadres en een korte projectbeschrijving in.") }, { status: 400 });
  }

  const smtpUser = process.env.GMAIL_SMTP_USER;
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  const configuredRecipient = process.env.CONTACT_RECIPIENT_EMAIL;
  if (smtpUser !== recipient || configuredRecipient !== recipient || !appPassword) {
    console.error("Contact email configuration is incomplete.");
    return NextResponse.json(
      { message: message("Email delivery is temporarily unavailable. Your details are still here—please try again shortly.", "E-mailbezorging is tijdelijk niet beschikbaar. Uw gegevens blijven staan; probeer het binnenkort opnieuw.") },
      { status: 503 },
    );
  }

  if (tooFrequent(email)) {
    return NextResponse.json({ message: message("Please wait a minute and try again.", "Wacht een minuut en probeer het opnieuw.") }, { status: 429, headers: { "Retry-After": "60" } });
  }
  const attribution = attributionFields
    .filter((key) => typeof body[key] === "string" && body[key].length <= 200 && body[key])
    .map((key) => `<li><strong>${safe(key)}:</strong> ${safe(body[key])}</li>`)
    .join("");

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: {
      user: smtpUser,
      pass: appPassword,
    },
  });

  try {
    await transporter.sendMail({
      from: `Bear Grid Website <${smtpUser}>`,
      to: configuredRecipient,
      replyTo: email,
      subject: `Bear Grid enquiry — ${String(body.company).slice(0, 100)} — ${String(body.need).slice(0, 100)}`,
      text: `New Bear Grid enquiry\n\nName: ${String(body.name)}\nCompany: ${String(body.company)}\nHelp needed: ${String(body.need)}\nChallenge: ${String(body.message)}\nBudget: ${String(body.budget)}\nTimeline: ${String(body.timeline)}\nEmail: ${email}`,
      html: `<h2>New Bear Grid enquiry</h2><p><strong>Name:</strong> ${safe(body.name)}</p><p><strong>Company:</strong> ${safe(body.company)}</p><p><strong>Help needed:</strong> ${safe(body.need)}</p><p><strong>Challenge:</strong><br>${safe(body.message).replace(/\n/g, "<br>")}</p><p><strong>Budget:</strong> ${safe(body.budget)}</p><p><strong>Timeline:</strong> ${safe(body.timeline)}</p><p><strong>Email:</strong> ${safe(email)}</p>${attribution ? `<h3>Attribution</h3><ul>${attribution}</ul>` : ""}`,
    });
  } catch (error) {
    logDeliveryError(error);
    return NextResponse.json(
      { message: message("We could not deliver your enquiry. Your details are still here—please try again.", "We konden uw aanvraag niet bezorgen. Uw gegevens blijven staan; probeer het opnieuw.") },
      { status: 502 },
    );
  }

  // The office has already accepted the enquiry. Do not invite a second submission.
  try {
    await transporter.sendMail({
      from: `Bear Grid <${smtpUser}>`,
      to: email,
      replyTo: recipient,
      subject: message("We received your enquiry — Bear Grid", "We hebben uw aanvraag ontvangen — Bear Grid"),
      text: isNl ? `Bedankt dat u contact heeft opgenomen met Bear Grid.\n\nWe hebben uw aanvraag ontvangen en beoordelen deze zo snel mogelijk. Normaal gesproken reageren we binnen twee werkdagen.\n\nU kunt ons ook bereiken via WhatsApp:\n${whatsappUrl}\n\nBear Grid\n${recipient}\nhttps://beargridsolutions.com` : `Thanks for contacting Bear Grid.\n\nWe have received your enquiry and will review it shortly. We will normally reply within two business days.\n\nYou can also reach us on WhatsApp:\n${whatsappUrl}\n\nBear Grid\n${recipient}\nhttps://beargridsolutions.com`,
      html: isNl ? `<p>Bedankt dat u contact heeft opgenomen met Bear Grid.</p><p>We hebben uw aanvraag ontvangen en beoordelen deze zo snel mogelijk. Normaal gesproken reageren we binnen twee werkdagen.</p><p>U kunt ons ook bereiken via WhatsApp:<br><a href="${whatsappUrl}">${whatsappUrl}</a></p><p>Bear Grid<br>${recipient}<br><a href="https://beargridsolutions.com">https://beargridsolutions.com</a></p>` : `<p>Thanks for contacting Bear Grid.</p><p>We have received your enquiry and will review it shortly. We will normally reply within two business days.</p><p>You can also reach us on WhatsApp:<br><a href="${whatsappUrl}">${whatsappUrl}</a></p><p>Bear Grid<br>${recipient}<br><a href="https://beargridsolutions.com">https://beargridsolutions.com</a></p>`,
    });
  } catch (error) {
    logDeliveryError(error);
  }

  return NextResponse.json({ message: message("Thank you. We have received your enquiry and will contact you shortly.", "Dank u. We hebben uw aanvraag ontvangen en nemen binnenkort contact met u op.") });
}

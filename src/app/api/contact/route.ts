import { createHmac } from "node:crypto";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CAREER_JOBS } from "@/data/careers";
import { BROCHURE_FILES, PRODUCT_NAMES } from "@/data/brochures";

export const runtime = "nodejs";

const CONTACT_REQUIRED_ENV = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "SMTP_USER",
  "SMTP_PASS",
  "MAIL_FROM",
  "MAIL_TO_ENQUIRIES",
] as const;
const missingContactEnv = CONTACT_REQUIRED_ENV.filter(name => !process.env[name]?.trim());
if (missingContactEnv.length) {
  console.error(`CONTACT_CONFIG_MISSING: ${missingContactEnv.join(", ")}`);
}

// Only PDFs with an existing, product-specific source are eligible for secure access.

const requestWindows = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const MAX_RESUME_BYTES = 4 * 1024 * 1024;
const MAX_REQUEST_BYTES = 5 * 1024 * 1024;
const ALLOWED_INTERESTS = new Set(["Cockpit", "SDV", "Telematics", "AI Engineering", "Staffing", "Investor Discussion", "Partnership", "Careers"]);

type FieldErrors = Record<string, string>;

function jsonError(error: string, status: number, errors?: FieldErrors) {
  return NextResponse.json({ ok: false, error, ...(errors ? { errors } : {}) }, { status });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function phoneDigits(value: string) {
  return value.replace(/[\s()+-]/g, "");
}

function isRateLimited(request: Request) {
  const now = Date.now();
  for (const [ip, window] of requestWindows) {
    if (window.resetAt <= now) requestWindows.delete(ip);
  }
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const entry = requestWindows.get(ip);
  if (!entry || entry.resetAt <= now) {
    requestWindows.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count += 1;
  return false;
}

function istTimestamp() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "long",
  }).format(new Date());
}

function brochureToken(slug: string) {
  const secret = process.env.BROCHURE_TOKEN_SECRET;
  if (!secret || secret.length < 32) return null;
  const serialized = JSON.stringify({ slug, expiry: Math.floor(Date.now() / 1000) + 30 * 60 });
  const payload = Buffer.from(serialized).toString("base64url");
  const signature = createHmac("sha256", secret).update(serialized).digest("base64url");
  return `${payload}.${signature}`;
}

function fileSignatureIsValid(extension: string, bytes: Buffer) {
  if (extension === "pdf") return bytes.subarray(0, 5).toString() === "%PDF-";
  if (extension === "doc") return bytes.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  if (extension === "docx") return bytes.subarray(0, 2).toString() === "PK";
  return false;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    console.error("CONTACT_VALIDATION_ERROR");
    return jsonError("CONTACT_VALIDATION_ERROR", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    console.error("CONTACT_VALIDATION_ERROR");
    return jsonError("CONTACT_VALIDATION_ERROR", 400);
  }

  // Honeypot posts are deliberately accepted without email or brochure access.
  if (field(form, "website")) return NextResponse.json({ ok: true });
  if (isRateLimited(request)) {
    console.error("CONTACT_RATE_LIMIT");
    return jsonError("CONTACT_RATE_LIMIT", 429);
  }

  const name = field(form, "name");
  const email = field(form, "email");
  const company = field(form, "company");
  const phone = field(form, "phone");
  const interest = field(form, "interest");
  const message = field(form, "message");
  const rawType = field(form, "type").toLowerCase();
  const productSlug = field(form, "product").toLowerCase();
  const requestedRoleSlug = (field(form, "roleSlug") || field(form, "role")).toLowerCase();
  const experience = field(form, "experience");
  const linkedin = field(form, "linkedin");
  const coverNote = field(form, "coverNote");
  const action = field(form, "action").toLowerCase();
  const applicationMode = rawType === "careers" || productSlug === "careers";
  const brochureMode = !applicationMode && rawType === "brochure" && Boolean(PRODUCT_NAMES[productSlug] && BROCHURE_FILES[productSlug]);
  const errors: FieldErrors = {};

  if (name.length < 2 || name.length > 120) errors.name = "Enter a name between 2 and 120 characters.";
  if (!validEmail(email)) errors.email = "Enter a valid email address.";
  if (company.length > 160) errors.company = "Company name must be 160 characters or fewer.";
  if (phone.length > 30) errors.phone = "Phone number must be 30 characters or fewer.";
  if (message.length > 5000) errors.message = "Message must be 5,000 characters or fewer.";
  if (experience.length > 40) errors.experience = "Enter experience in years.";
  if (linkedin.length > 500) errors.linkedin = "LinkedIn URL must be 500 characters or fewer.";
  if (coverNote.length > 1000) errors.coverNote = "Cover note must be 1,000 characters or fewer.";
  if (rawType && !["careers", "brochure", "enquiry", "contact"].includes(rawType)) errors.type = "Choose a valid submission type.";

  if (applicationMode) {
    if (!/^\d{7,15}$/.test(phoneDigits(phone))) errors.phone = "Enter a phone number with 7 to 15 digits.";
    if (!/^(?:\d{1,2})(?:\.\d{1,2})?$/.test(experience) || Number(experience) > 70) errors.experience = "Enter valid total experience in years (0 to 70).";
    if (linkedin) {
      try {
        const url = new URL(linkedin);
        if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) errors.linkedin = "Enter a valid LinkedIn URL.";
      } catch {
        errors.linkedin = "Enter a valid LinkedIn URL.";
      }
    }
  } else if (brochureMode) {
    if (!company) errors.company = "Company name is required for brochure access.";
    if (!/^\d{7,15}$/.test(phoneDigits(phone))) errors.phone = "Enter a phone number with 7 to 15 digits.";
    if (action !== "view" && action !== "download") errors.action = "Choose whether you want to view or download the brochure.";
  } else {
    if (!company) errors.company = "Company name is required.";
    if (phone && !/^\d{7,15}$/.test(phoneDigits(phone))) errors.phone = "Enter a phone number with 7 to 15 digits, or leave it blank.";
    if (!ALLOWED_INTERESTS.has(interest)) errors.interest = "Select a valid interest area.";
    if (message.length < 10) errors.message = "Message must contain at least 10 characters.";
  }

  if (Object.keys(errors).length) {
    console.error("CONTACT_VALIDATION_ERROR");
    return jsonError("CONTACT_VALIDATION_ERROR", 400, errors);
  }

  // The workflow itself establishes the Careers interest; it is not a required client field.
  const matchingRole = applicationMode ? CAREER_JOBS.find(job => job.slug === requestedRoleSlug) : undefined;
  const roleTitle = matchingRole?.title || "General Application";
  const roleSlug = matchingRole?.slug || "";
  const productName = brochureMode ? PRODUCT_NAMES[productSlug] : (PRODUCT_NAMES[productSlug] || "");
  const date = istTimestamp();
  const pageUrl = request.headers.get("referer") || `${new URL(request.url).origin}/contact`;
  const rows: Array<[string, string]> = [
    ["Name", name], ["Email", email], ["Phone", phone || "—"], ["Company", company || "—"],
    ["Interest", applicationMode ? "Careers" : (brochureMode ? "Product brochure" : interest)],
  ];
  if (applicationMode) {
    rows.push(["Role", roleTitle], ["Role slug", roleSlug || "General application"], ["Total experience (years)", experience], ["Current company", company || "—"], ["LinkedIn URL", linkedin || "—"], ["Cover note", coverNote || "—"]);
    const resumeValue = form.get("resume");
    if (resumeValue instanceof File && resumeValue.size > 0) rows.push(["Resume", resumeValue.name]);
  } else if (brochureMode) {
    rows.push(["Product", productName], ["Message", message || "—"], ["Requested action", action]);
  } else {
    rows.push(["Product / topic", PRODUCT_NAMES[productSlug] || interest], ["Message", message]);
  }
  rows.push(["Submitted (IST)", date], ["Page URL", pageUrl]);

  let attachments: { filename: string; content: Buffer; contentType: string }[] | undefined;
  const resumeValue = form.get("resume");
  if (applicationMode && resumeValue instanceof File && resumeValue.size > 0) {
    if (resumeValue.size > MAX_RESUME_BYTES) return jsonError("Resume must be 4 MB or smaller.", 400, { resume: "Resume must be 4 MB or smaller." });
    const filename = resumeValue.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 150);
    const extension = filename.toLowerCase().split(".").pop() || "";
    const resumeBytes = Buffer.from(await resumeValue.arrayBuffer());
    if (!fileSignatureIsValid(extension, resumeBytes)) return jsonError("Resume must be a valid PDF, DOC, or DOCX file.", 400, { resume: "Upload a valid PDF, DOC, or DOCX file." });
    attachments = [{ filename, content: resumeBytes, contentType: resumeValue.type || "application/octet-stream" }];
  } else if (applicationMode && resumeValue && typeof resumeValue !== "string") {
    return jsonError("Invalid resume file.", 400, { resume: "Choose a valid PDF, DOC, or DOCX file." });
  } else if (applicationMode && typeof resumeValue === "string" && resumeValue.trim()) {
    return jsonError("Invalid resume file.", 400, { resume: "Choose a valid PDF, DOC, or DOCX file." });
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM;
  const to = applicationMode ? process.env.MAIL_TO_CAREERS : process.env.MAIL_TO_ENQUIRIES;
  const secureSetting = process.env.SMTP_SECURE;
  const tokenSecret = brochureMode ? process.env.BROCHURE_TOKEN_SECRET : undefined;
  const enquiryRecipientIsInvalid = !applicationMode && !brochureMode && to?.toLowerCase() !== "india@samsanlabs.com";
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass || !from || !to || to.includes(",") || !validEmail(to) || !["true", "false"].includes(secureSetting || "") || enquiryRecipientIsInvalid || (brochureMode && (!tokenSecret || tokenSecret.length < 32))) {
    if (brochureMode && (!tokenSecret || tokenSecret.length < 32)) {
      console.error("BROCHURE_TOKEN_CONFIG_MISSING");
      return jsonError("BROCHURE_TOKEN_CONFIG_MISSING", 503);
    }
    const missing: string[] = CONTACT_REQUIRED_ENV.filter(key => !process.env[key]?.trim());
    if (enquiryRecipientIsInvalid) missing.push("MAIL_TO_ENQUIRIES (must be india@samsanlabs.com)");
    console.error(`CONTACT_CONFIG_MISSING: ${missing.length ? missing.join(", ") : "invalid SMTP configuration"}`);
    return jsonError("CONTACT_CONFIG_MISSING", 503);
  }

  const safeHeader = (value: string) => value.replace(/[\r\n]+/g, " ").trim();
  const subject = applicationMode
    ? `[Careers] Application: ${safeHeader(roleTitle)} - ${safeHeader(name)}`
    : brochureMode
      ? `[Brochure] ${safeHeader(productName)} - ${safeHeader(name)} (${safeHeader(company)})`
      : `[Project Enquiry] ${safeHeader(interest)} - ${safeHeader(name)} (${safeHeader(company)})`;
  const textBody = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const htmlRows = rows.map(([label, value]) => `<tr><th style="text-align:left;padding:8px;border:1px solid #dbe3ec">${escapeHtml(label)}</th><td style="padding:8px;border:1px solid #dbe3ec;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`).join("");

  try {
    const transporter = nodemailer.createTransport({ host, port, secure: secureSetting === "true", auth: { user, pass } });
    const delivery = await transporter.sendMail({
      from,
      to,
      replyTo: email,
      subject,
      text: textBody,
      html: `<table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif">${htmlRows}</table>`,
      attachments,
    });
    if (!applicationMode && !brochureMode && !delivery.accepted.some(address => String(address).toLowerCase() === to.toLowerCase())) {
      console.error("SMTP_SEND_FAILED");
      return jsonError("SMTP_SEND_FAILED", 502);
    }
    const token = brochureMode ? brochureToken(productSlug) : null;
    if (brochureMode && !token) {
      console.error("BROCHURE_TOKEN_CONFIG_MISSING");
      return jsonError("Brochure access could not be prepared. Please contact us.", 503);
    }
    return NextResponse.json({ ok: true, ...(token ? { token } : {}) });
  } catch (error) {
    const mailError = error as { code?: string; responseCode?: number; command?: string };
    const authFailure = mailError.code === "EAUTH" || mailError.responseCode === 535 || /AUTH/i.test(mailError.command || "");
    const connectionFailure = ["ECONNECTION", "ETIMEDOUT", "ESOCKET", "ECONNREFUSED", "EDNS", "ETLS", "ECONNRESET"].includes(mailError.code || "");
    const errorCode = authFailure ? "SMTP_AUTH_FAILED" : connectionFailure ? "SMTP_CONNECTION_FAILED" : "SMTP_SEND_FAILED";
    console.error(errorCode);
    return jsonError(errorCode, 502);
  }
}

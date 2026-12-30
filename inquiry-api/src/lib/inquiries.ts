import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

export const INQUIRY_TYPES = [
  "aircraft_management",
  "maintenance_oversight",
  "acquisitions_sales",
  "crew_charter",
  "charter",
  "contract_flying",
  "other",
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export type InquiryInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  message: string;
};

export type InquiryRow = {
  id: string | number;
  name: string;
  company: string;
  email: string;
  phone: string;
  inquiry_type: string;
  message: string;
  created_at: string | Date;
};

const ALLOWED_ORIGINS = new Set([
  "https://vaportrailsaviation.com",
  "https://www.vaportrailsaviation.com",
  "http://vaportrailsaviation.com",
  "http://www.vaportrailsaviation.com",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PER_WINDOW = 5;
const MAX_BODY_BYTES = 16_384;

export function corsHeaders(origin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

export function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return (
      (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
      (url.protocol === "http:" || url.protocol === "https:")
    );
  } catch {
    return false;
  }
}

export function json(body: unknown, status: number, origin: string | null): Response {
  return Response.json(body, { status, headers: { ...corsHeaders(origin), "Cache-Control": "no-store" } });
}

function clip(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function clipMessage(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}

export function parseInquiry(raw: unknown): { ok: true; value: InquiryInput; honeypot: boolean } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "invalid_body" };
  const body = raw as Record<string, unknown>;
  const honeypot = clip(body.website ?? body.company_url ?? "", 200) !== "";
  const name = clip(body.name, 120);
  const company = clip(body.company, 160);
  const email = clip(body.email, 254).toLowerCase();
  const phone = clip(body.phone, 40);
  const inquiryType = clip(body.inquiryType ?? body.inquiry_type, 40) as InquiryType;
  const message = clipMessage(body.message, 5000);

  if (name.length < 1) return { ok: false, error: "name_required" };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "email_invalid" };
  if (!INQUIRY_TYPES.includes(inquiryType)) return { ok: false, error: "inquiry_type_invalid" };
  if (message.length < 1) return { ok: false, error: "message_required" };

  return { ok: true, honeypot, value: { name, company, email, phone, inquiryType, message } };
}

export async function readJsonBody(request: Request): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
    throw new Error("body_too_large");
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new Error("body_too_large");
  if (!text) return null;
  return JSON.parse(text) as unknown;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  return createHash("sha256").update(`vta-inquiry:${ip}`).digest("hex");
}

export async function tooManyRequests(request: Request): Promise<boolean> {
  const ipHash = hashIp(clientIp(request));
  await sql("delete from inquiry_rate_limits where created_at < now() - interval '1 day'");
  const rows = await sql<{ count: string }>(
    "select count(*)::text as count from inquiry_rate_limits where ip_hash = $1 and created_at > now() - interval '15 minutes'",
    [ipHash],
  );
  const count = Number(rows[0]?.count ?? "0");
  if (count >= MAX_PER_WINDOW) return true;
  await sql("insert into inquiry_rate_limits (ip_hash) values ($1)", [ipHash]);
  return false;
}

export async function saveInquiry(input: InquiryInput): Promise<InquiryRow> {
  const rows = await sql<InquiryRow>(
    `insert into inquiries (name, company, email, phone, inquiry_type, message)
     values ($1, $2, $3, $4, $5, $6)
     returning id, name, company, email, phone, inquiry_type, message, created_at`,
    [input.name, input.company, input.email, input.phone, input.inquiryType, input.message],
  );
  return rows[0];
}

export async function listInquiries(): Promise<InquiryRow[]> {
  return sql<InquiryRow>(
    `select id, name, company, email, phone, inquiry_type, message, created_at
     from inquiries
     order by created_at desc
     limit 500`,
  );
}

export function readSecretAuthorized(request: Request): boolean {
  const expected = process.env.INQUIRY_READ_SECRET?.trim() ?? "";
  if (expected === "") return false;
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function notifyAssistant(input: InquiryInput): Promise<void> {
  const secret = process.env.BOT_WEBHOOK_SECRET?.trim() ?? "";
  if (secret === "") return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    await fetch("https://api2.cursor.sh/automations/webhook/075ca91a-7899-5c33-9585-502dbc516ac7", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({
        type: "inquiry",
        name: input.name,
        company: input.company,
        email: input.email,
        phone: input.phone,
        inquiryType: input.inquiryType,
        message: input.message,
      }),
      signal: controller.signal,
    });
  } catch {
    // Saving already succeeded; the visitor still sees success.
  } finally {
    clearTimeout(timer);
  }
}

export function serializeInquiry(row: InquiryRow) {
  return {
    id: String(row.id),
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    inquiryType: row.inquiry_type,
    message: row.message,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

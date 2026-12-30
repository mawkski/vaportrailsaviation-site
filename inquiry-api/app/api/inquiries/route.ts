import {
  corsHeaders,
  isAllowedOrigin,
  json,
  listInquiries,
  notifyAssistant,
  parseInquiry,
  readJsonBody,
  readSecretAuthorized,
  saveInquiry,
  serializeInquiry,
  tooManyRequests,
} from "../../../src/lib/inquiries";

export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin");
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin)) {
    return json({ ok: false, error: "origin_not_allowed" }, 403, origin);
  }

  let raw: unknown;
  try {
    raw = await readJsonBody(request);
  } catch {
    return json({ ok: false, error: "invalid_body" }, 400, origin);
  }

  const parsed = parseInquiry(raw);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400, origin);

  try {
    if (await tooManyRequests(request)) {
      return json({ ok: false, error: "rate_limited" }, 429, origin);
    }
    if (parsed.honeypot) {
      return json({ ok: true }, 200, origin);
    }
    const saved = await saveInquiry(parsed.value);
    await notifyAssistant(parsed.value);
    return json({ ok: true, id: String(saved.id) }, 200, origin);
  } catch {
    return json({ ok: false, error: "save_failed" }, 500, origin);
  }
}

export async function GET(request: Request) {
  const origin = request.headers.get("origin");
  if (!readSecretAuthorized(request)) {
    return json({ ok: false, error: "unauthorized" }, 401, origin);
  }
  try {
    const rows = await listInquiries();
    return json({ ok: true, inquiries: rows.map(serializeInquiry) }, 200, origin);
  } catch {
    return json({ ok: false, error: "list_failed" }, 500, origin);
  }
}

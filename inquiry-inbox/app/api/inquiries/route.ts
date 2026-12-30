import { requireIdentity } from "../../../cursor/identity";
import { loadInquiries } from "../../../src/lib/inquiries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const result = await loadInquiries();
  if (result.error) {
    return Response.json({ ok: false, error: result.error }, { status: 502, headers: { "Cache-Control": "private, no-store" } });
  }
  return Response.json(
    { ok: true, inquiries: result.inquiries },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

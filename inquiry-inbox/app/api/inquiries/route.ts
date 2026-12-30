import { requireIdentity } from "../../../cursor/identity";
import { canViewInbox } from "../../../src/lib/access";
import { loadInquiries } from "../../../src/lib/inquiries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!canViewInbox(identity)) {
    return Response.json(
      { ok: false, error: "forbidden" },
      { status: 403, headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const result = await loadInquiries();
  if (result.error) {
    return Response.json({ ok: false, error: result.error }, { status: 502, headers: { "Cache-Control": "private, no-store" } });
  }
  return Response.json(
    { ok: true, inquiries: result.inquiries },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

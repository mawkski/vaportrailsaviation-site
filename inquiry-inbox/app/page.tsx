import { headers } from "next/headers";
import { getIdentity } from "../cursor/identity";
import { canViewInbox } from "../src/lib/access";
import { inquiryTypeLabel, loadInquiries } from "../src/lib/inquiries";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const identity = await getIdentity(await headers());
  if (!identity.verified) {
    return (
      <main style={mainStyle}>
        <p style={eyebrowStyle}>Vapor Trails Aviation</p>
        <h1 style={titleStyle}>Inbox</h1>
        <p>Sign in with Grok Bot to view inquiries.</p>
      </main>
    );
  }

  if (!canViewInbox(identity)) {
    return (
      <main style={mainStyle}>
        <p style={eyebrowStyle}>Vapor Trails Aviation</p>
        <h1 style={titleStyle}>Inbox</h1>
        <p>This inbox is only for the owner.</p>
      </main>
    );
  }

  const { inquiries, error } = await loadInquiries();
  const viewer = identity.kind === "person" && identity.name ? identity.name : "Owner";

  return (
    <main style={mainStyle}>
      <p style={eyebrowStyle}>Vapor Trails Aviation</p>
      <h1 style={titleStyle}>Inquiry inbox</h1>
      <p style={{ color: "#8a8e95", marginTop: 0 }}>Signed in as {viewer}. Newest inquiries first.</p>
      {identity.simulated ? (
        <p style={{ color: "#8a8e95", fontSize: 13 }}>Local preview uses a simulated viewer.</p>
      ) : null}
      {error ? <p style={{ color: "#e8b4b4" }}>{error}</p> : null}
      {!error && inquiries.length === 0 ? <p>No inquiries yet.</p> : null}
      <div style={{ display: "grid", gap: 18, marginTop: 28 }}>
        {inquiries.map((inquiry) => (
          <article
            key={inquiry.id}
            style={{
              border: "1px solid rgba(200,204,210,.16)",
              padding: "22px 22px 18px",
              background: "rgba(255,255,255,.02)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <strong style={{ color: "#eceef1", fontWeight: 500 }}>{inquiry.name}</strong>
              <time dateTime={inquiry.createdAt} style={{ color: "#8a8e95", fontSize: 13 }}>
                {new Date(inquiry.createdAt).toLocaleString("en-US", { timeZone: "America/New_York" })} ET
              </time>
            </div>
            <p style={{ margin: "8px 0 0", color: "#8a8e95", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase" }}>
              {inquiryTypeLabel(inquiry.inquiryType)}
            </p>
            <p style={{ margin: "12px 0 0" }}>
              {inquiry.company ? `${inquiry.company} · ` : ""}
              <a href={`mailto:${inquiry.email}`} style={{ color: "#eceef1" }}>
                {inquiry.email}
              </a>
              {inquiry.phone ? ` · ${inquiry.phone}` : ""}
            </p>
            <p style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}>{inquiry.message}</p>
          </article>
        ))}
      </div>
    </main>
  );
}

const mainStyle = { maxWidth: 860, margin: "0 auto", padding: "64px 24px 80px" } as const;
const eyebrowStyle = {
  letterSpacing: "0.28em",
  textTransform: "uppercase",
  fontSize: 12,
  color: "#8a8e95",
} as const;
const titleStyle = { fontWeight: 400, color: "#eceef1", fontSize: 40, margin: "8px 0 12px" } as const;

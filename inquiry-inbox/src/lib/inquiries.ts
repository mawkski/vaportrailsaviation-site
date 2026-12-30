export type Inquiry = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
  createdAt: string;
};

const TYPE_LABELS: Record<string, string> = {
  aircraft_management: "Aircraft Management",
  maintenance_oversight: "Maintenance Oversight",
  acquisitions_sales: "Acquisitions & Sales",
  crew_charter: "Crew & Charter Coordination",
  charter: "Charter",
  contract_flying: "Contract Flying",
  other: "Other",
};

export function inquiryTypeLabel(value: string): string {
  return TYPE_LABELS[value] ?? value;
}

export async function loadInquiries(): Promise<{ inquiries: Inquiry[]; error: string | null }> {
  const base = (process.env.INQUIRY_API_URL?.trim() || "http://127.0.0.1:4311").replace(/\/$/, "");
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  const secret =
    process.env.INQUIRY_READ_SECRET?.trim() || (published ? "" : "local-dev-inquiry-read-secret");
  if (!secret) return { inquiries: [], error: "Could not load inquiries." };
  try {
    const response = await fetch(`${base}/api/inquiries`, {
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
    });
    if (!response.ok) {
      return { inquiries: [], error: "Could not load inquiries." };
    }
    const data = (await response.json()) as { inquiries?: Inquiry[] };
    return { inquiries: Array.isArray(data.inquiries) ? data.inquiries : [], error: null };
  } catch {
    return { inquiries: [], error: "Could not load inquiries." };
  }
}

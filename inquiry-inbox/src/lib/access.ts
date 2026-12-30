import type { VerifiedIdentity } from "../../cursor/identity";

/** Cursor user id of the app owner. Only this person may read inquiries. */
const OWNER_USER_ID = 415708637;

export function canViewInbox(identity: VerifiedIdentity): boolean {
  if (identity.kind !== "person") return false;
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  if (!published) return true;
  return identity.userId === OWNER_USER_ID;
}

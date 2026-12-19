/** Deployment edition is selected by the desktop payload at launch. */
export function isEssayEdition() {
  return process.env.TRUEDRAFT_EDITION !== "planner";
}

/** Loopback cookies are shared across ports, so the editions need separate session names. */
export function sessionCookiePrefix() {
  return isEssayEdition() ? "td-essays" : "td";
}

/** Public product names are independent; legacy profile identities stay stable. */
export function productName() { return isEssayEdition() ? "TrueDraft" : "CollegeAtlas"; }

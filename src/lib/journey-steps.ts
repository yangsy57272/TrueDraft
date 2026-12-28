/**
 * The seven steps of the application journey, in order. Shared by the journey page and the step
 * bar shown on each step's own page. Each step has its own colour so a student can tell at a glance
 * where they are; every colour passes WCAG AA (4.5:1) with white text.
 */
export const JOURNEY_STEPS = [
  { key: "profile", href: "/profile", paths: ["/profile"], color: "#32598d", soft: "#e5edf9" },
  { key: "majors", href: "/majors", paths: ["/majors"], color: "#735397", soft: "#eee7f5" },
  { key: "cds", href: "/cds", paths: ["/cds"], color: "#256a8c", soft: "#e3f0f5" },
  { key: "schools", href: "/schools/recommended", paths: ["/schools"], color: "#257262", soft: "#e2f1ea" },
  { key: "list", href: "/my-list", paths: ["/my-list"], color: "#9b542e", soft: "#faeadb" },
  { key: "essays", href: "/dashboard", paths: ["/dashboard", "/essays"], color: "#a14761", soft: "#f6e5ec" },
  { key: "track", href: "/my-list/deadlines", paths: ["/my-list/deadlines"], color: "#276d46", soft: "#e4f1e6" },
] as const;

export type JourneyStepKey = (typeof JOURNEY_STEPS)[number]["key"];

/** The step a page belongs to, if any (e.g. /schools/ohio-state → "schools"). */
export function stepForPath(pathname: string) {
  const i = JOURNEY_STEPS.findLastIndex((s) => s.paths.some((p) => pathname === p || pathname.startsWith(`${p}/`)));
  return i < 0 ? null : i;
}

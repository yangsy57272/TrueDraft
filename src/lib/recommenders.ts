/*
 * Recommendation letters: what to do next for each recommender, and a brag sheet to send them.
 * Deterministic planning from dates the student entered — no AI, nothing is sent to anyone.
 */
import { shiftDay } from "./application-schedule";
import type { Deadline } from "./deadlines";
import type { Recommender, StudentProfile } from "./planning";

/** Ask at least six weeks before the earliest deadline a letter is needed for. */
export const ASK_LEAD_DAYS = 42;
/** Follow up if there's no answer a week after asking. */
export const FOLLOW_UP_DAYS = 7;
/** Check the letter is in a week before the deadline. */
export const CONFIRM_BEFORE_DAYS = 7;

export type RecSchool = { id: string; name: string; status: string; deadlines: Deadline[] };
export type RecTaskKind = "ask" | "follow_up" | "send_materials" | "confirm" | "thank" | "replace";
export type RecTask = { id: string; recommenderId: string; name: string; kind: RecTaskKind; schools: string[]; dueDate: string | null; targetDate: string; late: boolean };

const APPLICATION_TYPES = new Set(["application", "early_action", "early_decision", "early_decision_2", "restrictive_early_action"]);
const CLOSED = new Set(["denied", "withdrawn"]);

/** The next open application deadline for a school on or after `today` (past dates are the planner's warnings, not letter targets). */
export function nextDeadline(s: RecSchool, today: string) {
  return s.deadlines.filter((d) => !d.done && APPLICATION_TYPES.has(d.type) && d.date >= today).map((d) => d.date).sort()[0] ?? null;
}

/** The linked schools still in play, and the earliest upcoming application deadline among them. */
export function linkedSchools(r: Pick<Recommender, "entryIds">, schools: RecSchool[], today: string) {
  const linked = schools.filter((s) => r.entryIds.includes(s.id) && !CLOSED.has(s.status));
  const dates = linked.map((s) => nextDeadline(s, today)).filter((d): d is string => Boolean(d)).sort();
  return { linked, due: dates[0] ?? null };
}

export function recommenderTasks(recommenders: Recommender[], schools: RecSchool[], today: string): RecTask[] {
  const tasks: RecTask[] = [];
  for (const r of recommenders) {
    const { linked, due } = linkedSchools(r, schools, today);
    if (!linked.length) continue;
    const base = { recommenderId: r.id, name: r.name, schools: linked.map((s) => s.name), dueDate: due };
    const add = (kind: RecTaskKind, target: string) => tasks.push({ ...base, id: `${r.id}:${kind}`, kind, targetDate: target < today ? today : target, late: target < today });
    switch (r.status) {
      case "not_asked":
        add("ask", due ? shiftDay(due, -ASK_LEAD_DAYS) : today);
        break;
      case "asked":
        add("follow_up", r.askedOn ? shiftDay(r.askedOn, FOLLOW_UP_DAYS) : today);
        break;
      case "agreed":
        if (!r.materialsSentOn) add("send_materials", today);
        if (due) add("confirm", shiftDay(due, -CONFIRM_BEFORE_DAYS));
        break;
      case "submitted":
        if (!r.thankedOn) add("thank", today);
        break;
      case "declined":
        add("replace", today);
        break;
    }
  }
  // A late ask is the same urgency as today's: show the most overdue first, then by date and name.
  return tasks.sort((a, b) => a.targetDate.localeCompare(b.targetDate) || Number(b.late) - Number(a.late) || a.name.localeCompare(b.name) || a.kind.localeCompare(b.kind));
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);

/**
 * A brag sheet: the facts a recommender needs, taken from the student's own profile. Written in
 * English because letters for most systems are written in English; the student edits before sending.
 */
export function bragSheet(profile: StudentProfile, r: Recommender, schools: RecSchool[], today: string, studentName = "") {
  const { linked } = linkedSchools(r, schools, today);
  const subject = words(r.subject);
  const related = subject.length ? profile.courses.filter((c) => words(c.name).some((w) => subject.includes(w))) : [];
  const lines: string[] = [];
  lines.push(`Recommendation request${studentName ? ` from ${studentName}` : ""}`, "");
  lines.push(`Dear ${r.name},`, "", "Thank you for considering writing a recommendation for me. Here is some information that may help.", "");
  if (linked.length) {
    lines.push("Where I'm applying (earliest deadline first):");
    const rows = linked.map((s) => ({ s, d: nextDeadline(s, today) }));
    rows.sort((a, b) => (a.d ?? "9999").localeCompare(b.d ?? "9999"));
    for (const { s, d } of rows) lines.push(`- ${s.name}${d ? ` — application deadline ${d}` : " — deadline to confirm"}`);
    lines.push("");
  }
  if (profile.intendedMajors.length) lines.push(`What I hope to study: ${profile.intendedMajors.map((m) => m.name).join(", ")}`, "");
  if (related.length) {
    lines.push(`Courses related to ${r.subject}:`);
    for (const c of related) lines.push(`- ${c.name}${c.result ? ` (${c.result})` : ""}`);
    lines.push("");
  }
  if (profile.activities.length) {
    lines.push("Activities I'm most proud of:");
    for (const a of profile.activities.slice(0, 5)) lines.push(`- ${[a.role, a.organization].filter((x) => x.trim()).join(", ")}${a.description.trim() ? `: ${a.description.trim()}` : ""}`);
    lines.push("");
  }
  if (profile.honors.length) {
    lines.push("Honors:");
    for (const h of profile.honors) lines.push(`- ${h.title}`);
    lines.push("");
  }
  if (profile.interests.trim()) lines.push(`What I enjoy learning about: ${profile.interests.trim()}`, "");
  lines.push("A moment from your class or our work together that I remember:", "[Write one specific memory here — it helps the letter more than anything above.]", "");
  lines.push("Please let me know if anything else would help. Thank you!");
  return lines.join("\n");
}

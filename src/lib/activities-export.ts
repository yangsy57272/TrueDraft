/*
 * Ready-to-paste activities lists for each application platform, built from the student's profile.
 * Pure and deterministic. It reformats what the student entered; it never writes new content.
 *
 * Limits used here are the platforms' published ones that TrueDraft relies on: Common App allows
 * 10 activities (position 50, organization 100, description 150 characters) and 5 honors (title
 * 100 characters); the UC application allows up to 20 activities and awards; UCAS has no activities
 * list (from 2026 entry its personal statement asks three questions). Students should still check
 * each portal, which is the final authority.
 */
import type { Activity, Honor, StudentProfile } from "./planning";

export const COMMON_APP = { activities: 10, honors: 5, position: 50, organization: 100, description: 150, honorTitle: 100 } as const;
export const UC = { entries: 20, description: 350 } as const;

export type Issue = "missing_role" | "missing_organization" | "missing_description" | "missing_grades" | "missing_hours" | "missing_weeks" | "choose_subtype" | "too_long" | "missing_level";

/** Common App activity type for each TrueDraft type; null subtype means the portal needs a choice. */
const COMMON_APP_TYPES: Record<Activity["type"], { label: string; choose?: string }> = {
  academic: { label: "Academic" },
  arts: { label: "Art" },
  athletics: { label: "Athletics", choose: "Athletics: Club or Athletics: JV/Varsity" },
  career: { label: "Career Oriented" },
  community_service: { label: "Community Service (Volunteer)" },
  computer_tech: { label: "Computer/Technology" },
  cultural: { label: "Cultural" },
  debate: { label: "Debate/Speech" },
  environmental: { label: "Environmental" },
  family: { label: "Family Responsibilities" },
  journalism: { label: "Journalism/Publication" },
  music: { label: "Music", choose: "Music: Instrumental or Music: Vocal" },
  research: { label: "Research" },
  robotics: { label: "Robotics" },
  science_math: { label: "Science/Math" },
  student_government: { label: "Student Govt./Politics" },
  work: { label: "Work (Paid)" },
  other: { label: "Other Club/Activity" },
};
const HONOR_LEVEL_LABEL: Record<Honor["level"], string | null> = { school: "School", regional: "State/Regional", national: "National", international: "International", other: null };

const grades = (g: number[]) => [...g].sort((a, b) => a - b);

export function commonAppActivity(a: Activity) {
  const type = COMMON_APP_TYPES[a.type];
  const position = a.role.trim();
  const organization = a.organization.trim();
  const description = a.description.trim();
  const counts = { position: position.length, organization: organization.length, description: description.length };
  const issues: Issue[] = [];
  if (!position) issues.push("missing_role");
  if (!organization) issues.push("missing_organization");
  if (!description) issues.push("missing_description");
  if (!a.grades.length) issues.push("missing_grades");
  if (a.hoursPerWeek == null) issues.push("missing_hours");
  if (a.weeksPerYear == null) issues.push("missing_weeks");
  if (type.choose) issues.push("choose_subtype");
  if (counts.position > COMMON_APP.position || counts.organization > COMMON_APP.organization || counts.description > COMMON_APP.description) issues.push("too_long");
  return {
    id: a.id,
    type: type.label,
    chooseType: type.choose ?? null,
    position,
    organization,
    description,
    grades: grades(a.grades),
    hoursPerWeek: a.hoursPerWeek ?? null,
    weeksPerYear: a.weeksPerYear ?? null,
    counts,
    issues,
  };
}

export function commonAppHonor(h: Honor) {
  const level = HONOR_LEVEL_LABEL[h.level];
  const title = h.title.trim();
  const issues: Issue[] = [];
  if (!h.grades.length) issues.push("missing_grades");
  if (!level) issues.push("missing_level");
  if (title.length > COMMON_APP.honorTitle) issues.push("too_long");
  return { id: h.id, title, grades: grades(h.grades), level, count: title.length, issues };
}

/** Common App: the first 10 activities and 5 honors in the student's own order (most important first). */
export function commonAppExport(profile: Pick<StudentProfile, "activities" | "honors">) {
  return {
    activities: profile.activities.slice(0, COMMON_APP.activities).map(commonAppActivity),
    honors: profile.honors.slice(0, COMMON_APP.honors).map(commonAppHonor),
    overflowActivities: profile.activities.slice(COMMON_APP.activities).map((a) => a.role || a.organization),
    overflowHonors: profile.honors.slice(COMMON_APP.honors).map((h) => h.title),
  };
}

const UC_CATEGORY: Partial<Record<Activity["type"], string>> = {
  community_service: "Volunteering / Community service",
  work: "Work experience",
  family: "Extracurricular activity",
  academic: "Educational preparation program or other coursework — choose the one that fits",
};

/** UC application: activities and awards share one list of up to 20 entries. */
export function ucExport(profile: Pick<StudentProfile, "activities" | "honors">) {
  const entries = [
    ...profile.activities.map((a) => {
      const issues: Issue[] = [];
      if (!a.description.trim()) issues.push("missing_description");
      if (!a.grades.length) issues.push("missing_grades");
      if (a.hoursPerWeek == null) issues.push("missing_hours");
      if (a.weeksPerYear == null) issues.push("missing_weeks");
      return { id: a.id, category: UC_CATEGORY[a.type] ?? "Extracurricular activity", name: [a.role, a.organization].filter((x) => x.trim()).join(" — "), description: a.description.trim(), grades: grades(a.grades), hoursPerWeek: a.hoursPerWeek ?? null, weeksPerYear: a.weeksPerYear ?? null, issues };
    }),
    ...profile.honors.map((h) => {
      const issues: Issue[] = [];
      if (!h.grades.length) issues.push("missing_grades");
      if (!HONOR_LEVEL_LABEL[h.level]) issues.push("missing_level");
      return { id: h.id, category: "Award or honor", name: h.title.trim(), description: HONOR_LEVEL_LABEL[h.level] ? `Level of recognition: ${HONOR_LEVEL_LABEL[h.level]}` : "", grades: grades(h.grades), hoursPerWeek: null, weeksPerYear: null, issues };
    }),
  ];
  return { entries: entries.slice(0, UC.entries), overflow: entries.slice(UC.entries).map((e) => e.name) };
}

const ACADEMIC = new Set<Activity["type"]>(["academic", "research", "science_math", "computer_tech", "robotics", "debate", "journalism"]);

/**
 * UCAS has no activities list. From 2026 entry the personal statement asks three questions; this sorts
 * activities into the two that use them, as raw material for the student's own writing.
 */
export function ucasExport(profile: Pick<StudentProfile, "activities" | "honors">) {
  const line = (a: Activity) => [a.role, a.organization].filter((x) => x.trim()).join(", ") + (a.description.trim() ? ` — ${a.description.trim()}` : "");
  return {
    studies: [...profile.activities.filter((a) => ACADEMIC.has(a.type)).map(line), ...profile.honors.map((h) => h.title.trim())],
    beyond: profile.activities.filter((a) => !ACADEMIC.has(a.type)).map(line),
  };
}

const gradeText = (g: number[]) => (g.length ? g.map((x) => `Grade ${x}`).join(", ") : "Grades not entered");

/** Plain text for "Copy all", in the order the platform asks for each field. */
export function commonAppText(ex: ReturnType<typeof commonAppExport>) {
  const acts = ex.activities.map((a, i) => [
    `Activity ${i + 1}`,
    `Activity type: ${a.chooseType ?? a.type}`,
    `Position/Leadership description: ${a.position}`,
    `Organization name: ${a.organization}`,
    `Description: ${a.description}`,
    `Participation grade levels: ${gradeText(a.grades)}`,
    `Hours per week: ${a.hoursPerWeek ?? "—"} · Weeks per year: ${a.weeksPerYear ?? "—"}`,
  ].join("\n"));
  const hons = ex.honors.map((h, i) => [`Honor ${i + 1}`, `Title: ${h.title}`, `Grade level: ${gradeText(h.grades)}`, `Level(s) of recognition: ${h.level ?? "—"}`].join("\n"));
  return [...acts, ...hons].join("\n\n");
}

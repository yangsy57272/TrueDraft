import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, recommenderSchema, type StudentProfile } from "@/lib/planning";
import { bragSheet, linkedSchools, recommenderTasks, type RecSchool } from "@/lib/recommenders";
import { profileToText } from "@/server/ai/planning-guard";

const dl = (date: string, type = "application", done = false) => ({ id: date + type, type, date, time: null, timeZone: "America/New_York", source: "test", done }) as RecSchool["deadlines"][number];
const SCHOOLS: RecSchool[] = [
  { id: "e1", name: "College A", status: "in_progress", deadlines: [dl("2027-01-05")] },
  { id: "e2", name: "College B", status: "planning", deadlines: [dl("2026-11-30"), dl("2027-02-01", "financial_aid")] },
  { id: "e3", name: "College C", status: "withdrawn", deadlines: [dl("2026-11-01")] },
];
const rec = (o: Record<string, unknown>) => recommenderSchema.parse({ id: "r1", name: "Ms. Li", ...o });

describe("recommender tasks", () => {
  it("uses the earliest upcoming application deadline among active linked schools", () => {
    const { linked, due } = linkedSchools(rec({ entryIds: ["e1", "e2", "e3"] }), SCHOOLS, "2026-10-01");
    expect(linked.map((s) => s.name)).toEqual(["College A", "College B"]);
    expect(due).toBe("2026-11-30");
    // A deadline that has passed is no longer a letter target.
    expect(linkedSchools(rec({ entryIds: ["e1", "e2"] }), SCHOOLS, "2026-12-06").due).toBe("2027-01-05");
    expect(recommenderTasks([rec({ entryIds: ["e2"] })], SCHOOLS, "2026-12-06")[0]).toMatchObject({ kind: "ask", targetDate: "2026-12-06", late: false, dueDate: null });
  });

  it("asks six weeks ahead, and flags a late ask", () => {
    const [onTime] = recommenderTasks([rec({ entryIds: ["e1"] })], SCHOOLS, "2026-10-01");
    expect(onTime).toMatchObject({ kind: "ask", targetDate: "2026-11-24", late: false, dueDate: "2027-01-05" });
    const [late] = recommenderTasks([rec({ entryIds: ["e2"] })], SCHOOLS, "2026-11-20");
    expect(late).toMatchObject({ kind: "ask", targetDate: "2026-11-20", late: true });
  });

  it("follows the letter through follow-up, materials, confirmation and thanks", () => {
    const today = "2026-11-01";
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "asked", askedOn: "2026-10-28" })], SCHOOLS, today)[0]).toMatchObject({ kind: "follow_up", targetDate: "2026-11-04" });
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "agreed" })], SCHOOLS, today).map((t) => t.kind)).toEqual(["send_materials", "confirm"]);
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "agreed", materialsSentOn: today })], SCHOOLS, today)[0]).toMatchObject({ kind: "confirm", targetDate: "2026-12-29" });
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "submitted" })], SCHOOLS, today)[0].kind).toBe("thank");
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "submitted", thankedOn: today })], SCHOOLS, today)).toEqual([]);
    expect(recommenderTasks([rec({ entryIds: ["e1"], status: "declined" })], SCHOOLS, today)[0].kind).toBe("replace");
  });

  it("puts the most overdue recommendation tasks first", () => {
    const today = "2026-11-20";
    const tasks = recommenderTasks([
      rec({ id: "a", name: "A. Li", entryIds: ["e1"], status: "asked", askedOn: "2026-11-10" }),
      rec({ id: "z", name: "Z. Wu", entryIds: ["e1"], status: "asked", askedOn: "2026-11-01" }),
      rec({ id: "b", name: "B. Tan", entryIds: ["e1"], status: "agreed", materialsSentOn: today }),
    ], SCHOOLS, today);
    expect(tasks.map((t) => [t.recommenderId, t.targetDate, t.late])).toEqual([
      ["z", today, true],
      ["a", today, true],
      ["b", "2026-12-29", false],
    ]);
  });

  it("ignores recommenders not linked to an active school", () => {
    expect(recommenderTasks([rec({ entryIds: ["e3"] }), rec({ id: "r2", name: "Mr. Wu" })], SCHOOLS, "2026-10-01")).toEqual([]);
  });
});

describe("brag sheet", () => {
  const profile: StudentProfile = {
    ...structuredClone(EMPTY_PROFILE),
    courses: [{ id: "c1", name: "Physics HL", level: "ib_hl", grade: 12, result: "7" }, { id: "c2", name: "History SL", level: "ib_sl", grade: 12 }],
    activities: [{ id: "a1", type: "robotics", role: "Build lead", organization: "Robotics Club", description: "Designed the drivetrain.", grades: [11], hoursPerWeek: 6, weeksPerYear: 30 }],
    honors: [{ id: "h1", title: "Physics Olympiad silver", level: "regional", grades: [11] }],
    intendedMajors: [{ id: "m1", name: "Mechanical Engineering", cipFamily: "14" }],
    recommenders: [],
  };

  it("lists linked schools by deadline, related courses and the student's own entries", () => {
    const text = bragSheet(profile, rec({ subject: "Physics", entryIds: ["e1", "e2"] }), SCHOOLS, "2026-10-01", "Mei");
    expect(text).toContain("Dear Ms. Li,");
    expect(text.indexOf("College B — application deadline 2026-11-30")).toBeLessThan(text.indexOf("College A — application deadline 2027-01-05"));
    expect(text).toContain("Courses related to Physics:\n- Physics HL (7)");
    expect(text).not.toContain("History SL");
    expect(text).toContain("Build lead, Robotics Club: Designed the drivetrain.");
    expect(text).toContain("[Write one specific memory here");
  });

  it("never sends recommenders to the AI", () => {
    expect(profileToText({ ...profile, recommenders: [rec({ notes: "Private note" })] })).not.toMatch(/Ms\. Li|Private note/);
  });
});

import { describe, expect, it } from "vitest";
import { commonAppExport, commonAppText, ucasExport, ucExport } from "@/lib/activities-export";
import type { Activity, Honor } from "@/lib/planning";

const act = (o: Partial<Activity> = {}): Activity => ({ id: Math.random().toString(36).slice(2), type: "robotics", role: "Build lead", organization: "Robotics Club", description: "Designed the drivetrain and taught CAD.", grades: [11, 10], hoursPerWeek: 6, weeksPerYear: 30, ...o });
const hon = (o: Partial<Honor> = {}): Honor => ({ id: Math.random().toString(36).slice(2), title: "Physics Olympiad silver", level: "regional", grades: [11], ...o });

describe("Common App export", () => {
  it("maps types, sorts grades and marks complete entries ready", () => {
    const [a] = commonAppExport({ activities: [act()], honors: [] }).activities;
    expect(a).toMatchObject({ type: "Robotics", position: "Build lead", grades: [10, 11], issues: [] });
  });

  it("flags missing details and portal-only choices", () => {
    const [a] = commonAppExport({ activities: [act({ type: "athletics", organization: "", hoursPerWeek: null, grades: [] })], honors: [] }).activities;
    expect(a.chooseType).toBe("Athletics: Club or Athletics: JV/Varsity");
    expect(a.issues).toEqual(expect.arrayContaining(["missing_organization", "missing_hours", "missing_grades", "choose_subtype"]));
  });

  it("checks character limits against the trimmed text students copy", () => {
    const { activities, honors } = commonAppExport({
      activities: [
        act({ role: ` ${"x".repeat(50)} `, organization: ` ${"x".repeat(100)} `, description: ` ${"x".repeat(150)} ` }),
        act({ description: ` ${"x".repeat(151)} ` }),
      ],
      honors: [hon({ title: ` ${"x".repeat(100)} ` }), hon({ title: ` ${"x".repeat(101)} ` })],
    });
    expect(activities[0]).toMatchObject({ counts: { position: 50, organization: 100, description: 150 }, issues: [] });
    expect(activities[1].issues).toContain("too_long");
    expect(honors[0]).toMatchObject({ count: 100, issues: [] });
    expect(honors[1].issues).toContain("too_long");
  });

  it("keeps the first 10 activities and 5 honors in the student's order and lists the rest", () => {
    const ex = commonAppExport({ activities: Array.from({ length: 12 }, (_, i) => act({ role: `Role ${i + 1}` })), honors: Array.from({ length: 6 }, (_, i) => hon({ title: `Honor ${i + 1}` })) });
    expect(ex.activities).toHaveLength(10);
    expect(ex.activities[0].position).toBe("Role 1");
    expect(ex.overflowActivities).toEqual(["Role 11", "Role 12"]);
    expect(ex.honors).toHaveLength(5);
    expect(ex.overflowHonors).toEqual(["Honor 6"]);
  });

  it("maps honor levels and needs a level for 'other'", () => {
    const { honors } = commonAppExport({ activities: [], honors: [hon(), hon({ level: "other" })] });
    expect(honors[0]).toMatchObject({ level: "State/Regional", issues: [] });
    expect(honors[1].issues).toContain("missing_level");
  });

  it("copies all fields as labelled plain text", () => {
    const text = commonAppText(commonAppExport({ activities: [act()], honors: [hon()] }));
    expect(text).toContain("Activity 1\nActivity type: Robotics\nPosition/Leadership description: Build lead");
    expect(text).toContain("Participation grade levels: Grade 10, Grade 11");
    expect(text).toContain("Honor 1\nTitle: Physics Olympiad silver");
  });
});

describe("UC and UCAS exports", () => {
  it("combines activities and awards into one list of up to 20", () => {
    const uc = ucExport({ activities: Array.from({ length: 19 }, () => act({ type: "work" })), honors: [hon(), hon({ title: "Debate finalist" })] });
    expect(uc.entries).toHaveLength(20);
    expect(uc.entries[0].category).toBe("Work experience");
    expect(uc.entries[19]).toMatchObject({ category: "Award or honor", name: "Physics Olympiad silver" });
    expect(uc.overflow).toEqual(["Debate finalist"]);
  });

  it("sorts UCAS material into studies and beyond-education questions", () => {
    const ucas = ucasExport({ activities: [act(), act({ type: "community_service", role: "Tutor", organization: "Homework club", description: "" })], honors: [hon()] });
    expect(ucas.studies).toEqual(["Build lead, Robotics Club — Designed the drivetrain and taught CAD.", "Physics Olympiad silver"]);
    expect(ucas.beyond).toEqual(["Tutor, Homework club"]);
  });
});

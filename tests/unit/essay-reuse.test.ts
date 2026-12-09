import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { classifyPrompt, planReuse, PROMPT_TYPES, type ReusePrompt } from "@/lib/essay-reuse";

const w = (limit: number) => ({ limit, unit: "words" as const });

describe("classifyPrompt", () => {
  it.each([
    ["Why are you interested in attending Columbia University? We encourage you to consider the aspect(s) that you find unique and compelling about Columbia.", w(150), "why_school"],
    ["Most students choose their intended major or area of study based on a passion or inspiration that’s developed over time – what passion or inspiration led you to choose this area of study?", w(300), "why_major"],
    ["Why medicine?", w(250), "why_major"],
    ["Why us?", w(250), "why_school"],
    ["Why here?", w(50), "why_school"],
    ["Briefly discuss your reasons for pursuing the major you have selected.", w(250), "why_major"],
    ["Discuss a major difficulty, your response and the effect it had on your studies.", w(350), "challenge"],
    ["What is your impression of Duke as a university and community, and why do you believe it is a good match for your goals, values, and interests?", w(250), "why_school"],
    ["Tell us about a challenge or adversity you’ve experienced and how that has impacted you as an individual.", { limit: null, unit: null }, "challenge"],
    ["Please briefly elaborate on an extracurricular activity or work experience of particular significance to you.", w(175), "activity"],
    ["At Columbia, students representing a wide range of perspectives are invited to live and learn together. Please describe how your perspective would contribute.", w(150), "community"],
    ["If you could teach a class on any one thing, whether academic or otherwise, what would it be?", w(150), "curiosity"],
    ["How has your family, culture and/or background shaped your lived experience?", { limit: null, unit: null }, "identity"],
    ["If your life had a theme song, what would it be?", { limit: 100, unit: "characters" as const }, "quick_take"],
    ["What brings you joy?", w(50), "quick_take"],
    ["Is there any additional information or extenuating circumstances the Admissions Committee should know when reviewing your application?", w(250), "additional_info"],
  ])("%s", (prompt, limit, type) => {
    expect(classifyPrompt(prompt, limit)).toBe(type);
  });

  it("puts every imported 2026–27 prompt in a known group, mostly into shareable ones", () => {
    const file = JSON.parse(readFileSync(path.join(process.cwd(), "data", "supplements", "2026-2027.json"), "utf8"));
    const types = file.schools.flatMap((s: { prompts: { prompt: string; limit: number | null; unit: "words" | "characters" | null }[] }) => s.prompts.map((p) => classifyPrompt(p.prompt, p)));
    expect(types.every((t: string) => (PROMPT_TYPES as readonly string[]).includes(t))).toBe(true);
    expect(types.filter((t: string) => t === "other").length / types.length).toBeLessThan(0.25);
  });
});

describe("planReuse", () => {
  const p = (entryId: string, school: string, order: number, prompt: string, limit: number): ReusePrompt => ({ entryId, school, slug: school.toLowerCase(), order, prompt, requirement: "Required", limit, unit: "words", limitText: `${limit} words` });
  const prompts = [
    p("a", "Alpha", 1, "Please briefly elaborate on an extracurricular activity that matters to you.", 150),
    p("b", "Beta", 1, "Describe the extracurricular activity you are most proud of.", 250),
    p("c", "Gamma", 1, "Tell us about one activity that has been meaningful to you.", 100),
    p("a", "Alpha", 2, "Why are you interested in attending Alpha?", 200),
    p("b", "Beta", 2, "Why us?", 150),
  ];
  const essays = [
    { id: "e1", title: "Personal statement", promptText: "Share an essay on any topic of your choice.", wordLimit: 650, draftWordCount: 600, applicationType: "personal_statement", listEntryId: null },
    { id: "e2", title: "Robotics activity", promptText: "Briefly elaborate on one of your extracurricular activities.", wordLimit: 150, draftWordCount: 140, applicationType: "supplemental", listEntryId: "a" },
  ];

  it("groups prompts, sizes the core draft at the longest limit and counts what can be reused", () => {
    const plan = planReuse(prompts, essays);
    const activity = plan.groups.find((g) => g.type === "activity")!;
    expect(activity.prompts.map((x) => x.school)).toEqual(["Beta", "Alpha", "Gamma"]);
    expect(activity.coreWords).toBe(250);
    expect(activity.reusable).toBe(2);
    expect(activity.essays.map((e) => e.id)).toEqual(["e2", "e1"]);
    // "Why us?" answers share structure only: nothing counts as reusable.
    expect(plan.groups.find((g) => g.type === "why_school")).toMatchObject({ reusable: 0, essays: [] });
    expect(plan).toMatchObject({ total: 5, schools: 3, reusable: 2, coreDrafts: 3 });
  });

  it("is empty with no prompts", () => {
    expect(planReuse([], essays)).toMatchObject({ groups: [], total: 0, reusable: 0, coreDrafts: 0 });
  });
});

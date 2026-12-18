import { describe, expect, it } from "vitest";
import { LAB_MODULES, moduleForEssay, labGuidance } from "@/content/writing-lab";
import { MODEL_ESSAYS } from "@/content/model-essays";

describe("original writing lab", () => {
  it("covers distinct prompt families with complete bilingual hands-on worksheets", () => {
    expect(new Set(LAB_MODULES.map(m => m.id)).size).toBe(17);
    for (const m of LAB_MODULES) for (const copy of [m.en, m.zh]) {
      expect(copy.prompts).toHaveLength(3); expect(copy.checks).toHaveLength(3);
      expect(copy.prompts.every(p => p.trim().length > 5)).toBe(true);
    }
    expect(moduleForEssay({ applicationType: "supplemental", prompt: "Describe a disagreement and what you learned." })).toBe("dialogue");
    expect(moduleForEssay({ applicationType: "why_school", prompt: "Why us?" })).toBe("why-school");
    expect(moduleForEssay({ applicationType: "personal_statement", prompt: "UCAS subject preparation" })).toBe("subject-statement");
  });
  it("selects bounded coaching guidance and connects every model to a real practice module", () => {
    const guidance = labGuidance({ applicationType: "personal_statement", prompt: "Your story", kind: "brainstorm" });
    expect(guidance.map(g => g.source)).toContain("TrueDraft original practice library / story");
    expect(guidance.map(g => g.source)).toContain("TrueDraft original practice library / montage");
    expect(guidance.reduce((n, g) => n + g.text.length, 0)).toBeLessThan(5000);
    expect(MODEL_ESSAYS.every(m => LAB_MODULES.some(p => m.lesson === p.id))).toBe(true);
    expect(MODEL_ESSAYS.every(m => m.notes.every(p => p.en && p.zh && p.text))).toBe(true);
  });
});

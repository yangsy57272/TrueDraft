import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("recommender tracker records a request, shows next steps and builds a brag sheet", async ({ page }) => {
  await signIn(page);
  const add = await page.request.post("/api/list", { data: { customSchoolName: "FICTIONAL Lakeside College" } });
  const { entry } = await add.json();
  await page.request.post(`/api/list/${entry.id}/deadlines`, { data: { type: "application", date: "2027-01-05", timeZone: "America/New_York", source: "FICTIONAL TEST" } });
  await page.request.put("/api/profile", { data: { profile: { activities: [{ id: "a1", type: "robotics", role: "Build lead", organization: "Robotics Club", description: "Designed the drivetrain.", grades: [11], hoursPerWeek: 6, weeksPerYear: 30 }] } } });

  await page.goto("/my-list/recommenders");
  await expect(page.getByRole("heading", { name: "Recommendation letters", level: 1 })).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Ms. Li");
  await page.getByLabel("Subject (optional)").fill("Physics");
  await page.getByLabel("FICTIONAL Lakeside College").check();
  await page.getByRole("button", { name: "Add recommender" }).click();
  await expect(page.getByText("Recommender added.")).toBeVisible();
  await expect(page.getByText("Ask Ms. Li for a recommendation")).toBeVisible();

  await page.getByRole("button", { name: "I asked today" }).click();
  await expect(page.getByText("Follow up with Ms. Li")).toBeVisible();
  await page.getByText("Brag sheet for this recommender").click();
  await expect(page.getByLabel("Brag sheet text")).toHaveValue(/FICTIONAL Lakeside College — application deadline 2027-01-05/);

  await page.goto("/my-list/hub");
  await expect(page.locator("#hub-recs").locator("..")).toContainText("Follow up with Ms. Li");
});

test("essay reuse planner groups supplement prompts and starts a draft from an existing essay", async ({ page }) => {
  await signIn(page);
  const schools = await (await page.request.get("/api/list")).json();
  expect(schools.entries).toEqual([]);
  // Two directory schools with recorded 2026–27 supplements.
  for (const slug of ["university-of-michigan-ann-arbor", "rice-university"]) {
    await page.goto(`/schools/${slug}`);
    await page.getByRole("button", { name: /Add to my list|Add as/ }).first().click();
    await expect(page.getByText(/On my list|已在清单中/).first()).toBeVisible();
  }
  const created = await page.request.post("/api/essays", { data: { title: "My why-major draft", applicationType: "supplemental", promptText: "What academic areas are you interested in exploring, and why?", wordLimit: 300, draft: "I started with a broken radio.", feedbackLanguage: "en" } });
  expect(created.ok()).toBe(true);

  await page.goto("/essays/reuse");
  await expect(page.getByRole("heading", { name: "Essay reuse planner", level: 1 })).toBeVisible();
  const major = page.getByRole("region", { name: "Why this major" });
  await expect(major).toContainText("My why-major draft");
  await major.getByRole("link", { name: /Start from: My why-major draft/ }).first().click();
  await expect(page.getByLabel(/Current draft/)).toHaveValue("I started with a broken radio.");
  await expect(page.getByLabel(/Exact essay prompt/)).not.toHaveValue("");
});

test("activities export lays out Common App fields with limits and copies them", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signIn(page);
  await page.goto("/profile/activities");
  await expect(page.getByRole("heading", { name: "No activities yet" })).toBeVisible();
  await page.request.put("/api/profile", { data: { profile: { activities: [{ id: "a1", type: "athletics", role: "Captain", organization: "Swim team", description: "Led training for 20 swimmers.", grades: [10, 11], hoursPerWeek: 8, weeksPerYear: null }], honors: [{ id: "h1", title: "Regional swimming medal", level: "regional", grades: [11] }] } } });
  await page.reload();
  await expect(page.getByText("Position / leadership · 7/50")).toBeVisible();
  await expect(page.getByText("Pick the exact type in the portal")).toBeVisible();
  await expect(page.getByText("Add weeks per year")).toBeVisible();
  await page.getByRole("button", { name: "Copy: Description" }).click();
  await expect(page.getByText("Copied: Description")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Led training for 20 swimmers.");
  await page.getByRole("tab", { name: "UCAS" }).click();
  await expect(page.getByText(/Question 3 — What else have you done/)).toBeVisible();
  await expect(page.getByRole("tabpanel")).toContainText("Captain, Swim team");
});

test("practical tools have no serious accessibility violations with data filled in", async ({ page }) => {
  await signIn(page);
  const { entry } = await (await page.request.post("/api/list", { data: { customSchoolName: "FICTIONAL Harbor College" } })).json();
  await page.request.post("/api/profile/recommenders", { data: { name: "Mr. Wu", entryIds: [entry.id], status: "agreed" } });
  await page.request.put("/api/profile", { data: { profile: { activities: [{ id: "a1", type: "music", role: "Cellist", organization: "Youth orchestra", description: "Principal cello.", grades: [11], hoursPerWeek: 5, weeksPerYear: 40 }] } } });
  for (const path of ["/my-list/recommenders", "/profile/activities"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  }
});

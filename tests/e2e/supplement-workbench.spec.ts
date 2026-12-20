import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { noHorizontalOverflow, signIn } from "./helpers";

test("unregistered student searches a school, uses its prompt worksheet and downloads it @mobile", async ({ page }) => {
  await page.goto("/supplement-library");
  await expect(page.getByRole("heading", { name: "School prompt library" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search schools" }).fill("Waterloo");
  await expect(page.getByRole("heading", { name: "University of Waterloo" })).toBeVisible();
  await expect(page.getByText("150 words", { exact: false }).first()).toBeVisible();
  await page.getByRole("textbox", { name: /A question or experience|The specific idea|Your direct answer/ }).first().fill("A real interest I explored in my own time.");
  await page.getByLabel("My evidence 1").fill("A fictional club project.");
  await page.getByLabel("Covered in my draft 1").check();
  await expect(page.getByText(/1\/\d+ marked covered/)).toBeVisible();
  await page.getByRole("button", { name: "Start / resume" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Reset timer" }).click();
  await expect(page.getByRole("timer")).toHaveText("5:00");
  await page.getByLabel("Try a draft").fill("My draft.");
  await expect(page.getByText(/2 words · 9 characters · 148 words remaining/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Reverse outline" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my worksheet" }).click();
  expect((await download).suggestedFilename()).toBe("truedraft-supplement-workbook.txt");
  expect(await noHorizontalOverflow(page)).toBe(true);
  await page.getByRole("button", { name: "简体中文" }).click();
  await expect(page.getByRole("heading", { name: "各校文书题库" })).toBeVisible();
});

test("student starts a character-limit supplement and saves and restores an offline worksheet", async ({ page }) => {
  await signIn(page, undefined, { to: process.env.TRUEDRAFT_EDITION === "essays" ? "/dashboard" : "/journey" });
  await page.goto("/essays/schools");
  await page.getByRole("searchbox", { name: "School name" }).fill("Yale");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("listitem").filter({ hasText: "Yale University" }).filter({ has: page.getByRole("button", { name: "Add school" }) }).getByRole("button", { name: "Add school" }).click();
  const school = page.getByRole("region", { name: "School writing plan" });
  const question = school.locator("article").filter({ hasText: "If you could teach any college course" });
  await expect(question.getByText("200 characters", { exact: true })).toBeVisible();
  const exportPlan = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download school writing plan" }).click();
  expect((await exportPlan).suggestedFilename()).toBe("truedraft-school-writing-plan.md");
  await question.getByRole("link", { name: "Start essay & coaching" }).click();
  await page.getByRole("button", { name: "Create workspace" }).click();
  await expect(page.getByText("Prompt workshop · offline")).toBeVisible();
  const workshop = page.locator("details").filter({ has: page.getByText("Prompt workshop · offline", { exact: true }) });
  await workshop.getByLabel("My evidence 1").fill("A fictional course idea about designing maps.");
  await workshop.getByLabel("Covered in my draft 1").check();
  await workshop.getByRole("button", { name: "Save prompt worksheet" }).click();
  await expect(workshop.getByRole("status")).toHaveText("Worksheet saved in your essay notes.");
  await page.getByLabel("Essay draft").fill("x".repeat(201));
  await expect(workshop.getByText("1 character over")).toBeVisible();
  await page.getByLabel("Essay draft").blur();
  await expect(page.getByRole("status").filter({hasText: /^Saved \d/})).toBeVisible();
  await page.reload();
  await expect(workshop.getByLabel("My evidence 1")).toHaveValue("A fictional course idea about designing maps.");
  await expect(workshop.getByLabel("Covered in my draft 1")).toBeChecked();
  await page.goto("/essays/schools?tasks=started");
  await expect(school.getByRole("link", { name: "Yale University supplement #3" })).toBeVisible();
  await expect(school.locator("article")).toHaveCount(1);
});

test("public records expose reported sources and check separate short-answer fields", async ({ page }) => {
  await page.goto("/supplement-library");
  await page.getByRole("searchbox", { name: "Search schools" }).fill("Hamilton College");
  await expect(page.getByRole("link", { name: /Current-cycle external report/ })).toHaveAttribute("href", /ivycoach/);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my worksheet" }).click();
  const file = await (await download).path();
  expect(await readFile(file, "utf8")).toContain("Current-cycle external report: https://www.ivycoach.com/");

  await page.getByRole("searchbox", { name: "Search schools" }).fill("University of Southern California");
  await page.getByLabel("Choose a prompt").selectOption("4");
  await page.getByLabel("Try a draft").fill("a".repeat(26) + "\nbrief\ncurious");
  await expect(page.getByRole("heading", { name: "Field-by-field check" })).toBeVisible();
  await expect(page.getByText("1 over", { exact: false })).toBeVisible();
  await expect(page.getByText("26 characters", { exact: false })).toBeVisible();
});

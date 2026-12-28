import { expect, test } from "@playwright/test";
import { noHorizontalOverflow, signIn } from "./helpers";

const essayEdition = process.env.TRUEDRAFT_EDITION === "essays";
const workspace = essayEdition ? "/dashboard" : "/journey";

test("desktop navigation includes secondary tools, with no duplicate destinations", async ({ page }) => {
  await signIn(page, undefined, { to: workspace });
  const primary = page.getByRole("navigation", { name: "Primary" });
  await expect(primary.getByRole("link", { name: essayEdition ? "Essays" : "My journey", exact: true })).toHaveAttribute("aria-current", "page");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const destinations = await dialog.getByRole("navigation").getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(new Set(destinations).size).toBe(destinations.length);
  await expect(dialog.getByRole("link", { name: essayEdition ? "My material & references" : "Application plan" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await dialog.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(dialog).toHaveCount(0);

  await page.setViewportSize({ width: 1024, height: 768 });
  expect(await noHorizontalOverflow(page)).toBe(true);
});

test("navigation remains usable at phone width @mobile", async ({ page }) => {
  await signIn(page, undefined, { to: workspace });
  expect(await noHorizontalOverflow(page)).toBe(true);
  await page.getByRole("button", { name: "Menu" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(dialog).toHaveCount(0);
  expect(await noHorizontalOverflow(page)).toBe(true);
});

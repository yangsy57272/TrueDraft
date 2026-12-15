import { expect, test } from "@playwright/test";
import { createEssay, signIn } from "./helpers";

for (const layout of ["desktop", "mobile @mobile"]) {
  test(`the last line stays visible while typing an unfinished word on ${layout}`, async ({ page }) => {
    const draft = `${"A line in the draft.\n".repeat(30)}The last line starts here. `;
    const word = "pneumonoultramicroscopicsilicovolcanoconiosis".repeat(3);

    await signIn(page);
    await createEssay(page, draft);
    const editor = page.getByRole("textbox", { name: "Essay draft" });
    await editor.evaluate((el: HTMLTextAreaElement) => {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
    await page.keyboard.type(word);
    await expect(editor).toHaveValue(draft + word);

    await expect.poll(() => editor.evaluate((el: HTMLTextAreaElement) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      // The draft ends on a nonempty line. Hit-test its line box above the editor's padding.
      const x = rect.left + parseFloat(style.paddingLeft);
      const y = rect.top + el.clientTop + el.scrollHeight - el.scrollTop
        - parseFloat(style.paddingBottom) - parseFloat(style.lineHeight) / 2;
      return {
        lineVisible: document.elementFromPoint(x, y) === el,
        horizontallyFits: el.scrollWidth <= el.clientWidth,
        verticallyFits: el.scrollHeight <= el.clientHeight,
      };
    })).toEqual({ lineVisible: true, horizontallyFits: true, verticallyFits: true });

    await expect(page.getByText(/^Saved \d/)).toBeVisible();
    await page.reload();
    await expect(editor).toHaveValue(draft + word);
  });
}

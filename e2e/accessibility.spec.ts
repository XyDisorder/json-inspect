import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const THEMES = ["light", "dark"] as const;
const PAGES = [
  "/contact",
  "/cookie-policy",
  "/legal-notice",
  "/privacy-policy",
  "/terms-of-service",
];

const SAVED = {
  "fieldlens-inspector-json": '{"user":{"name":"Ada","tags":["x"]},"active":true}',
  "fieldlens-compare-left-json": '{"name":"Ada","age":36,"old":true}',
  "fieldlens-compare-right-json": '{"name":"Ada","age":37,"new":true}',
};

/** Opens the page with a theme and documents already saved, as for a returning visitor. */
const open = async (page: Page, path: string, theme: string) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(
    (saved) => Object.entries(saved).forEach(([key, value]) => localStorage.setItem(key, value)),
    { ...SAVED, theme },
  );
  await page.goto(path);
  await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);
};

/** WCAG 2.2 A and AA rules, plus axe's best practices. */
const expectNoViolations = async (page: Page, state: string) => {
  // A colour measured in the middle of a transition is not the one people read.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map(({ finished }) => finished)));
  const { violations } = await new AxeBuilder({ page }).analyze();
  const summary = violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.target.join(" ")} — ${node.any[0]?.message ?? node.failureSummary}`),
  );
  expect.soft(summary, state).toEqual([]);
};

for (const theme of THEMES) {
  test(`inspector has no accessibility violation (${theme})`, async ({ page }) => {
    await open(page, "/fieldlens", theme);
    const input = page.getByRole("textbox", { name: "JSON input" });

    await page.getByRole("button", { name: /^Toggle/ }).first().click();
    await page.getByPlaceholder("Search for keys, values, or paths...").fill("name");
    await page.getByPlaceholder("key, path, value...").fill("name");
    await expectNoViolations(page, "tree and search");

    for (const view of ["Paths", "Types", "Schema"]) {
      await page.getByRole("tab", { name: view }).click();
      await expectNoViolations(page, view);
    }

    await input.fill('{"user":');
    await expect(page.getByText("Syntax error:")).toBeVisible();
    await expectNoViolations(page, "syntax error");

    await page.getByRole("button", { name: "Fullscreen", exact: true }).click();
    await expectNoViolations(page, "fullscreen");
  });

  test(`comparison has no accessibility violation (${theme})`, async ({ page }) => {
    await open(page, "/fieldlens", theme);
    await page.getByRole("button", { name: "Compare", exact: true }).click();
    await page.getByPlaceholder("Search...").first().fill("name");
    await expectNoViolations(page, "default filters");

    for (const filter of [/^Added:/, /^Removed:/, /^Modified:/, /^Unchanged:/]) {
      await page.getByRole("button", { name: filter }).click();
    }
    await expectNoViolations(page, "opposite filters");

    await page.getByRole("textbox", { name: "Right JSON", exact: true }).fill('{"name":"Bob","name":"Ada"}');
    await page.getByRole("button", { name: /^Added:/ }).click();
    await expect(page.getByText("Duplicate key")).toBeVisible();
    await page.getByRole("button", { name: "Format Right JSON" }).click();
    await expect(page.getByRole("group", { name: "Confirm formatting" })).toBeVisible();
    await expectNoViolations(page, "duplicate key and format warning");

    await page.getByRole("textbox", { name: "Left JSON", exact: true }).fill('{"name":');
    await expect(page.getByText("Error:")).toBeVisible();
    await expectNoViolations(page, "syntax error");

    await page.getByRole("button", { name: "Fullscreen", exact: true }).click();
    await expectNoViolations(page, "fullscreen");
  });

  test(`content pages have no accessibility violation (${theme})`, async ({ page }) => {
    for (const path of PAGES) {
      await open(page, path, theme);
      await expectNoViolations(page, path);
    }
  });
}

test("views and tree work with the keyboard only", async ({ page }) => {
  await open(page, "/fieldlens", "light");

  const root = page.getByRole("button", { name: "Toggle root" });
  await expect(root).toHaveAttribute("aria-expanded", "false");
  await root.press("Enter");
  await expect(root).toHaveAttribute("aria-expanded", "true");

  const tree = page.getByRole("tab", { name: "Tree" });
  await tree.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Paths" })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Paths" })).toContainText("root.user.tags.0");

  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Schema" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tree).toBeFocused();
  await expect(tree).toHaveAttribute("aria-selected", "true");
});

test("validity is announced and the error is attached to the text area", async ({ page }) => {
  await open(page, "/fieldlens", "light");
  const input = page.getByRole("textbox", { name: "JSON input" });
  const status = page.getByRole("status").filter({ hasText: "JSON" });

  await expect(status).toHaveText("Valid JSON");
  await input.fill('{"user":');
  await expect(status).toHaveText("Invalid JSON");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/^Syntax error:/);
});

for (const mode of ["Inspector", "Compare"]) {
  test(`fullscreen keeps the focus and gives it back (${mode})`, async ({ page }) => {
    await open(page, "/fieldlens", "light");
    await page.getByRole("button", { name: mode, exact: true }).press("Enter");

    const opener = page.getByRole("button", { name: "Fullscreen", exact: true });
    const dialog = page.getByRole("dialog");
    await opener.press("Enter");
    await expect(dialog).toBeVisible();

    // Focus may leave for the browser's own bars (body), but never for the page behind.
    for (let step = 0; step < 20; step += 1) {
      const behind = await page.evaluate(
        () => document.activeElement !== document.body && !document.activeElement?.closest("dialog"),
      );
      expect(behind).toBe(false);
      await page.keyboard.press("Tab");
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();

    await opener.press("Enter");
    await dialog.getByRole("button", { name: "Exit Fullscreen" }).press("Enter");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

import { expect, test, type Locator } from "@playwright/test";

/** Retries until the page reacts: text typed before React takes over the page is lost. */
const fillUntil = async (input: Locator, text: string, reaction: Locator) => {
  await expect(async () => {
    await input.fill(text);
    await expect(reaction).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
};

let pageErrors: Error[] = [];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await page.goto("/fieldlens");
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

test("paste JSON, explore every view, and find it again after a reload", async ({ page }) => {
  const text = '{"user":{"name":"Ada","tags":["x"]},"active":true}';
  const input = page.getByRole("textbox", { name: "JSON input" });
  const output = page.locator("pre");

  await fillUntil(input, text, page.getByText("2 keys", { exact: true }));
  await expect(page.getByText("Valid JSON ready")).toBeVisible();

  const userNode = page.getByTitle("root.user", { exact: true });
  await expect(userNode).toBeHidden();
  await page.getByRole("button", { name: "Toggle root" }).click();
  await expect(userNode).toBeVisible();

  await page.getByRole("tab", { name: "Paths", exact: true }).press("Enter");
  await expect(page.getByText("root.user.tags.0")).toBeVisible();

  await page.getByRole("tab", { name: "Schema", exact: true }).click();
  await expect(output).toContainText('"key": "active"');

  await page.getByRole("tab", { name: "Types", exact: true }).click();
  await expect(output).toContainText("active: boolean;");
  await expect(output).toContainText("tags: Array<string>;");

  await input.fill('{"user":');
  await expect(page.getByText("Syntax error:")).toBeVisible();
  await expect(output).toContainText("active: boolean;");

  await input.fill(text);
  await page.reload();
  await expect(input).toHaveValue(text);
});

test("compare two documents and find them again after a reload", async ({ page }) => {
  const left = page.getByRole("textbox", { name: "Left JSON", exact: true });
  const right = page.getByRole("textbox", { name: "Right JSON", exact: true });
  const compare = page.getByRole("button", { name: "Compare", exact: true });

  await expect(async () => {
    await compare.click();
    await expect(page.getByText("JSON LEFT")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });

  await left.fill('{"name":"Ada","age":36,"old":true}');
  await right.fill('{"name":"Ada","age":37,"new":true}');

  await expect(page.getByRole("button", { name: /^Added:\s*1$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Removed:\s*1$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Modified:\s*1$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Unchanged:\s*1$/ })).toBeVisible();

  await page.reload();
  await compare.click();
  await expect(left).toHaveValue(/"age": 36/);
  await expect(right).toHaveValue(/"age": 37/);
});

test("compare keeps a pasted duplicate key, highlights it and lists it", async ({ page }) => {
  const right = page.getByRole("textbox", { name: "Right JSON", exact: true });
  const duplicated = '{\n  "id": 2,\n  "name": "Ada",\n  "id": 1\n}';

  await expect(async () => {
    await page.getByRole("button", { name: "Compare", exact: true }).click();
    await expect(right).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });

  await page.getByRole("textbox", { name: "Left JSON", exact: true }).fill('{"id":1,"name":"Ada"}');
  await right.fill(duplicated);

  await expect(right).toHaveValue(duplicated);
  await expect(page.locator("mark")).toHaveText([/"id": 2/, /"id": 1/]);

  const differences = page.getByRole("region", { name: "Differences" });
  await expect(differences).toContainText("Duplicate key");
  await expect(differences.locator("pre")).toHaveText(["1", "2\n1"]);
  await expect(page.getByRole("button", { name: /^Added:\s*1$/ })).toBeVisible();
});

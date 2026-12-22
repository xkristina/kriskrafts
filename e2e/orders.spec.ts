import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, username: "owner" | "helper") {
  await page.goto("/studio");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(`demo-${username}`);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Orders", exact: true })).toBeVisible();
}

test("E2E-01 a customer orders, staff complete it, and the customer sees each step", async ({
  page,
  browser,
}, info) => {
  const customer = `Customer ${info.project.name}`;
  await page.goto("/order");
  await page.getByRole("button", { name: "Add one Gweh" }).click();
  await page.getByRole("button", { name: "Add one Gweh" }).click();
  await page.getByLabel("Name", { exact: true }).fill(customer);
  await page.getByLabel("Instagram handle").fill("@test.customer");
  await page.getByRole("button", { name: "Send order request" }).click();
  await expect(page.getByRole("heading", { name: "Got it, thank you!" })).toBeVisible();
  await page.getByRole("link", { name: "Check on this order" }).click();
  await expect(page.getByRole("heading", { name: "new" })).toBeVisible();
  const reference = await page.getByLabel("Order reference").inputValue();

  const staff = await (await browser.newContext()).newPage();
  await signIn(staff, "owner");
  await staff.getByLabel("Search").fill(reference);
  const card = staff.getByRole("listitem", { name: `Order ${reference}` });
  await expect(card).toContainText(customer);
  await expect(card).toContainText("J$1,600");
  for (const step of ["Confirm", "Mark ready", "Complete"]) {
    await card.getByRole("button", { name: step }).click();
  }
  await expect(card).toContainText("completed");
  await expect(card.getByRole("button")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "completed" })).toBeVisible();
});

test("E2E-02 the order form explains what's missing", async ({ page }) => {
  await page.goto("/order");
  await expect(page.getByRole("button", { name: "Add one Gweh" })).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Someone");
  await page.getByLabel("Instagram handle").fill("@someone");
  await page.getByRole("button", { name: "Send order request" }).click();
  await expect(page.getByRole("alert")).toHaveText("Pick at least one piece");
});

test("E2E-03 private pages and data stay private", async ({ page, request }) => {
  for (const path of ["orders", "products", "reports?from=2026-01-01&to=2026-12-31"]) {
    expect((await request.get(`/api/v1/admin/${path}`)).status()).toBe(401);
  }
  await signIn(page, "helper");
  await expect(page.getByRole("button", { name: "Reports" })).toHaveCount(0);
  const report = await page.request.get("/api/v1/admin/reports?from=2026-01-01&to=2026-12-31");
  expect(report.status()).toBe(403);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Studio sign in" })).toBeVisible();
  expect((await page.request.get("/api/v1/admin/orders")).status()).toBe(401);
});

test("E2E-04 changes sent from another website are refused", async ({ request }) => {
  const response = await request.post("/api/v1/session", {
    headers: { origin: "https://example.com" },
    data: { username: "owner", password: "demo-owner" },
  });
  expect(response.status()).toBe(403);
});

test("E2E-05 the owner updates stock and reads the report", async ({ page }) => {
  await signIn(page, "owner");
  await page.getByRole("button", { name: "Stock" }).click();
  const row = page.getByRole("listitem").filter({ hasText: "Mango" });
  const before = Number((await row.locator("p").nth(1).innerText()).match(/\d+/)?.[0]);
  await row.getByLabel("Change stock of Mango").fill("4");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row.locator("p").nth(1)).toContainText(String(before + 4));

  await page.getByRole("button", { name: "Reports" }).click();
  await expect(page.getByRole("heading", { name: "Best sellers" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toMatch(/^kris-krafts-sales-.*\.csv$/);
});

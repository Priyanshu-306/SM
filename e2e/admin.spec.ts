import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const PW = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@123";

async function login(page: Page, email: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Namaste");
}

test("admin is protected", async ({ page }) => {
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("staff cannot open owner pages", async ({ page }) => {
  await login(page, "staff@example.com");
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/denied=1/);
  await expect(page.getByRole("link", { name: "Pharmacy profile" })).toHaveCount(0);
});

test("owner: import excel, fix errors, publish, public list updates", async ({ page }) => {
  await login(page, process.env.SEED_ADMIN_EMAIL || "owner@example.com");
  await expect(page.getByText("Compliance checklist")).toBeVisible();

  await page.goto("/admin/import");
  await page.locator('input[type="file"]').setInputFiles(path.join(__dirname, "../samples/sample-stock-billing-export.xlsx"));
  await page.getByRole("button", { name: "Read file" }).click();
  await expect(page.getByText("2. Match your columns")).toBeVisible();
  await expect(page.getByLabel(/Medicine \/ brand name/)).toHaveValue("Item Name");
  await expect(page.getByLabel(/Quantity in stock/)).toHaveValue("Cl. Stock");
  await expect(page.getByText("Quantity is not a number")).toBeVisible();
  const publish = page.getByRole("button", { name: /^Publish \d+ medicines/ });
  await expect(publish).toBeDisabled();
  await page.getByText(/Skip the \d+ rows with errors/).click();
  await publish.click();
  await expect(page.getByText("Stock list published")).toBeVisible({ timeout: 30_000 });

  await page.goto("/medicines?q=NEWBRAND");
  await expect(page.getByRole("heading", { name: "NEWBRAND-DEMO 250 SYRUP" })).toBeVisible();
  await page.goto("/admin/publications");
  await expect(page.locator("tbody tr").first()).toContainText("EXCEL");
});

test("owner: switch to retail + MRP only hides PTR and price page", async ({ page }) => {
  await login(page, "owner@example.com");
  await page.goto("/admin/settings");
  await page.getByLabel("Pharmacy type").selectOption("RETAIL");
  await page.getByLabel("Prices on medicine list").selectOption("MRP");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const res = await page.goto("/price-disclosure");
  expect(res?.status()).toBe(404);
  await page.goto("/medicines");
  await expect(page.getByText("Purchase rate (PTR)")).toHaveCount(0);
  await expect(page.getByText("MRP", { exact: true }).first()).toBeVisible();

  // restore hospital mode for other tests
  await page.goto("/admin/settings");
  await page.getByLabel("Pharmacy type").selectOption("HOSPITAL");
  await page.getByLabel("Prices on medicine list").selectOption("MRP_PTR");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
});

test("pharmacist photo upload, requests inbox, qr poster, audit", async ({ page }) => {
  await login(page, "owner@example.com");
  await page.goto("/admin/pharmacists");
  await page.getByRole("link", { name: "Edit" }).first().click();
  // 1x1 PNG
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc0f01f0005000201f7d6d4a50000000049454e44ae426082", "hex");
  await page.locator('input[name="photo"]').setInputFiles({ name: "p.png", mimeType: "image/png", buffer: png });
  await page.getByRole("button", { name: "Save pharmacist" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.goto("/admin/requests");
  await expect(page.getByText("Demo Customer")).toBeVisible();
  await page.getByRole("button", { name: "Mark contacted" }).first().click();
  await expect(page.getByText("contacted").first()).toBeVisible();

  await page.goto("/admin/qr");
  await expect(page.getByTestId("qr").locator("svg")).toBeVisible();
  await expect(page.locator("#poster")).toContainText("DEMO-20-UP-0000001");

  await page.goto("/admin/audit");
  await expect(page.getByText(/Pharmacist .* updated \(new photo\)/).first()).toBeVisible();
});

test("cron endpoint requires secret", async ({ request }) => {
  expect((await request.get("/api/cron/daily")).status()).toBe(401);
  const ok = await request.get("/api/cron/daily", { headers: { authorization: `Bearer ${process.env.CRON_SECRET || "dev-cron-secret"}` } });
  expect(ok.status()).toBe(200);
});

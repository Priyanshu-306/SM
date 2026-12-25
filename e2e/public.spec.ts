import { expect, test } from "@playwright/test";

test("home shows mandatory disclosures", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pharmacy License");
  await expect(page.getByText("DEMO-20-UP-0000001").first()).toBeVisible();
  await expect(page.locator("footer")).toContainText("DEMO/REG/000101");
  const ld = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(ld!)["@type"]).toBe("Pharmacy");
});

test("licence and pharmacist pages show every required field", async ({ page }) => {
  await page.goto("/license");
  for (const t of ["Name of the Pharmacy", "Pharmacy License Number", "License Holder Name", "Address of Licensed Premises", "Issuing Authority"]) {
    await expect(page.getByText(t).first()).toBeVisible();
  }
  await page.goto("/pharmacists");
  await expect(page.getByRole("img", { name: /Photograph of/ })).toHaveCount(2);
  await expect(page.getByText("Currently Appointed").first()).toBeVisible();
});

test("medicine search, filter and reserve request", async ({ page }) => {
  await page.goto("/medicines?q=paracetamol");
  await expect(page.getByText(/of \d+ medicines/)).toBeVisible();
  const first = page.locator("main ul > li").first();
  await expect(first).toContainText(/paracetamol/i);
  await page.goto("/medicines?avail=out");
  await expect(page.getByRole("button", { name: /Notify me/ }).first()).toBeVisible();
  await page.goto("/medicines?avail=in");
  await page.getByRole("button", { name: /Reserve for pickup/ }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Your name").fill("E2E Tester");
  await dialog.getByLabel("Mobile number").fill("9876543210");
  await dialog.getByRole("button", { name: "Submit" }).click();
  await expect(dialog.getByRole("status")).toContainText("Thank you");
});

test("hindi toggle", async ({ page }) => {
  await page.goto("/license");
  await page.getByRole("button", { name: /Change language/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("फार्मेसी लाइसेंस विवरण");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await page.getByRole("button", { name: /Change language/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pharmacy License Details");
});

test("hospital price disclosure + csv", async ({ page, request }) => {
  await page.goto("/price-disclosure");
  for (const h of ["Manufacturer", "Brand Name", "Generic Name", "PTR (₹)", "PTC (₹)"]) await expect(page.getByRole("columnheader", { name: h })).toBeVisible();
  const csv = await request.get("/price-disclosure/csv");
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(await csv.text()).toContain("Manufacturer,Brand Name,Generic Name");
});

test("stock history is public", async ({ page }) => {
  await page.goto("/medicines/history");
  await expect(page.getByText(/Published:/).first()).toBeVisible();
  await page.getByRole("link", { name: "View list" }).first().click();
  await expect(page.locator("table tbody tr").first()).toBeVisible();
});

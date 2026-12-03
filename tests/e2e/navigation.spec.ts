import { test, expect } from "@playwright/test";

test("homepage loads and links to the tool directory", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /all your pdf tools/i })).toBeVisible();
  await page.getByRole("link", { name: /explore tools/i }).click();
  await expect(page).toHaveURL(/\/tools/);
});

test("mobile navigation drawer opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("link", { name: /all pdf tools/i })).toBeVisible();
});

test("merge pdf tool page requires at least two files", async ({ page }) => {
  await page.goto("/merge-pdf");
  await expect(page.getByRole("heading", { name: /merge pdf/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /merge pdfs/i })).toBeDisabled();
});

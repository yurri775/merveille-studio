import { expect, test } from "@playwright/test";

test("the public editorial home links to booking", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /l’art des racines/i })).toBeVisible();
  await page.getByRole("link", { name: /imaginer un rendez-vous/i }).click();
  await expect(page).toHaveURL(/reservation/);
  await expect(page.getByRole("heading", { name: /un moment pour vos locks/i })).toBeVisible();
});

test("the mobile menu opens and exposes public sections", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("details.mobile-nav");
  await page.getByText("Menu", { exact: true }).click();
  await expect(menu).toHaveAttribute("open", "");
  await expect(menu.getByRole("navigation", { name: "Navigation mobile" }).getByRole("link", { name: "Le studio" })).toBeVisible();
});

test("the booking flow is clear and fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/reservation");
  await expect(page.getByRole("heading", { name: /quelle prestation vous intéresse/i })).toBeVisible();
  await page.getByRole("button", { name: /retwist/i }).click();
  await page.getByRole("button", { name: /choisir une date/i }).click();
  await expect(page.getByRole("heading", { name: /quel jour vous convient/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /disponible/i }).first()).toBeVisible();
  const fitsViewport = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(fitsViewport).toBe(true);
});

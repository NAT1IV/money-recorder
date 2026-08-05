import { expect, test } from "@playwright/test";

test("mobile startup health check", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Money Recorder" })).toBeVisible();
  await expect(page.getByText("Mock 載具紀錄")).toBeVisible();
  await expect(page.getByText("便利商店")).toBeVisible();
});

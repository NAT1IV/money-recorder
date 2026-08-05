import { expect, test } from "@playwright/test";

test("mobile critical flow check", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Money Recorder" })).toBeVisible();
  await expect(page.getByText("離線可用")).toBeVisible();

  await page.getByLabel("金額").fill("88");
  await page.getByLabel("商家").fill("豆漿店");
  await page.getByRole("button", { name: "新增" }).click();

  await expect(page.getByText("豆漿店")).toBeVisible();
  await expect(page.getByText("-NT$ 88")).toBeVisible();

  await page.getByRole("button", { name: "匯入 mock 載具" }).click();
  await expect(page.getByText("已匯入 2 筆 mock 載具紀錄")).toBeVisible();
  await expect(page.getByText("便利商店")).toBeVisible();
});

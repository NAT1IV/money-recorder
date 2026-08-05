import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

function deleteDatabase(name: string) {
  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
    request.onblocked = () => resolve();
  });
}

beforeEach(() => deleteDatabase("money-recorder"));

describe("App", () => {
  it("adds a manual transaction", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("金額"), "120");
    await user.type(screen.getByLabelText("商家"), "早餐店");
    await user.click(screen.getByRole("button", { name: "新增" }));

    expect(await screen.findByText("早餐店")).toBeInTheDocument();
    expect(screen.getByText("-NT$ 120")).toBeInTheDocument();
  });

  it("imports mock invoice records once", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "匯入 mock 載具" }));

    expect(await screen.findByText("便利商店")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("已匯入 2 筆 mock 載具紀錄")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "匯入 mock 載具" }));

    await waitFor(() => expect(screen.getByText("沒有新的 mock 載具紀錄")).toBeInTheDocument());
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the phase 1 PWA shell", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Money Recorder" })).toBeInTheDocument();
    expect(screen.getByText("載具同步 mock provider")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Mock 載具紀錄" })).toBeInTheDocument();
  });
});

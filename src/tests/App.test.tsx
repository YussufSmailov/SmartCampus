// @vitest-environment jsdom
// UI integration tests: the real App wired to the real domain modules.
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import App from "../App";

afterEach(cleanup);

const roomButton = (name: RegExp) => screen.getByRole("radio", { name });
const setTime = (label: RegExp, v: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: v } });

describe("UI integration", () => {
  it("U01 switching the selected room refreshes the result (F5)", () => {
    render(<App />);
    // Default request 660-720 on B-204 -> Available (touches 600-660).
    fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
    expect(within(screen.getByTestId("result")).getByText("Available")).toBeTruthy();

    // Switch to A-101 (booked 660-780) WITHOUT pressing the button again.
    fireEvent.click(roomButton(/A-101 Lecture Hall/));
    const result = screen.getByTestId("result");
    expect(within(result).getByText("Unavailable")).toBeTruthy();
    expect(result.textContent).toContain("A-101 Lecture Hall");
    expect(result.textContent).toContain("Rule AC4");
  });

  it("U02 filters hide rooms and show a clear empty state (F1, F2, F4)", () => {
    render(<App />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    fireEvent.click(screen.getByLabelText("Video conferencing"));
    expect(screen.getAllByRole("radio").map((b) => b.textContent)).toEqual([
      expect.stringContaining("A-101"),
      expect.stringContaining("D-015"),
    ]);
    fireEvent.change(screen.getByLabelText("Attendees"), { target: { value: "500" } });
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(screen.getByTestId("empty-state").textContent).toContain("No rooms match");
    expect(screen.getByRole("button", { name: "Check availability" })).toHaveProperty("disabled", true);
  });

  it("U03 a 121-minute request shows Unavailable with rule AC2 (AC2, AC6)", () => {
    render(<App />);
    setTime(/^Start/, "700");
    setTime(/^End/, "821");
    fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
    expect(screen.getByTestId("result").textContent).toMatch(/Unavailable.*120 minutes.*Rule AC2/);
  });
});

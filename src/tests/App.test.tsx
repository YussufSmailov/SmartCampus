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
    expect(result.textContent).toContain("Reason code: OVERLAP");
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

  it("U03 a 121-minute request shows a validation error with reason INVALID_DURATION (AC2, AC6)", () => {
    render(<App />);
    setTime(/^Start/, "700");
    setTime(/^Duration/, "121");
    fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
    expect(screen.getByTestId("result").textContent).toMatch(
      /Invalid input.*too long: 121 minutes is more than the 120-minute maximum, so choose a duration from 1 to 120 minutes.*Reason code: INVALID_DURATION/,
    );
  });

  it("U08 Practice 12 T1-T7 through the UI: status, reason code and message", () => {
    render(<App />);
    const run = (start: string, duration: string, room: RegExp) => {
      fireEvent.click(roomButton(room));
      setTime(/^Start/, start);
      setTime(/^Duration/, duration);
      fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
      return screen.getByTestId("result").textContent ?? "";
    };
    expect(run("720", "60", /B-204/)).toMatch(/^Available.*Reason code: OK/); // T1
    expect(run("630", "60", /B-204/)).toMatch(/^Unavailable.*10:00–11:00.*Reason code: OVERLAP/); // T2
    expect(run("720", "60", /C-310/)).toMatch(/^Unavailable.*blocked.*Reason code: ROOM_BLOCKED/); // T3
    expect(run("720", "0", /B-204/)).toMatch(/^Invalid input.*greater than 0.*Reason code: INVALID_DURATION/); // T4
    expect(run("720", "121", /B-204/)).toMatch(/^Invalid input.*121 minutes is more than the 120-minute maximum.*Reason code: INVALID_DURATION/); // T5
    expect(run("480", "60", /B-204/)).toMatch(/^Invalid input.*in the future.*Reason code: PAST_START/); // T6
    expect(run("660", "60", /B-204/)).toMatch(/^Available.*Reason code: OK/); // T7
    expect(screen.getByRole("radio", { name: /B-204/ }).textContent).toContain("Bookings today: 10:00–11:00"); // T8
  });
});

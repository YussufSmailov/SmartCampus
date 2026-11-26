// @vitest-environment jsdom
// Practice 11 UI tests: the explanation never changes the deterministic decision shown in the banner.
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import App from "../App";

afterEach(cleanup);

const check = () => fireEvent.click(screen.getByRole("button", { name: "Check availability" }));
const explain = () => fireEvent.click(screen.getByRole("button", { name: "Explain availability" }));
const setTime = (label: RegExp, v: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: v } });

describe("Explain availability UI", () => {
  it("U04 explanation for an Unavailable result keeps the banner unchanged", async () => {
    render(<App />);
    setTime(/^Start/, "610");
    setTime(/^Duration/, "60");
    check();
    const banner = screen.getByTestId("result");
    const before = banner.textContent;
    expect(before).toContain("Unavailable");
    explain();
    expect(await screen.findByText(/is not available from 10:10 to 11:10/)).toBeTruthy();
    expect(screen.getByTestId("result").textContent).toBe(before);
  });

  it("U05 simulated API failure shows the rule-based fallback; decision unchanged", async () => {
    render(<App />);
    check(); // default 660-720 on B-204 -> Available
    const before = screen.getByTestId("result").textContent;
    fireEvent.change(screen.getByLabelText(/Mock adapter mode/), { target: { value: "fail" } });
    explain();
    expect(await screen.findByText(/AI explanation unavailable/)).toBeTruthy();
    expect(within(screen.getByTestId("explanation")).getByText(/^Available:/)).toBeTruthy();
    expect(screen.getByTestId("result").textContent).toBe(before);
  });

  it("U06 an overly long question is rejected in the UI", async () => {
    render(<App />);
    check();
    fireEvent.change(screen.getByLabelText(/Question/), { target: { value: "a".repeat(201) } });
    explain();
    expect(await screen.findByText(/Input rejected: Question is longer than 200 characters/)).toBeTruthy();
  });

  it("U07 changing the room clears an old explanation", async () => {
    render(<App />);
    check();
    explain();
    expect(await screen.findByText(/B-204 Seminar Room is available/)).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: /A-101 Lecture Hall/ }));
    expect(screen.queryByText(/B-204 Seminar Room is available/)).toBeNull();
  });
});

// Practice 13 - regression tests for Issue #1 (duration feedback) and Issue #2 (121-minute regression test).
// Fixture: fictional room B-204, one booking 10:00-11:00 (600-660), "now" fixed at 09:00 (540).
import { describe, it, expect } from "vitest";
import { checkRoom, type ContractInput } from "../domain/contract";
import { MAX_DURATION, NOW, ROOMS } from "../data/rooms";
import { explainAvailability, toExplainInput } from "../domain/explain";
import { createMockAdapter } from "../domain/mockExplainAdapter";

const b204 = ROOMS.find((r) => r.id === "B-204")!;
const input = (start: number, duration: number, blocked = false): ContractInput => ({
  start,
  duration,
  blocked,
  bookings: b204.bookings,
  now: NOW,
  roomName: b204.name,
});

describe("Issue #2 - duration boundaries 0 / 120 / 121 (AC2, AC6)", () => {
  it("D1 duration 0 is rejected with its own 'greater than 0' message", () => {
    const out = checkRoom(input(720, 0));
    expect(out).toMatchObject({ available: false, reasonCode: "INVALID_DURATION" });
    expect(out.message).toBe("Duration must be greater than 0 minutes.");
  });

  it("D2 duration 120 (the maximum) is accepted", () => {
    expect(checkRoom(input(720, MAX_DURATION))).toMatchObject({ available: true, reasonCode: "OK" });
  });

  it("D3 regression: duration 121 is rejected with a clear message naming the value, the limit and the fix", () => {
    const out = checkRoom(input(720, 121));
    expect(out).toMatchObject({ available: false, reasonCode: "INVALID_DURATION" });
    expect(out.message).toBe(
      "Duration is too long: 121 minutes is more than the 120-minute maximum, so choose a duration from 1 to 120 minutes.",
    );
  });

  it("D4 the over-limit message uses the entered value (e.g. 300)", () => {
    expect(checkRoom(input(720, 300)).message).toMatch(/^Duration is too long: 300 minutes/);
  });
});

describe("Issue #2 - booking rules unchanged (AC3, AC4, AC5)", () => {
  it("D5 overlap with 10:00-11:00 is still Unavailable", () => {
    expect(checkRoom(input(630, 60))).toMatchObject({ available: false, reasonCode: "OVERLAP" });
  });

  it("D6 blocked room is still Unavailable", () => {
    expect(checkRoom(input(720, 60, true))).toMatchObject({ available: false, reasonCode: "ROOM_BLOCKED" });
  });

  it("D7 adjacent intervals (touching 10:00 and 11:00) are still Available", () => {
    expect(checkRoom(input(570, 30))).toMatchObject({ available: true, reasonCode: "OK" }); // 09:30-10:00
    expect(checkRoom(input(660, 60))).toMatchObject({ available: true, reasonCode: "OK" }); // 11:00-12:00
  });

  it("D8 existing bookings are unchanged after all checks", () => {
    const before = JSON.stringify(ROOMS);
    for (const d of [0, 120, 121, 300]) checkRoom(input(720, d));
    checkRoom(input(630, 60));
    checkRoom(input(720, 60, true));
    expect(JSON.stringify(ROOMS)).toBe(before);
    expect(b204.bookings).toEqual([[600, 660]]);
  });
});

describe("AI-review AI-1 / AI-2 - Explain availability still works for INVALID_DURATION", () => {
  for (const duration of [0, 121]) {
    it(`D9 duration ${duration}: the mock explanation passes output validation (no fallback)`, async () => {
      const out = checkRoom(input(720, duration));
      const explainInput = toExplainInput({ available: false, ruleId: "AC2", reason: out.message }, b204.name, 720, 720 + duration);
      const result = await explainAvailability(explainInput, createMockAdapter("normal", 0));
      expect(result.kind).toBe("model");
    });
  }
});

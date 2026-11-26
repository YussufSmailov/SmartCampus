// Practice 12 - identical acceptance tests T1-T8 (same inputs are used manually in the low-code app).
// Fixture: fictional room B-204, one booking 10:00-11:00 (600-660), "now" fixed at 09:00 (540).
// Expected values were written from the shared acceptance criteria before the implementation.
import { describe, it, expect } from "vitest";
import { checkRoom, validateContractInput, type ContractInput, type ReasonCode } from "../domain/contract";
import { NOW, ROOMS } from "../data/rooms";

const b204 = ROOMS.find((r) => r.id === "B-204")!;
const input = (start: number, duration: number, blocked = false): ContractInput => ({
  start,
  duration,
  blocked,
  bookings: b204.bookings,
  now: NOW,
  roomName: b204.name,
});

type Case = { id: string; title: string; start: number; duration: number; blocked?: boolean; available: boolean; code: ReasonCode };

export const COMMON_CASES: Case[] = [
  { id: "T1", title: "valid free interval 12:00 for 60 min", start: 720, duration: 60, available: true, code: "OK" },
  { id: "T2", title: "overlap 10:30 for 60 min with 10:00-11:00", start: 630, duration: 60, available: false, code: "OVERLAP" },
  { id: "T3", title: "blocked room 12:00 for 60 min", start: 720, duration: 60, blocked: true, available: false, code: "ROOM_BLOCKED" },
  { id: "T4", title: "duration = 0", start: 720, duration: 0, available: false, code: "INVALID_DURATION" },
  { id: "T5", title: "duration = 121", start: 720, duration: 121, available: false, code: "INVALID_DURATION" },
  { id: "T6", title: "past start 08:00", start: 480, duration: 60, available: false, code: "PAST_START" },
  { id: "T7a", title: "adjacent after 11:00 for 60 min", start: 660, duration: 60, available: true, code: "OK" },
  { id: "T7b", title: "adjacent before 09:30 for 30 min", start: 570, duration: 30, available: true, code: "OK" },
];

describe("Practice 12 common contract - T1-T7", () => {
  for (const c of COMMON_CASES) {
    it(`${c.id} ${c.title} -> ${c.available ? "Available" : c.code}`, () => {
      const out = checkRoom(input(c.start, c.duration, c.blocked));
      expect(out).toMatchObject({ available: c.available, reasonCode: c.code });
      expect(out.message.length).toBeGreaterThan(0);
    });
  }
});

describe("Practice 12 common contract - T8 and boundaries", () => {
  it("T8 booking data is unchanged after all checks (AC5)", () => {
    const before = JSON.stringify(ROOMS);
    for (const c of COMMON_CASES) checkRoom(input(c.start, c.duration, c.blocked));
    expect(JSON.stringify(ROOMS)).toBe(before);
    expect(b204.bookings).toEqual([[600, 660]]);
    expect(Object.isFrozen(b204.bookings)).toBe(true);
  });

  it("B1 duration 120 is accepted, 1 is accepted (AC2 boundaries)", () => {
    expect(checkRoom(input(720, 120)).available).toBe(true);
    expect(checkRoom(input(720, 1)).available).toBe(true);
  });

  it("B2 start equal to now (09:00) is not in the future (AC1)", () => {
    expect(checkRoom(input(540, 30)).reasonCode).toBe("PAST_START");
  });

  it("B3 malformed input gets an understandable message (AC6)", () => {
    expect(validateContractInput({ start: Number.NaN, duration: 60, now: NOW })).toMatchObject({ reasonCode: "INVALID_INPUT" });
    expect(validateContractInput({ start: 720, duration: 30.5, now: NOW })?.message).toMatch(/whole number/);
    expect(checkRoom(input(1430, 60))).toMatchObject({ reasonCode: "INVALID_INPUT", message: expect.stringMatching(/24:00/) });
  });

  it("B4 validation runs before the blocked check (same order in both solutions)", () => {
    expect(checkRoom(input(480, 60, true)).reasonCode).toBe("PAST_START");
  });
});

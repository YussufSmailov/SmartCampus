// Regression suite for the ORIGINAL acceptance criteria AC1-AC5.
// Expected values were calculated by hand from the AC text, not copied from the code.
import { describe, it, expect } from "vitest";
import { canBook, checkAvailability } from "../domain/availability";
import { NOW, ROOMS, type Room } from "../data/rooms";

// Same fixture as the original prototype: B-204, now = 540, one booking 600-660.
const b204 = (): Room => ROOMS.find((r) => r.id === "B-204")!;
const req = (start: number, end: number) => ({ start, end, now: NOW });

describe("AC1 - valid time", () => {
  it("R01 rejects start in the past (500 < now 540)", () => {
    const res = checkAvailability(req(500, 560), b204());
    expect(res).toMatchObject({ available: false, ruleId: "AC1" });
  });
  it("R02 rejects start equal to now (540)", () => {
    expect(checkAvailability(req(540, 600), b204())).toMatchObject({ available: false, ruleId: "AC1" });
  });
  it("R03 rejects start >= end (700-600 and 700-700)", () => {
    expect(checkAvailability(req(700, 600), b204())).toMatchObject({ available: false, ruleId: "AC1" });
    expect(checkAvailability(req(700, 700), b204())).toMatchObject({ available: false, ruleId: "AC1" });
  });
  it("R04 rejects non-integer minutes and NaN", () => {
    expect(canBook(req(700.5, 760), b204())).toBe(false);
    expect(canBook(req(Number.NaN, 760), b204())).toBe(false);
  });
});

describe("AC2 - 120-minute maximum (boundary)", () => {
  it("R05 allows exactly 120 minutes (700-820)", () => {
    expect(checkAvailability(req(700, 820), b204())).toEqual({
      available: true,
      reason: "B-204 Seminar Room is free for this time.",
    });
  });
  it("R06 rejects 121 minutes (700-821) with rule AC2", () => {
    expect(checkAvailability(req(700, 821), b204())).toMatchObject({ available: false, ruleId: "AC2" });
  });
});

describe("AC3 - blocked room", () => {
  it("R07 rejects an otherwise valid request in a blocked room", () => {
    const blocked: Room = { ...b204(), blocked: true };
    expect(checkAvailability(req(700, 760), blocked)).toMatchObject({ available: false, ruleId: "AC3" });
  });
});

describe("AC4 - overlap rules (touching vs overlapping)", () => {
  it("R08 rejects an overlapping interval (610-670 vs 600-660)", () => {
    expect(checkAvailability(req(610, 670), b204())).toMatchObject({ available: false, ruleId: "AC4" });
  });
  it("R09 rejects overlap by one minute (659-700)", () => {
    expect(canBook(req(659, 700), b204())).toBe(false);
  });
  it("R10 allows touching after the booking (660-720)", () => {
    expect(canBook(req(660, 720), b204())).toBe(true);
  });
  it("R11 allows touching before the booking (541-600)", () => {
    expect(canBook(req(541, 600), b204())).toBe(true);
  });
  it("R12 rejects a request that fully contains a booking (590-670)", () => {
    expect(canBook(req(590, 670), b204())).toBe(false);
  });
});

describe("AC5 - Available/Unavailable without changing booking data", () => {
  it("R13 returns a boolean decision and never mutates the catalog", () => {
    const before = JSON.stringify(ROOMS);
    for (const room of ROOMS) {
      expect(typeof canBook(req(610, 670), room)).toBe("boolean");
      checkAvailability(req(700, 760), room);
    }
    expect(JSON.stringify(ROOMS)).toBe(before);
  });
  it("R14 room data is frozen, so an accidental write throws", () => {
    expect(Object.isFrozen(b204().bookings)).toBe(true);
    expect(() => (b204().bookings as unknown as number[][]).push([1, 2])).toThrow();
  });
});

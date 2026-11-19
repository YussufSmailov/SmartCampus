// New feature tests F1-F5 for the room catalog and filters.
import { describe, it, expect } from "vitest";
import { filterRooms } from "../domain/filterRooms";
import { checkAvailability } from "../domain/availability";
import { NOW, ROOMS } from "../data/rooms";

const ids = (rooms: { id: string }[]) => rooms.map((r) => r.id);
const room = (id: string) => ROOMS.find((r) => r.id === id)!;

describe("Catalog", () => {
  it("N01 has at least four rooms, each with id, name, capacity, equipment, blocked and bookings", () => {
    expect(ROOMS.length).toBeGreaterThanOrEqual(4);
    for (const r of ROOMS) {
      expect(r).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          capacity: expect.any(Number),
          equipment: expect.any(Array),
          blocked: expect.any(Boolean),
          bookings: expect.any(Array),
        }),
      );
    }
    expect(new Set(ids([...ROOMS])).size).toBe(ROOMS.length);
  });
});

describe("F1 - capacity filter (boundary)", () => {
  it("F1a exact capacity is accepted (24 attendees keeps C-310 with capacity 24)", () => {
    expect(ids(filterRooms(ROOMS, { attendees: 24, equipment: [] }))).toEqual(["A-101", "C-310"]);
  });
  it("F1b insufficient capacity is rejected (25 attendees removes C-310)", () => {
    expect(ids(filterRooms(ROOMS, { attendees: 25, equipment: [] }))).toEqual(["A-101"]);
  });
});

describe("F2 - equipment filter requires ALL selected items", () => {
  it("F2a projector + whiteboard returns only rooms having both", () => {
    expect(ids(filterRooms(ROOMS, { attendees: 1, equipment: ["projector", "whiteboard"] }))).toEqual([
      "B-204",
      "A-101",
    ]);
  });
  it("F2b a room with only one of two required items is excluded", () => {
    // D-015 has whiteboard + video-conf, but not computers.
    expect(ids(filterRooms(ROOMS, { attendees: 1, equipment: ["whiteboard", "computers"] }))).toEqual(["E-220"]);
  });
});

describe("F3 - a blocked room is never reported as available", () => {
  it("F3 C-310 matches the filters but every request is Unavailable (AC3)", () => {
    expect(ids(filterRooms(ROOMS, { attendees: 10, equipment: ["computers"] }))).toContain("C-310");
    for (const [s, e] of [[600, 660], [700, 820], [1000, 1060]]) {
      expect(checkAvailability({ start: s, end: e, now: NOW }, room("C-310"))).toMatchObject({
        available: false,
        ruleId: "AC3",
      });
    }
  });
});

describe("F4 - empty result", () => {
  it("F4 returns an empty list when nothing matches (100 attendees)", () => {
    expect(filterRooms(ROOMS, { attendees: 100, equipment: [] })).toEqual([]);
  });
});

describe("F5 - the check uses the chosen room's own bookings", () => {
  it("F5 the same request 660-720 differs between rooms", () => {
    const r = { start: 660, end: 720, now: NOW };
    expect(checkAvailability(r, room("B-204")).available).toBe(true); // touches 600-660
    expect(checkAvailability(r, room("A-101"))).toMatchObject({ available: false, ruleId: "AC4" }); // 660-780
    expect(checkAvailability(r, room("E-220")).available).toBe(true); // no bookings
  });
  it("F5b filtering never mutates the catalog", () => {
    const before = JSON.stringify(ROOMS);
    filterRooms(ROOMS, { attendees: 5, equipment: ["projector"] });
    expect(JSON.stringify(ROOMS)).toBe(before);
  });
});

// Practice 10 regression tests for risk R02 (end-of-day boundary 1440).
import { describe, it, expect } from "vitest";
import { minutesToHHMM } from "../domain/time";
import { checkAvailability } from "../domain/availability";
import { NOW, ROOMS } from "../data/rooms";

const e220 = ROOMS.find((r) => r.id === "E-220")!;
const req = (start: number, end: number) => ({ start, end, now: NOW });

describe("R02 - end of day boundary (AC1, AC6)", () => {
  it("T01 end 1440 is shown as 24:00, not as 00:00 (start of day)", () => {
    expect(minutesToHHMM(1440)).toBe("24:00");
    expect(minutesToHHMM(0)).toBe("00:00");
    expect(minutesToHHMM(1380)).toBe("23:00");
  });
  it("T02 a request ending exactly at 1440 is allowed (1380-1440)", () => {
    expect(checkAvailability(req(1380, 1440), e220).available).toBe(true);
  });
  it("T03 a request ending at 1441 is rejected with rule AC1", () => {
    expect(checkAvailability(req(1400, 1441), e220)).toMatchObject({ available: false, ruleId: "AC1" });
  });
});

// Booking / availability rules (AC1-AC5). Pure functions, no UI, no data imports.
import type { Booking, Room } from "../data/rooms";
import { MAX_DURATION } from "../data/rooms";
import { minutesToHHMM } from "./time";

export type RuleId = "AC1" | "AC2" | "AC3" | "AC4";

export type AvailabilityResult =
  | { available: true; reason: string }
  | { available: false; reason: string; ruleId: RuleId };

export type TimeRequest = { start: number; end: number; now: number };

/** AC1 + AC2: the single place where a time request is validated. */
export function validateRequest({ start, end, now }: TimeRequest): AvailabilityResult | null {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { available: false, ruleId: "AC1", reason: "Start and end must be whole minutes." };
  }
  if (start < 0 || end > 1440) {
    return { available: false, ruleId: "AC1", reason: "Times must be between 0 and 1440." };
  }
  if (start >= end) {
    return { available: false, ruleId: "AC1", reason: "Start must be earlier than end." };
  }
  if (start <= now) {
    return {
      available: false,
      ruleId: "AC1",
      reason: `Start must be after the current time (${minutesToHHMM(now)}).`,
    };
  }
  if (end - start > MAX_DURATION) {
    return {
      available: false,
      ruleId: "AC2",
      reason: `Duration must not exceed ${MAX_DURATION} minutes.`,
    };
  }
  return null;
}

/** AC4: half-open intervals, so touching endpoints do not overlap. */
export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function findConflict(start: number, end: number, bookings: readonly Booking[]): Booking | undefined {
  return bookings.find(([bStart, bEnd]) => overlaps(start, end, bStart, bEnd));
}

/**
 * Checks one request against ONE room, using only that room's bookings (F3, F5).
 * Never mutates the room or its bookings (AC5).
 */
export function checkAvailability(request: TimeRequest, room: Room): AvailabilityResult {
  const invalid = validateRequest(request);
  if (invalid) return invalid;

  if (room.blocked) {
    return { available: false, ruleId: "AC3", reason: `${room.name} is blocked and cannot be booked.` };
  }

  const conflict = findConflict(request.start, request.end, room.bookings);
  if (conflict) {
    return {
      available: false,
      ruleId: "AC4",
      reason: `Overlaps existing booking ${minutesToHHMM(conflict[0])}–${minutesToHHMM(conflict[1])} in ${room.name}.`,
    };
  }

  return { available: true, reason: `${room.name} is free for this time.` };
}

/** Boolean wrapper kept for backward compatibility with the original canBook API. */
export function canBook(request: TimeRequest, room: Room): boolean {
  return checkAvailability(request, room).available;
}

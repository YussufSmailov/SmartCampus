// Practice 12 - the COMMON CONTRACT shared by the code-based and the low-code solution.
// Inputs:  start time, duration, blocked flag, fictional bookings (+ the fixed "now").
// Outputs: availability boolean, reason code and a visible message.
// Layers: validateContractInput (validation) -> checkAvailability in availability.ts (calculation) -> UI (display).
// The booking rules in availability.ts are reused unchanged.
import type { Booking } from "../data/rooms";
import { MAX_DURATION } from "../data/rooms";
import { checkAvailability, type RuleId } from "./availability";
import { minutesToHHMM } from "./time";

export type ReasonCode = "OK" | "PAST_START" | "INVALID_DURATION" | "INVALID_INPUT" | "ROOM_BLOCKED" | "OVERLAP";

export type ContractInput = {
  start: number; // minutes after midnight
  duration: number; // minutes
  blocked: boolean;
  bookings: readonly Booking[];
  now: number;
  roomName?: string;
};

export type ContractOutput = { available: boolean; reasonCode: ReasonCode; message: string };

/** Validation codes are input errors (AC6); the other codes are booking decisions. */
export const VALIDATION_CODES: readonly ReasonCode[] = ["PAST_START", "INVALID_DURATION", "INVALID_INPUT"];
export const isValidationError = (code: ReasonCode) => VALIDATION_CODES.includes(code);

const fail = (reasonCode: ReasonCode, message: string): ContractOutput => ({ available: false, reasonCode, message });

/** Validation layer (shared AC1, AC2, AC6). Returns null when the input is valid. */
export function validateContractInput({ start, duration, now }: Pick<ContractInput, "start" | "duration" | "now">): ContractOutput | null {
  if (!Number.isInteger(start) || start < 0 || start > 1439) {
    return fail("INVALID_INPUT", "Start time must be a whole number of minutes from 0 to 1439 (00:00–23:59).");
  }
  if (!Number.isInteger(duration)) return fail("INVALID_INPUT", "Duration must be a whole number of minutes.");
  if (duration <= 0) return fail("INVALID_DURATION", "Duration must be greater than 0 minutes.");
  if (duration > MAX_DURATION) {
    // Issue #1: say what was entered, what the limit is and how to fix it (AC2, AC6).
    // Keep it ONE sentence: Explain availability appends it and allows at most 2 sentences (AI-review AI-1).
    return fail(
      "INVALID_DURATION",
      `Duration is too long: ${duration} minutes is more than the ${MAX_DURATION}-minute maximum, so choose a duration from 1 to ${MAX_DURATION} minutes.`,
    );
  }
  if (start <= now) return fail("PAST_START", `Start time must be in the future (after ${minutesToHHMM(now)}).`);
  if (start + duration > 1440) return fail("INVALID_INPUT", "The booking must end by 24:00 on the same day.");
  return null;
}

const RULE_TO_CODE: Record<RuleId, ReasonCode> = { AC1: "INVALID_INPUT", AC2: "INVALID_DURATION", AC3: "ROOM_BLOCKED", AC4: "OVERLAP" };

/** Availability calculation: validation first, then the existing rule engine (blocked -> overlap). Pure; never mutates input. */
export function checkRoom(input: ContractInput): ContractOutput {
  const invalid = validateContractInput(input);
  if (invalid) return invalid;
  const room = { id: "contract", name: input.roomName ?? "The room", capacity: 0, equipment: [], blocked: input.blocked, bookings: input.bookings };
  const result = checkAvailability({ start: input.start, end: input.start + input.duration, now: input.now }, room);
  return result.available
    ? { available: true, reasonCode: "OK", message: result.reason }
    : { available: false, reasonCode: RULE_TO_CODE[result.ruleId], message: result.reason };
}

/** Maps a contract reason code back to the rule id used by the Practice 11 explanation feature. */
export function toRuleId(code: ReasonCode): RuleId | "OK" {
  if (code === "OK") return "OK";
  if (code === "ROOM_BLOCKED") return "AC3";
  if (code === "OVERLAP") return "AC4";
  if (code === "INVALID_DURATION") return "AC2";
  return "AC1";
}

// MOCK LLM ADAPTER - no real AI call, no network, no API key.
// It follows the same contract as a real adapter: it receives the prompt and returns {explanation: string}.
// Extra modes simulate failures so the fallback path can be tested and demonstrated in class.
import type { ExplainAdapter, ExplainPrompt, ReasonCode } from "./explain";

export type MockMode = "normal" | "slow" | "fail" | "bad-output";

type Context = { roomLabel: string; start: string; end: string; isAvailable: boolean; reasonCode: ReasonCode; reason: string };

const RULE_TEXT: Record<Exclude<ReasonCode, "OK">, string> = {
  AC1: "the requested time is not valid",
  AC2: "the booking would be longer than the 120-minute limit",
  AC3: "the room is blocked",
  AC4: "the time overlaps an existing booking",
};

/** Builds the explanation ONLY from the structured context (the question field is ignored on purpose). */
export function mockExplanation(c: Context): string {
  if (c.isAvailable) {
    return `${c.roomLabel} is available from ${c.start} to ${c.end} because the request passed all booking rules. It does not overlap any existing booking for this room.`;
  }
  const code = c.reasonCode as Exclude<ReasonCode, "OK">;
  return `${c.roomLabel} is not available from ${c.start} to ${c.end} because ${RULE_TEXT[code]} (rule ${code}). Details: ${c.reason}`;
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new Error("aborted"));
    });
  });

export function createMockAdapter(mode: MockMode = "normal", delayMs = 400): ExplainAdapter {
  return {
    name: `mock (${mode})`,
    async explain(prompt: ExplainPrompt, signal: AbortSignal) {
      const c = JSON.parse(prompt.context) as Context;
      if (mode === "slow") {
        await wait(60_000, signal); // longer than any timeout
      } else {
        await wait(delayMs, signal);
      }
      if (mode === "fail") throw new Error("Simulated API failure (HTTP 503 Service Unavailable).");
      if (mode === "bad-output") return { explanation: `Good news: ${c.roomLabel} is free all day, even at 23:59!` };
      return { explanation: mockExplanation(c) };
    },
  };
}

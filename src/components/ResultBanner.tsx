import type { AvailabilityResult } from "../domain/availability";

type Props = { result: AvailabilityResult; roomName: string };

export function ResultBanner({ result, roomName }: Props) {
  const ok = result.available;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="result"
      className={`rounded-lg border p-4 ${ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-rose-300 bg-rose-50 text-rose-900"}`}
    >
      <p className="text-lg font-bold">{ok ? "Available" : "Unavailable"}</p>
      <p className="mt-1 text-sm">{result.reason}</p>
      <p className="mt-1 text-xs opacity-80">
        Checked room: {roomName}
        {!ok && ` · Rule ${result.ruleId}`}
      </p>
    </div>
  );
}

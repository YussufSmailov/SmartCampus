import type { ContractOutput } from "../domain/contract";
import { isValidationError } from "../domain/contract";

type Props = { result: ContractOutput; roomName: string; requested: string };

// Display layer only: shows the contract output (availability, reason code, message). No rules here.
export function ResultBanner({ result, roomName, requested }: Props) {
  const invalid = isValidationError(result.reasonCode);
  const title = result.available ? "Available" : invalid ? "Invalid input" : "Unavailable";
  const tone = result.available
    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
    : invalid
      ? "border-amber-300 bg-amber-50 text-amber-900"
      : "border-rose-300 bg-rose-50 text-rose-900";
  return (
    <div role="status" aria-live="polite" data-testid="result" className={`rounded-lg border p-4 ${tone}`}>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm">{result.message}</p>
      <p className="mt-1 break-words text-xs opacity-80">
        Checked room: {roomName} · Requested: {requested} · Reason code: {result.reasonCode}
      </p>
    </div>
  );
}

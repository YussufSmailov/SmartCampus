import { minutesToHHMM, parseMinutes } from "../domain/time";

type Props = { id: string; label: string; value: string; onChange: (value: string) => void };

// One reusable field replaces the two duplicated start/end blocks of the original page.
export function TimeField({ id, label, value, onChange }: Props) {
  const n = parseMinutes(value);
  const valid = !Number.isNaN(n) && n >= 0 && n <= 1440;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label} <span className="font-normal text-slate-500">(minutes after midnight)</span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />
      <p className={`mt-1 text-xs ${valid ? "text-slate-500" : "text-rose-600"}`}>
        {valid ? `= ${minutesToHHMM(n)}` : "Enter a whole number from 0 to 1440."}
      </p>
    </div>
  );
}

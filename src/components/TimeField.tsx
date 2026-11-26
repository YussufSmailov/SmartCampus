import { minutesToHHMM, parseMinutes } from "../domain/time";

type Props = { id: string; label: string; value: string; onChange: (value: string) => void; kind?: "time" | "duration" };

// One reusable field replaces the two duplicated start/end blocks of the original page.
export function TimeField({ id, label, value, onChange, kind = "time" }: Props) {
  const n = parseMinutes(value);
  const isTime = kind === "time";
  const valid = isTime ? !Number.isNaN(n) && n >= 0 && n <= 1440 : !Number.isNaN(n) && n >= 1 && n <= 120;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label} <span className="font-normal text-slate-500">({isTime ? "minutes after midnight" : "minutes, 1–120"})</span>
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
        {isTime
          ? valid ? `= ${minutesToHHMM(n)}` : "Enter a whole number from 0 to 1440."
          : valid ? `= ${n} min` : "Enter a whole number from 1 to 120."}
      </p>
    </div>
  );
}

import type { Equipment } from "../data/rooms";
import { EQUIPMENT_OPTIONS } from "../data/rooms";

type Props = {
  attendees: string;
  attendeesError: string | null;
  equipment: readonly Equipment[];
  onAttendeesChange: (value: string) => void;
  onToggleEquipment: (item: Equipment) => void;
};

export function FilterPanel({ attendees, attendeesError, equipment, onAttendeesChange, onToggleEquipment }: Props) {
  return (
    <section aria-labelledby="filters-title" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 id="filters-title" className="mb-3 text-base font-semibold text-slate-800">1. Room requirements</h2>
      <label className="block text-sm font-medium text-slate-700" htmlFor="attendees">
        Attendees
      </label>
      <input
        id="attendees"
        type="number"
        min={1}
        inputMode="numeric"
        value={attendees}
        onChange={(e) => onAttendeesChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        aria-invalid={attendeesError ? true : undefined}
        aria-describedby={attendeesError ? "attendees-error" : undefined}
      />
      {attendeesError && (
        <p id="attendees-error" className="mt-1 text-sm text-rose-600">{attendeesError}</p>
      )}
      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-slate-700">Required equipment (all must be present)</legend>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EQUIPMENT_OPTIONS.map((opt) => (
            <label key={opt.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={equipment.includes(opt.id)}
                onChange={() => onToggleEquipment(opt.id)}
                className="h-4 w-4 accent-indigo-600"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

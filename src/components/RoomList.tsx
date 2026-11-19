import type { Room } from "../data/rooms";
import { EQUIPMENT_OPTIONS } from "../data/rooms";
import { minutesToHHMM } from "../domain/time";

type Props = {
  rooms: readonly Room[];
  selectedId: string | null;
  emptyMessage: string;
  onSelect: (id: string) => void;
};

const label = (id: string) => EQUIPMENT_OPTIONS.find((o) => o.id === id)?.label ?? id;

export function RoomList({ rooms, selectedId, emptyMessage, onSelect }: Props) {
  return (
    <section aria-labelledby="rooms-title" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 id="rooms-title" className="mb-3 text-base font-semibold text-slate-800">
        2. Matching rooms <span className="text-sm font-normal text-slate-500">({rooms.length})</span>
      </h2>
      {rooms.length === 0 ? (
        <div role="status" data-testid="empty-state" className="rounded-lg border border-dashed border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">No rooms match your requirements.</p>
          <p className="mt-1">{emptyMessage}</p>
        </div>
      ) : (
        <ul className="grid gap-2" role="radiogroup" aria-label="Matching rooms">
          {rooms.map((room) => {
            const selected = room.id === selectedId;
            return (
              <li key={room.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelect(room.id)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    selected ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200" : "border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-slate-900">{room.name}</span>
                    <span className="flex gap-1 text-xs">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">{room.capacity} seats</span>
                      {room.blocked && <span className="rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-700">Blocked</span>}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{room.equipment.map(label).join(" · ")}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Bookings today:{" "}
                    {room.bookings.length === 0
                      ? "none"
                      : room.bookings.map(([s, e]) => `${minutesToHHMM(s)}–${minutesToHHMM(e)}`).join(", ")}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

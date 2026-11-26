import { useMemo, useState } from "react";
import type { Equipment } from "./data/rooms";
import { DEFAULT_END, DEFAULT_START, NOW, ROOMS } from "./data/rooms";
import { checkRoom, toRuleId } from "./domain/contract";
import { filterRooms } from "./domain/filterRooms";
import { minutesToHHMM, parseMinutes } from "./domain/time";
import { FilterPanel } from "./components/FilterPanel";
import { RoomList } from "./components/RoomList";
import { TimeField } from "./components/TimeField";
import { ResultBanner } from "./components/ResultBanner";
import { ExplainPanel } from "./components/ExplainPanel";
import { toExplainInput } from "./domain/explain";

// UI presentation / state wiring only. All rules live in src/domain.
export default function App() {
  const [attendees, setAttendees] = useState("1");
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(ROOMS[0].id);
  const [start, setStart] = useState(String(DEFAULT_START));
  const [duration, setDuration] = useState(String(DEFAULT_END - DEFAULT_START));
  const [checked, setChecked] = useState(false);

  const attendeesNum = parseMinutes(attendees);
  const attendeesError = Number.isNaN(attendeesNum) || attendeesNum < 1 ? "Enter a whole number of attendees (1 or more)." : null;

  const visibleRooms = useMemo(
    () => (attendeesError ? [] : filterRooms(ROOMS, { attendees: attendeesNum, equipment })),
    [attendeesError, attendeesNum, equipment],
  );

  // If the selected room is filtered out, fall back to the first visible room.
  const selectedRoom = visibleRooms.find((r) => r.id === selectedId) ?? visibleRooms[0] ?? null;

  // F5: the result is derived from the CURRENT selected room, so switching rooms refreshes it.
  // Practice 12: the UI sends the common contract (start, duration, blocked flag, bookings) and only displays the output.
  const startMin = parseMinutes(start);
  const durationMin = parseMinutes(duration);
  const result =
    checked && selectedRoom
      ? checkRoom({ start: startMin, duration: durationMin, blocked: selectedRoom.blocked, bookings: selectedRoom.bookings, now: NOW, roomName: selectedRoom.name })
      : null;
  const ruleId = result ? toRuleId(result.reasonCode) : "OK";
  const requested =
    Number.isNaN(startMin) || Number.isNaN(durationMin)
      ? "incomplete input"
      : `${minutesToHHMM(startMin)} for ${durationMin} min`;

  const toggleEquipment = (item: Equipment) =>
    setEquipment((prev) => (prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]));

  const onTimeChange = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setChecked(false);
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-5">
          <h1 className="text-2xl font-bold sm:text-3xl">Smart Campus Room Availability</h1>
          <p className="mt-1 text-sm text-slate-600">
            Fictional data · current time is fixed at <strong>{minutesToHHMM(NOW)}</strong> · max booking 120 minutes
          </p>
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid content-start gap-4">
            <FilterPanel
              attendees={attendees}
              attendeesError={attendeesError}
              equipment={equipment}
              onAttendeesChange={setAttendees}
              onToggleEquipment={toggleEquipment}
            />
            <RoomList
              rooms={visibleRooms}
              selectedId={selectedRoom?.id ?? null}
              emptyMessage={attendeesError ?? "Try fewer attendees or remove an equipment requirement."}
              onSelect={setSelectedId}
            />
          </div>
          <section aria-labelledby="check-title" className="content-start rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 id="check-title" className="mb-3 text-base font-semibold text-slate-800">3. Check availability</h2>
            <p className="mb-3 text-sm text-slate-600">
              Selected room: <strong data-testid="selected-room">{selectedRoom ? selectedRoom.name : "none"}</strong>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <TimeField id="start" label="Start" value={start} onChange={onTimeChange(setStart)} />
              <TimeField id="duration" label="Duration" kind="duration" value={duration} onChange={onTimeChange(setDuration)} />
            </div>
            <button
              type="button"
              onClick={() => setChecked(true)}
              disabled={!selectedRoom}
              className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Check availability
            </button>
            <div className="mt-4">
              {result && selectedRoom ? (
                <>
                  <ResultBanner result={result} roomName={selectedRoom.name} requested={requested} />
                  {/* Practice 11: optional explanation. Remounts (clears) whenever the decision or room changes. */}
                  <ExplainPanel
                    key={`${selectedRoom.id}|${start}|${duration}|${result.reasonCode}`}
                    input={toExplainInput(
                      ruleId === "OK" ? { available: true, reason: result.message } : { available: false, ruleId, reason: result.message },
                      selectedRoom.name,
                      startMin,
                      startMin + durationMin,
                    )}
                  />
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  {selectedRoom ? "Choose a time and press “Check availability”." : "Select a room to check availability."}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

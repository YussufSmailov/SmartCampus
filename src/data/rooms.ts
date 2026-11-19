// Room data layer: fictional catalog only. No API, no database.
export type Booking = readonly [start: number, end: number];

export type Equipment = "projector" | "whiteboard" | "video-conf" | "computers";

export type Room = {
  readonly id: string;
  readonly name: string;
  readonly capacity: number;
  readonly equipment: readonly Equipment[];
  readonly blocked: boolean;
  readonly bookings: readonly Booking[];
};

/** Fixed "current time" in minutes after midnight (09:00). */
export const NOW = 540;
export const MAX_DURATION = 120;
export const DEFAULT_START = 660;
export const DEFAULT_END = 720;

export const EQUIPMENT_OPTIONS: readonly { id: Equipment; label: string }[] =
  Object.freeze([
    { id: "projector", label: "Projector" },
    { id: "whiteboard", label: "Whiteboard" },
    { id: "video-conf", label: "Video conferencing" },
    { id: "computers", label: "Computers" },
  ]);

function room(r: Room): Room {
  return Object.freeze({
    ...r,
    equipment: Object.freeze([...r.equipment]),
    bookings: Object.freeze(r.bookings.map((b) => Object.freeze([...b]) as Booking)),
  });
}

// AC5: every room and booking is deep-frozen so no code path can mutate it.
export const ROOMS: readonly Room[] = Object.freeze([
  room({
    id: "B-204",
    name: "B-204 Seminar Room",
    capacity: 20,
    equipment: ["projector", "whiteboard"],
    blocked: false,
    bookings: [[600, 660]],
  }),
  room({
    id: "A-101",
    name: "A-101 Lecture Hall",
    capacity: 80,
    equipment: ["projector", "whiteboard", "video-conf"],
    blocked: false,
    bookings: [[660, 780]],
  }),
  room({
    id: "C-310",
    name: "C-310 Computer Lab",
    capacity: 24,
    equipment: ["computers", "projector"],
    blocked: true,
    bookings: [],
  }),
  room({
    id: "D-015",
    name: "D-015 Huddle Room",
    capacity: 6,
    equipment: ["whiteboard", "video-conf"],
    blocked: false,
    bookings: [[720, 780], [840, 900]],
  }),
  room({
    id: "E-220",
    name: "E-220 Project Studio",
    capacity: 12,
    equipment: ["whiteboard", "computers"],
    blocked: false,
    bookings: [],
  }),
]);

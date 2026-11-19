// Filtering logic (F1, F2). Pure functions, independent of booking rules and UI.
import type { Equipment, Room } from "../data/rooms";

export type RoomRequirements = {
  attendees: number;
  equipment: readonly Equipment[];
};

/** F1: capacity must be >= requested attendees. */
export function hasCapacity(room: Room, attendees: number): boolean {
  return room.capacity >= attendees;
}

/** F2: room must contain ALL selected equipment. */
export function hasAllEquipment(room: Room, required: readonly Equipment[]): boolean {
  return required.every((item) => room.equipment.includes(item));
}

/** Returns a new array of rooms satisfying every requirement; input is untouched. */
export function filterRooms(rooms: readonly Room[], req: RoomRequirements): Room[] {
  return rooms.filter((r) => hasCapacity(r, req.attendees) && hasAllEquipment(r, req.equipment));
}

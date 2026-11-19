/** Formats minutes after midnight as HH:MM (1440 = end of day is shown as 24:00). */
export function minutesToHHMM(min: number): string {
  if (Math.round(min) === 1440) return "24:00";
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Parses a text field into whole minutes, or NaN when it is not a whole number. */
export function parseMinutes(value: string): number {
  if (value.trim() === "") return NaN;
  const n = Number(value);
  return Number.isInteger(n) ? n : NaN;
}

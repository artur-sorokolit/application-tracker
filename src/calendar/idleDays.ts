const DAY_MS = 24 * 60 * 60 * 1000;

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export const idleDays = (lastActivityOn: string | null, today: string): number | null =>
  lastActivityOn === null ? null : daysBetween(lastActivityOn, today);

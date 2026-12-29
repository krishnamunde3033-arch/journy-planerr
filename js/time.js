// time.js - helpers for HH:MM times.

/** "07:05" -> 425, "24:10" -> 1450 */
export function toMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

/** 425 -> "07:05", 1450 -> "24:10" */
export function fromMinutes(total) {
  const h = Math.floor(total / 60);
  const m = total % 60;

  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Display times after midnight correctly */
export function displayTime(hhmm) {
  const [hours, minutes] = hhmm.split(':').map(Number);

  if (hours >= 24) {
    const nextDayHours = hours - 24;

    return `${String(nextDayHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} (next day)`;
  }

  return hhmm;
}

/** Minutes from a to b */
export function minutesBetween(a, b) {
  return toMinutes(b) - toMinutes(a);
}

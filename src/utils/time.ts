/** Formats milliseconds as HH:MM:SS (or MM:SS if < 1 hour). Used for the live timer. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

/** Formats milliseconds as a human-readable string: "3h 42m", "48m", "< 1m". Used in dashboards. */
export function formatDurationHuman(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  if (totalMinutes < 1) return '< 1m';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

/** Formats a Unix timestamp (ms) as a time string: "09:42". */
export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getRolloverHour(): number {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('app-settings');
      if (stored) {
        const settings = JSON.parse(stored);
        if (typeof settings.rolloverHour === 'number') {
          return settings.rolloverHour;
        }
      }
    } catch (e) {
      console.error('Failed to parse settings for rollover hour');
    }
  }
  return 4; // Default to 4 AM
}

/**
 * Returns the "logical day" for a given timestamp based on the configurable rollover cycle.
 * For example, if rollover is 4 AM, 3:00 AM on Aug 31 belongs to the logical day of Aug 30.
 * The returned date has its time set to 00:00:00 for easy comparison.
 */
export function getLogicalDate(date: Date = new Date()): Date {
  const logical = new Date(date);
  const rolloverHour = getRolloverHour();
  if (logical.getHours() < rolloverHour) {
    logical.setDate(logical.getDate() - 1);
  }
  logical.setHours(0, 0, 0, 0);
  return logical;
}

/**
 * Checks if two dates represent the exact same calendar day (ignoring time).
 */
export function isSameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
}

// Date/time formatting. Pure functions — the single home for both display forms
// that used to live as inline copies in utils.ts and Dashboard.tsx.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(n: number): string {
  return n < 10 ? '0' + n : '' + n;
}

// "Jul 11, 07:42 UTC" — used in the incident feed.
export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return (
    MONTHS[d.getUTCMonth()] +
    ' ' +
    d.getUTCDate() +
    ', ' +
    pad(d.getUTCHours()) +
    ':' +
    pad(d.getUTCMinutes()) +
    ' UTC'
  );
}

// "Jul 11 07:42z" — the compact form the dashboard uses.
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return (
    MONTHS[d.getUTCMonth()] +
    ' ' +
    d.getUTCDate() +
    ' ' +
    pad(d.getUTCHours()) +
    ':' +
    pad(d.getUTCMinutes()) +
    'z'
  );
}

// "Black Friday Every Friday": 10% off on every Friday in December 2026.
// Each Friday runs midnight to midnight, Lagos time (WAT, UTC+1, no daylight saving).
// To change the dates or discount, edit this file only: the banners, the /apply
// page and the applications API all read from here.

export const blackFriday = {
  name: "Black Friday Every Friday",
  discount: 10,
  label: "10% OFF",
  offerTag: "Black Friday · 10% off",
  fridays: ["2026-12-04", "2026-12-11", "2026-12-18", "2026-12-25"],
};

const DAY = 24 * 60 * 60 * 1000;
const windowFor = (date) => {
  const start = new Date(`${date}T00:00:00+01:00`).getTime();
  return { date, start, end: start + DAY };
};

export const fridayWindows = blackFriday.fridays.map(windowFor);

/**
 * Where the offer stands at a moment in time.
 * @returns {{ phase: "live" | "upcoming" | "over", window?: { date, start, end } }}
 *  live: a Black Friday is on now (window = today's).
 *  upcoming: between Fridays (window = the next one).
 *  over: the last Friday has ended.
 */
export function getBlackFridayState(now = Date.now()) {
  const live = fridayWindows.find((w) => now >= w.start && now < w.end);
  if (live) return { phase: "live", window: live };
  const next = fridayWindows.find((w) => now < w.start);
  if (next) return { phase: "upcoming", window: next };
  return { phase: "over" };
}

// "Fri 11 Dec"
export const formatFriday = (date) =>
  new Date(`${date}T12:00:00+01:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Africa/Lagos",
  });

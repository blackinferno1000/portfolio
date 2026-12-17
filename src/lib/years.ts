// Whole years from a start date to now. Content stores start dates rather
// than counts, so "years of experience" figures never go stale.
export function yearsSince(year: number, month = 1, now = new Date()) {
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  return Math.floor(months / 12);
}

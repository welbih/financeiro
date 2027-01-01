import { getToday } from "../lib/dates";

// The next occurrence includes today; shorter months use their last day.
export function nextCategoryDate(day: number | null | undefined, today = getToday()) {
  if (day == null || !Number.isInteger(day) || day < 1 || day > 31) return "";
  let [year, month] = today.split("-").map(Number);
  function candidate() {
    const date = new Date(0);
    date.setUTCFullYear(year, month, 0);
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(Math.min(day!, date.getUTCDate())).padStart(2, "0")}`;
  }
  let value = candidate();
  if (value < today) {
    if (++month > 12) { month = 1; year++; }
    if (year > 9999) return "";
    value = candidate();
  }
  return value;
}

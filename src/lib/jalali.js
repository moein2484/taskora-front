// The browser already knows the Persian calendar; these helpers only walk over days.
const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric" });

export const jalali = (date) => {
  const value = Object.fromEntries(parts.formatToParts(date).map(({ type, value: v }) => [type, parseInt(v, 10)]));
  return { year: value.year, month: value.month, day: value.day };
};

export const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const toIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const fromIso = (iso) => (iso ? new Date(`${iso}T00:00:00`) : null);

export const monthStart = (date) => addDays(date, 1 - jalali(date).day);
// Persian months have 29 to 31 days
export const shiftMonth = (start, step) => monthStart(addDays(start, step > 0 ? 32 : -1));

export const monthDays = (start) => {
  const { month } = jalali(start);
  const days = [];
  for (let day = start; jalali(day).month === month; day = addDays(day, 1)) days.push(day);
  return days;
};

// Saturday is the first column
export const weekColumn = (date) => (date.getDay() + 1) % 7;

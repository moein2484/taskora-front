const number = new Intl.NumberFormat("fa-IR");
const date = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long" });
const fullDate = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long", year: "numeric" });
const relative = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });

const parse = (value) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);

export const num = (value) => number.format(value ?? 0);
export const percent = (value) => `${num(value)}٪`;
export const shortDate = (value) => (value ? date.format(parse(value)) : "بدون موعد");
export const longDate = (value) => (value ? fullDate.format(parse(value)) : "—");
export const fullName = (user) => (user ? `${user.first_name} ${user.last_name}` : "بدون مسئول");

export const timeAgo = (value) => {
  const seconds = Math.min(0, (parse(value).getTime() - Date.now()) / 1000);
  if (seconds > -60) return "همین حالا";
  if (seconds > -3600) return relative.format(Math.ceil(seconds / 60), "minute");
  if (seconds > -86_400) return relative.format(Math.ceil(seconds / 3600), "hour");
  if (seconds > -2_592_000) return relative.format(Math.ceil(seconds / 86_400), "day");
  return longDate(value);
};

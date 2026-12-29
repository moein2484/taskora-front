export const STATUSES = [
  { value: "todo", label: "در انتظار", color: "var(--color-todo)" },
  { value: "in_progress", label: "در حال انجام", color: "var(--color-progress)" },
  { value: "done", label: "انجام‌شده", color: "var(--color-done)" },
];
export const PRIORITIES = [
  { value: "high", label: "زیاد" },
  { value: "medium", label: "متوسط" },
  { value: "low", label: "کم" },
];
export const ROLES = [
  { value: "member", label: "عضو" },
  { value: "admin", label: "مدیر سیستم" },
];
export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;

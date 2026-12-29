export const STATUSES = [
  { value: "todo", label: "در انتظار", color: "var(--color-todo)", pill: "bg-todo-soft text-todo-ink" },
  { value: "in_progress", label: "در حال انجام", color: "var(--color-progress)", pill: "bg-progress-soft text-progress-ink" },
  { value: "done", label: "انجام‌شده", color: "var(--color-done)", pill: "bg-done-soft text-done-ink" },
];
export const PRIORITIES = [
  { value: "high", label: "زیاد", level: 3, pill: "bg-danger-soft text-danger" },
  { value: "medium", label: "متوسط", level: 2, pill: "bg-warn-soft text-warn-ink" },
  { value: "low", label: "کم", level: 1, pill: "bg-todo-soft text-todo-ink" },
];
export const find = (list, value) => list.find((item) => item.value === value) ?? list[0];
export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;

// A person or project keeps the same color everywhere. White text passes 4.5:1 on all of them.
const COLORS = ["#2b55d9", "#0b7567", "#b0480c", "#a02a6b", "#6546c4", "#2c6e1f", "#b3303a", "#0a6a94"];
export const colorOf = (id) => COLORS[(Number(id) - 1) % COLORS.length] ?? COLORS[0];

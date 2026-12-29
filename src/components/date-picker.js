"use client";

import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addDays, fromIso, jalali, monthDays, monthStart, shiftMonth, toIso, weekColumn } from "@/lib/jalali";
import { longDate, num } from "@/lib/format";
import { IconButton, controlClass, cx } from "./ui";

const monthTitle = new Intl.DateTimeFormat("fa-IR", { month: "long", year: "numeric" });

// Shows the Persian calendar; the value stays YYYY-MM-DD, as the API expects
export function DatePicker({ value, defaultValue, onChange, name, placeholder = "بدون موعد", className, children, disabled, ...props }) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = (value === undefined ? inner : value) || "";
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(null);
  const start = month ?? monthStart(fromIso(current) ?? new Date());
  const today = toIso(new Date());

  const choose = (iso) => {
    setInner(iso);
    onChange?.(iso);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={(next) => { setOpen(next); setMonth(null); }}>
      {name && <input type="hidden" name={name} value={current} />}
      <Popover.Trigger disabled={disabled} className={className ?? cx(controlClass, "flex items-center gap-2 text-start")} {...props}>
        {children ?? (
          <>
            <span className={cx("min-w-0 flex-1 truncate", !current && "text-muted")}>{current ? longDate(current) : placeholder}</span>
            <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
          </>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={6} collisionPadding={12} aria-label="انتخاب تاریخ" className="z-[70] w-72 rounded-xl bg-surface p-3 shadow-float ring-1 ring-ink/8 focus:outline-none">
          <div className="mb-2 flex items-center justify-between">
            <IconButton label="ماه قبل" className="size-9" onClick={() => setMonth(shiftMonth(start, -1))}><ChevronRight className="size-4" /></IconButton>
            <strong className="text-sm">{monthTitle.format(start)}</strong>
            <IconButton label="ماه بعد" className="size-9" onClick={() => setMonth(shiftMonth(start, 1))}><ChevronLeft className="size-4" /></IconButton>
          </div>
          <div className="grid grid-cols-7 text-center text-xs text-muted" aria-hidden>
            {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((day) => <span key={day} className="py-1.5">{day}</span>)}
          </div>
          <div className="grid grid-cols-7">
            {monthDays(start).map((day, i) => {
              const iso = toIso(day);
              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={longDate(iso)}
                  aria-pressed={iso === current}
                  onClick={() => choose(iso)}
                  style={i === 0 ? { gridColumnStart: weekColumn(day) + 1 } : undefined}
                  className={cx(
                    "grid aspect-square place-items-center rounded-lg text-sm leading-none hover:bg-accent-soft aria-pressed:bg-accent aria-pressed:font-bold aria-pressed:text-white",
                    iso === today && "font-bold text-accent ring-1 ring-accent/40 ring-inset"
                  )}
                >
                  {num(jalali(day).day)}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between border-t border-line pt-2 text-sm">
            <button type="button" className="rounded-lg px-3 py-1.5 font-medium text-accent hover:bg-accent-soft" onClick={() => choose(today)}>امروز</button>
            <button type="button" className="rounded-lg px-3 py-1.5 font-medium text-accent hover:bg-accent-soft" onClick={() => choose(toIso(addDays(new Date(), 7)))}>هفته‌ی بعد</button>
            <button type="button" className="rounded-lg px-3 py-1.5 text-muted hover:bg-soft disabled:opacity-40" disabled={!current} onClick={() => choose("")}>پاک کردن</button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

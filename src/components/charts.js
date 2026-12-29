"use client";

import { useState } from "react";
import { STATUSES } from "@/lib/constants";
import { longDate, num, percent, shortDate } from "@/lib/format";

const Tooltip = ({ children }) => (
  <span role="tooltip" className="pointer-events-none absolute bottom-full start-1/2 z-10 mb-2 translate-x-1/2 rounded-md bg-ink px-2.5 py-1 text-xs whitespace-nowrap text-white">
    {children}
  </span>
);

export function StatusBreakdown({ items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  return (
    <div>
      <div className="flex h-2 gap-0.5" aria-hidden>
        {items.filter((item) => item.count > 0).map(({ status, count }) => (
          <div key={status} className="rounded-full" style={{ flexGrow: count, background: STATUSES.find((s) => s.value === status).color }} />
        ))}
      </div>
      <dl className="mt-4 grid gap-2 text-sm">
        {items.map(({ status, count }) => {
          const { label, color } = STATUSES.find((s) => s.value === status);
          return (
            <div key={status} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: color }} />
              <dt>{label}</dt>
              <dd className="ms-auto tabular-nums">
                {num(count)} <span className="inline-block w-12 text-end text-muted">{percent(total ? Math.round((count / total) * 100) : 0)}</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function CompletedTrend({ points }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...points.map((point) => point.count), 1);
  const top = max % 2 ? max + 1 : max;
  const middle = Math.floor(points.length / 2);

  return (
    <figure>
      <div className="flex gap-3">
        <div className="flex h-44 flex-col justify-between text-xs text-muted tabular-nums" aria-hidden>
          <span className="-mt-2.5">{num(top)}</span><span>{num(top / 2)}</span><span className="-mb-2.5">{num(0)}</span>
        </div>
        {/* Time runs right to left, like the rest of the page */}
        <div className="relative flex h-44 min-w-0 flex-1 items-stretch border-b border-[#c2c2c2]">
          <div className="absolute inset-x-0 top-0 border-t border-line" />
          <div className="absolute inset-x-0 top-1/2 border-t border-line" />
          {points.map(({ date, count }, i) => (
            <button
              key={date}
              type="button"
              aria-label={`${longDate(date)}: ${num(count)} تسک`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="relative flex min-w-0 flex-1 cursor-default items-end justify-center px-px hover:bg-plane"
            >
              <span className="relative w-full max-w-6 rounded-t bg-progress" style={{ height: `${(count / top) * 100}%` }}>
                {active === i && <Tooltip>{shortDate(date)}: {num(count)} تسک</Tooltip>}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="ms-6 mt-2 flex justify-between text-xs text-muted" aria-hidden>
        <span>{shortDate(points[0].date)}</span>
        <span>{shortDate(points[middle].date)}</span>
        <span>امروز</span>
      </div>
    </figure>
  );
}

// Done / in progress / todo as one bar, scaled to the busiest person
export function WorkloadBar({ stats, max }) {
  const parts = [["done", stats.done], ["in_progress", stats.in_progress], ["todo", stats.todo]].filter(([, count]) => count > 0);
  return (
    <div className="flex h-2 min-w-32 gap-0.5" aria-hidden>
      {parts.map(([status, count]) => (
        <div
          key={status}
          className="rounded-full"
          title={`${STATUSES.find((s) => s.value === status).label}: ${num(count)}`}
          style={{ width: `${(count / max) * 100}%`, background: STATUSES.find((s) => s.value === status).color }}
        />
      ))}
    </div>
  );
}

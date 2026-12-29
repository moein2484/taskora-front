"use client";

import { useState } from "react";
import { STATUSES, find } from "@/lib/constants";
import { longDate, num, percent, shortDate } from "@/lib/format";
import { Dot } from "./ui";

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 3;

export function StatusDonut({ items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const visible = items.filter((item) => item.count > 0);
  let offset = 0;
  return (
    <div className="grid justify-items-center gap-6">
      <div className="relative size-40">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--color-line)" strokeWidth="11" opacity={total ? 0 : 1} />
          {visible.map(({ status, count }) => {
            const size = (count / total) * LENGTH;
            const gap = visible.length > 1 ? GAP : 0;
            const arc = (
              <circle
                key={status} cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11" stroke={find(STATUSES, status).color}
                strokeDasharray={`${Math.max(size - gap, 0.5)} ${LENGTH}`} strokeDashoffset={-offset}
              />
            );
            offset += size;
            return arc;
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl leading-7 font-extrabold">{num(total)}</span>
          <span className="text-xs text-muted">تسک</span>
        </div>
      </div>
      <dl className="grid w-full grid-cols-3 text-center">
        {items.map(({ status, count }) => {
          const { label, color } = find(STATUSES, status);
          return (
            <div key={status} className="flex min-w-0 flex-col-reverse items-center gap-1" title={percent(total ? Math.round((count / total) * 100) : 0)}>
              <dt className="flex items-center gap-1.5 text-xs text-muted"><Dot color={color} className="size-2" />{label}</dt>
              <dd className="text-lg leading-6 font-extrabold tabular-nums">{num(count)}</dd>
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
        <div className="flex h-52 w-4 flex-col justify-between text-center text-xs text-muted tabular-nums" aria-hidden>
          <span className="-mt-2">{num(top)}</span><span>{num(top / 2)}</span><span className="-mb-2">{num(0)}</span>
        </div>
        {/* Time runs right to left, like the rest of the page */}
        <div className="relative flex h-52 min-w-0 flex-1 items-stretch border-b border-[#c2c2c2]">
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
              className="relative flex min-w-0 flex-1 cursor-default items-end justify-center px-px hover:bg-accent-soft/60"
            >
              <span className="relative w-full max-w-6 rounded-t bg-progress" style={{ height: `${(count / top) * 100}%` }}>
                {active === i && (
                  <span role="tooltip" className="pointer-events-none absolute start-1/2 bottom-full z-10 mb-2 translate-x-1/2 rounded-lg bg-navy px-3 py-1.5 text-xs whitespace-nowrap text-white">
                    <b>{num(count)} تسک</b> · {shortDate(date)}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="ms-7 mt-2.5 flex justify-between text-xs text-muted" aria-hidden>
        <span>{shortDate(points[0].date)}</span><span>{shortDate(points[middle].date)}</span><span>امروز</span>
      </div>
    </figure>
  );
}

// Done / in progress / todo as one bar, scaled to the busiest person
export function WorkloadBar({ stats, max }) {
  const parts = ["done", "in_progress", "todo"].filter((status) => stats[status] > 0);
  return (
    <div className="flex h-2 w-full gap-0.5" role="img" aria-label={STATUSES.map(({ value, label }) => `${label}: ${num(stats[value])}`).join("، ")}>
      {parts.map((status) => (
        <span key={status} title={`${find(STATUSES, status).label}: ${num(stats[status])}`} className="rounded-full" style={{ width: `${(stats[status] / max) * 100}%`, background: find(STATUSES, status).color }} />
      ))}
    </div>
  );
}

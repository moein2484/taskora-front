"use client";

import { STATUSES, labelOf } from "@/lib/constants";
import { fullName, timeAgo } from "@/lib/format";
import { useUrlState } from "@/lib/hooks";
import { Avatar, Empty } from "./ui";

const TEXT = {
  "project.created": () => "پروژه را ساخت",
  "project.updated": () => "پروژه را ویرایش کرد",
  "task.created": () => "تسک را ساخت",
  "task.updated": () => "تسک را ویرایش کرد",
  "task.deleted": () => "تسک را حذف کرد",
  "task.status_changed": ({ to }) => `به «${labelOf(STATUSES, to)}» برد`,
  "task.assigned": ({ name }) => `به ${name} سپرد`,
  "task.unassigned": () => "مسئول را برداشت",
  "task.tag_added": ({ name }) => `تگ «${name}» را اضافه کرد`,
  "task.tag_removed": ({ name }) => `تگ «${name}» را برداشت`,
  "comment.created": () => "کامنت گذاشت",
};

export default function ActivityList({ activities, showSubject = true }) {
  const url = useUrlState();
  if (!activities?.length) return <Empty title="هنوز فعالیتی نیست" />;
  return (
    <ul className="grid gap-5">
      {activities.map(({ id, action, meta, user, task, project, createdAt }) => {
        const subject = task ?? project;
        return (
          <li key={id} className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-3 text-sm">
            <Avatar user={user} />
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="min-w-0 leading-5"><b>{fullName(user)}</b> <span className="text-muted">{TEXT[action]?.(meta) ?? action}</span></p>
                <time dateTime={createdAt} className="shrink-0 text-xs text-muted">{timeAgo(createdAt)}</time>
              </div>
              {showSubject && subject && (
                task && action !== "task.deleted"
                  ? <button type="button" onClick={() => url.set({ task: task.id })} className="mt-1 block max-w-full truncate text-start text-xs hover:text-accent">{task.title}</button>
                  : <p className="mt-1 truncate text-xs">{subject.title}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

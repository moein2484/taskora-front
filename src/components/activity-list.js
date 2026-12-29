"use client";

import Link from "next/link";
import { STATUSES, labelOf } from "@/lib/constants";
import { fullName, timeAgo } from "@/lib/format";
import { Avatar, Empty } from "./ui";

const TEXT = {
  "project.created": () => "پروژه را ساخت",
  "project.updated": () => "پروژه را ویرایش کرد",
  "member.added": ({ name }) => `${name} را به پروژه اضافه کرد`,
  "member.removed": ({ name }) => `${name} را از پروژه حذف کرد`,
  "task.created": () => "تسک را ساخت",
  "task.updated": () => "تسک را ویرایش کرد",
  "task.deleted": () => "تسک را حذف کرد",
  "task.status_changed": ({ to }) => `وضعیت را به «${labelOf(STATUSES, to)}» تغییر داد`,
  "task.assigned": ({ name }) => `تسک را به ${name} سپرد`,
  "task.unassigned": () => "مسئول تسک را برداشت",
  "task.tag_added": ({ name }) => `تگ «${name}» را اضافه کرد`,
  "task.tag_removed": ({ name }) => `تگ «${name}» را برداشت`,
  "comment.created": () => "کامنت گذاشت",
};

export default function ActivityList({ activities, showSubject = true }) {
  if (!activities?.length) return <Empty title="هنوز فعالیتی ثبت نشده است" />;
  return (
    <ul className="grid gap-4">
      {activities.map(({ id, action, meta, user, task, project, createdAt }) => (
        <li key={id} className="flex gap-3 text-sm">
          <Avatar user={user} className="mt-0.5" />
          <div className="min-w-0">
            <p><strong className="font-medium">{fullName(user)}</strong> {TEXT[action]?.(meta) ?? action}</p>
            <p className="text-xs text-muted">
              {showSubject && (task ?? project) && (
                <>
                  {task && action !== "task.deleted" ? (
                    <Link href={`/tasks?task=${task.id}`} className="hover:text-accent hover:underline">{task.title}</Link>
                  ) : (
                    (task ?? project).title
                  )}
                  {" · "}
                </>
              )}
              <time dateTime={createdAt}>{timeAgo(createdAt)}</time>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { TaskTable } from "@/components/task-views";
import { Avatar, Empty, ProgressBar, ProjectIcon, QueryState, Stats, cardClass, cx } from "@/components/ui";
import { fullName } from "@/lib/format";
import { useApi } from "@/lib/hooks";

export default function UserPage() {
  const { id } = useParams();
  const query = useApi(`/user/${id}`);
  return (
    <QueryState query={query}>
      {({ user }) => (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <header className={cx(cardClass, "flex flex-wrap items-center gap-x-5 gap-y-5 p-6")}>
            <Avatar user={user} size="xl" />
            <div className="min-w-0 flex-1 basis-52">
              <h1 className="truncate text-xl leading-8 font-extrabold">{fullName(user)}</h1>
              <a href={`mailto:${user.email}`} className="text-sm text-muted hover:text-accent"><bdi>{user.email}</bdi></a>
            </div>
            <div className="w-full sm:w-80"><Stats stats={user.stats} /></div>
          </header>

          {user.projects.length > 0 && (
            <section>
              <h2 className="mt-2 mb-4 font-extrabold">پروژه‌ها</h2>
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {user.projects.map((project) => (
                  <li key={project.id}>
                    <Link href={`/projects/${project.id}`} className={cx(cardClass, "grid gap-4 p-5 transition-shadow hover:shadow-[0_0_0_2px_var(--color-accent)]")}>
                      <span className="flex min-w-0 items-center gap-2.5"><ProjectIcon id={project.id} size="sm" /><b className="truncate text-sm">{project.title}</b></span>
                      <ProgressBar value={project.stats.progress} label="پیشرفت" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mt-2 mb-4 font-extrabold">تسک‌ها</h2>
            <div className={cx(cardClass, "overflow-hidden")}>{user.tasks.length ? <TaskTable tasks={user.tasks} showAssignee={false} /> : <Empty title="هنوز تسکی ندارد" />}</div>
          </section>
        </div>
      )}
    </QueryState>
  );
}

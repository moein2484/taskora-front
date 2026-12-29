"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { TaskTable } from "@/components/task-views";
import { Empty, PageHeader, Panel, ProgressBar, QueryState } from "@/components/ui";
import { ROLES, labelOf } from "@/lib/constants";
import { fullName, longDate, num } from "@/lib/format";
import { useApi } from "@/lib/hooks";

export default function UserPage() {
  const { id } = useParams();
  const query = useApi(`/user/${id}`);
  return (
    <QueryState query={query}>
      {({ user }) => (
        <>
          <PageHeader title={fullName(user)} description={`${labelOf(ROLES, user.role)}، عضو از ${longDate(user.createdAt)}`}>
            <a href={`mailto:${user.email}`} dir="ltr" className="text-sm text-accent hover:underline">{user.email}</a>
          </PageHeader>
          <div className="grid items-start gap-4">
            <Panel title="پروژه‌ها">
              {user.projects.length ? (
                <ul className="grid gap-3 text-sm">
                  {user.projects.map((project) => (
                    <li key={project.id} className="grid items-center gap-x-6 sm:grid-cols-[16rem_1fr]">
                      <Link href={`/projects/${project.id}`} className="truncate hover:text-accent hover:underline">{project.title}</Link>
                      <ProgressBar value={project.stats.progress} label={`پیشرفت ${project.title}`} />
                    </li>
                  ))}
                </ul>
              ) : <Empty title="پروژه‌ی مشترکی ندارید" />}
            </Panel>
            <Panel title={`تسک‌ها (${num(user.tasks.length)})`} className="px-0 [&>header]:px-5"><TaskTable tasks={user.tasks} /></Panel>
          </div>
        </>
      )}
    </QueryState>
  );
}

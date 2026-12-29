"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import ActivityList from "@/components/activity-list";
import { StatusDonut } from "@/components/charts";
import ProjectForm from "@/components/project-form";
import { NewTaskButton } from "@/components/task-form";
import { TaskBoard } from "@/components/task-views";
import { Avatar, ConfirmButton, Empty, IconButton, Modal, Panel, ProgressBar, ProjectIcon, QueryState, cardClass, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { STATUSES } from "@/lib/constants";
import { fullName, num } from "@/lib/format";
import { canEditProject } from "@/lib/permissions";
import { useAction, useApi, useMe } from "@/lib/hooks";

function ProjectActions({ project }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const remove = useAction(() => api.delete(`/project/${project.id}`), { onSuccess: () => router.replace("/projects") });
  const close = () => setEditing(false);
  const style = "size-11 ring-1 ring-line ring-inset";
  return (
    <>
      <IconButton label="ویرایش پروژه" className={style} onClick={() => setEditing(true)}><Pencil className="size-4.5" /></IconButton>
      <ConfirmButton
        title="حذف پروژه" text={`«${project.title}» با همه‌ی تسک‌ها و کامنت‌هایش حذف شود؟`} action={remove}
        trigger={(open) => <IconButton label="حذف پروژه" className={style} onClick={open}><Trash2 className="size-4.5" /></IconButton>}
      />
      <Modal open={editing} onClose={close} title="ویرایش پروژه"><ProjectForm project={project} onDone={close} onCancel={close} /></Modal>
    </>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  const { me } = useMe();
  const query = useApi(`/project/${id}`);
  return (
    <QueryState query={query}>
      {({ project }) => (
        <div className="grid gap-5">
          <header className={cx(cardClass, "flex flex-wrap items-center gap-x-4 gap-y-5 p-6")}>
            <ProjectIcon id={project.id} size="lg" />
            <div className="min-w-0 flex-1 basis-60">
              <h1 className="text-xl leading-8 font-extrabold">{project.title}</h1>
              {project.description && <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted">{project.description}</p>}
            </div>
            <div className="flex items-center gap-2">
              {canEditProject(project, me) && <ProjectActions project={project} />}
              <NewTaskButton projectId={project.id} />
            </div>
          </header>

          <TaskBoard tasks={project.tasks} showProject={false} />

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel title="وضعیت" className="flex flex-col [&>div]:my-auto">
              <StatusDonut items={STATUSES.map(({ value }) => ({ status: value, count: project.stats[value] }))} />
            </Panel>
            <Panel title="افراد درگیر">
              {project.members.length ? (
                <ul className="grid gap-1">
                  {project.members.map((member) => (
                    <li key={member.id}>
                      <Link href={`/users/${member.id}`} className="-mx-3 grid h-14 grid-cols-[2rem_minmax(0,1fr)] items-center gap-3 rounded-xl px-3 text-sm hover:bg-soft">
                        <Avatar user={member} />
                        <span className="grid min-w-0 gap-1.5">
                          <span className="flex justify-between gap-2"><b className="truncate">{fullName(member)}</b><span className="text-xs text-muted tabular-nums">{num(member.stats.done)}/{num(member.stats.total)}</span></span>
                          <ProgressBar value={member.stats.progress} label="انجام‌شده" showValue={false} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <Empty title="هنوز کسی تسک ندارد" />}
            </Panel>
            <Panel title="فعالیت‌ها"><ActivityList activities={project.recent_activities.slice(0, 5)} /></Panel>
          </div>
        </div>
      )}
    </QueryState>
  );
}

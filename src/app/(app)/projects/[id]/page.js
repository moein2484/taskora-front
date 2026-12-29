"use client";

import { Trash2, UserMinus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import ActivityList from "@/components/activity-list";
import { StatusBreakdown } from "@/components/charts";
import ProjectForm from "@/components/project-form";
import { NewTaskButton } from "@/components/task-form";
import { TaskBoard } from "@/components/task-views";
import { Button, ConfirmButton, IconButton, Modal, Options, PageHeader, Panel, Person, QueryState, controlClass } from "@/components/ui";
import { api } from "@/lib/api";
import { fullName, num } from "@/lib/format";
import { useAction, useApi, useMe } from "@/lib/hooks";

function RemoveMember({ projectId, member }) {
  const remove = useAction(() => api.delete(`/project/${projectId}/members/${member.id}`));
  return (
    <ConfirmButton
      title="حذف عضو" text={`${fullName(member)} از پروژه حذف شود؟ تسک‌هایش بدون مسئول می‌مانند.`} action={remove}
      trigger={(open) => <IconButton label={`حذف ${fullName(member)}`} onClick={open}><UserMinus className="size-4" /></IconButton>}
    />
  );
}

function Members({ project, canManage }) {
  const users = useApi("/user", { limit: 100, sort: "first_name", order: "asc" }, { enabled: canManage });
  const add = useAction((user_id) => api.post(`/project/${project.id}/members`, { user_id }));
  const inProject = new Set([project.owner.id, ...project.members.map((member) => member.id)]);
  const candidates = (users.data?.users ?? []).filter((user) => !inProject.has(user.id));
  return (
    <Panel title="اعضا">
      <ul className="grid gap-1 text-sm">
        <li className="flex min-h-10 items-center justify-between"><Person user={project.owner} /><span className="text-xs text-muted">مالک</span></li>
        {project.members.map((member) => (
          <li key={member.id} className="flex min-h-10 items-center justify-between gap-2">
            <Link href={`/users/${member.id}`} className="min-w-0 hover:text-accent"><Person user={member} /></Link>
            <span className="flex items-center gap-1 text-xs whitespace-nowrap text-muted">
              {num(member.stats.done)} از {num(member.stats.total)} تسک
              {canManage && <RemoveMember projectId={project.id} member={member} />}
            </span>
          </li>
        ))}
      </ul>
      {canManage && candidates.length > 0 && (
        <select aria-label="افزودن عضو" className={`${controlClass} mt-3`} value="" disabled={add.isPending} onChange={(e) => add.mutate(Number(e.target.value))}>
          <option value="">افزودن عضو به پروژه</option>
          <Options items={candidates.map((user) => ({ value: user.id, label: fullName(user) }))} />
        </select>
      )}
    </Panel>
  );
}

function ProjectActions({ project }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const remove = useAction(() => api.delete(`/project/${project.id}`), { onSuccess: () => router.replace("/projects") });
  return (
    <>
      <Button variant="secondary" onClick={() => setEditing(true)}>ویرایش</Button>
      <ConfirmButton
        title="حذف پروژه" text={`«${project.title}» با همه‌ی تسک‌ها و کامنت‌هایش حذف شود؟`} action={remove}
        trigger={(open) => <IconButton label="حذف پروژه" className="border border-line bg-surface" onClick={open}><Trash2 className="size-5" /></IconButton>}
      />
      <Modal open={editing} onClose={() => setEditing(false)} title="ویرایش پروژه"><ProjectForm project={project} onDone={() => setEditing(false)} /></Modal>
    </>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  const { me } = useMe();
  const query = useApi(`/project/${id}`);
  return (
    <QueryState query={query}>
      {({ project }) => {
        const canManage = me?.role === "admin" || project.owner.id === me?.id;
        return (
          <>
            <PageHeader title={project.title} description={project.description}>
              <NewTaskButton projectId={project.id} />
              {canManage && <ProjectActions project={project} />}
            </PageHeader>
            <TaskBoard tasks={project.tasks} showProject={false} />
            <div className="mt-6 grid items-start gap-4 lg:grid-cols-3">
              <Panel title="وضعیت تسک‌ها">
                <StatusBreakdown items={["todo", "in_progress", "done"].map((status) => ({ status, count: project.stats[status] }))} />
              </Panel>
              <Members project={project} canManage={canManage} />
              <Panel title="فعالیت‌های اخیر"><ActivityList activities={project.recent_activities} /></Panel>
            </div>
          </>
        );
      }}
    </QueryState>
  );
}

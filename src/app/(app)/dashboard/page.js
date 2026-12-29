"use client";

import { AlarmClock, CircleCheckBig, FolderKanban, ListTodo } from "lucide-react";
import Link from "next/link";
import ActivityList from "@/components/activity-list";
import { CompletedTrend, StatusDonut, WorkloadBar } from "@/components/charts";
import { Select } from "@/components/select";
import { useProjects } from "@/components/task-form";
import { Avatar, Dot, DueDate, Empty, PageHeader, Panel, ProgressBar, ProjectIcon, QueryState, Skeleton, cardClass, controlClass, cx } from "@/components/ui";
import { STATUSES } from "@/lib/constants";
import { fullName, num, percent } from "@/lib/format";
import { useApi, useUrlState } from "@/lib/hooks";

const Figure = ({ label, value, href, icon: Icon, tint }) => (
  <Link href={href} className={cx(cardClass, "flex items-center gap-4 p-5 transition-shadow hover:shadow-[0_0_0_2px_var(--color-accent)]")}>
    <span className={cx("grid size-12 shrink-0 place-items-center rounded-xl", tint)}><Icon className="size-6" aria-hidden /></span>
    <span className="grid min-w-0">
      <span className="text-2xl leading-8 font-extrabold">{value}</span>
      <span className="truncate text-xs text-muted">{label}</span>
    </span>
  </Link>
);

const DAYS = [{ value: 7, label: "۷ روز" }, { value: 14, label: "۱۴ روز" }, { value: 30, label: "۳۰ روز" }];
const selectClass = cx(controlClass, "flex items-center gap-2 text-start");

export default function DashboardPage() {
  const url = useUrlState();
  const projectId = url.get("project_id");
  const days = url.get("days") || "14";
  const dashboard = useApi("/dashboard", { project_id: projectId, days });
  const projects = useProjects();
  const scope = projectId ? `&project_id=${projectId}` : "";

  return (
    <>
      <PageHeader title="داشبورد">
        <Select aria-label="پروژه" className={cx(selectClass, "w-60!")} options={[{ value: "", label: "همه‌ی پروژه‌ها" }, ...projects]} value={projectId} onChange={(v) => url.set({ project_id: v })} />
      </PageHeader>

      <QueryState query={dashboard} skeleton={<div className="grid gap-5"><Skeleton className="h-24" /><Skeleton className="h-80" /><Skeleton className="h-80" /></div>}>
        {(data) => {
          const { summary } = data;
          const busiest = Math.max(...data.member_performance.map((member) => member.total), 1);
          return (
            <div className="grid gap-5">
              <section aria-label="خلاصه" className="grid grid-cols-2 gap-5 max-sm:gap-3 xl:grid-cols-4">
                <Figure icon={FolderKanban} tint="bg-accent-soft text-accent" label="پروژه" value={num(summary.projects)} href="/projects" />
                <Figure icon={ListTodo} tint="bg-progress-soft text-progress-ink" label="تسک باز" value={num(summary.open_tasks)} href={`/tasks?view=table${scope}`} />
                <Figure icon={AlarmClock} tint="bg-danger-soft text-danger" label="عقب‌افتاده" value={num(summary.overdue_tasks)} href={`/tasks?view=table&overdue=true${scope}`} />
                <Figure icon={CircleCheckBig} tint="bg-done-soft text-done-ink" label="تکمیل‌شده" value={percent(summary.completion_rate)} href={`/tasks?view=table&status=done${scope}`} />
              </section>

              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
                <Panel title="تسک‌های تکمیل‌شده" action={<Select aria-label="بازه‌ی زمانی" className={cx(selectClass, "h-9! w-28!")} options={DAYS} value={days} onChange={(v) => url.set({ days: v })} />}>
                  <CompletedTrend points={data.completed_trend} />
                </Panel>
                <Panel title="وضعیت" className="flex flex-col [&>div]:my-auto"><StatusDonut items={data.tasks_by_status} /></Panel>

                <Panel title="تیم" action={
                  <div className="flex gap-4 text-xs text-muted max-sm:hidden">
                    {STATUSES.toReversed().map(({ value, label, color }) => <span key={value} className="flex items-center gap-1.5"><Dot color={color} className="size-2" />{label}</span>)}
                  </div>
                }>
                  <ul className="grid gap-1">
                    {data.member_performance.map((member) => (
                      <li key={member.user.id}>
                        <Link href={`/users/${member.user.id}`} className="-mx-3 grid h-13 grid-cols-[2rem_7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 rounded-xl px-3 text-sm hover:bg-soft sm:grid-cols-[2rem_10rem_minmax(0,1fr)_3rem]">
                          <Avatar user={member.user} />
                          <span className="truncate font-bold">{fullName(member.user)}</span>
                          <WorkloadBar stats={member} max={busiest} />
                          <span className="text-end text-xs text-muted tabular-nums" title="انجام‌شده از کل"><b className="text-sm text-ink">{num(member.done)}</b>/{num(member.total)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {!data.member_performance.length && <Empty title="تسکی سپرده نشده" />}
                </Panel>
                <Panel title="عقب‌افتاده‌ها">
                  {data.overdue_tasks.length ? (
                    <ul className="grid gap-1">
                      {data.overdue_tasks.map((task) => (
                        <li key={task.id}>
                          <button type="button" onClick={() => url.set({ task: task.id })} className="-mx-3 grid h-16 w-[calc(100%+1.5rem)] grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 text-start text-sm hover:bg-soft">
                            <Avatar user={task.assignee} />
                            <span className="grid min-w-0 gap-1"><b className="truncate">{task.title}</b><span className="truncate text-xs text-muted">{task.project.title}</span></span>
                            <DueDate task={task} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : <Empty title="همه‌چیز سر وقت است" />}
                </Panel>

                <Panel title="پروژه‌ها">
                  {data.project_progress.length ? (
                    <ul className="grid gap-1">
                      {data.project_progress.map((project) => (
                        <li key={project.id}>
                          <Link href={`/projects/${project.id}`} className="-mx-3 grid h-13 grid-cols-[2rem_7.5rem_minmax(0,1fr)] items-center gap-3 rounded-xl px-3 text-sm hover:bg-soft sm:grid-cols-[2rem_10rem_minmax(0,1fr)]">
                            <span className="grid place-items-center"><ProjectIcon id={project.id} size="sm" /></span>
                            <span className="truncate font-bold">{project.title}</span>
                            <ProgressBar value={project.progress} label={`پیشرفت ${project.title}`} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : <Empty title="هنوز پروژه‌ای نیست" />}
                </Panel>
                <Panel title="فعالیت‌ها"><ActivityList activities={data.recent_activities.slice(0, 5)} /></Panel>
              </div>
            </div>
          );
        }}
      </QueryState>
    </>
  );
}

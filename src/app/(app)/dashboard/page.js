"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import ActivityList from "@/components/activity-list";
import { CompletedTrend, StatusBreakdown, WorkloadBar } from "@/components/charts";
import { DueDate, Empty, Options, PageHeader, Panel, Person, ProgressBar, QueryState, Skeleton, controlClass, tableClass } from "@/components/ui";
import { PRIORITIES, STATUSES, labelOf } from "@/lib/constants";
import { num, percent } from "@/lib/format";
import { useApi, useUrlState } from "@/lib/hooks";

const Figure = ({ label, value, href, alert }) => (
  <Link href={href} className="group bg-surface p-5 hover:bg-plane">
    <span className="flex items-center gap-1.5 text-sm text-muted">
      {alert && <AlertTriangle className="size-4 text-danger" aria-hidden />}{label}
    </span>
    <span className="mt-1 block text-3xl font-bold group-hover:text-accent">{value}</span>
  </Link>
);

const DAYS = [{ value: 7, label: "۷ روز اخیر" }, { value: 14, label: "۱۴ روز اخیر" }, { value: 30, label: "۳۰ روز اخیر" }];

export default function DashboardPage() {
  const url = useUrlState();
  const projectId = url.get("project_id");
  const days = url.get("days") || "14";
  const dashboard = useApi("/dashboard", { project_id: projectId, days });
  const projects = useApi("/project", { limit: 100, sort: "title", order: "asc" });
  const scope = projectId ? `&project_id=${projectId}` : "";

  return (
    <>
      <PageHeader title="داشبورد">
        <select aria-label="پروژه" className={`${controlClass} w-52!`} value={projectId} onChange={(e) => url.set({ project_id: e.target.value })}>
          <option value="">همه‌ی پروژه‌ها</option>
          <Options items={(projects.data?.projectList ?? []).map((p) => ({ value: p.id, label: p.title }))} />
        </select>
        <select aria-label="بازه‌ی زمانی" className={`${controlClass} w-36!`} value={days} onChange={(e) => url.set({ days: e.target.value })}>
          <Options items={DAYS} />
        </select>
      </PageHeader>

      <QueryState query={dashboard} skeleton={<div className="grid gap-4"><Skeleton className="h-28" /><Skeleton className="h-72" /><Skeleton className="h-72" /></div>}>
        {(data) => {
          const busiest = Math.max(...data.member_performance.map((member) => member.total), 1);
          return (
            <div className="grid gap-4 lg:grid-cols-3">
              <section aria-label="خلاصه" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 lg:col-span-3">
                <Figure label="پروژه" value={num(data.summary.projects)} href="/projects" />
                <Figure label="تسک باز" value={num(data.summary.open_tasks)} href={`/tasks?view=table${scope}`} />
                <Figure label="عقب‌افتاده" value={num(data.summary.overdue_tasks)} href={`/tasks?view=table&overdue=true${scope}`} alert={data.summary.overdue_tasks > 0} />
                <Figure label="تکمیل‌شده" value={percent(data.summary.completion_rate)} href={`/tasks?view=table&status=done${scope}`} />
              </section>

              <div className="grid min-w-0 content-start gap-4 lg:col-span-2">
                <Panel title="تسک‌های تکمیل‌شده در هر روز"><CompletedTrend points={data.completed_trend} /></Panel>
                <Panel title="عملکرد اعضا" action={
                <div className="flex flex-wrap gap-4 text-xs text-muted">
                  {STATUSES.toReversed().map(({ value, label, color }) => (
                    <span key={value} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: color }} />{label}</span>
                  ))}
                </div>
              }>
                <div className="relative -mx-5 overflow-x-auto">
                  <table className={tableClass}>
                    <thead><tr><th>عضو</th><th className="w-1/3">تسک‌ها</th><th>انجام‌شده</th><th>باز</th><th>عقب‌افتاده</th></tr></thead>
                    <tbody>
                      {data.member_performance.map((member) => (
                        <tr key={member.user.id}>
                          <td className="whitespace-nowrap"><Link href={`/users/${member.user.id}`} className="hover:text-accent"><Person user={member.user} /></Link></td>
                          <td><WorkloadBar stats={member} max={busiest} /></td>
                          <td className="tabular-nums">{num(member.done)} از {num(member.total)}</td>
                          <td className="tabular-nums">{num(member.todo + member.in_progress)}</td>
                          <td className="tabular-nums">{num(member.overdue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
                <Panel title="پیشرفت پروژه‌ها">
                {data.project_progress.length ? (
                  <ul className="grid gap-4 text-sm">
                    {data.project_progress.map((project) => (
                      <li key={project.id} className="grid items-center gap-x-6 sm:grid-cols-[14rem_1fr]">
                        <Link href={`/projects/${project.id}`} className="truncate hover:text-accent hover:underline">{project.title}</Link>
                        <ProgressBar value={project.progress} label={`پیشرفت ${project.title}`} />
                      </li>
                    ))}
                  </ul>
                ) : <Empty title="هنوز پروژه‌ای ندارید"><Link href="/projects" className="text-accent hover:underline">ساخت اولین پروژه</Link></Empty>}
              </Panel>
              </div>
              <div className="grid min-w-0 content-start gap-4">
                <Panel title="وضعیت تسک‌ها">
                <StatusBreakdown items={data.tasks_by_status} />
                <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
                  اولویت تسک‌های باز:{" "}
                  {data.tasks_by_priority.map(({ priority, count }) => `${labelOf(PRIORITIES, priority)} ${num(count)}`).join("، ")}
                </p>
              </Panel>
                <Panel title="عقب‌افتاده‌ترین تسک‌ها">
                {data.overdue_tasks.length ? (
                  <ul className="grid gap-4 text-sm">
                    {data.overdue_tasks.map((task) => (
                      <li key={task.id}>
                        <button type="button" className="text-start font-medium hover:text-accent hover:underline" onClick={() => url.set({ task: task.id })}>{task.title}</button>
                        <p className="flex items-center justify-between gap-3 text-xs text-muted"><span className="truncate">{task.project.title}</span><DueDate task={task} /></p>
                      </li>
                    ))}
                  </ul>
                ) : <Empty title="هیچ تسکی عقب نیفتاده است" />}
              </Panel>
                <Panel title="فعالیت‌های اخیر"><ActivityList activities={data.recent_activities} /></Panel>
              </div>
            </div>
          );
        }}
      </QueryState>
    </>
  );
}

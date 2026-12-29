"use client";

import { Columns3, Rows3 } from "lucide-react";
import { NewTaskButton } from "@/components/task-form";
import { TaskBoard, TaskTable } from "@/components/task-views";
import { Button, Empty, Options, PageHeader, Pagination, Panel, QueryState, controlClass } from "@/components/ui";
import { PRIORITIES, STATUSES } from "@/lib/constants";
import { fullName, num } from "@/lib/format";
import { useApi, useDebounced, useUrlState } from "@/lib/hooks";

const FILTERS = ["search", "status", "priority", "project_id", "assignee_id", "tag_ids", "overdue", "due_from", "due_to"];
const BOARD_LIMIT = 100;

export default function TasksPage() {
  const url = useUrlState();
  const isTable = url.get("view") === "table";
  const filters = Object.fromEntries(FILTERS.map((key) => [key, url.get(key)]));
  const activeCount = FILTERS.filter((key) => filters[key]).length;
  const setFilter = (patch) => url.set({ ...patch, page: "" });
  const [search, setSearch] = useDebounced(filters.search, (value) => setFilter({ search: value }));
  const [sort, order] = (url.get("sort") || "createdAt:desc").split(":");

  const tasks = useApi("/task", { ...filters, sort, order, page: isTable ? url.get("page") : 1, limit: isTable ? 10 : BOARD_LIMIT });
  const projects = useApi("/project", { limit: 100, sort: "title", order: "asc" });
  const users = useApi("/user", { limit: 100, sort: "first_name", order: "asc" });
  const tags = useApi("/tag");
  const selectedTags = filters.tag_ids ? filters.tag_ids.split(",") : [];
  const toggleTag = (id) =>
    setFilter({ tag_ids: (selectedTags.includes(id) ? selectedTags.filter((tag) => tag !== id) : [...selectedTags, id]).join(",") });

  const select = (key, label, items) => (
    <select aria-label={label} className={controlClass} value={filters[key]} onChange={(e) => setFilter({ [key]: e.target.value })}>
      <option value="">{label}: همه</option>
      <Options items={items} />
    </select>
  );

  return (
    <>
      <PageHeader title="تسک‌ها">
        <div role="group" aria-label="نوع نمایش" className="flex rounded-lg border border-line bg-surface p-0.5">
          {[["", "برد", Columns3], ["table", "جدول", Rows3]].map(([value, label, Icon]) => (
            <button key={label} type="button" aria-pressed={isTable === (value === "table")} onClick={() => url.set({ view: value, page: "" })}
              className="flex min-h-9 items-center gap-2 rounded-md px-3 text-sm text-muted aria-pressed:bg-accent-soft aria-pressed:font-medium aria-pressed:text-accent">
              <Icon className="size-4" aria-hidden />{label}
            </button>
          ))}
        </div>
        <NewTaskButton projectId={undefined} />
      </PageHeader>

      <section aria-label="فیلترها" className="mb-5 grid gap-2">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          <input type="search" aria-label="جست‌وجوی تسک" placeholder="جست‌وجو" className={`${controlClass} max-md:col-span-2`} value={search} onChange={(e) => setSearch(e.target.value)} />
          {select("project_id", "پروژه", (projects.data?.projectList ?? []).map((p) => ({ value: p.id, label: p.title })))}
          {select("status", "وضعیت", STATUSES)}
          {select("priority", "اولویت", PRIORITIES)}
          {select("assignee_id", "مسئول", [{ value: "me", label: "خودم" }, { value: "none", label: "بدون مسئول" }, ...(users.data?.users ?? []).map((u) => ({ value: u.id, label: fullName(u) }))])}
          <select aria-label="مرتب‌سازی" className={controlClass} value={`${sort}:${order}`} onChange={(e) => setFilter({ sort: e.target.value })}>
            <option value="createdAt:desc">تازه‌ترین</option>
            <option value="due_date:asc">نزدیک‌ترین موعد</option>
            <option value="priority:desc">بیشترین اولویت</option>
            <option value="title:asc">عنوان</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex min-h-9 items-center gap-2 pe-2">
            <input type="checkbox" className="size-4 accent-accent" checked={filters.overdue === "true"} onChange={(e) => setFilter({ overdue: e.target.checked ? "true" : "" })} />
            فقط عقب‌افتاده
          </label>
          <label className="flex items-center gap-2 whitespace-nowrap text-muted">موعد از<input type="date" dir="ltr" className={`${controlClass} min-h-9 w-36!`} value={filters.due_from} onChange={(e) => setFilter({ due_from: e.target.value })} /></label>
          <label className="flex items-center gap-2 whitespace-nowrap text-muted">تا<input type="date" dir="ltr" className={`${controlClass} min-h-9 w-36!`} value={filters.due_to} onChange={(e) => setFilter({ due_to: e.target.value })} /></label>
          {(tags.data?.tags ?? []).map((tag) => (
            <button key={tag.id} type="button" aria-pressed={selectedTags.includes(String(tag.id))} onClick={() => toggleTag(String(tag.id))}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs hover:border-muted aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:font-medium">
              <span className="size-2 rounded-xs" style={{ background: tag.color }} />{tag.name}
            </button>
          ))}
          {activeCount > 0 && (
            <Button variant="ghost" className="min-h-9 px-3" onClick={() => setFilter(Object.fromEntries(FILTERS.map((key) => [key, ""])))}>
              پاک کردن {num(activeCount)} فیلتر
            </Button>
          )}
        </div>
      </section>

      <QueryState query={tasks}>
        {({ tasks: rows, pagination }) => {
          if (!rows.length) return <Panel><Empty title={activeCount ? "تسکی با این فیلترها پیدا نشد" : "هنوز تسکی ندارید"} /></Panel>;
          return isTable ? (
            <Panel className="px-0 pt-2 pb-4">
              <TaskTable tasks={rows} />
              <div className="px-4"><Pagination pagination={pagination} onPage={(page) => url.set({ page })} /></div>
            </Panel>
          ) : (
            <>
              <TaskBoard tasks={rows} />
              {pagination?.total > BOARD_LIMIT && (
                <p className="mt-3 text-sm text-muted">برد {num(BOARD_LIMIT)} تسک اول از {num(pagination.total)} تسک را نشان می‌دهد. برای دیدن بقیه فیلتر بگذارید یا از جدول استفاده کنید.</p>
              )}
            </>
          );
        }}
      </QueryState>
    </>
  );
}

"use client";

import * as Popover from "@radix-ui/react-popover";
import { Columns3, Rows3, SlidersHorizontal, X } from "lucide-react";
import { DatePicker } from "@/components/date-picker";
import { Select } from "@/components/select";
import { NOBODY, NewTaskButton, PRIORITY_OPTIONS, STATUS_OPTIONS, useProjects, useTeam } from "@/components/task-form";
import { TaskBoard, TaskTable } from "@/components/task-views";
import { Avatar, Button, Dot, Empty, PageHeader, Pagination, QueryState, SearchInput, cardClass, controlClass, cx } from "@/components/ui";
import { num } from "@/lib/format";
import { useApi, useDebounced, useMe, useUrlState } from "@/lib/hooks";

const MORE = ["status", "tag_ids", "overdue", "due_from", "due_to"];
const FILTERS = ["search", "project_id", "assignee_id", "priority", ...MORE];
const BOARD_LIMIT = 100;
const SORTS = [
  { value: "createdAt:desc", label: "تازه‌ترین" },
  { value: "due_date:asc", label: "نزدیک‌ترین موعد" },
  { value: "priority:desc", label: "بیشترین اولویت" },
  { value: "title:asc", label: "الفبا" },
];
const selectClass = cx(controlClass, "flex items-center gap-2 text-start");

function MoreFilters({ filters, setFilter }) {
  const { data } = useApi("/tag");
  const count = MORE.filter((key) => filters[key]).length;
  const selected = filters.tag_ids ? filters.tag_ids.split(",") : [];
  const toggleTag = (id) => setFilter({ tag_ids: (selected.includes(id) ? selected.filter((tag) => tag !== id) : [...selected, id]).join(",") });
  const label = "text-sm font-bold";
  return (
    <Popover.Root>
      <Popover.Trigger className={cx("flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold ring-1 ring-inset", count ? "bg-accent-soft text-accent ring-accent/30" : "bg-surface ring-line hover:ring-todo")}>
        <SlidersHorizontal className="size-4" aria-hidden />فیلترها
        {count > 0 && <span className="grid size-5 place-items-center rounded-md bg-accent text-xs leading-none text-white">{num(count)}</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={16} aria-label="فیلترهای بیشتر" className="z-30 grid w-[min(24rem,calc(100vw-2rem))] gap-5 rounded-2xl bg-surface p-5 shadow-float ring-1 ring-ink/8 focus:outline-none">
          <div className="grid gap-2.5">
            <span className={label}>وضعیت</span>
            <Select aria-label="وضعیت" options={[{ value: "", label: "همه" }, ...STATUS_OPTIONS]} value={filters.status} onChange={(v) => setFilter({ status: v })} />
          </div>
          <div className="grid gap-2.5">
            <span className={label}>موعد</span>
            <div className="grid grid-cols-2 gap-3">
              <DatePicker aria-label="موعد از" placeholder="از" value={filters.due_from} onChange={(v) => setFilter({ due_from: v })} />
              <DatePicker aria-label="موعد تا" placeholder="تا" value={filters.due_to} onChange={(v) => setFilter({ due_to: v })} />
            </div>
          </div>
          <div className="grid gap-2.5">
            <span className={label}>تگ</span>
            <div className="flex flex-wrap gap-2">
              {(data?.tags ?? []).map((tag) => (
                <button key={tag.id} type="button" aria-pressed={selected.includes(String(tag.id))} onClick={() => toggleTag(String(tag.id))} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs ring-1 ring-line ring-inset hover:ring-todo aria-pressed:bg-accent-soft aria-pressed:font-bold aria-pressed:ring-accent">
                  <Dot color={tag.color} className="size-2" />{tag.name}
                </button>
              ))}
            </div>
          </div>
          <label className="flex h-11 cursor-pointer items-center justify-between rounded-xl bg-soft px-3.5 text-sm font-bold">
            فقط عقب‌افتاده‌ها
            <input type="checkbox" className="size-5 accent-accent" checked={filters.overdue === "true"} onChange={(e) => setFilter({ overdue: e.target.checked ? "true" : "" })} />
          </label>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default function TasksPage() {
  const url = useUrlState();
  const { me } = useMe();
  const isTable = url.get("view") === "table";
  const filters = Object.fromEntries(FILTERS.map((key) => [key, url.get(key)]));
  const isFiltered = FILTERS.some((key) => filters[key]);
  const setFilter = (patch) => url.set({ ...patch, page: "" });
  const [search, setSearch] = useDebounced(filters.search, (value) => setFilter({ search: value }));
  const sorting = url.get("sort") || "createdAt:desc";
  const [sort, order] = sorting.split(":");
  const projects = useProjects();
  const people = useTeam();
  const tasks = useApi("/task", { ...filters, sort, order, page: isTable ? url.get("page") : 1, limit: isTable ? 10 : BOARD_LIMIT });

  return (
    <div className={cx(!isTable && "lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col")}>
      <PageHeader title="تسک‌ها">
        <div role="group" aria-label="نوع نمایش" className="flex h-11 rounded-xl bg-surface p-1 ring-1 ring-line ring-inset">
          {[["", "برد", Columns3], ["table", "جدول", Rows3]].map(([value, label, Icon]) => (
            <button key={label} type="button" aria-pressed={isTable === (value === "table")} onClick={() => url.set({ view: value, page: "" })} className="flex items-center gap-2 rounded-lg px-3.5 text-sm text-muted aria-pressed:bg-navy aria-pressed:font-bold aria-pressed:text-white">
              <Icon className="size-4" aria-hidden />{label}
            </button>
          ))}
        </div>
        <NewTaskButton />
      </PageHeader>

      <section aria-label="فیلترها" className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))_auto]">
        <SearchInput label="جست‌وجوی تسک" className="max-md:col-span-2" value={search} onChange={setSearch} />
        <Select aria-label="پروژه" className={selectClass} options={[{ value: "", label: "همه‌ی پروژه‌ها" }, ...projects]} value={filters.project_id} onChange={(v) => setFilter({ project_id: v })} />
        <Select
          aria-label="مسئول" className={selectClass} value={filters.assignee_id} onChange={(v) => setFilter({ assignee_id: v })}
          options={[{ value: "", label: "همه‌ی افراد" }, { value: "me", label: "خودم", icon: <Avatar user={me} size="sm" /> }, { ...NOBODY, value: "none" }, ...people.filter((person) => person.value !== me?.id)]}
        />
        <Select aria-label="اولویت" className={selectClass} options={[{ value: "", label: "همه‌ی اولویت‌ها" }, ...PRIORITY_OPTIONS]} value={filters.priority} onChange={(v) => setFilter({ priority: v })} />
        <Select aria-label="مرتب‌سازی" className={selectClass} options={SORTS} value={sorting} onChange={(v) => setFilter({ sort: v })} />
        <div className="flex gap-2 max-md:col-span-2">
          <MoreFilters filters={filters} setFilter={setFilter} />
          {isFiltered && <Button variant="ghost" icon={X} className="px-3!" onClick={() => setFilter(Object.fromEntries(FILTERS.map((key) => [key, ""])))}>پاک کردن</Button>}
        </div>
      </section>

      <QueryState query={tasks} skeleton={<Skeletons />}>
        {({ tasks: rows, pagination }) => {
          if (!rows.length) return <div className={cardClass}><Empty title={isFiltered ? "تسکی با این فیلترها نیست" : "هنوز تسکی نیست"} /></div>;
          return isTable ? (
            <>
              <div className={cx(cardClass, "overflow-hidden")}><TaskTable tasks={rows} /></div>
              <Pagination pagination={pagination} onPage={(page) => url.set({ page })} />
            </>
          ) : (
            <>
              <TaskBoard tasks={rows} fill />
              {pagination?.total > BOARD_LIMIT && <p className="mt-4 text-center text-sm text-muted">{num(BOARD_LIMIT)} تسک از {num(pagination.total)} تسک نمایش داده شده است.</p>}
            </>
          );
        }}
      </QueryState>
    </div>
  );
}

const Skeletons = () => <div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-line" />)}</div>;

"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ProjectForm from "@/components/project-form";
import { Button, Empty, Modal, PageHeader, Pagination, Person, ProgressBar, QueryState, controlClass } from "@/components/ui";
import { num } from "@/lib/format";
import { useApi, useDebounced, useUrlState } from "@/lib/hooks";

export default function ProjectsPage() {
  const url = useUrlState();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useDebounced(url.get("search"), (value) => url.set({ search: value, page: "" }));
  const [sort, order] = (url.get("sort") || "createdAt:desc").split(":");
  const query = useApi("/project", { search: url.get("search"), sort, order, page: url.get("page"), limit: 9 });

  return (
    <>
      <PageHeader title="پروژه‌ها"><Button onClick={() => setCreating(true)}>پروژه‌ی جدید</Button></PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" aria-label="جست‌وجوی پروژه" placeholder="جست‌وجوی پروژه" className={`${controlClass} sm:w-72!`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="مرتب‌سازی" className={`${controlClass} sm:w-44!`} value={`${sort}:${order}`} onChange={(e) => url.set({ sort: e.target.value, page: "" })}>
          <option value="createdAt:desc">تازه‌ترین</option>
          <option value="progress:desc">بیشترین پیشرفت</option>
          <option value="progress:asc">کمترین پیشرفت</option>
          <option value="title:asc">بر اساس عنوان</option>
        </select>
      </div>
      <QueryState query={query}>
        {({ projectList, pagination }) =>
          projectList.length ? (
            <>
              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {projectList.map((project) => (
                  <li key={project.id} className="relative flex flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent">
                    <h2 className="font-bold">
                      <Link href={`/projects/${project.id}`} className="after:absolute after:inset-0 after:rounded-xl">{project.title}</Link>
                    </h2>
                    <p className="mt-1 mb-4 line-clamp-2 text-sm text-muted">{project.description}</p>
                    <div className="mt-auto grid gap-3">
                      {project.stats && <ProgressBar value={project.stats.progress} label="پیشرفت" />}
                      <div className="flex items-center justify-between gap-3 text-xs text-muted">
                        {project.owner && <Person user={project.owner} />}
                        {project.stats && (
                          <span className="flex items-center gap-3 whitespace-nowrap">
                            {project.stats.overdue > 0 && (
                              <span className="flex items-center gap-1 text-danger"><AlertTriangle className="size-3.5" aria-hidden />{num(project.stats.overdue)} عقب‌افتاده</span>
                            )}
                            {num(project.stats.total)} تسک
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination pagination={pagination} onPage={(page) => url.set({ page })} />
            </>
          ) : url.get("search") ? (
            <Empty title="پروژه‌ای با این جست‌وجو پیدا نشد"><Button variant="secondary" onClick={() => url.set({ search: "" })}>پاک کردن جست‌وجو</Button></Empty>
          ) : (
            <Empty title="هنوز پروژه‌ای ندارید"><p>اولین پروژه را بسازید و تیم را به آن اضافه کنید.</p></Empty>
          )
        }
      </QueryState>
      <Modal open={creating} onClose={() => setCreating(false)} title="پروژه‌ی جدید">
        <ProjectForm onDone={({ project }) => { setCreating(false); router.push(`/projects/${project.id}`); }} />
      </Modal>
    </>
  );
}

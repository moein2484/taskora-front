"use client";

import { AlarmClock, ListChecks, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ProjectForm from "@/components/project-form";
import { Select } from "@/components/select";
import { Avatar, Button, Empty, Modal, PageHeader, Pagination, ProgressBar, ProjectIcon, QueryState, SearchInput, cardClass, controlClass, cx } from "@/components/ui";
import { fullName, num } from "@/lib/format";
import { useApi, useDebounced, useUrlState } from "@/lib/hooks";

const SORTS = [
  { value: "createdAt:desc", label: "تازه‌ترین" },
  { value: "progress:desc", label: "بیشترین پیشرفت" },
  { value: "progress:asc", label: "کمترین پیشرفت" },
  { value: "title:asc", label: "الفبا" },
];

const Meta = ({ icon: Icon, label, value, danger }) => (
  <span title={label} className={cx("flex items-center gap-1.5", danger && "font-bold text-danger")}><Icon className="size-4" aria-label={label} />{num(value)}</span>
);

const ProjectCard = ({ project }) => (
  <li className={cx(cardClass, "relative flex flex-col p-5 transition-shadow hover:shadow-[0_0_0_2px_var(--color-accent)]")}>
    <div className="flex items-center gap-3">
      <ProjectIcon id={project.id} />
      <h2 className="min-w-0 flex-1 truncate font-extrabold"><Link href={`/projects/${project.id}`} className="after:absolute after:inset-0 after:rounded-2xl">{project.title}</Link></h2>
    </div>
    <p className="mt-4 mb-5 line-clamp-2 min-h-12 text-sm leading-6 text-muted">{project.description}</p>
    {project.stats && (
      <>
        <ProgressBar value={project.stats.progress} label="پیشرفت" />
        <div className="mt-5 flex h-8 items-center gap-4 border-t border-line pt-5 text-xs text-muted">
          <Meta icon={ListChecks} label="تسک" value={project.stats.total} />
          <Meta icon={Users} label="افراد درگیر" value={project.members_count} />
          {project.stats.overdue > 0 && <Meta icon={AlarmClock} label="عقب‌افتاده" value={project.stats.overdue} danger />}
          <span className="ms-auto" title={`سازنده: ${fullName(project.owner)}`}><Avatar user={project.owner} /></span>
        </div>
      </>
    )}
  </li>
);

export default function ProjectsPage() {
  const url = useUrlState();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useDebounced(url.get("search"), (value) => url.set({ search: value, page: "" }));
  const sorting = url.get("sort") || "createdAt:desc";
  const [sort, order] = sorting.split(":");
  const query = useApi("/project", { search: url.get("search"), sort, order, page: url.get("page"), limit: 9 });

  return (
    <>
      <PageHeader title="پروژه‌ها">
        <SearchInput label="جست‌وجوی پروژه" className="sm:w-60!" value={search} onChange={setSearch} />
        <Select aria-label="مرتب‌سازی" className={cx(controlClass, "flex items-center gap-2 text-start w-44!")} options={SORTS} value={sorting} onChange={(v) => url.set({ sort: v, page: "" })} />
        <Button icon={Plus} onClick={() => setCreating(true)}>پروژه‌ی جدید</Button>
      </PageHeader>
      <QueryState query={query}>
        {({ projectList, pagination }) =>
          projectList.length ? (
            <>
              <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{projectList.map((project) => <ProjectCard key={project.id} project={project} />)}</ul>
              <Pagination pagination={pagination} onPage={(page) => url.set({ page })} />
            </>
          ) : <div className={cardClass}><Empty title={url.get("search") ? "پروژه‌ای پیدا نشد" : "هنوز پروژه‌ای نیست"} /></div>
        }
      </QueryState>
      <Modal open={creating} onClose={() => setCreating(false)} title="پروژه‌ی جدید">
        <ProjectForm onCancel={() => setCreating(false)} onDone={({ project }) => { setCreating(false); router.push(`/projects/${project.id}`); }} />
      </Modal>
    </>
  );
}

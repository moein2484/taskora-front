"use client";

import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronDown, CircleDot, Flag, Loader2, Pencil, Plus, SendHorizontal, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAction, useApi, useMe, useUrlState } from "@/lib/hooks";
import { PRIORITIES, STATUSES, labelOf } from "@/lib/constants";
import { canEditTask } from "@/lib/permissions";
import { fullName, longDate, num, timeAgo } from "@/lib/format";
import ActivityList from "./activity-list";
import { DatePicker } from "./date-picker";
import { Select } from "./select";
import { NOBODY, PRIORITY_OPTIONS, STATUS_OPTIONS, TaskForm, useTeam } from "./task-form";
import { Avatar, Button, ConfirmButton, DialogClose, DialogTitle, Dot, Drawer, Empty, Form, IconButton, ProjectIcon, Skeleton, TagChip, controlClass, cx } from "./ui";

const tileClass = "flex h-[4.5rem] w-full min-w-0 items-center gap-3 rounded-xl px-3.5 text-start max-sm:gap-2 max-sm:px-2.5";
const editableTile = cx(tileClass, "ring-1 ring-line ring-inset transition-shadow hover:ring-todo data-[state=open]:ring-2 data-[state=open]:ring-accent");

// Icon, small name, value: the same three parts at the same positions in every tile
const TileContent = ({ icon: Icon, tint, label, value, editable, danger }) => (
  <>
    <span aria-hidden className={cx("grid size-10 shrink-0 place-items-center rounded-lg max-sm:size-8", tint)}><Icon className="size-5 max-sm:size-4" /></span>
    <span className="grid min-w-0 flex-1 gap-1">
      <span className="text-xs leading-4 text-muted">{label}</span>
      <span className={cx("truncate text-sm leading-5 font-bold", danger && "text-danger")}>{value}</span>
    </span>
    {editable && <ChevronDown className="size-4 shrink-0 text-muted max-sm:hidden" aria-hidden />}
  </>
);

function Properties({ task, canEdit }) {
  const people = useTeam();
  const update = useAction((values) => api.patch(`/task/${task.id}`, values));
  const status = useAction((value) => api.patch(`/task/${task.id}/status`, { status: value }));
  const assign = useAction((value) => api.patch(`/task/${task.id}/assign`, { assignee_id: value ? Number(value) : null }));

  const tiles = {
    status: { icon: CircleDot, label: "وضعیت", value: labelOf(STATUSES, task.status), tint: STATUSES.find((s) => s.value === task.status)?.pill },
    assignee: { icon: UserRound, label: "مسئول", value: fullName(task.assignee), tint: "bg-accent-soft text-accent" },
    priority: { icon: Flag, label: "اولویت", value: labelOf(PRIORITIES, task.priority), tint: PRIORITIES.find((p) => p.value === task.priority)?.pill },
    due: { icon: CalendarDays, label: task.is_overdue ? "موعد گذشته" : "موعد", value: task.due_date ? longDate(task.due_date) : "ندارد", danger: task.is_overdue, tint: task.is_overdue ? "bg-danger-soft text-danger" : "bg-todo-soft text-todo-ink" },
  };

  if (!canEdit) {
    return (
      <div className="grid grid-cols-2 gap-3 max-sm:gap-2">
        {Object.entries(tiles).map(([key, tile]) => <div key={key} className={cx(tileClass, "bg-soft")}><TileContent {...tile} /></div>)}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 max-sm:gap-2">
      <Select aria-label="وضعیت" className={editableTile} options={STATUS_OPTIONS} value={task.status} onChange={(v) => status.mutate(v)}>{() => <TileContent {...tiles.status} editable />}</Select>
      <Select aria-label="مسئول" className={editableTile} options={[NOBODY, ...people]} value={task.assignee_id} onChange={(v) => assign.mutate(v)}>{() => <TileContent {...tiles.assignee} editable />}</Select>
      <Select aria-label="اولویت" className={editableTile} options={PRIORITY_OPTIONS} value={task.priority} onChange={(v) => update.mutate({ priority: v })}>{() => <TileContent {...tiles.priority} editable />}</Select>
      <DatePicker aria-label="موعد" className={editableTile} value={task.due_date} onChange={(v) => update.mutate({ due_date: v || null })}><TileContent {...tiles.due} editable /></DatePicker>
    </div>
  );
}

function Tags({ task, canEdit }) {
  const [open, setOpen] = useState(false);
  const { data } = useApi("/tag");
  const add = useAction((tag_id) => api.post(`/task/${task.id}/tags`, { tag_id }), { onSuccess: () => setOpen(false) });
  const remove = useAction((tagId) => api.delete(`/task/${task.id}/tags/${tagId}`));
  const available = (data?.tags ?? []).filter((tag) => !task.tags.some(({ id }) => id === tag.id));
  if (!canEdit && !task.tags.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {task.tags.map((tag) => <TagChip key={tag.id} tag={tag} onRemove={canEdit ? () => remove.mutate(tag.id) : undefined} />)}
      {canEdit && available.length > 0 && (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger className="inline-flex h-7 items-center gap-1 rounded-lg border border-dashed border-todo px-2.5 text-xs font-bold text-muted hover:border-accent hover:text-accent">
            <Plus className="size-3.5" aria-hidden />تگ
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="start" sideOffset={6} collisionPadding={12} aria-label="افزودن تگ" className="z-[70] grid max-h-72 w-48 overflow-y-auto rounded-xl bg-surface p-1.5 shadow-float ring-1 ring-ink/8 focus:outline-none">
              {available.map((tag) => (
                <button key={tag.id} type="button" disabled={add.isPending} onClick={() => add.mutate(tag.id)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm hover:bg-soft">
                  <Dot color={tag.color} />{tag.name}
                </button>
              ))}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </div>
  );
}

function CommentItem({ comment, me }) {
  const [editing, setEditing] = useState(false);
  const update = useAction((values) => api.patch(`/comment/${comment.id}`, values), { onSuccess: () => setEditing(false) });
  const remove = useAction(() => api.delete(`/comment/${comment.id}`));
  const isAuthor = comment.author?.id === me?.id;
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
      <Avatar user={comment.author} />
      <div className={cx("rounded-xl rounded-ss-sm px-4 py-3", isAuthor ? "bg-accent-soft" : "bg-soft")}>
        <div className="flex h-6 items-center gap-2 text-sm">
          <b className="truncate">{fullName(comment.author)}</b>
          <time className="shrink-0 text-xs text-muted" dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
          {isAuthor && !editing && (
            <span className="-me-2 ms-auto flex">
              <IconButton label="ویرایش کامنت" className="size-8 hover:bg-white" onClick={() => setEditing(true)}><Pencil className="size-3.5" /></IconButton>
              <ConfirmButton
                title="حذف کامنت" text="این کامنت حذف شود؟" action={remove}
                trigger={(open) => <IconButton label="حذف کامنت" className="size-8 hover:bg-white" onClick={open}><Trash2 className="size-3.5" /></IconButton>}
              />
            </span>
          )}
        </div>
        {editing ? (
          <Form onSubmit={(values) => update.mutate(values)} className="mt-2 grid gap-2">
            <textarea aria-label="متن کامنت" name="content" defaultValue={comment.content} autoFocus aria-invalid={Boolean(update.error?.fields?.content)} className={cx(controlClass, "h-auto min-h-20 py-2.5 leading-6")} />
            {update.error?.fields?.content && <p className="text-xs text-danger">{update.error.fields.content}</p>}
            <div className="flex gap-2">
              <Button type="submit" className="h-9" pending={update.isPending}>ذخیره</Button>
              <Button variant="ghost" className="h-9" onClick={() => setEditing(false)}>انصراف</Button>
            </div>
          </Form>
        ) : <p className="mt-1.5 text-sm leading-6 break-words whitespace-pre-wrap">{comment.content}</p>}
      </div>
    </li>
  );
}

function Composer({ task, me }) {
  const [text, setText] = useState("");
  const create = useAction(() => api.post(`/task/${task.id}/comments`, { content: text }), { onSuccess: () => setText("") });
  const send = () => text.trim() && !create.isPending && create.mutate();
  return (
    <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex items-end gap-3 border-t border-line px-6 py-4">
      <span className="grid h-11 place-items-center"><Avatar user={me} /></span>
      <textarea
        aria-label="کامنت تازه" placeholder="کامنت بنویسید" rows={1} value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); send(); } }}
        className={cx(controlClass, "field-sizing-content h-auto max-h-36 min-h-11 flex-1 resize-none bg-soft py-2.5 leading-6")}
      />
      <button type="submit" aria-label="ثبت کامنت" title="ثبت کامنت" disabled={!text.trim() || create.isPending} className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-white transition-colors hover:bg-accent-dark disabled:bg-todo-soft disabled:text-todo">
        {create.isPending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <SendHorizontal className="size-5 -scale-x-100" aria-hidden />}
      </button>
    </form>
  );
}

const Header = ({ children }) => <header className="flex h-16 shrink-0 items-center gap-1 border-b border-line ps-6 pe-4">{children}<DialogClose /></header>;

function TaskDetail({ task, onDeleted }) {
  const { me } = useMe();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState("comments");
  const remove = useAction(() => api.delete(`/task/${task.id}`), { onSuccess: onDeleted });
  const canEdit = canEditTask(task, me);

  if (editing && canEdit) {
    return (
      <>
        <Header><DialogTitle className="flex-1 text-lg font-extrabold">ویرایش تسک</DialogTitle></Header>
        <div className="relative flex-1 overflow-y-auto p-6"><TaskForm task={task} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} /></div>
      </>
    );
  }

  const tabs = [
    { key: "comments", label: "کامنت‌ها", count: task.comments.length },
    { key: "history", label: "تاریخچه" },
  ];
  return (
    <>
      <Header>
        <Link href={`/projects/${task.project.id}`} className="me-auto flex min-w-0 items-center gap-2.5 text-sm font-bold text-muted hover:text-accent">
          <ProjectIcon id={task.project.id} size="sm" /><span className="truncate">{task.project.title}</span>
        </Link>
        {canEdit && (
          <>
            <IconButton label="ویرایش تسک" onClick={() => setEditing(true)}><Pencil className="size-4.5" /></IconButton>
            <ConfirmButton
              title="حذف تسک" text={`«${task.title}» و کامنت‌هایش حذف شوند؟`} action={remove}
              trigger={(open) => <IconButton label="حذف تسک" onClick={open}><Trash2 className="size-4.5" /></IconButton>}
            />
          </>
        )}
      </Header>

      <div className="relative flex-1 overflow-y-auto">
        <div className="grid gap-5 p-6">
          <DialogTitle className="text-xl leading-8 font-extrabold text-balance">{task.title}</DialogTitle>
          <Properties task={task} canEdit={canEdit} />
          <Tags task={task} canEdit={canEdit} />
          {task.description && <p className="text-sm leading-7 whitespace-pre-wrap text-muted">{task.description}</p>}
        </div>

        <div role="tablist" aria-label="بخش‌های تسک" className="sticky top-0 z-10 flex gap-6 border-b border-line bg-surface px-6">
          {tabs.map(({ key, label, count }) => (
            <button
              key={key} type="button" role="tab" id={`tab-${key}`} aria-controls="task-tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className="-mb-px flex h-12 items-center gap-2 border-b-2 border-transparent text-sm text-muted hover:text-ink aria-selected:border-accent aria-selected:font-bold aria-selected:text-ink"
            >
              {label}
              {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-md bg-todo-soft px-1 text-xs leading-none font-bold text-todo-ink">{num(count)}</span>}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="task-tab" aria-labelledby={`tab-${tab}`} className="p-6">
          {tab === "history" ? <ActivityList activities={task.recent_activities} showSubject={false} />
            : task.comments.length ? <ul className="grid gap-4">{task.comments.map((comment) => <CommentItem key={comment.id} comment={comment} me={me} />)}</ul>
            : <Empty title="هنوز کامنتی نیست" />}
        </div>
      </div>

      {tab === "comments" && <Composer task={task} me={me} />}
    </>
  );
}

// Opens on any page through ?task=ID, so a task can be linked to and survives a reload
export default function TaskDrawer() {
  const url = useUrlState();
  const param = url.get("task");
  const [removedId, setRemovedId] = useState(null);
  const id = param && param !== removedId ? param : "";
  const query = useApi(`/task/${id}`, undefined, { enabled: Boolean(id) });
  const close = () => url.set({ task: "" });

  useEffect(() => {
    if (!param) setRemovedId(null);
  }, [param]);

  const task = query.data?.task;
  return (
    <Drawer open={Boolean(id)} onClose={close}>
      {task ? <TaskDetail key={task.id} task={task} onDeleted={() => { setRemovedId(id); close(); }} /> : (
        <>
          <Header><DialogTitle className="flex-1 text-lg font-extrabold">تسک</DialogTitle></Header>
          <div className="grid gap-4 p-6">
            {query.isError ? <div role="alert"><Empty title={query.error.message} /></div> : <><Skeleton className="h-8 w-2/3" /><Skeleton className="h-40" /><Skeleton className="h-24" /></>}
          </div>
        </>
      )}
    </Drawer>
  );
}

"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAction, useApi, useMe, useUrlState } from "@/lib/hooks";
import { STATUSES } from "@/lib/constants";
import { fullName, longDate, timeAgo } from "@/lib/format";
import ActivityList from "./activity-list";
import { TaskForm, useAssignable } from "./task-form";
import { Avatar, Button, ConfirmButton, DueDate, Field, Form, IconButton, Modal, Options, Person, PriorityBadge, QueryState, TagChip, controlClass } from "./ui";

function Tags({ task }) {
  const { data } = useApi("/tag");
  const add = useAction((tag_id) => api.post(`/task/${task.id}/tags`, { tag_id }));
  const remove = useAction((tagId) => api.delete(`/task/${task.id}/tags/${tagId}`));
  const available = (data?.tags ?? []).filter((tag) => !task.tags.some(({ id }) => id === tag.id));
  return (
    <div className="flex flex-wrap items-center gap-2">
      {task.tags.map((tag) => <TagChip key={tag.id} tag={tag} onRemove={() => remove.mutate(tag.id)} />)}
      {available.length > 0 && (
        <select aria-label="افزودن تگ" value="" disabled={add.isPending} onChange={(e) => add.mutate(Number(e.target.value))} className="min-h-8 rounded-md border border-line bg-surface ps-2 pe-8 text-xs">
          <option value="">افزودن تگ</option>
          <Options items={available.map(({ id, name }) => ({ value: id, label: name }))} />
        </select>
      )}
    </div>
  );
}

function CommentItem({ comment, me, canModerate }) {
  const [editing, setEditing] = useState(false);
  const update = useAction((values) => api.patch(`/comment/${comment.id}`, values), { onSuccess: () => setEditing(false) });
  const remove = useAction(() => api.delete(`/comment/${comment.id}`));
  const isAuthor = comment.author?.id === me?.id;
  return (
    <li className="flex gap-3">
      <Avatar user={comment.author} className="mt-1" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-9 flex-wrap items-center gap-x-2 text-sm">
          <strong className="font-medium">{fullName(comment.author)}</strong>
          <time className="text-xs text-muted" dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
          <span className="ms-auto flex">
            {isAuthor && <IconButton label="ویرایش کامنت" className="size-9" onClick={() => setEditing(!editing)}><Pencil className="size-4" /></IconButton>}
            {(isAuthor || canModerate) && (
              <ConfirmButton
                title="حذف کامنت" text="این کامنت حذف شود؟" action={remove}
                trigger={(open) => <IconButton label="حذف کامنت" className="size-9" onClick={open}><Trash2 className="size-4" /></IconButton>}
              />
            )}
          </span>
        </div>
        {editing ? (
          <Form onSubmit={(values) => update.mutate(values)} className="grid gap-2">
            <Field as="textarea" label="ویرایش متن" name="content" defaultValue={comment.content} error={update.error?.fields?.content} autoFocus />
            <Button type="submit" variant="secondary" className="justify-self-start" pending={update.isPending}>ذخیره</Button>
          </Form>
        ) : (
          <p className="text-sm break-words whitespace-pre-wrap">{comment.content}</p>
        )}
      </div>
    </li>
  );
}

function Comments({ task, me, canModerate }) {
  const [version, setVersion] = useState(0);
  const create = useAction((values) => api.post(`/task/${task.id}/comments`, values), { onSuccess: () => setVersion((v) => v + 1) });
  return (
    <section>
      <h3 className="mb-3 font-bold">کامنت‌ها</h3>
      {task.comments.length > 0 ? (
        <ul className="mb-5 grid gap-4">
          {task.comments.map((comment) => <CommentItem key={comment.id} comment={comment} me={me} canModerate={canModerate} />)}
        </ul>
      ) : (
        <p className="mb-4 text-sm text-muted">هنوز کامنتی ثبت نشده است.</p>
      )}
      <Form key={version} onSubmit={(values) => create.mutate(values)} className="grid gap-2">
        <Field as="textarea" label="کامنت تازه" name="content" error={create.error?.fields?.content} />
        <Button type="submit" className="justify-self-end" pending={create.isPending}>ثبت کامنت</Button>
      </Form>
    </section>
  );
}

function TaskDetail({ task, onDeleted }) {
  const { me } = useMe();
  const [editing, setEditing] = useState(false);
  const people = useAssignable(task.project_id);
  const status = useAction((value) => api.patch(`/task/${task.id}/status`, { status: value }));
  const assign = useAction((value) => api.patch(`/task/${task.id}/assign`, { assignee_id: value }));
  const remove = useAction(() => api.delete(`/task/${task.id}`), { onSuccess: onDeleted });
  const canModerate = me?.role === "admin" || task.project.owner?.id === me?.id;

  if (editing) {
    return (
      <div className="grid gap-4">
        <TaskForm task={task} onDone={() => setEditing(false)} />
        <Button variant="ghost" className="justify-self-start" onClick={() => setEditing(false)}>انصراف از ویرایش</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-7">
      <div>
        <div className="flex items-start gap-1">
          <h2 className="min-w-0 flex-1 text-xl font-bold text-balance">{task.title}</h2>
          <IconButton label="ویرایش تسک" onClick={() => setEditing(true)}><Pencil className="size-5" /></IconButton>
          {(canModerate || task.assignee?.id === me?.id) && (
            <ConfirmButton
              title="حذف تسک" text={`«${task.title}» و کامنت‌هایش حذف شوند؟`} action={remove}
              trigger={(open) => <IconButton label="حذف تسک" onClick={open}><Trash2 className="size-5" /></IconButton>}
            />
          )}
        </div>
        {task.description && <p className="mt-2 text-sm whitespace-pre-wrap text-muted">{task.description}</p>}
      </div>

      <dl className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm [&_dt]:text-muted">
        <dt>وضعیت</dt>
        <dd>
          <select aria-label="وضعیت" className={controlClass} value={status.isPending ? status.variables : task.status} onChange={(e) => status.mutate(e.target.value)}>
            <Options items={STATUSES} />
          </select>
        </dd>
        <dt>مسئول</dt>
        <dd>
          <select
            aria-label="مسئول" className={controlClass} disabled={!people.length}
            value={(assign.isPending ? assign.variables : task.assignee_id) ?? ""}
            onChange={(e) => assign.mutate(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">بدون مسئول</option>
            <Options items={people} />
          </select>
        </dd>
        <dt>اولویت</dt><dd><PriorityBadge priority={task.priority} /></dd>
        <dt>موعد</dt><dd><DueDate task={task} /></dd>
        <dt>پروژه</dt><dd><Link href={`/projects/${task.project.id}`} className="text-accent hover:underline">{task.project.title}</Link></dd>
        <dt>مالک پروژه</dt><dd><Person user={task.project.owner} /></dd>
        <dt>تاریخ ساخت</dt><dd>{longDate(task.createdAt)}</dd>
        <dt>تگ‌ها</dt><dd><Tags task={task} /></dd>
      </dl>

      <Comments task={task} me={me} canModerate={canModerate} />

      <section>
        <h3 className="mb-3 font-bold">تاریخچه</h3>
        <ActivityList activities={task.recent_activities} showSubject={false} />
      </section>
    </div>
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

  return (
    <Modal side open={Boolean(id)} onClose={close} title="جزئیات تسک">
      {id && (
        <QueryState query={query}>
          {({ task }) => <TaskDetail key={task.id} task={task} onDeleted={() => { setRemovedId(id); close(); }} />}
        </QueryState>
      )}
    </Modal>
  );
}

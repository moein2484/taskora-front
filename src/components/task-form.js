"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAction, useApi } from "@/lib/hooks";
import { PRIORITIES, STATUSES } from "@/lib/constants";
import { fullName } from "@/lib/format";
import { Button, Field, Form, Modal, Options } from "./ui";

// Only the owner and members of a project can be assigned to its tasks
export const useAssignable = (projectId) => {
  const { data } = useApi(`/project/${projectId}`, undefined, { enabled: Boolean(projectId) });
  const project = data?.project;
  return (project ? [project.owner, ...(project.members ?? [])] : []).map((user) => ({ value: user.id, label: fullName(user) }));
};

export function TaskForm({ task, projectId, onDone }) {
  const [selected, setSelected] = useState(String(task?.project_id ?? projectId ?? ""));
  const fixedProject = Boolean(task || projectId);
  const projects = useApi("/project", { limit: 100, sort: "title", order: "asc" }, { enabled: !fixedProject });
  const people = useAssignable(selected);
  const action = useAction(
    (values) => (task ? api.patch(`/task/${task.id}`, values) : api.post("/task", values)),
    { onSuccess: onDone }
  );
  const errors = action.error?.fields ?? {};

  const submit = ({ assignee_id, due_date, description, ...values }) =>
    action.mutate({
      ...values,
      description: description || null,
      due_date: due_date || null,
      assignee_id: assignee_id ? Number(assignee_id) : null,
      ...(!task && { project_id: selected ? Number(selected) : undefined }),
    });

  return (
    <Form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="عنوان" name="title" defaultValue={task?.title} error={errors.title} className="sm:col-span-2" autoFocus />
      <Field as="textarea" label="توضیحات" name="description" defaultValue={task?.description ?? ""} error={errors.description} className="sm:col-span-2" />
      {!fixedProject && (
        <Field as="select" label="پروژه" value={selected} onChange={(e) => setSelected(e.target.value)} error={errors.project_id} className="sm:col-span-2">
          <option value="">انتخاب پروژه</option>
          <Options items={(projects.data?.projectList ?? []).map((p) => ({ value: p.id, label: p.title }))} />
        </Field>
      )}
      <Field as="select" label="وضعیت" name="status" defaultValue={task?.status ?? "todo"} error={errors.status}><Options items={STATUSES} /></Field>
      <Field as="select" label="اولویت" name="priority" defaultValue={task?.priority ?? "medium"} error={errors.priority}><Options items={PRIORITIES} /></Field>
      {/* The key re-applies the default once the people have loaded */}
      <Field as="select" key={`${selected}-${people.length}`} label="مسئول" name="assignee_id" defaultValue={task?.assignee_id ?? ""} error={errors.assignee_id} disabled={!selected}>
        <option value="">بدون مسئول</option>
        <Options items={people} />
      </Field>
      <Field label="موعد (میلادی)" type="date" name="due_date" defaultValue={task?.due_date ?? ""} error={errors.due_date} dir="ltr" />
      <div className="flex justify-end sm:col-span-2">
        <Button type="submit" pending={action.isPending}>{task ? "ذخیره‌ی تغییرات" : "ساخت تسک"}</Button>
      </div>
    </Form>
  );
}

export function NewTaskButton({ projectId }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>تسک جدید</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="تسک جدید">
        <TaskForm projectId={projectId} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

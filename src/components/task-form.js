"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAction, useApi, useMe } from "@/lib/hooks";
import { PRIORITIES, STATUSES } from "@/lib/constants";
import { fullName } from "@/lib/format";
import { DatePicker } from "./date-picker";
import { Select } from "./select";
import { Avatar, Button, Dot, Field, Form, Modal, PriorityIcon, ProjectIcon } from "./ui";

export const STATUS_OPTIONS = STATUSES.map(({ value, label, color }) => ({ value, label, icon: <Dot color={color} /> }));
export const PRIORITY_OPTIONS = PRIORITIES.map(({ value, label }) => ({ value, label, icon: <PriorityIcon priority={value} /> }));

export const useTeam = () => {
  const { data } = useApi("/user", { limit: 100, sort: "first_name", order: "asc" });
  return (data?.users ?? []).map((user) => ({ value: user.id, label: fullName(user), icon: <Avatar user={user} size="sm" /> }));
};
export const useProjects = () => {
  const { data } = useApi("/project", { limit: 100, sort: "title", order: "asc" });
  return (data?.projectList ?? []).map(({ id, title }) => ({ value: id, label: title, icon: <ProjectIcon id={id} size="sm" /> }));
};
export const NOBODY = { value: "", label: "بدون مسئول", icon: <Avatar size="sm" /> };

export function TaskForm({ task, projectId, onDone, onCancel }) {
  const projects = useProjects();
  const people = useTeam();
  const { me } = useMe();
  const action = useAction((values) => (task ? api.patch(`/task/${task.id}`, values) : api.post("/task", values)), { onSuccess: onDone });
  const errors = action.error?.fields ?? {};

  const submit = ({ assignee_id, due_date, description, project_id, ...values }) =>
    action.mutate({
      ...values,
      description: description || null,
      due_date: due_date || null,
      assignee_id: assignee_id ? Number(assignee_id) : null,
      ...(!task && { project_id: Number(project_id) || undefined }),
    });

  return (
    <Form onSubmit={submit} className="grid grid-cols-2 gap-x-4 gap-y-5">
      <Field label="عنوان" name="title" defaultValue={task?.title} error={errors.title} className="col-span-2" autoFocus />
      <Field as="textarea" label="توضیحات" name="description" defaultValue={task?.description ?? ""} error={errors.description} className="col-span-2" />
      {!task && <Field as={Select} label="پروژه" name="project_id" options={projects} defaultValue={projectId} placeholder="انتخاب پروژه" error={errors.project_id} className="col-span-2" />}
      <Field as={Select} label="وضعیت" name="status" options={STATUS_OPTIONS} defaultValue={task?.status ?? "todo"} error={errors.status} />
      <Field as={Select} label="اولویت" name="priority" options={PRIORITY_OPTIONS} defaultValue={task?.priority ?? "medium"} error={errors.priority} />
      <Field as={Select} label="مسئول" name="assignee_id" options={[NOBODY, ...people]} defaultValue={task ? task.assignee_id : me?.id} error={errors.assignee_id} />
      <Field as={DatePicker} label="موعد" name="due_date" defaultValue={task?.due_date} error={errors.due_date} />
      <div className="col-span-2 mt-1 grid grid-cols-2 gap-3">
        <Button type="submit" pending={action.isPending}>{task ? "ذخیره" : "ساخت تسک"}</Button>
        <Button variant="secondary" onClick={onCancel}>انصراف</Button>
      </div>
    </Form>
  );
}

export function NewTaskButton({ projectId }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button icon={Plus} onClick={() => setOpen(true)}>تسک جدید</Button>
      <Modal open={open} onClose={close} title="تسک جدید"><TaskForm projectId={projectId} onDone={close} onCancel={close} /></Modal>
    </>
  );
}

"use client";

import { api } from "@/lib/api";
import { useAction } from "@/lib/hooks";
import { Button, Field, Form } from "./ui";

export default function ProjectForm({ project, onDone, onCancel }) {
  const action = useAction(
    ({ title, description }) => {
      const values = { title, description: description || null };
      return project ? api.patch(`/project/${project.id}`, values) : api.post("/project", values);
    },
    { onSuccess: onDone }
  );
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className="grid gap-5">
      <Field label="عنوان" name="title" defaultValue={project?.title} error={errors.title} autoFocus />
      <Field as="textarea" label="توضیحات" name="description" defaultValue={project?.description ?? ""} error={errors.description} />
      <div className="mt-1 grid grid-cols-2 gap-3">
        <Button type="submit" pending={action.isPending}>{project ? "ذخیره" : "ساخت پروژه"}</Button>
        <Button variant="secondary" onClick={onCancel}>انصراف</Button>
      </div>
    </Form>
  );
}

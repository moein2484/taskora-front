"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, ConfirmButton, Empty, Field, Form, IconButton, Modal, PageHeader, Panel, QueryState } from "@/components/ui";
import { api } from "@/lib/api";
import { num } from "@/lib/format";
import { useAction, useApi, useMe } from "@/lib/hooks";

function TagForm({ tag, onDone }) {
  const action = useAction((values) => (tag ? api.patch(`/tag/${tag.id}`, values) : api.post("/tag", values)), { onSuccess: onDone });
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className="grid grid-cols-[1fr_6rem] gap-4">
      <Field label="نام" name="name" defaultValue={tag?.name} error={errors.name} autoFocus />
      <Field label="رنگ" name="color" type="color" defaultValue={tag?.color ?? "#1D4ED8"} error={errors.color} />
      <div className="col-span-2 flex justify-end"><Button type="submit" pending={action.isPending}>{tag ? "ذخیره‌ی تغییرات" : "ساخت تگ"}</Button></div>
    </Form>
  );
}

function DeleteTag({ tag }) {
  const remove = useAction(() => api.delete(`/tag/${tag.id}`));
  return (
    <ConfirmButton
      title="حذف تگ" text={`«${tag.name}» از ${num(tag.tasks_count)} تسک هم برداشته می‌شود. حذف شود؟`} action={remove}
      trigger={(open) => <IconButton label={`حذف ${tag.name}`} onClick={open}><Trash2 className="size-4" /></IconButton>}
    />
  );
}

export default function TagsPage() {
  const { me } = useMe();
  const isAdmin = me?.role === "admin";
  const [form, setForm] = useState(null);
  const query = useApi("/tag");
  return (
    <>
      <PageHeader title="تگ‌ها" description={isAdmin ? undefined : "همه می‌توانند تگ بسازند؛ ویرایش و حذف با مدیر سیستم است."}>
        <Button onClick={() => setForm({})}>تگ جدید</Button>
      </PageHeader>
      <QueryState query={query}>
        {({ tags }) => (
          <Panel className="py-2">
            {tags.length ? (
              <ul className="divide-y divide-line">
                {tags.map((tag) => (
                  <li key={tag.id} className="flex min-h-14 items-center gap-3 text-sm">
                    <span className="size-3.5 rounded-sm" style={{ background: tag.color }} />
                    <span className="font-medium">{tag.name}</span>
                    <Link href={`/tasks?view=table&tag_ids=${tag.id}`} className="ms-auto text-muted hover:text-accent hover:underline">{num(tag.tasks_count)} تسک</Link>
                    {isAdmin && (
                      <span className="flex">
                        <IconButton label={`ویرایش ${tag.name}`} onClick={() => setForm(tag)}><Pencil className="size-4" /></IconButton>
                        <DeleteTag tag={tag} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : <Empty title="هنوز تگی ساخته نشده است" />}
          </Panel>
        )}
      </QueryState>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? "ویرایش تگ" : "تگ جدید"}>
        {form && <TagForm tag={form.id ? form : null} onDone={() => setForm(null)} />}
      </Modal>
    </>
  );
}

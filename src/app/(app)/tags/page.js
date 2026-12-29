"use client";

import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, ConfirmButton, Empty, Field, Form, IconButton, Modal, PageHeader, QueryState, cardClass, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { num } from "@/lib/format";
import { useAction, useApi } from "@/lib/hooks";

function TagForm({ tag, onDone }) {
  const action = useAction((values) => (tag ? api.patch(`/tag/${tag.id}`, values) : api.post("/tag", values)), { onSuccess: onDone });
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className="grid gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-4">
        <Field label="نام" name="name" defaultValue={tag?.name} error={errors.name} autoFocus />
        <Field label="رنگ" name="color" type="color" defaultValue={tag?.color ?? "#1D4ED8"} error={errors.color} />
      </div>
      <div className="mt-1 grid grid-cols-2 gap-3">
        <Button type="submit" pending={action.isPending}>{tag ? "ذخیره" : "ساخت تگ"}</Button>
        <Button variant="secondary" onClick={onDone}>انصراف</Button>
      </div>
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
  const [form, setForm] = useState(null); // null, {} for new, or a tag
  const query = useApi("/tag");
  return (
    <>
      <PageHeader title="تگ‌ها"><Button icon={Plus} onClick={() => setForm({})}>تگ جدید</Button></PageHeader>
      <QueryState query={query}>
        {({ tags }) =>
          tags.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {tags.map((tag) => (
                <li key={tag.id} className={cx(cardClass, "flex items-center gap-3 p-4")}>
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl" style={{ color: tag.color, background: `color-mix(in srgb, ${tag.color} 13%, white)` }}><Tag className="size-5" /></span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <b className="truncate text-sm">{tag.name}</b>
                    <Link href={`/tasks?view=table&tag_ids=${tag.id}`} className="justify-self-start text-xs text-muted hover:text-accent">{num(tag.tasks_count)} تسک</Link>
                  </span>
                  <span className="flex">
                    <IconButton label={`ویرایش ${tag.name}`} onClick={() => setForm(tag)}><Pencil className="size-4" /></IconButton>
                    <DeleteTag tag={tag} />
                  </span>
                </li>
              ))}
            </ul>
          ) : <div className={cardClass}><Empty title="هنوز تگی نیست" /></div>
        }
      </QueryState>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? "ویرایش تگ" : "تگ جدید"}>
        {form && <TagForm tag={form.id ? form : null} onDone={() => setForm(null)} />}
      </Modal>
    </>
  );
}

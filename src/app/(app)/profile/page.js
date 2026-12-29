"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBreakdown } from "@/components/charts";
import { Button, Field, Form, PageHeader, Panel } from "@/components/ui";
import { api } from "@/lib/api";
import { useAction, useMe } from "@/lib/hooks";

function ProfileForm({ me }) {
  const action = useAction((values) => api.patch("/auth/me", values));
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className="grid gap-4 sm:grid-cols-2">
      <Field label="نام" name="first_name" autoComplete="given-name" defaultValue={me.first_name} error={errors.first_name} />
      <Field label="نام خانوادگی" name="last_name" autoComplete="family-name" defaultValue={me.last_name} error={errors.last_name} />
      <Field label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" defaultValue={me.email} error={errors.email} className="sm:col-span-2" />
      <Button type="submit" className="justify-self-start" pending={action.isPending}>ذخیره‌ی تغییرات</Button>
    </Form>
  );
}

function PasswordForm() {
  const [version, setVersion] = useState(0);
  const action = useAction((values) => api.patch("/auth/password", values), { onSuccess: () => setVersion((v) => v + 1) });
  const errors = action.error?.fields ?? {};
  return (
    <Form key={version} onSubmit={(values) => action.mutate(values)} className="grid gap-4 sm:grid-cols-2">
      <Field label="رمز فعلی" name="current_password" type="password" autoComplete="current-password" dir="ltr" error={errors.current_password} />
      <Field label="رمز جدید" name="new_password" type="password" autoComplete="new-password" dir="ltr" error={errors.new_password} hint="حداقل ۸ کاراکتر" />
      <Button type="submit" className="justify-self-start" pending={action.isPending}>تغییر رمز</Button>
    </Form>
  );
}

export default function ProfilePage() {
  const { me } = useMe();
  return (
    <>
      <PageHeader title="پروفایل" />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="grid gap-4 lg:col-span-2">
          <Panel title="اطلاعات حساب"><ProfileForm me={me} /></Panel>
          <Panel title="رمز عبور"><PasswordForm /></Panel>
        </div>
        {me.stats && (
          <Panel title="تسک‌های من" action={<Link href="/tasks?assignee_id=me" className="text-sm text-accent hover:underline">دیدن همه</Link>}>
            <StatusBreakdown items={["todo", "in_progress", "done"].map((status) => ({ status, count: me.stats[status] }))} />
          </Panel>
        )}
      </div>
    </>
  );
}

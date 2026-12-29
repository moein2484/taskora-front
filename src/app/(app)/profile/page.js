"use client";

import { useState } from "react";
import { Avatar, Button, Field, Form, Panel, Stats, cardClass, cx } from "@/components/ui";
import { api } from "@/lib/api";
import { fullName } from "@/lib/format";
import { useAction, useMe } from "@/lib/hooks";

const formClass = "grid gap-5";

function ProfileForm({ me }) {
  const action = useAction((values) => api.patch("/auth/me", values));
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className={formClass}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="نام" name="first_name" autoComplete="given-name" defaultValue={me.first_name} error={errors.first_name} />
        <Field label="نام خانوادگی" name="last_name" autoComplete="family-name" defaultValue={me.last_name} error={errors.last_name} />
      </div>
      <Field label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" defaultValue={me.email} error={errors.email} />
      <Button type="submit" pending={action.isPending}>ذخیره</Button>
    </Form>
  );
}

function PasswordForm() {
  const [version, setVersion] = useState(0);
  const action = useAction((values) => api.patch("/auth/password", values), { onSuccess: () => setVersion((v) => v + 1) });
  const errors = action.error?.fields ?? {};
  return (
    <Form key={version} onSubmit={(values) => action.mutate(values)} className={formClass}>
      <Field label="رمز فعلی" name="current_password" type="password" autoComplete="current-password" dir="ltr" error={errors.current_password} />
      <Field label="رمز جدید" name="new_password" type="password" autoComplete="new-password" dir="ltr" error={errors.new_password} />
      <Button type="submit" pending={action.isPending}>تغییر رمز</Button>
    </Form>
  );
}

export default function ProfilePage() {
  const { me } = useMe();
  return (
    <div className="grid gap-5">
      <header className={cx(cardClass, "flex flex-wrap items-center gap-5 p-6")}>
        <Avatar user={me} size="xl" />
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="truncate text-xl leading-8 font-extrabold">{fullName(me)}</h1>
          <p className="text-sm text-muted"><bdi>{me.email}</bdi></p>
        </div>
        {me.stats && <div className="w-full sm:w-80"><Stats stats={me.stats} /></div>}
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="اطلاعات حساب"><ProfileForm me={me} /></Panel>
        <Panel title="رمز عبور"><PasswordForm /></Panel>
      </div>
    </div>
  );
}

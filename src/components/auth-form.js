"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/hooks";
import { Button, Field, Form } from "./ui";

const DEMO = [
  { label: "مدیر سیستم", email: "admin@taskora.dev" },
  { label: "مالک پروژه", email: "arash@taskora.dev" },
  { label: "عضو", email: "kian@taskora.dev" },
];

export default function AuthForm({ mode, isMock }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const client = useQueryClient();
  const [demo, setDemo] = useState("");
  const action = useAction((values) => api.post(isLogin ? "/auth/login" : "/auth/register", values), {
    onSuccess: () => {
      client.clear();
      router.replace("/dashboard");
    },
  });
  const errors = action.error?.fields ?? {};

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-sm content-center gap-6 p-5">
      <div>
        <p className="text-end text-2xl font-extrabold" dir="ltr">Taskora</p>
        <h1 className="mt-4 text-xl font-bold">{isLogin ? "ورود به حساب" : "ساخت حساب"}</h1>
      </div>
      <Form key={demo} onSubmit={(values) => action.mutate(values)} className="grid gap-4">
        {!isLogin && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="نام" name="first_name" autoComplete="given-name" error={errors.first_name} />
            <Field label="نام خانوادگی" name="last_name" autoComplete="family-name" error={errors.last_name} />
          </div>
        )}
        <Field label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" defaultValue={demo} error={errors.email} />
        <Field
          label="رمز عبور" name="password" type="password" dir="ltr" autoComplete={isLogin ? "current-password" : "new-password"}
          defaultValue={demo && "Taskora@123"} error={errors.password} hint={isLogin ? undefined : "حداقل ۸ کاراکتر"}
        />
        <Button type="submit" pending={action.isPending}>{isLogin ? "ورود" : "ساخت حساب"}</Button>
      </Form>
      {isLogin && isMock && (
        <div className="rounded-xl border border-line bg-surface p-4 text-sm">
          <p className="mb-2 text-muted">حساب‌های آزمایشی؛ یکی را انتخاب کنید تا فرم پر شود.</p>
          <div className="flex flex-wrap gap-2">
            {DEMO.map(({ label, email }) => (
              <Button key={email} variant="secondary" className="min-h-9 px-3" aria-pressed={demo === email} onClick={() => setDemo(email)}>{label}</Button>
            ))}
          </div>
        </div>
      )}
      <p className="text-sm text-muted">
        {isLogin ? "حساب ندارید؟ " : "حساب دارید؟ "}
        <Link href={isLogin ? "/register" : "/login"} className="font-medium text-accent hover:underline">{isLogin ? "ثبت‌نام" : "ورود"}</Link>
      </p>
    </main>
  );
}

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAction } from "@/lib/hooks";
import Logo from "./logo";
import { Avatar, Button, Field, Form, PriorityBadge, StatusBadge } from "./ui";

const DEMO = [
  { id: 2, first_name: "آرش", email: "arash@taskora.dev" },
  { id: 3, first_name: "مهسا", email: "mahsa@taskora.dev" },
  { id: 8, first_name: "کیان", email: "kian@taskora.dev" },
];
const PREVIEW = [
  { title: "طراحی کارت سطح مشتری", status: "in_progress", priority: "medium", user: DEMO[1], due: "۱۳ دی" },
  { title: "پشتیبان‌گیری روزانه از دیتابیس", status: "done", priority: "high", user: DEMO[2], due: "۲۸ آذر" },
  { title: "تولید کد تخفیف یک‌بارمصرف", status: "todo", priority: "low", user: DEMO[0], due: "۱۹ دی" },
];

// The same cards people meet on the board after signing in
const Showcase = () => (
  <aside aria-hidden className="hidden flex-col justify-between bg-navy p-12 text-white lg:flex">
    <Logo />
    <div className="mx-auto grid w-full max-w-md gap-4">
      {PREVIEW.map(({ title, status, priority, user, due }) => (
        <div key={title} className="grid gap-4 rounded-2xl bg-surface p-5 text-ink">
          <div className="flex items-center justify-between gap-3"><b className="text-sm">{title}</b><StatusBadge status={status} /></div>
          <div className="flex h-8 items-center gap-3 text-xs text-muted">
            <PriorityBadge priority={priority} compact /><Clock className="-me-1.5 size-3.5" />{due}<span className="ms-auto"><Avatar user={user} /></span>
          </div>
        </div>
      ))}
    </div>
    <p className="text-2xl leading-10 font-extrabold">کار تیم، روی یک تخته.</p>
  </aside>
);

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
    <div className="grid min-h-dvh bg-surface lg:grid-cols-2">
      <main className="mx-auto grid w-full max-w-md content-center gap-7 p-6">
        <div className="lg:hidden"><Logo /></div>
        <h1 className="text-2xl font-extrabold">{isLogin ? "ورود" : "ساخت حساب"}</h1>
        <Form key={demo} onSubmit={(values) => action.mutate(values)} className="grid gap-5">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="نام" name="first_name" autoComplete="given-name" error={errors.first_name} />
              <Field label="نام خانوادگی" name="last_name" autoComplete="family-name" error={errors.last_name} />
            </div>
          )}
          <Field label="ایمیل" name="email" type="email" autoComplete="email" dir="ltr" defaultValue={demo} error={errors.email} />
          <Field label="رمز عبور" name="password" type="password" dir="ltr" autoComplete={isLogin ? "current-password" : "new-password"} defaultValue={demo && "Taskora@123"} error={errors.password} hint={isLogin ? undefined : "حداقل ۸ کاراکتر"} />
          <Button type="submit" pending={action.isPending}>{isLogin ? "ورود" : "ساخت حساب"}</Button>
        </Form>
        {isLogin && isMock && (
          <div className="grid gap-3 border-t border-line pt-6">
            <p className="text-sm text-muted">ورود با حساب آزمایشی</p>
            <div className="grid grid-cols-3 gap-3">
              {DEMO.map((user) => (
                <button key={user.id} type="button" aria-pressed={demo === user.email} onClick={() => setDemo(user.email)} className="flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold ring-1 ring-line ring-inset hover:bg-soft aria-pressed:bg-accent-soft aria-pressed:ring-2 aria-pressed:ring-accent">
                  <Avatar user={user} size="sm" />{user.first_name}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="text-sm text-muted">
          {isLogin ? "حساب ندارید؟ " : "حساب دارید؟ "}
          <Link href={isLogin ? "/register" : "/login"} className="font-bold text-accent hover:underline">{isLogin ? "ثبت‌نام" : "ورود"}</Link>
        </p>
      </main>
      <Showcase />
    </div>
  );
}

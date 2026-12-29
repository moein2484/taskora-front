"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, ConfirmButton, Empty, Field, Form, IconButton, Modal, Options, PageHeader, Pagination, Panel, Person, QueryState, controlClass, tableClass } from "@/components/ui";
import { api } from "@/lib/api";
import { ROLES, labelOf } from "@/lib/constants";
import { fullName, num } from "@/lib/format";
import { useAction, useApi, useDebounced, useMe, useUrlState } from "@/lib/hooks";

function UserForm({ user, isSelf, onDone }) {
  const action = useAction((values) => (user ? api.patch(`/user/${user.id}`, values) : api.post("/user", values)), { onSuccess: onDone });
  const errors = action.error?.fields ?? {};
  return (
    <Form onSubmit={(values) => action.mutate(values)} className="grid gap-4 sm:grid-cols-2">
      <Field label="نام" name="first_name" defaultValue={user?.first_name} error={errors.first_name} autoFocus />
      <Field label="نام خانوادگی" name="last_name" defaultValue={user?.last_name} error={errors.last_name} />
      <Field label="ایمیل" name="email" type="email" dir="ltr" defaultValue={user?.email} error={errors.email} className="sm:col-span-2" />
      {!user && <Field label="رمز عبور اولیه" name="password" type="password" dir="ltr" autoComplete="new-password" error={errors.password} hint="حداقل ۸ کاراکتر" />}
      <Field as="select" label="نقش" name="role" defaultValue={user?.role ?? "member"} disabled={isSelf} error={errors.role} hint={isSelf ? "نقش خودتان را نمی‌توانید تغییر دهید" : undefined}><Options items={ROLES} /></Field>
      <div className="flex justify-end sm:col-span-2"><Button type="submit" pending={action.isPending}>{user ? "ذخیره‌ی تغییرات" : "ساخت کاربر"}</Button></div>
    </Form>
  );
}

function DeleteUser({ user }) {
  const remove = useAction(() => api.delete(`/user/${user.id}`));
  return (
    <ConfirmButton
      title="حذف کاربر" text={`${fullName(user)} حذف شود؟ تسک‌هایش بدون مسئول می‌مانند.`} action={remove}
      trigger={(open) => <IconButton label={`حذف ${fullName(user)}`} onClick={open}><Trash2 className="size-4" /></IconButton>}
    />
  );
}

export default function UsersPage() {
  const url = useUrlState();
  const { me } = useMe();
  const isAdmin = me?.role === "admin";
  const [form, setForm] = useState(null); // null, {} for new, or a user
  const [search, setSearch] = useDebounced(url.get("search"), (value) => url.set({ search: value, page: "" }));
  const query = useApi("/user", { search: url.get("search"), role: url.get("role"), page: url.get("page"), limit: 10 });

  return (
    <>
      <PageHeader title="اعضای تیم">{isAdmin && <Button onClick={() => setForm({})}>کاربر جدید</Button>}</PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" aria-label="جست‌وجوی کاربر" placeholder="نام یا ایمیل" className={`${controlClass} sm:w-72!`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="نقش" className={`${controlClass} sm:w-44!`} value={url.get("role")} onChange={(e) => url.set({ role: e.target.value, page: "" })}>
          <option value="">همه‌ی نقش‌ها</option><Options items={ROLES} />
        </select>
      </div>
      <QueryState query={query}>
        {({ users, pagination }) => (
          <Panel className="px-0 pt-2 pb-4">
            {users.length ? (
              <div className="relative overflow-x-auto">
                <table className={tableClass}>
                  <thead><tr><th>نام</th><th>ایمیل</th><th>نقش</th><th>پروژه</th><th>تسک باز</th><th>عقب‌افتاده</th>{isAdmin && <th><span className="sr-only">عملیات</span></th>}</tr></thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="font-medium whitespace-nowrap"><Link href={`/users/${user.id}`} className="hover:text-accent"><Person user={user} /></Link></td>
                        <td dir="ltr" className="text-end text-muted">{user.email}</td>
                        <td className="whitespace-nowrap">{labelOf(ROLES, user.role)}</td>
                        <td className="tabular-nums">{num(user.projects_count)}</td>
                        <td className="tabular-nums">{num(user.stats.todo + user.stats.in_progress)}</td>
                        <td className="tabular-nums">{num(user.stats.overdue)}</td>
                        {isAdmin && (
                          <td><div className="flex justify-end">
                            <IconButton label={`ویرایش ${fullName(user)}`} onClick={() => setForm(user)}><Pencil className="size-4" /></IconButton>
                            {user.id !== me.id && <DeleteUser user={user} />}
                          </div></td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <Empty title="کاربری پیدا نشد" />}
            <div className="px-4"><Pagination pagination={pagination} onPage={(page) => url.set({ page })} /></div>
          </Panel>
        )}
      </QueryState>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? "ویرایش کاربر" : "کاربر جدید"}>
        {form && <UserForm user={form.id ? form : null} isSelf={form.id === me?.id} onDone={() => setForm(null)} />}
      </Modal>
    </>
  );
}

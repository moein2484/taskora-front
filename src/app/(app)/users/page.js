"use client";

import Link from "next/link";
import { Avatar, Empty, PageHeader, Pagination, QueryState, SearchInput, Stats, cardClass, cx } from "@/components/ui";
import { fullName } from "@/lib/format";
import { useApi, useDebounced, useUrlState } from "@/lib/hooks";

export default function UsersPage() {
  const url = useUrlState();
  const [search, setSearch] = useDebounced(url.get("search"), (value) => url.set({ search: value, page: "" }));
  const query = useApi("/user", { search: url.get("search"), page: url.get("page"), limit: 12 });

  return (
    <>
      <PageHeader title="تیم"><SearchInput label="جست‌وجوی نام یا ایمیل" className="sm:w-64!" value={search} onChange={setSearch} /></PageHeader>
      <QueryState query={query}>
        {({ users, pagination }) =>
          users.length ? (
            <>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {users.map((user) => (
                  <li key={user.id}>
                    <Link href={`/users/${user.id}`} className={cx(cardClass, "grid gap-5 p-5 transition-shadow hover:shadow-[0_0_0_2px_var(--color-accent)]")}>
                      <span className="flex min-w-0 items-center gap-3">
                        <Avatar user={user} size="lg" />
                        <span className="grid min-w-0 gap-1">
                          <b className="truncate text-sm">{fullName(user)}</b>
                          <span dir="ltr" className="truncate text-end text-xs text-muted">{user.email}</span>
                        </span>
                      </span>
                      <Stats stats={user.stats} />
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination pagination={pagination} onPage={(page) => url.set({ page })} />
            </>
          ) : <div className={cardClass}><Empty title="کسی پیدا نشد" /></div>
        }
      </QueryState>
    </>
  );
}

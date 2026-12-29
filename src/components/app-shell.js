"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { FileJson, FolderKanban, LayoutDashboard, ListChecks, LogOut, Menu, Tags, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/lib/hooks";
import { fullName } from "@/lib/format";
import { Avatar, Button, IconButton } from "./ui";
import TaskDrawer from "./task-drawer";

const LINKS = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/projects", label: "پروژه‌ها", icon: FolderKanban },
  { href: "/tasks", label: "تسک‌ها", icon: ListChecks },
  { href: "/users", label: "اعضای تیم", icon: Users },
  { href: "/tags", label: "تگ‌ها", icon: Tags },
  { href: "/api-docs", label: "مستندات API", icon: FileJson },
];

function Navigation({ me, onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const client = useQueryClient();

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    client.clear();
    router.replace("/login");
  };

  return (
    <div className="flex h-full flex-col p-4">
      <Link href="/dashboard" onClick={onNavigate} className="self-start px-3 py-2 text-xl font-extrabold tracking-tight" dir="ltr">Taskora</Link>
      <nav aria-label="منوی اصلی" className="mt-4 grid gap-1">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted transition-colors hover:bg-plane hover:text-ink aria-[current]:bg-accent-soft aria-[current]:font-bold aria-[current]:text-accent"
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center gap-1 border-t border-line pt-3">
        <Link href="/profile" onClick={onNavigate} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-sm hover:bg-plane">
          <Avatar user={me} />
          <span className="truncate font-medium">{fullName(me)}</span>
        </Link>
        <IconButton label="خروج" onClick={logout}><LogOut className="size-5" /></IconButton>
      </div>
    </div>
  );
}

export default function AppShell({ children }) {
  const { me, error, refetch } = useMe();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (error?.status === 401) router.replace("/login");
  }, [error, router]);

  if (!me) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-3 text-sm text-muted">
        {error && error.status !== 401 ? (
          <>
            <p role="alert">{error.message}</p>
            <Button variant="secondary" onClick={() => refetch()}>تلاش دوباره</Button>
          </>
        ) : (
          <p role="status">در حال بارگذاری…</p>
        )}
      </main>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-e border-line bg-surface lg:block">
        <Navigation me={me} />
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-2 lg:hidden">
        <span className="text-lg font-extrabold" dir="ltr">Taskora</span>
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger asChild>
            <IconButton label="منو"><Menu className="size-6" /></IconButton>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45" />
            <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 start-0 z-50 w-72 bg-surface shadow-xl focus:outline-none">
              <Dialog.Title className="sr-only">منو</Dialog.Title>
              <Navigation me={me} onNavigate={() => setMenuOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <main className="mx-auto w-full max-w-7xl min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      <Suspense><TaskDrawer /></Suspense>
    </div>
  );
}

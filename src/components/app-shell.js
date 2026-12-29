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
import { Avatar, Button, IconButton, cx } from "./ui";
import Logo from "./logo";
import TaskDrawer from "./task-drawer";

const LINKS = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/projects", label: "پروژه‌ها", icon: FolderKanban },
  { href: "/tasks", label: "تسک‌ها", icon: ListChecks },
  { href: "/users", label: "تیم", icon: Users },
  { href: "/tags", label: "تگ‌ها", icon: Tags },
  { href: "/api-docs", label: "مستندات API", icon: FileJson },
];
const onNavy = "text-[#b9c3da] transition-colors hover:bg-navy-soft hover:text-white";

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
    <div className="flex h-full flex-col bg-navy p-4 text-white">
      <Link href="/dashboard" onClick={onNavigate} className="mb-6 flex h-12 items-center rounded-xl px-2"><Logo /></Link>
      <nav aria-label="منوی اصلی" className="grid gap-1.5">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
              className={cx("flex h-11 items-center gap-3 rounded-xl px-3 text-sm", active ? "bg-accent font-bold text-white" : onNavy)}
            >
              <Icon className="size-5" aria-hidden />{label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center gap-1 rounded-2xl bg-navy-soft p-1.5">
        <Link href="/profile" onClick={onNavigate} className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 text-sm font-bold hover:bg-white/8">
          <Avatar user={me} /><span className="truncate">{fullName(me)}</span>
        </Link>
        <IconButton label="خروج" onClick={logout} className="text-[#b9c3da]! hover:bg-white/8! hover:text-white!"><LogOut className="size-4.5" /></IconButton>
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
      <main className="grid min-h-dvh place-content-center justify-items-center gap-4 text-sm text-muted">
        {error && error.status !== 401 ? (
          <><p role="alert">{error.message}</p><Button variant="secondary" onClick={() => refetch()}>تلاش دوباره</Button></>
        ) : <p role="status">در حال بارگذاری…</p>}
      </main>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh lg:block"><Navigation me={me} /></aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-navy px-4 text-white lg:hidden">
        <Logo />
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger asChild><IconButton label="منو" className="text-white hover:bg-navy-soft hover:text-white"><Menu className="size-6" /></IconButton></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-navy/50" />
            <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 start-0 z-50 w-72 shadow-float focus:outline-none">
              <Dialog.Title className="sr-only">منو</Dialog.Title>
              <Navigation me={me} onNavigate={() => setMenuOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <main className="mx-auto w-full max-w-[84rem] min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      <Suspense><TaskDrawer /></Suspense>
    </div>
  );
}

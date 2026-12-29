"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Clock, FolderKanban, Inbox, Loader2, UserRound, X } from "lucide-react";
import { useId, useState } from "react";
import { PRIORITIES, STATUSES, colorOf, find } from "@/lib/constants";
import { fullName, num, percent, shortDate } from "@/lib/format";

export const cx = (...parts) => parts.filter(Boolean).join(" ");

/* Controls */

const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-dark",
  secondary: "bg-surface text-ink ring-1 ring-line ring-inset hover:bg-soft",
  ghost: "text-muted hover:bg-soft hover:text-ink",
  danger: "bg-danger text-white hover:bg-danger/90",
};

export function Button({ variant = "primary", icon: Icon, className, pending, children, type = "button", ...props }) {
  return (
    <button
      type={type}
      className={cx("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold whitespace-nowrap transition-colors disabled:opacity-55", VARIANTS[variant], className)}
      disabled={pending || props.disabled}
      {...props}
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon && <Icon className="size-4.5" aria-hidden />}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx("grid size-10 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-soft hover:text-ink disabled:opacity-40", className)}
      {...props}
    >
      {children}
    </button>
  );
}

export const controlClass =
  "h-11 w-full rounded-xl bg-surface px-3.5 text-sm ring-1 ring-line ring-inset transition-shadow placeholder:text-muted hover:ring-todo aria-invalid:ring-danger disabled:bg-soft disabled:text-muted";

export function Field({ label, error, as: Control = "input", hint, className, children, ...props }) {
  const id = useId();
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const isNative = typeof Control === "string";
  return (
    <div className={cx("grid min-w-0 content-start gap-2", className)}>
      <label htmlFor={id} className="text-sm font-bold">{label}</label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={described}
        className={isNative ? cx(controlClass, Control === "textarea" && "h-auto min-h-28 resize-y py-3 leading-6", props.type === "color" && "p-1.5") : undefined}
        {...props}
      >
        {children}
      </Control>
      {error ? <p id={`${id}-error`} className="text-xs text-danger">{error}</p> : hint && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export const SearchInput = ({ label, className, onChange, ...props }) => (
  <input type="search" aria-label={label} placeholder={label} className={cx(controlClass, className)} onChange={(event) => onChange(event.target.value)} {...props} />
);

// Calls onSubmit with a plain object of the form's values
export const Form = ({ onSubmit, ...props }) => (
  <form
    noValidate
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
    }}
    {...props}
  />
);

/* Dialogs */

const keepOpenForToasts = (event) => event.target.closest?.("[data-sonner-toaster]") && event.preventDefault();

export const DialogTitle = Dialog.Title;
export const DialogClose = () => (
  <Dialog.Close asChild><IconButton label="بستن"><X className="size-5" /></IconButton></Dialog.Close>
);

export function Modal({ open, onClose, title, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-navy/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={keepOpenForToasts}
          className="fixed start-1/2 top-1/2 z-50 max-h-[92dvh] w-[calc(100%-2rem)] max-w-xl translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-surface p-6 shadow-float focus:outline-none"
        >
          <header className="-me-2 mb-5 flex items-center justify-between gap-4">
            <Dialog.Title className="text-lg font-extrabold">{title}</Dialog.Title>
            <DialogClose />
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// The caller lays out its own header, scrolling body and footer
export function Drawer({ open, onClose, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-navy/50" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={keepOpenForToasts}
          onOpenAutoFocus={(event) => { event.preventDefault(); event.currentTarget.focus(); }}
          className="fixed inset-y-0 end-0 z-50 flex w-full max-w-xl flex-col bg-surface shadow-float focus:outline-none sm:inset-y-3 sm:end-3 sm:rounded-2xl"
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmButton({ title, text, confirmLabel = "حذف", action, trigger }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {trigger(() => setOpen(true))}
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        <p className="text-sm leading-6 text-muted">{text}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setOpen(false)}>انصراف</Button>
          <Button variant="danger" pending={action.isPending} onClick={() => action.mutate(undefined, { onSettled: () => setOpen(false) })}>{confirmLabel}</Button>
        </div>
      </Modal>
    </>
  );
}

/* People, projects and task attributes */

const AVATAR = { sm: "size-6 text-[11px]", md: "size-8 text-sm", lg: "size-11 text-lg", xl: "size-16 text-2xl" };
export function Avatar({ user, size = "md" }) {
  if (!user) {
    return (
      <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full bg-todo-soft text-todo", AVATAR[size])}>
        <UserRound className="size-[55%]" />
      </span>
    );
  }
  return (
    <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-full leading-none font-bold text-white", AVATAR[size])} style={{ background: colorOf(user.id) }}>
      {user.first_name?.[0]}
    </span>
  );
}

export const Person = ({ user, size = "md", className }) => (
  <span className={cx("inline-flex max-w-full min-w-0 items-center gap-2.5", className)}>
    <Avatar user={user} size={size} />
    <span className={cx("truncate", !user && "text-muted")}>{fullName(user)}</span>
  </span>
);

const TILE = { sm: "size-6 rounded-md", md: "size-11 rounded-xl", lg: "size-14 rounded-2xl" };
export const ProjectIcon = ({ id, size = "md" }) => (
  <span aria-hidden className={cx("grid shrink-0 place-items-center text-white", TILE[size])} style={{ background: colorOf(id) }}>
    <FolderKanban className="size-1/2" />
  </span>
);

const Pill = ({ className, children }) => (
  <span className={cx("inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold whitespace-nowrap", className)}>{children}</span>
);

export const Dot = ({ color, className }) => <span aria-hidden className={cx("size-2.5 shrink-0 rounded-full", className)} style={{ background: color }} />;

export function StatusBadge({ status }) {
  const { label, color, pill } = find(STATUSES, status);
  return <Pill className={pill}><Dot color={color} className="size-2" />{label}</Pill>;
}

export function PriorityIcon({ priority }) {
  const { level } = find(PRIORITIES, priority);
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="currentColor" aria-hidden>
      {[1, 2, 3].map((bar) => <rect key={bar} x={(bar - 1) * 5 + 1} y={14 - bar * 4} width="3.5" height={bar * 4} rx="1" opacity={bar <= level ? 1 : 0.25} />)}
    </svg>
  );
}

export function PriorityBadge({ priority, compact }) {
  const { label, pill } = find(PRIORITIES, priority);
  if (compact) {
    return <span title={`اولویت ${label}`} className={cx("grid size-7 place-items-center rounded-lg", pill)}><PriorityIcon priority={priority} /><span className="sr-only">اولویت {label}</span></span>;
  }
  return <Pill className={pill}><PriorityIcon priority={priority} />{label}</Pill>;
}

export const TagChip = ({ tag, onRemove }) => (
  <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-soft px-2.5 text-xs whitespace-nowrap ring-1 ring-line ring-inset">
    <Dot color={tag.color} className="size-2" />
    {tag.name}
    {onRemove && (
      <button type="button" onClick={onRemove} aria-label={`حذف تگ ${tag.name}`} className="-me-1.5 grid size-6 place-items-center rounded-md text-muted hover:text-danger"><X className="size-3" /></button>
    )}
  </span>
);

export const DueDate = ({ task }) =>
  task.due_date ? (
    <span className={cx("inline-flex h-7 items-center gap-1.5 text-xs whitespace-nowrap", task.is_overdue ? "font-bold text-danger" : "text-muted")}>
      <Clock className="size-3.5" aria-hidden />
      {task.is_overdue && <span className="sr-only">عقب‌افتاده</span>}
      {shortDate(task.due_date)}
    </span>
  ) : null;

export const ProgressBar = ({ value, label, showValue = true }) => (
  <div className="flex items-center gap-3">
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-done-soft" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-done" style={{ width: `${value}%` }} />
    </div>
    {showValue && <span className="w-9 text-end text-xs font-bold tabular-nums">{percent(value)}</span>}
  </div>
);

/* Layout */

export const cardClass = "min-w-0 rounded-2xl bg-surface shadow-card";

export const Panel = ({ title, action, className, children }) => (
  <section className={cx(cardClass, "p-6", className)}>
    {title && (
      <header className="mb-5 flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-base font-extrabold">{title}</h2>
        {action}
      </header>
    )}
    {children}
  </section>
);

export const PageHeader = ({ title, children }) => (
  <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <h1 className="text-2xl font-extrabold">{title}</h1>
    {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
  </header>
);

export const Empty = ({ title, children }) => (
  <div className="grid justify-items-center gap-3 px-4 py-10 text-center text-sm text-muted">
    <span className="grid size-12 place-items-center rounded-2xl bg-soft"><Inbox className="size-6" aria-hidden /></span>
    <p className="font-bold text-ink">{title}</p>
    {children}
  </div>
);

export const Skeleton = ({ className }) => <div className={cx("animate-pulse rounded-2xl bg-line", className)} />;

// Loading, error and ready states of a query in one place
export function QueryState({ query, skeleton, children }) {
  if (query.isPending) return <div role="status" aria-label="در حال بارگذاری">{skeleton ?? <Skeleton className="h-72" />}</div>;
  if (query.isError) {
    return (
      <div role="alert" className={cx(cardClass, "p-6")}>
        <Empty title={query.error.message}>
          {![403, 404].includes(query.error.status) && <Button variant="secondary" onClick={() => query.refetch()}>تلاش دوباره</Button>}
        </Empty>
      </div>
    );
  }
  return children(query.data);
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.total_pages <= 1) return null;
  const { page, total_pages } = pagination;
  return (
    <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-2 pt-5 text-sm">
      <IconButton label="صفحه‌ی قبل" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronRight className="size-5" /></IconButton>
      <span className="min-w-20 text-center tabular-nums">{num(page)} از {num(total_pages)}</span>
      <IconButton label="صفحه‌ی بعد" disabled={page >= total_pages} onClick={() => onPage(page + 1)}><ChevronLeft className="size-5" /></IconButton>
    </nav>
  );
}

// A number with its name under it; used in equal columns
export const Stat = ({ label, value, danger }) => (
  <div className="rounded-xl bg-soft px-2 py-3 text-center">
    <dd className={cx("text-lg leading-6 font-extrabold", danger && value > 0 && "text-danger")}>{num(value)}</dd>
    <dt className="mt-0.5 text-xs text-muted">{label}</dt>
  </div>
);

export const Stats = ({ stats }) => (
  <dl className="grid grid-cols-3 gap-2 [&>div]:flex [&>div]:flex-col">
    <Stat label="باز" value={stats.todo + stats.in_progress} />
    <Stat label="انجام‌شده" value={stats.done} />
    <Stat label="عقب‌افتاده" value={stats.overdue} danger />
  </dl>
);

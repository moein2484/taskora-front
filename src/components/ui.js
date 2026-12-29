"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, ChevronLeft, ChevronRight, ChevronsUp, ChevronUp, Loader2, Minus, X } from "lucide-react";
import { useId, useState } from "react";
import { PRIORITIES, STATUSES, labelOf } from "@/lib/constants";
import { fullName, num, percent, shortDate } from "@/lib/format";

const cx = (...parts) => parts.filter(Boolean).join(" ");

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-ink/85",
  secondary: "border border-line bg-surface hover:bg-plane",
  ghost: "text-muted hover:bg-plane hover:text-ink",
  danger: "bg-danger text-white hover:bg-danger/85",
};

export const buttonClass = (variant = "primary", className) =>
  cx(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-55",
    VARIANTS[variant],
    className
  );

export function Button({ variant, className, pending, children, type = "button", ...props }) {
  return (
    <button type={type} className={buttonClass(variant, className)} disabled={pending || props.disabled} {...props}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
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
      className={cx("grid size-10 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-plane hover:text-ink disabled:opacity-50", className)}
      {...props}
    >
      {children}
    </button>
  );
}

export const controlClass =
  "w-full min-h-10 rounded-lg border border-line bg-surface px-3 text-sm placeholder:text-muted [select&]:pe-8 aria-invalid:border-danger disabled:bg-plane disabled:text-muted";

// Wires label, control and error message together
export function Field({ label, error, as: Control = "input", hint, className, children, ...props }) {
  const id = useId();
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cx("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={described}
        className={cx(controlClass, Control === "textarea" && "min-h-24 py-2", props.type === "color" && "p-1")}
        {...props}
      >
        {children}
      </Control>
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

export const Options = ({ items }) => items.map(({ value, label }) => <option key={value} value={value}>{label}</option>);

export function Modal({ open, onClose, title, children, side = false }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/45" />
        <Dialog.Content
          aria-describedby={undefined}
          // Clicking a toast must not close the dialog
          onInteractOutside={(event) => event.target.closest?.("[data-sonner-toaster]") && event.preventDefault()}
          className={cx(
            "fixed z-50 overflow-y-auto bg-surface shadow-xl focus:outline-none",
            side
              ? "inset-y-0 end-0 w-full max-w-xl"
              : "start-1/2 top-1/2 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg translate-x-1/2 -translate-y-1/2 rounded-xl"
          )}
        >
          <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3">
            <Dialog.Title className="font-bold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label="بستن"><X className="size-5" /></IconButton>
            </Dialog.Close>
          </header>
          <div className="p-5">{children}</div>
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
        <p className="text-sm text-muted">{text}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>انصراف</Button>
          <Button variant="danger" pending={action.isPending} onClick={() => action.mutate(undefined, { onSettled: () => setOpen(false) })}>
            {confirmLabel}
          </Button>
        </div>
      </Modal>
    </>
  );
}

export function Avatar({ user, className }) {
  if (!user) {
    return <span aria-hidden className={cx("inline-grid size-7 shrink-0 rounded-full border border-dashed border-muted", className)} />;
  }
  return (
    <span
      aria-hidden
      className={cx("inline-grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-bold text-accent", className)}
    >
      {user.first_name?.[0]}
    </span>
  );
}

export const Person = ({ user, className }) => (
  <span className={cx("inline-flex min-w-0 items-center gap-2", className)}>
    <Avatar user={user} />
    <span className={cx("truncate", !user && "text-muted")}>{fullName(user)}</span>
  </span>
);

export function StatusBadge({ status }) {
  const item = STATUSES.find(({ value }) => value === status);
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <span className="size-2.5 rounded-full" style={{ background: item?.color }} />
      {item?.label ?? status}
    </span>
  );
}

const PRIORITY_ICON = { high: ChevronsUp, medium: ChevronUp, low: Minus };
export function PriorityBadge({ priority }) {
  const Icon = PRIORITY_ICON[priority] ?? Minus;
  return (
    <span className={cx("inline-flex items-center gap-1 text-xs whitespace-nowrap", priority === "high" ? "font-bold text-ink" : "text-muted")}>
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">اولویت</span> {labelOf(PRIORITIES, priority)}
    </span>
  );
}

export const TagChip = ({ tag, onRemove }) => (
  <span className="inline-flex items-center gap-1.5 rounded-md bg-plane px-2 py-0.5 text-xs">
    <span className="size-2 rounded-xs" style={{ background: tag.color }} />
    {tag.name}
    {onRemove && (
      <button type="button" onClick={onRemove} aria-label={`حذف تگ ${tag.name}`} className="-me-1 rounded p-1 text-muted hover:text-danger">
        <X className="size-3" />
      </button>
    )}
  </span>
);

export const DueDate = ({ task }) => (
  <span className={cx("inline-flex items-center gap-1 text-xs whitespace-nowrap", task.is_overdue ? "font-medium text-danger" : "text-muted")}>
    {task.is_overdue && <AlertTriangle className="size-3.5" aria-label="عقب‌افتاده" />}
    {shortDate(task.due_date)}
  </span>
);

export const ProgressBar = ({ value, label }) => (
  <div className="flex items-center gap-3">
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-done/20" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-done" style={{ width: `${value}%` }} />
    </div>
    <span className="w-10 text-end text-xs text-muted tabular-nums">{percent(value)}</span>
  </div>
);

export const Panel = ({ title, action, className, children }) => (
  <section className={cx("min-w-0 rounded-xl border border-line bg-surface p-5", className)}>
    {title && (
      <header className="mb-4 flex min-h-7 flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">{title}</h2>
        {action}
      </header>
    )}
    {children}
  </section>
);

export const PageHeader = ({ title, description, children }) => (
  <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
    <div className="min-w-0 max-w-2xl">
      <h1 className="text-2xl font-bold text-balance">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

export const Empty = ({ title, children }) => (
  <div className="grid justify-items-center gap-2 px-4 py-10 text-center text-sm text-muted">
    <p className="font-medium text-ink">{title}</p>
    {children}
  </div>
);

export const Skeleton = ({ className }) => <div className={cx("animate-pulse rounded-xl bg-line/70", className)} />;

// Loading, error and ready states of a query in one place
export function QueryState({ query, skeleton, children }) {
  if (query.isPending) return <div role="status" aria-label="در حال بارگذاری">{skeleton ?? <Skeleton className="h-64" />}</div>;
  if (query.isError) {
    return (
      <div role="alert" className="grid justify-items-center gap-3 rounded-xl border border-line bg-surface px-4 py-10 text-center text-sm">
        <p className="font-medium">{query.error.message}</p>
        {![403, 404].includes(query.error.status) && (
          <Button variant="secondary" onClick={() => query.refetch()}>تلاش دوباره</Button>
        )}
      </div>
    );
  }
  return children(query.data);
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.total_pages <= 1) return null;
  const { page, total_pages, total } = pagination;
  return (
    <nav aria-label="صفحه‌بندی" className="flex items-center justify-between gap-4 pt-4 text-sm text-muted">
      <span>{num(total)} مورد</span>
      <div className="flex items-center gap-1">
        <IconButton label="صفحه‌ی قبل" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronRight className="size-5" /></IconButton>
        <span className="px-2">صفحه‌ی {num(page)} از {num(total_pages)}</span>
        <IconButton label="صفحه‌ی بعد" disabled={page >= total_pages} onClick={() => onPage(page + 1)}><ChevronLeft className="size-5" /></IconButton>
      </div>
    </nav>
  );
}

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

export const tableClass =
  "w-full text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-start [&_th]:font-medium [&_th]:text-muted [&_th]:whitespace-nowrap [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_tbody_tr:hover]:bg-plane/60";

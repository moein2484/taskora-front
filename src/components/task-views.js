"use client";

import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAction, useMe, useUrlState } from "@/lib/hooks";
import { STATUSES } from "@/lib/constants";
import { canEditTask } from "@/lib/permissions";
import { fullName, num } from "@/lib/format";
import { Avatar, Dot, DueDate, Empty, Person, PriorityBadge, StatusBadge, TagChip, cx } from "./ui";

const CardBody = ({ task, showProject }) => (
  <>
    {showProject && <span className="mb-1.5 block truncate text-xs leading-4 text-muted">{task.project?.title}</span>}
    <span className="block text-sm leading-6 font-bold">{task.title}</span>
    {task.tags?.length > 0 && (
      <span className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
        {task.tags.map((tag) => <span key={tag.id} className="inline-flex items-center gap-1.5 text-xs text-muted"><Dot color={tag.color} className="size-2" />{tag.name}</span>)}
      </span>
    )}
    <span className="mt-3.5 flex h-7 items-center gap-3">
      <PriorityBadge priority={task.priority} compact />
      <DueDate task={task} />
      {task.comments_count > 0 && <span className="inline-flex items-center gap-1 text-xs text-muted"><MessageSquare className="size-3.5" aria-label="کامنت" />{num(task.comments_count)}</span>}
      <span className="ms-auto" title={fullName(task.assignee)}><Avatar user={task.assignee} /></span>
    </span>
  </>
);

function Card({ task, showProject, canMove, onOpen }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id, data: { task }, disabled: !canMove });
  return (
    <button
      ref={setNodeRef} type="button" onClick={() => onOpen(task.id)} {...listeners}
      title={canMove ? undefined : "فقط مسئول تسک می‌تواند آن را جابه‌جا کند"}
      className={cx("w-full rounded-xl bg-surface p-4 text-start shadow-card transition-shadow hover:shadow-[0_0_0_2px_var(--color-accent)]", isDragging && "opacity-40")}
    >
      <CardBody task={task} showProject={showProject} />
    </button>
  );
}

function Column({ status, count, fill, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value });
  return (
    <section ref={setNodeRef} aria-label={status.label} className={cx("flex w-72 shrink-0 flex-col overflow-hidden rounded-2xl transition-colors md:w-auto md:max-h-[calc(100dvh-13rem)] md:min-h-80", fill && "lg:max-h-none lg:min-h-0", isOver ? "bg-[#d5e0fb]" : "bg-[#e4e9f2]")}>
      <h3 className="flex h-12 shrink-0 items-center gap-2.5 border-t-4 px-4 text-sm font-extrabold" style={{ borderColor: status.color }}>
        {status.label}
        <span className="ms-auto grid h-6 min-w-6 place-items-center rounded-lg bg-surface px-1.5 text-xs leading-none">{num(count)}</span>
      </h3>
      {/* relative: keeps the absolutely positioned sr-only labels inside this scroll area */}
      <div className="relative grid min-h-24 flex-1 content-start gap-3 overflow-y-auto px-3 pt-1 pb-3">{children}</div>
    </section>
  );
}

// fill: on large screens the board takes the height its flex parent has left, so only the columns scroll
export function TaskBoard({ tasks, showProject = true, fill = false }) {
  const url = useUrlState();
  const client = useQueryClient();
  const { me } = useMe();
  const [dragged, setDragged] = useState(null);
  const [moved, setMoved] = useState({}); // optimistic status by task id
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );
  const move = useAction(({ id, status }) => api.patch(`/task/${id}/status`, { status }));

  const drop = async ({ active, over }) => {
    setDragged(null);
    const { task } = active.data.current;
    if (!over || over.id === (moved[task.id] ?? task.status)) return;
    setMoved((current) => ({ ...current, [task.id]: over.id }));
    try {
      await move.mutateAsync({ id: task.id, status: over.id });
      await client.invalidateQueries();
    } catch {
      // useAction already showed the error; dropping the override puts the card back
    } finally {
      setMoved(({ [task.id]: _, ...rest }) => rest);
    }
  };

  return (
    <DndContext id="task-board" sensors={sensors} onDragStart={({ active }) => setDragged(active.data.current.task)} onDragCancel={() => setDragged(null)} onDragEnd={drop}>
      <div className={cx("relative flex gap-5 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0", fill && "lg:min-h-80 lg:flex-1 lg:grid-rows-[minmax(0,1fr)]")}>
        {STATUSES.map((status) => {
          const items = tasks.filter((task) => (moved[task.id] ?? task.status) === status.value);
          return (
            <Column key={status.value} status={status} count={items.length} fill={fill}>
              {items.map((task) => <Card key={task.id} task={task} showProject={showProject} canMove={canEditTask(task, me)} onOpen={(id) => url.set({ task: id })} />)}
              {!items.length && <p className="rounded-xl border border-dashed border-todo py-8 text-center text-xs text-muted">خالی</p>}
            </Column>
          );
        })}
      </div>
      <DragOverlay>{dragged && <div className="rounded-xl bg-surface p-4 shadow-float ring-2 ring-accent"><CardBody task={dragged} showProject={showProject} /></div>}</DragOverlay>
    </DndContext>
  );
}

export function TaskTable({ tasks, showProject = true, showAssignee = true }) {
  const url = useUrlState();
  if (!tasks.length) return <Empty title="تسکی پیدا نشد" />;
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm [&_td]:h-16 [&_td]:px-3 [&_td:first-child]:ps-6 [&_td:last-child]:pe-6 [&_th]:h-12 [&_th]:px-3 [&_th]:text-start [&_th]:text-xs [&_th]:font-bold [&_th]:whitespace-nowrap [&_th]:text-muted [&_th:first-child]:ps-6 [&_th:last-child]:pe-6">
        <thead className="bg-soft"><tr><th>تسک</th><th>وضعیت</th><th>اولویت</th>{showAssignee && <th>مسئول</th>}<th>موعد</th><th>تگ‌ها</th></tr></thead>
        <tbody className="divide-y divide-line">
          {tasks.map((task) => (
            <tr key={task.id} className="transition-colors hover:bg-soft">
              <td className="min-w-60">
                <button type="button" onClick={() => url.set({ task: task.id })} className="block text-start font-bold hover:text-accent">{task.title}</button>
                {showProject && <span className="mt-0.5 block text-xs text-muted">{task.project?.title}</span>}
              </td>
              <td><StatusBadge status={task.status} /></td>
              <td><PriorityBadge priority={task.priority} /></td>
              {showAssignee && <td className="whitespace-nowrap"><Person user={task.assignee} /></td>}
              <td><DueDate task={task} /></td>
              <td><div className="flex gap-1.5">{task.tags?.map((tag) => <TagChip key={tag.id} tag={tag} />)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAction, useUrlState } from "@/lib/hooks";
import { STATUSES } from "@/lib/constants";
import { num } from "@/lib/format";
import { Avatar, DueDate, Empty, Person, PriorityBadge, StatusBadge, TagChip, tableClass } from "./ui";

const CardBody = ({ task, showProject }) => (
  <>
    {showProject && <span className="mb-1 block truncate text-xs text-muted">{task.project?.title}</span>}
    <span className="block text-sm font-medium text-pretty">{task.title}</span>
    {task.tags?.length > 0 && (
      <span className="mt-2 flex flex-wrap gap-1">{task.tags.map((tag) => <TagChip key={tag.id} tag={tag} />)}</span>
    )}
    <span className="mt-3 flex items-center gap-3">
      <PriorityBadge priority={task.priority} />
      <DueDate task={task} />
      {task.comments_count > 0 && (
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <MessageSquare className="size-3.5" aria-label="کامنت" />{num(task.comments_count)}
        </span>
      )}
      <span className="ms-auto flex" title={task.assignee ? undefined : "بدون مسئول"}><Avatar user={task.assignee} /></span>
    </span>
  </>
);

function Card({ task, showProject, onOpen }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id, data: { task } });
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onOpen(task.id)}
      {...listeners}
      className={`w-full rounded-lg border border-line bg-surface p-3 text-start transition-colors hover:border-accent ${isDragging ? "opacity-40" : ""}`}
    >
      <CardBody task={task} showProject={showProject} />
    </button>
  );
}

function Column({ status, tasks, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value });
  return (
    <section ref={setNodeRef} aria-label={status.label} className={`w-[17.5rem] shrink-0 rounded-xl p-3 transition-colors md:w-auto ${isOver ? "bg-accent-soft" : "bg-line/45"}`}>
      <h3 className="mb-3 flex items-center justify-between px-1 text-sm font-bold">
        <StatusBadge status={status.value} />
        <span className="font-normal text-muted">{num(tasks.length)}</span>
      </h3>
      <div className="grid min-h-24 content-start gap-2">{children}</div>
    </section>
  );
}

export function TaskBoard({ tasks, showProject = true }) {
  const url = useUrlState();
  const client = useQueryClient();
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
      <div className="relative flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3">
        {STATUSES.map((status) => {
          const items = tasks.filter((task) => (moved[task.id] ?? task.status) === status.value);
          return (
            <Column key={status.value} status={status} tasks={items}>
              {items.map((task) => <Card key={task.id} task={task} showProject={showProject} onOpen={(id) => url.set({ task: id })} />)}
              {!items.length && <p className="py-6 text-center text-xs text-muted">تسکی در این ستون نیست</p>}
            </Column>
          );
        })}
      </div>
      <DragOverlay>
        {dragged && <div className="rounded-lg border border-accent bg-surface p-3 shadow-lg"><CardBody task={dragged} showProject={showProject} /></div>}
      </DragOverlay>
    </DndContext>
  );
}

export function TaskTable({ tasks, showProject = true }) {
  const url = useUrlState();
  if (!tasks.length) return <Empty title="تسکی پیدا نشد" />;
  return (
    <div className="relative overflow-x-auto">
      <table className={tableClass}>
        <thead><tr><th>عنوان</th>{showProject && <th>پروژه</th>}<th>وضعیت</th><th>اولویت</th><th>مسئول</th><th>موعد</th><th>تگ‌ها</th></tr></thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td className="min-w-56">
                <button type="button" onClick={() => url.set({ task: task.id })} className="text-start font-medium hover:text-accent hover:underline">{task.title}</button>
              </td>
              {showProject && <td className="whitespace-nowrap text-muted">{task.project?.title}</td>}
              <td><StatusBadge status={task.status} /></td>
              <td><PriorityBadge priority={task.priority} /></td>
              <td className="whitespace-nowrap"><Person user={task.assignee} /></td>
              <td><DueDate task={task} /></td>
              <td><div className="flex gap-1">{task.tags?.map((tag) => <TagChip key={tag.id} tag={tag} />)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

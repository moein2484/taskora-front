import { findProject } from "../access.js";
import { Activity, Project, Task, User } from "../db.js";
import { projectItem, recentActivities, taskItem, taskStats, today, userBrief } from "../serializers.js";
import { dashboardQuery } from "../validators.js";

const DAY = 86_400_000;

export default [
  {
    method: "GET", path: "/dashboard", summary: "آمار تجمیعی از پروژه‌ها، تسک‌ها، اعضا و فعالیت‌ها", backend: "todo",
    querySchema: dashboardQuery,
    query: [["project_id", "محدود کردن آمار به یک پروژه"], ["days", "بازه‌ی روند تکمیل: 7، 14 یا 30 (پیش‌فرض 14)"]],
    errors: [[400, "پارامتر نامعتبر"], [404, "پروژه پیدا نشد"]],
    sample: { query: { days: 7 } },
    handler: ({ query }) => {
      const projects = query.project_id ? [findProject(query.project_id)] : Project.findAll();
      const ids = new Set(projects.map((project) => project.id));
      const tasks = Task.findAll({ where: (task) => ids.has(task.project_id) });
      const stats = taskStats(tasks);

      // The whole team, or the people working on the selected project
      const people = query.project_id
        ? [...new Set(tasks.map((task) => task.assignee_id).filter(Boolean))]
        : User.findAll().map((member) => member.id);

      // The latest move to "done" of each task that is still done
      const doneIds = new Set(tasks.filter((task) => task.status === "done").map((task) => task.id));
      const completedOn = new Map();
      Activity.findAll({ where: (a) => doneIds.has(a.task_id) && a.meta.to === "done" })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .forEach((activity) => completedOn.set(activity.task_id, today(new Date(activity.createdAt))));
      const perDay = {};
      completedOn.forEach((date) => (perDay[date] = (perDay[date] ?? 0) + 1));

      return {
        status: 200,
        body: {
          summary: {
            projects: projects.length,
            members: people.length,
            tasks: stats.total,
            open_tasks: stats.todo + stats.in_progress,
            overdue_tasks: stats.overdue,
            completion_rate: stats.progress,
          },
          tasks_by_status: ["todo", "in_progress", "done"].map((status) => ({ status, count: stats[status] })),
          tasks_by_priority: ["high", "medium", "low"].map((priority) => ({
            priority,
            count: tasks.filter((task) => task.priority === priority && task.status !== "done").length,
          })),
          completed_trend: Array.from({ length: query.days }, (_, i) => {
            const date = today(new Date(Date.now() - (query.days - 1 - i) * DAY));
            return { date, count: perDay[date] ?? 0 };
          }),
          overdue_tasks: tasks
            .map(taskItem)
            .filter((task) => task.is_overdue)
            .sort((a, b) => a.due_date.localeCompare(b.due_date))
            .slice(0, 5),
          member_performance: people
            .map((id) => ({ user: userBrief(id), ...taskStats(tasks.filter((task) => task.assignee_id === id)) }))
            .sort((a, b) => b.done - a.done || b.total - a.total),
          project_progress: projects
            .map(projectItem)
            .map(({ id, title, stats: projectStats }) => ({ id, title, ...projectStats }))
            .sort((a, b) => b.progress - a.progress),
          recent_activities: recentActivities((activity) => ids.has(activity.project_id), 8),
        },
      };
    },
  },
];

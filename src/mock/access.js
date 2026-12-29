import { Activity, Project, Task, User } from "./db.js";
import { AppError, fieldError } from "./errors.js";

// Everyone is on one team and sees everything. Changing something is limited to
// whoever it belongs to: a project's owner, a task's assignee, a comment's author.
export const findProject = (id) => {
  const project = Project.findByPk(id);
  if (!project) throw new AppError("پروژه پیدا نشد", 404);
  return project;
};

export const findOwnProject = (id, user) => {
  const project = findProject(id);
  if (project.user_id !== user.id) throw new AppError("فقط سازنده‌ی پروژه می‌تواند آن را تغییر دهد", 403);
  return project;
};

export const findTask = (id) => {
  const task = Task.findByPk(id);
  if (!task) throw new AppError("تسک پیدا نشد", 404);
  return task;
};

// A task without an assignee is open to anyone, so somebody can pick it up
export const findOwnTask = (id, user) => {
  const task = findTask(id);
  if (task.assignee_id !== null && task.assignee_id !== user.id) {
    throw new AppError("این تسک به شخص دیگری سپرده شده است", 403);
  }
  return task;
};

export const checkAssignee = (assigneeId) => {
  if (assigneeId != null && !User.findByPk(assigneeId)) throw fieldError("assignee_id", "این کاربر وجود ندارد");
};

export const logActivity = (user, project_id, action, { task_id = null, ...meta } = {}) =>
  Activity.create({ user_id: user.id, project_id, task_id, action, meta });

export const paginate = (rows, { page, limit }) => ({
  rows: rows.slice((page - 1) * limit, page * limit),
  pagination: { page, limit, total: rows.length, total_pages: Math.max(1, Math.ceil(rows.length / limit)) },
});

export const contains = (text, search) =>
  !search || (text ?? "").toLocaleLowerCase("fa").includes(search.toLocaleLowerCase("fa"));

import { Activity, Project, ProjectMember, Task, User } from "./db.js";
import { AppError, fieldError } from "./errors.js";

export const isAdmin = (user) => user.role === "admin";
export const isInProject = (project, userId) =>
  project.user_id === userId ||
  Boolean(ProjectMember.findOne({ where: { project_id: project.id, user_id: userId } }));

export const accessibleProjects = (user) =>
  Project.findAll({ where: (project) => isAdmin(user) || isInProject(project, user.id) });

export const requireAdmin = (user) => {
  if (!isAdmin(user)) throw new AppError("این عملیات فقط برای مدیر سیستم مجاز است", 403);
};

export const loadProject = (id, user, { manage = false } = {}) => {
  const project = Project.findByPk(id);
  if (!project) throw new AppError("پروژه پیدا نشد", 404);
  const allowed = isAdmin(user) || project.user_id === user.id || (!manage && isInProject(project, user.id));
  if (!allowed) {
    throw new AppError(manage ? "فقط مالک پروژه می‌تواند این کار را انجام دهد" : "شما به این پروژه دسترسی ندارید", 403);
  }
  return project;
};

export const loadTask = (id, user) => {
  const task = Task.findByPk(id);
  if (!task) throw new AppError("تسک پیدا نشد", 404);
  return { task, project: loadProject(task.project_id, user) };
};

export const checkAssignee = (project, assigneeId) => {
  if (assigneeId == null) return;
  if (!User.findByPk(assigneeId) || !isInProject(project, assigneeId)) {
    throw fieldError("assignee_id", "مسئول تسک باید عضو همین پروژه باشد");
  }
};

export const logActivity = (user, project_id, action, { task_id = null, ...meta } = {}) =>
  Activity.create({ user_id: user.id, project_id, task_id, action, meta });

export const paginate = (rows, { page, limit }) => ({
  rows: rows.slice((page - 1) * limit, page * limit),
  pagination: { page, limit, total: rows.length, total_pages: Math.max(1, Math.ceil(rows.length / limit)) },
});

export const contains = (text, search) =>
  !search || (text ?? "").toLocaleLowerCase("fa").includes(search.toLocaleLowerCase("fa"));

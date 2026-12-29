import { Activity, Comment, Project, Tag, Task, TaskTag, User } from "./db.js";

export const today = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const pick = (row, keys) => (row ? Object.fromEntries(keys.map((key) => [key, row[key]])) : null);
const newestFirst = (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id;

export const isOverdue = (task) => Boolean(task.due_date) && task.status !== "done" && task.due_date < today();

// Deleted users are still shown as authors of what they wrote
export const userBrief = (id) =>
  pick(User.findByPk(id, { paranoid: false }), ["id", "first_name", "last_name", "email"]);
export const publicUser = (user) => pick(user, ["id", "first_name", "last_name", "email", "createdAt", "updatedAt"]);
export const publicTag = ({ deletedAt, ...tag }) => tag;

export const taskStats = (tasks) => {
  const count = (status) => tasks.filter((task) => task.status === status).length;
  const done = count("done");
  return {
    total: tasks.length,
    todo: count("todo"),
    in_progress: count("in_progress"),
    done,
    overdue: tasks.filter(isOverdue).length,
    progress: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
};

export const taskTags = (task_id) =>
  TaskTag.findAll({ where: { task_id } })
    .map(({ tag_id }) => pick(Tag.findByPk(tag_id), ["id", "name", "color"]))
    .filter(Boolean);

export const taskItem = (task) => ({
  ...task,
  is_overdue: isOverdue(task),
  project: pick(Project.findByPk(task.project_id), ["id", "title", "user_id"]),
  assignee: task.assignee_id ? userBrief(task.assignee_id) : null,
  tags: taskTags(task.id),
  comments_count: Comment.findAll({ where: { task_id: task.id } }).length,
});

export const commentItem = ({ user_id, ...comment }) => ({ ...comment, user_id, author: userBrief(user_id) });

export const activityItem = (activity) => ({
  id: activity.id,
  action: activity.action,
  meta: activity.meta,
  createdAt: activity.createdAt,
  user: userBrief(activity.user_id),
  project: pick(Project.findByPk(activity.project_id, { paranoid: false }), ["id", "title"]),
  task: activity.task_id ? pick(Task.findByPk(activity.task_id, { paranoid: false }), ["id", "title"]) : null,
});

export const recentActivities = (where, limit = 10) =>
  Activity.findAll({ where }).sort(newestFirst).slice(0, limit).map(activityItem);

// People are not added to projects; anyone with a task in it is taking part
export const projectMembers = (project) => {
  const tasks = Task.findAll({ where: { project_id: project.id } });
  const ids = new Set(tasks.map((task) => task.assignee_id).filter(Boolean));
  return [...ids].map((id) => ({
    ...userBrief(id),
    stats: taskStats(tasks.filter((task) => task.assignee_id === id)),
  }));
};

export const projectItem = (project) => ({
  ...project,
  owner: userBrief(project.user_id),
  members_count: projectMembers(project).length,
  stats: taskStats(Task.findAll({ where: { project_id: project.id } })),
});

export const projectDetail = (project) => ({
  ...projectItem(project),
  members: projectMembers(project),
  tasks: Task.findAll({ where: { project_id: project.id } }).sort(newestFirst).map(taskItem),
  recent_activities: recentActivities({ project_id: project.id }),
});

export const taskDetail = (task) => {
  const project = Project.findByPk(task.project_id);
  return {
    ...taskItem(task),
    project: {
      ...pick(project, ["id", "title", "description", "user_id"]),
      owner: userBrief(project.user_id),
    },
    comments: Comment.findAll({ where: { task_id: task.id } })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id)
      .map(commentItem),
    recent_activities: recentActivities({ task_id: task.id }, 8),
  };
};

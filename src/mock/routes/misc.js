import { accessibleProjects, contains, isAdmin, isInProject, loadTask, paginate, requireAdmin } from "../access.js";
import { Comment, Project, ProjectMember, Session, Tag, Task, TaskTag, User, resetDb } from "../db.js";
import { AppError } from "../errors.js";
import { hashPassword } from "../password.js";
import { commentItem, projectItem, publicTag, publicUser, taskItem, taskStats } from "../serializers.js";
import { commentSchema, createTagSchema, createUserSchema, tagQuery, updateTagSchema, updateUserSchema, userQuery } from "../validators.js";
import { assertEmailFree } from "./auth.js";

const loadUser = (id) => {
  const user = User.findByPk(id);
  if (!user) throw new AppError("کاربر پیدا نشد", 404);
  return user;
};
const loadTag = (id) => {
  const tag = Tag.findByPk(id);
  if (!tag) throw new AppError("تگ پیدا نشد", 404);
  return tag;
};
const loadComment = (id, user) => {
  const comment = Comment.findByPk(id);
  if (!comment) throw new AppError("کامنت پیدا نشد", 404);
  return { comment, project: loadTask(comment.task_id, user).project };
};
const assertTagNameFree = (name, exceptId) => {
  const existing = Tag.findOne({ where: { name }, paranoid: false });
  if (existing && existing.id !== exceptId) throw new AppError("این برچسب قبلاً ثبت شده است", 409);
};
const userItem = (user) => ({
  ...publicUser(user),
  projects_count: Project.findAll({ where: (project) => isInProject(project, user.id) }).length,
  stats: taskStats(Task.findAll({ where: { assignee_id: user.id } })),
});
const tagItem = (tag) => ({
  ...publicTag(tag),
  tasks_count: TaskTag.findAll({ where: { tag_id: tag.id } }).filter(({ task_id }) => Task.findByPk(task_id)).length,
});
const adminOnly = [403, "فقط مدیر سیستم"];

export const commentRoutes = [
  {
    method: "PATCH", path: "/comment/:id", summary: "ویرایش کامنت (فقط نویسنده)", backend: "todo",
    bodySchema: commentSchema,
    errors: [[400, "متن خالی"], [403, "نویسنده نیستید"], [404, "کامنت پیدا نشد"]],
    sample: { params: { id: 1 }, body: { content: "متن ویرایش‌شده" }, asAuthor: true },
    handler: ({ user, params, body }) => {
      const { comment } = loadComment(params.id, user);
      if (comment.user_id !== user.id) throw new AppError("فقط نویسنده می‌تواند کامنت را ویرایش کند", 403);
      Comment.update(comment, { content: body.content });
      return { status: 200, body: { message: "کامنت ویرایش شد", comment: commentItem(comment) } };
    },
  },
  {
    method: "DELETE", path: "/comment/:id", summary: "حذف کامنت (نویسنده، مالک پروژه یا مدیر)", backend: "todo",
    errors: [[403, "اجازه‌ی حذف ندارید"], [404, "کامنت پیدا نشد"]],
    sample: { params: { id: 1 } },
    handler: ({ user, params }) => {
      const { comment, project } = loadComment(params.id, user);
      if (comment.user_id !== user.id && project.user_id !== user.id && !isAdmin(user)) {
        throw new AppError("شما اجازه‌ی حذف این کامنت را ندارید", 403);
      }
      return { status: 200, body: { message: "کامنت حذف شد", result: Comment.destroy({ where: { id: comment.id } }) } };
    },
  },
];

export const tagRoutes = [
  {
    method: "GET", path: "/tag", summary: "تگ‌ها با تعداد تسک هرکدام", backend: "todo",
    querySchema: tagQuery, query: [["search", "جست‌وجو در نام"]],
    errors: [[401, "وارد نشده"]],
    handler: ({ query }) => ({
      status: 200,
      body: { tags: Tag.findAll({ where: (tag) => contains(tag.name, query.search) }).map(tagItem) },
    }),
  },
  {
    method: "POST", path: "/tag", summary: "ساخت تگ", backend: "todo",
    bodySchema: createTagSchema,
    errors: [[400, "ورودی نامعتبر"], [409, "نام تکراری"]],
    sample: { body: { name: "فوری", color: "#BE123C" } },
    handler: ({ body }) => {
      assertTagNameFree(body.name);
      const tag = Tag.create({ name: body.name, color: body.color ?? "#6366F1" });
      return { status: 201, body: { message: "تگ ساخته شد", tag: tagItem(tag) } };
    },
  },
  {
    method: "PATCH", path: "/tag/:id", summary: "ویرایش تگ (فقط مدیر)", backend: "todo",
    bodySchema: updateTagSchema,
    errors: [[400, "ورودی نامعتبر"], adminOnly, [404, "تگ پیدا نشد"], [409, "نام تکراری"]],
    sample: { params: { id: 3 }, body: { color: "#DC2626" } },
    handler: ({ user, params, body }) => {
      requireAdmin(user);
      const tag = loadTag(params.id);
      if (body.name) assertTagNameFree(body.name, tag.id);
      Tag.update(tag, body);
      return { status: 200, body: { message: "تگ ویرایش شد", tag: tagItem(tag) } };
    },
  },
  {
    method: "DELETE", path: "/tag/:id", summary: "حذف تگ از سیستم و همه‌ی تسک‌ها (فقط مدیر)", backend: "todo",
    errors: [adminOnly, [404, "تگ پیدا نشد"]],
    sample: { params: { id: 3 } },
    handler: ({ user, params }) => {
      requireAdmin(user);
      const tag = loadTag(params.id);
      TaskTag.destroy({ where: { tag_id: tag.id } });
      return { status: 200, body: { message: "تگ حذف شد", result: Tag.destroy({ where: { id: tag.id } }) } };
    },
  },
];

export const userRoutes = [
  {
    method: "GET", path: "/user", summary: "کاربران با تعداد پروژه و آمار تسک", backend: "todo",
    querySchema: userQuery,
    query: [["search", "جست‌وجو در نام و ایمیل"], ["role", "admin | member"], ["sort", "createdAt | first_name | open_tasks"], ["order", "asc | desc"], ["page", "پیش‌فرض 1"], ["limit", "پیش‌فرض 10، حداکثر 100"]],
    errors: [[400, "پارامتر نامعتبر"]],
    sample: { query: { search: "taskora", limit: 2 } },
    handler: ({ query }) => {
      const direction = query.order === "asc" ? 1 : -1;
      const open = (user) => user.stats.todo + user.stats.in_progress;
      const items = User.findAll({
        where: (user) =>
          (!query.role || user.role === query.role) &&
          (contains(`${user.first_name} ${user.last_name}`, query.search) || contains(user.email, query.search)),
      })
        .map(userItem)
        .sort((a, b) =>
          direction * (query.sort === "open_tasks" ? open(a) - open(b) : a[query.sort].localeCompare(b[query.sort], "fa")) || a.id - b.id
        );
      const { rows, pagination } = paginate(items, query);
      return { status: 200, body: { users: rows, pagination } };
    },
  },
  {
    method: "GET", path: "/user/:id", summary: "جزئیات کاربر با پروژه‌ها و تسک‌هایش", backend: "todo",
    note: "پروژه‌ها و تسک‌ها فقط تا جایی نمایش داده می‌شوند که درخواست‌کننده هم به آن‌ها دسترسی دارد.",
    errors: [[404, "کاربر پیدا نشد"]],
    sample: { params: { id: 8 } },
    handler: ({ user, params }) => {
      const target = loadUser(params.id);
      const visible = accessibleProjects(user);
      const ids = new Set(visible.map((project) => project.id));
      return {
        status: 200,
        body: {
          user: {
            ...userItem(target),
            projects: visible.filter((project) => isInProject(project, target.id)).map(projectItem),
            tasks: Task.findAll({ where: (task) => task.assignee_id === target.id && ids.has(task.project_id) }).map(taskItem),
          },
        },
      };
    },
  },
  {
    method: "POST", path: "/user", summary: "ساخت کاربر توسط مدیر", backend: "todo",
    bodySchema: createUserSchema,
    errors: [[400, "ورودی نامعتبر"], adminOnly, [409, "ایمیل تکراری"]],
    sample: { body: { first_name: "بهار", last_name: "اکبری", email: "bahar@example.com", password: "Bahar@12345", role: "member" } },
    handler: ({ user, body }) => {
      requireAdmin(user);
      assertEmailFree(body.email);
      const created = User.create({ ...body, role: body.role ?? "member", password: hashPassword(body.password) });
      return { status: 201, body: { message: "کاربر ساخته شد", user: userItem(created) } };
    },
  },
  {
    method: "PATCH", path: "/user/:id", summary: "ویرایش کاربر و نقش او (فقط مدیر)", backend: "todo",
    bodySchema: updateUserSchema,
    errors: [[400, "ورودی نامعتبر"], adminOnly, [404, "کاربر پیدا نشد"], [409, "ایمیل تکراری یا تغییر نقش خودتان"]],
    sample: { params: { id: 8 }, body: { role: "admin" } },
    handler: ({ user, params, body }) => {
      requireAdmin(user);
      const target = loadUser(params.id);
      if (target.id === user.id && body.role && body.role !== user.role) {
        throw new AppError("نمی‌توانید نقش خودتان را تغییر دهید", 409);
      }
      if (body.email) assertEmailFree(body.email, target.id);
      User.update(target, body);
      return { status: 200, body: { message: "کاربر ویرایش شد", user: userItem(target) } };
    },
  },
  {
    method: "DELETE", path: "/user/:id", summary: "حذف نرم کاربر؛ تسک‌هایش بدون مسئول می‌شوند (فقط مدیر)", backend: "todo",
    errors: [adminOnly, [404, "کاربر پیدا نشد"], [409, "حذف خودتان یا کاربری که مالک پروژه است"]],
    sample: { params: { id: 8 } },
    handler: ({ user, params }) => {
      requireAdmin(user);
      const target = loadUser(params.id);
      if (target.id === user.id) throw new AppError("نمی‌توانید حساب خودتان را حذف کنید", 409);
      if (Project.findOne({ where: { user_id: target.id } })) {
        throw new AppError("این کاربر مالک پروژه است و قابل حذف نیست", 409);
      }
      Task.findAll({ where: { assignee_id: target.id } }).forEach((task) => Task.update(task, { assignee_id: null }));
      ProjectMember.destroy({ where: { user_id: target.id } });
      Session.destroy({ where: { user_id: target.id } });
      return { status: 200, body: { message: "کاربر حذف شد", result: User.destroy({ where: { id: target.id } }) } };
    },
  },
];

export const mockRoutes = [
  {
    method: "POST", path: "/mock/reset", summary: "برگرداندن داده‌های آزمایشی به حالت اول", backend: "mock",
    note: "فقط در Mock API وجود دارد و نباید در بک‌اند ساخته شود. بعد از آن باید دوباره وارد شوید.",
    errors: [adminOnly],
    handler: ({ user }) => {
      requireAdmin(user);
      resetDb();
      return { status: 200, body: { message: "داده‌ها به حالت اول برگشتند" } };
    },
  },
];

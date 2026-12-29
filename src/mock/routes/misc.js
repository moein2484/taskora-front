import { contains, paginate } from "../access.js";
import { Comment, Project, Tag, Task, TaskTag, User, resetDb } from "../db.js";
import { AppError } from "../errors.js";
import { commentItem, projectItem, publicTag, publicUser, taskItem, taskStats } from "../serializers.js";
import { commentSchema, createTagSchema, tagQuery, updateTagSchema, userQuery } from "../validators.js";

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
const loadOwnComment = (id, user) => {
  const comment = Comment.findByPk(id);
  if (!comment) throw new AppError("کامنت پیدا نشد", 404);
  if (comment.user_id !== user.id) throw new AppError("فقط نویسنده می‌تواند کامنت را تغییر دهد", 403);
  return comment;
};
const assertTagNameFree = (name, exceptId) => {
  const existing = Tag.findOne({ where: { name }, paranoid: false });
  if (existing && existing.id !== exceptId) throw new AppError("این برچسب قبلاً ثبت شده است", 409);
};
// Projects the person created or has a task in
const projectsOf = (id) => {
  const ids = new Set(Task.findAll({ where: { assignee_id: id } }).map((task) => task.project_id));
  return Project.findAll({ where: (project) => project.user_id === id || ids.has(project.id) });
};
const userItem = (user) => ({
  ...publicUser(user),
  projects_count: projectsOf(user.id).length,
  stats: taskStats(Task.findAll({ where: { assignee_id: user.id } })),
});
const tagItem = (tag) => ({
  ...publicTag(tag),
  tasks_count: TaskTag.findAll({ where: { tag_id: tag.id } }).filter(({ task_id }) => Task.findByPk(task_id)).length,
});

export const commentRoutes = [
  {
    method: "PATCH", path: "/comment/:id", summary: "ویرایش کامنت (فقط نویسنده)", backend: "todo",
    bodySchema: commentSchema,
    errors: [[400, "متن خالی"], [403, "نویسنده نیستید"], [404, "کامنت پیدا نشد"]],
    sample: { params: { id: 1 }, body: { content: "متن ویرایش‌شده" }, asAuthor: true },
    handler: ({ user, params, body }) => {
      const comment = loadOwnComment(params.id, user);
      Comment.update(comment, { content: body.content });
      return { status: 200, body: { message: "کامنت ویرایش شد", comment: commentItem(comment) } };
    },
  },
  {
    method: "DELETE", path: "/comment/:id", summary: "حذف کامنت (فقط نویسنده)", backend: "todo",
    errors: [[403, "نویسنده نیستید"], [404, "کامنت پیدا نشد"]],
    sample: { params: { id: 1 }, asAuthor: true },
    handler: ({ user, params }) => {
      const comment = loadOwnComment(params.id, user);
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
    method: "PATCH", path: "/tag/:id", summary: "ویرایش تگ", backend: "todo",
    bodySchema: updateTagSchema,
    errors: [[400, "ورودی نامعتبر"], [404, "تگ پیدا نشد"], [409, "نام تکراری"]],
    sample: { params: { id: 3 }, body: { color: "#DC2626" } },
    handler: ({ params, body }) => {
      const tag = loadTag(params.id);
      if (body.name) assertTagNameFree(body.name, tag.id);
      Tag.update(tag, body);
      return { status: 200, body: { message: "تگ ویرایش شد", tag: tagItem(tag) } };
    },
  },
  {
    method: "DELETE", path: "/tag/:id", summary: "حذف تگ از سیستم و همه‌ی تسک‌ها", backend: "todo",
    errors: [[404, "تگ پیدا نشد"]],
    sample: { params: { id: 3 } },
    handler: ({ params }) => {
      const tag = loadTag(params.id);
      TaskTag.destroy({ where: { tag_id: tag.id } });
      return { status: 200, body: { message: "تگ حذف شد", result: Tag.destroy({ where: { id: tag.id } }) } };
    },
  },
];

export const userRoutes = [
  {
    method: "GET", path: "/user", summary: "اعضای تیم با تعداد پروژه و آمار تسک", backend: "todo",
    querySchema: userQuery,
    query: [["search", "جست‌وجو در نام و ایمیل"], ["sort", "createdAt | first_name | open_tasks"], ["order", "asc | desc"], ["page", "پیش‌فرض 1"], ["limit", "پیش‌فرض 10، حداکثر 100"]],
    errors: [[400, "پارامتر نامعتبر"]],
    sample: { query: { search: "taskora", limit: 2 } },
    handler: ({ query }) => {
      const direction = query.order === "asc" ? 1 : -1;
      const open = (user) => user.stats.todo + user.stats.in_progress;
      const items = User.findAll({
        where: (user) =>
          contains(`${user.first_name} ${user.last_name}`, query.search) || contains(user.email, query.search),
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
    method: "GET", path: "/user/:id", summary: "جزئیات یک عضو با پروژه‌ها و تسک‌هایش", backend: "todo",
    errors: [[404, "کاربر پیدا نشد"]],
    sample: { params: { id: 8 } },
    handler: ({ params }) => {
      const user = loadUser(params.id);
      return {
        status: 200,
        body: {
          user: {
            ...userItem(user),
            projects: projectsOf(user.id).map(projectItem),
            tasks: Task.findAll({ where: { assignee_id: user.id } }).map(taskItem),
          },
        },
      };
    },
  },
];

export const mockRoutes = [
  {
    method: "POST", path: "/mock/reset", summary: "برگرداندن داده‌های آزمایشی به حالت اول", backend: "mock",
    note: "فقط در Mock API وجود دارد و نباید در بک‌اند ساخته شود. بعد از آن باید دوباره وارد شوید.",
    errors: [[401, "وارد نشده"]],
    handler: () => {
      resetDb();
      return { status: 200, body: { message: "داده‌ها به حالت اول برگشتند" } };
    },
  },
];

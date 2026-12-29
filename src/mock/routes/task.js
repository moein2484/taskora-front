import { accessibleProjects, checkAssignee, contains, isAdmin, loadProject, loadTask, logActivity, paginate } from "../access.js";
import { Comment, Tag, Task, TaskTag } from "../db.js";
import { AppError, fieldError } from "../errors.js";
import { commentItem, isOverdue, taskDetail, taskItem, taskTags, userBrief } from "../serializers.js";
import { assignSchema, commentSchema, createTaskSchema, taskQuery, taskStatusSchema, taskTagSchema, updateTaskSchema } from "../validators.js";

const RANK = { priority: { low: 1, medium: 2, high: 3 }, status: { todo: 1, in_progress: 2, done: 3 } };

const compare = ({ sort, order }) => (a, b) => {
  const direction = order === "asc" ? 1 : -1;
  const [x, y] = [a[sort], b[sort]];
  if (x === y) return b.id - a.id;
  if (x == null) return 1; // no due date: always last
  if (y == null) return -1;
  return direction * (RANK[sort] ? RANK[sort][x] - RANK[sort][y] : x.localeCompare(y, "fa"));
};

const setStatus = (user, task, status) => {
  if (!status || status === task.status) return;
  const from = task.status;
  Task.update(task, { status });
  logActivity(user, task.project_id, "task.status_changed", { task_id: task.id, from, to: status });
};

const setAssignee = (user, project, task, assignee_id) => {
  if (assignee_id === undefined || assignee_id === task.assignee_id) return;
  checkAssignee(project, assignee_id);
  Task.update(task, { assignee_id });
  const person = assignee_id && userBrief(assignee_id);
  logActivity(user, project.id, person ? "task.assigned" : "task.unassigned", {
    task_id: task.id,
    ...(person && { name: `${person.first_name} ${person.last_name}` }),
  });
};

const notFound = [404, "تسک پیدا نشد"];
const forbidden = [403, "بدون دسترسی به پروژه"];

export default [
  {
    method: "GET", path: "/task", summary: "فهرست تسک‌ها با فیلتر ترکیبی، مرتب‌سازی و صفحه‌بندی", backend: "todo",
    querySchema: taskQuery,
    query: [
      ["search", "جست‌وجو در عنوان و توضیحات"], ["status", "todo | in_progress | done"], ["priority", "low | medium | high"],
      ["project_id", "شناسه‌ی پروژه"], ["assignee_id", "شناسه‌ی کاربر، me یا none"], ["tag_ids", "شناسه‌ها با کاما؛ تسک باید همه را داشته باشد"],
      ["overdue", "true | false"], ["due_from", "YYYY-MM-DD"], ["due_to", "YYYY-MM-DD"],
      ["sort", "createdAt | due_date | priority | title | status"], ["order", "asc | desc"], ["page", "پیش‌فرض 1"], ["limit", "پیش‌فرض 10، حداکثر 100"],
    ],
    errors: [[400, "پارامتر نامعتبر"]],
    sample: { query: { status: "in_progress", priority: "high", tag_ids: "1", sort: "due_date", order: "asc", limit: 2 } },
    handler: ({ user, query }) => {
      const projectIds = new Set(accessibleProjects(user).map((project) => project.id));
      const tagIds = query.tag_ids?.split(",").map(Number) ?? [];
      const assignee = query.assignee_id === "me" ? user.id : query.assignee_id === "none" ? null : Number(query.assignee_id);
      const rows = Task.findAll({
        where: (task) =>
          projectIds.has(task.project_id) &&
          (!query.project_id || task.project_id === query.project_id) &&
          (!query.status || task.status === query.status) &&
          (!query.priority || task.priority === query.priority) &&
          (!query.assignee_id || task.assignee_id === assignee) &&
          (!query.overdue || isOverdue(task) === (query.overdue === "true")) &&
          (!query.due_from || (task.due_date && task.due_date >= query.due_from)) &&
          (!query.due_to || (task.due_date && task.due_date <= query.due_to)) &&
          (contains(task.title, query.search) || contains(task.description, query.search)) &&
          (!tagIds.length || tagIds.every((id) => taskTags(task.id).some((tag) => tag.id === id))),
      }).sort(compare(query));
      const page = paginate(rows, query);
      return { status: 200, body: { tasks: page.rows.map(taskItem), pagination: page.pagination } };
    },
  },
  {
    method: "GET", path: "/task/project/:projectId", summary: "همه‌ی تسک‌های یک پروژه", backend: "partial",
    note: "بک‌اند فعلی تسک خام برمی‌گرداند؛ project، assignee، tags و comments_count را با include اضافه کنید.",
    errors: [forbidden, [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ user, params }) => {
      const project = loadProject(params.projectId, user);
      const tasks = Task.findAll({ where: { project_id: project.id } }).map(taskItem);
      return { status: 200, body: { message: "تسک‌ها با موفقیت دریافت شدند", tasks } };
    },
  },
  {
    method: "POST", path: "/task", summary: "ساخت تسک در پروژه", backend: "partial",
    note: "بک‌اند فعلی assignee_id ارسالی را نادیده می‌گیرد و سازنده را مسئول می‌کند.",
    bodySchema: createTaskSchema,
    errors: [[400, "ورودی نامعتبر یا مسئول غیرعضو"], forbidden, [404, "پروژه پیدا نشد"]],
    sample: { body: { title: "تست بار صفحه‌ی امتیاز", project_id: 6, priority: "high", due_date: "2027-02-10", assignee_id: 2 } },
    handler: ({ user, body }) => {
      const project = loadProject(body.project_id, user);
      checkAssignee(project, body.assignee_id);
      const task = Task.create({
        title: body.title, description: body.description ?? null, status: body.status ?? "todo",
        priority: body.priority ?? "medium", due_date: body.due_date || null,
        project_id: project.id, assignee_id: body.assignee_id ?? null,
      });
      logActivity(user, project.id, "task.created", { task_id: task.id });
      return { status: 201, body: { message: "تسک شما با موفقیت ساخته شد", task: taskItem(task) } };
    },
  },
  {
    method: "GET", path: "/task/:id", summary: "جزئیات تسک: پروژه و مالک، مسئول، تگ‌ها، کامنت‌ها و نویسنده‌ها", backend: "todo",
    errors: [forbidden, notFound],
    sample: { params: { id: 11 } },
    handler: ({ user, params }) => ({ status: 200, body: { task: taskDetail(loadTask(params.id, user).task) } }),
  },
  {
    method: "PATCH", path: "/task/:id", summary: "ویرایش تسک", backend: "partial",
    note: "بک‌اند فعلی فقط به مسئول تسک اجازه می‌دهد، assignee_id را تغییر نمی‌دهد و برای تسک ناموجود 409 می‌دهد.",
    bodySchema: updateTaskSchema,
    errors: [[400, "ورودی نامعتبر یا مسئول غیرعضو"], forbidden, notFound],
    sample: { params: { id: 11 }, body: { priority: "medium", due_date: "2027-01-20" } },
    handler: ({ user, params, body }) => {
      const { task, project } = loadTask(params.id, user);
      const { status, assignee_id, ...fields } = body;
      setAssignee(user, project, task, assignee_id); // validates first, so a rejected request changes nothing
      setStatus(user, task, status);
      if (Object.keys(fields).length) {
        if (fields.due_date === "") fields.due_date = null;
        Task.update(task, fields);
        logActivity(user, project.id, "task.updated", { task_id: task.id });
      }
      return { status: 200, body: { message: "تسک با موفقیت ویرایش شد", task: taskItem(task) } };
    },
  },
  {
    method: "DELETE", path: "/task/:id", summary: "حذف نرم تسک (مسئول تسک، مالک پروژه یا مدیر)", backend: "partial",
    note: "بک‌اند فعلی فقط به مسئول تسک اجازه می‌دهد و برای تسک ناموجود 409 می‌دهد.",
    errors: [[403, "اجازه‌ی حذف ندارید"], notFound],
    sample: { params: { id: 11 } },
    handler: ({ user, params }) => {
      const { task, project } = loadTask(params.id, user);
      if (!isAdmin(user) && project.user_id !== user.id && task.assignee_id !== user.id) {
        throw new AppError("فقط مسئول تسک یا مالک پروژه می‌تواند آن را حذف کند", 403);
      }
      Comment.destroy({ where: { task_id: task.id } });
      const result = Task.destroy({ where: { id: task.id } });
      logActivity(user, project.id, "task.deleted", { task_id: task.id });
      return { status: 200, body: { message: "تسک با موفقیت حذف شد", result } };
    },
  },
  {
    method: "PATCH", path: "/task/:id/status", summary: "تغییر وضعیت (جابه‌جایی کارت در Kanban)", backend: "todo",
    bodySchema: taskStatusSchema,
    errors: [[400, "وضعیت نامعتبر"], forbidden, notFound],
    sample: { params: { id: 11 }, body: { status: "done" } },
    handler: ({ user, params, body }) => {
      const { task } = loadTask(params.id, user);
      setStatus(user, task, body.status);
      return { status: 200, body: { message: "وضعیت تسک تغییر کرد", task: taskItem(task) } };
    },
  },
  {
    method: "PATCH", path: "/task/:id/assign", summary: "تخصیص تسک به عضو پروژه؛ null مسئول را حذف می‌کند", backend: "todo",
    bodySchema: assignSchema,
    errors: [[400, "کاربر عضو پروژه نیست"], forbidden, notFound],
    sample: { params: { id: 11 }, body: { assignee_id: 8 } },
    handler: ({ user, params, body }) => {
      const { task, project } = loadTask(params.id, user);
      setAssignee(user, project, task, body.assignee_id);
      return { status: 200, body: { message: "مسئول تسک تغییر کرد", task: taskItem(task) } };
    },
  },
  {
    method: "POST", path: "/task/:id/tags", summary: "افزودن تگ به تسک", backend: "todo",
    bodySchema: taskTagSchema,
    errors: [[400, "تگ وجود ندارد"], forbidden, notFound, [409, "تگ از قبل روی تسک هست"]],
    sample: { params: { id: 11 }, body: { tag_id: 8 } },
    handler: ({ user, params, body }) => {
      const { task, project } = loadTask(params.id, user);
      const tag = Tag.findByPk(body.tag_id);
      if (!tag) throw fieldError("tag_id", "این تگ وجود ندارد");
      const link = { task_id: task.id, tag_id: tag.id };
      if (TaskTag.findOne({ where: link })) throw new AppError("این تگ از قبل به تسک اضافه شده است", 409);
      TaskTag.create(link);
      logActivity(user, project.id, "task.tag_added", { task_id: task.id, name: tag.name });
      return { status: 201, body: { message: "تگ اضافه شد", tags: taskTags(task.id) } };
    },
  },
  {
    method: "DELETE", path: "/task/:id/tags/:tagId", summary: "حذف تگ از تسک", backend: "todo",
    errors: [forbidden, [404, "تسک یا تگ پیدا نشد"]],
    sample: { params: { id: 11, tagId: 1 } },
    handler: ({ user, params }) => {
      const { task, project } = loadTask(params.id, user);
      const tag_id = Number(params.tagId);
      if (!TaskTag.destroy({ where: { task_id: task.id, tag_id } })) throw new AppError("این تگ روی تسک نیست", 404);
      logActivity(user, project.id, "task.tag_removed", { task_id: task.id, name: Tag.findByPk(tag_id)?.name });
      return { status: 200, body: { message: "تگ حذف شد", tags: taskTags(task.id) } };
    },
  },
  {
    method: "GET", path: "/task/:id/comments", summary: "کامنت‌های تسک با اطلاعات نویسنده", backend: "todo",
    errors: [forbidden, notFound],
    sample: { params: { id: 11 } },
    handler: ({ user, params }) => {
      const { task } = loadTask(params.id, user);
      return { status: 200, body: { comments: Comment.findAll({ where: { task_id: task.id } }).map(commentItem) } };
    },
  },
  {
    method: "POST", path: "/task/:id/comments", summary: "ثبت کامنت روی تسک", backend: "todo",
    note: "نویسنده همیشه کاربر واردشده است و از body خوانده نمی‌شود.",
    bodySchema: commentSchema,
    errors: [[400, "متن خالی"], forbidden, notFound],
    sample: { params: { id: 11 }, body: { content: "تست شد و آماده‌ی انتشار است." } },
    handler: ({ user, params, body }) => {
      const { task, project } = loadTask(params.id, user);
      const comment = Comment.create({ content: body.content, task_id: task.id, user_id: user.id });
      logActivity(user, project.id, "comment.created", { task_id: task.id });
      return { status: 201, body: { message: "کامنت ثبت شد", comment: commentItem(comment) } };
    },
  },
];

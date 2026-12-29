import { contains, findOwnProject, findProject, logActivity, paginate } from "../access.js";
import { Comment, Project, Task } from "../db.js";
import { projectDetail, projectItem } from "../serializers.js";
import { createProjectSchema, projectQuery, updateProjectSchema } from "../validators.js";

export default [
  {
    method: "GET", path: "/project", summary: "همه‌ی پروژه‌های تیم، با سازنده و آمار", backend: "partial",
    note: "بک‌اند فعلی فقط پروژه‌های خود کاربر را بدون owner، stats، فیلتر و صفحه‌بندی برمی‌گرداند.",
    querySchema: projectQuery,
    query: [["search", "جست‌وجو در عنوان و توضیحات"], ["sort", "createdAt | title | progress"], ["order", "asc | desc"], ["page", "پیش‌فرض 1"], ["limit", "پیش‌فرض 10، حداکثر 100"]],
    errors: [[400, "پارامتر نامعتبر"]],
    sample: { query: { limit: 2 } },
    handler: ({ query }) => {
      const value = (project) => (query.sort === "progress" ? project.stats.progress : project[query.sort]);
      const direction = query.order === "asc" ? 1 : -1;
      const items = Project.findAll()
        .filter((project) => contains(project.title, query.search) || contains(project.description, query.search))
        .map(projectItem)
        .sort((a, b) => {
          const [x, y] = [value(a), value(b)];
          return direction * (typeof x === "number" ? x - y : x.localeCompare(y, "fa")) || b.id - a.id;
        });
      const { rows, pagination } = paginate(items, query);
      return { status: 200, body: { projectList: rows, pagination } };
    },
  },
  {
    method: "POST", path: "/project", summary: "ساخت پروژه؛ فقط سازنده می‌تواند بعداً آن را تغییر دهد", backend: "ready",
    bodySchema: createProjectSchema,
    errors: [[400, "ورودی نامعتبر"]],
    sample: { body: { title: "پروژه‌ی نمونه", description: "توضیح کوتاه" } },
    handler: ({ user, body }) => {
      const project = Project.create({ title: body.title, description: body.description ?? null, user_id: user.id });
      logActivity(user, project.id, "project.created");
      return { status: 201, body: { message: "پروژه با موفقیت ساخته شد", project: projectItem(project) } };
    },
  },
  {
    method: "GET", path: "/project/:projectId", summary: "جزئیات پروژه: سازنده، افراد درگیر، تسک‌ها، آمار و فعالیت‌های اخیر", backend: "todo",
    note: "members از روی مسئول تسک‌ها به دست می‌آید و جدول جداگانه نمی‌خواهد.",
    errors: [[404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ params }) => ({ status: 200, body: { project: projectDetail(findProject(params.projectId)) } }),
  },
  {
    method: "PATCH", path: "/project/:projectId", summary: "ویرایش پروژه (سازنده)", backend: "ready",
    bodySchema: updateProjectSchema,
    errors: [[400, "ورودی نامعتبر"], [403, "سازنده نیستید"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 }, body: { title: "باشگاه مشتریان وفادار" } },
    handler: ({ user, params, body }) => {
      const project = findOwnProject(params.projectId, user);
      Project.update(project, body);
      logActivity(user, project.id, "project.updated");
      return { status: 200, body: { message: "پروژه با موفقیت ویرایش شد", project: projectItem(project) } };
    },
  },
  {
    method: "DELETE", path: "/project/:projectId", summary: "حذف نرم پروژه (سازنده) همراه با تسک‌ها و کامنت‌ها", backend: "partial",
    note: "با paranoid، ON DELETE CASCADE اجرا نمی‌شود؛ در بک‌اند باید تسک‌ها را هم داخل یک transaction حذف کنید.",
    errors: [[403, "سازنده نیستید"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ user, params }) => {
      const project = findOwnProject(params.projectId, user);
      const taskIds = new Set(Task.findAll({ where: { project_id: project.id } }).map((task) => task.id));
      Comment.destroy({ where: (comment) => taskIds.has(comment.task_id) });
      Task.destroy({ where: { project_id: project.id } });
      return { status: 200, body: { message: "پروژه حذف شد", result: Project.destroy({ where: { id: project.id } }) } };
    },
  },
];

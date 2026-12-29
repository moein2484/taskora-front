import { accessibleProjects, contains, isInProject, loadProject, logActivity, paginate } from "../access.js";
import { Comment, Project, ProjectMember, Task, User } from "../db.js";
import { AppError, fieldError } from "../errors.js";
import { projectDetail, projectItem, projectMembers } from "../serializers.js";
import { createProjectSchema, memberSchema, projectQuery, updateProjectSchema } from "../validators.js";

export default [
  {
    method: "GET", path: "/project", summary: "پروژه‌های در دسترس کاربر، با مالک و آمار", backend: "partial",
    note: "بک‌اند فعلی فقط پروژه‌های خود کاربر را بدون owner، stats، فیلتر و صفحه‌بندی برمی‌گرداند.",
    querySchema: projectQuery,
    query: [["search", "جست‌وجو در عنوان و توضیحات"], ["sort", "createdAt | title | progress"], ["order", "asc | desc"], ["page", "پیش‌فرض 1"], ["limit", "پیش‌فرض 10، حداکثر 100"]],
    errors: [[400, "پارامتر نامعتبر"]],
    sample: { query: { limit: 2 } },
    handler: ({ user, query }) => {
      const value = (project) => (query.sort === "progress" ? project.stats.progress : project[query.sort]);
      const direction = query.order === "asc" ? 1 : -1;
      const items = accessibleProjects(user)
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
    method: "POST", path: "/project", summary: "ساخت پروژه؛ سازنده مالک آن می‌شود", backend: "ready",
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
    method: "GET", path: "/project/:projectId", summary: "جزئیات پروژه: مالک، اعضا، تسک‌ها، آمار و فعالیت‌های اخیر", backend: "todo",
    errors: [[403, "بدون دسترسی"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ user, params }) => ({ status: 200, body: { project: projectDetail(loadProject(params.projectId, user)) } }),
  },
  {
    method: "PATCH", path: "/project/:projectId", summary: "ویرایش پروژه (مالک یا مدیر)", backend: "ready",
    bodySchema: updateProjectSchema,
    errors: [[400, "ورودی نامعتبر"], [403, "مالک نیستید"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 }, body: { title: "باشگاه مشتریان وفادار" } },
    handler: ({ user, params, body }) => {
      const project = loadProject(params.projectId, user, { manage: true });
      Project.update(project, body);
      logActivity(user, project.id, "project.updated");
      return { status: 200, body: { message: "پروژه با موفقیت ویرایش شد", project: projectItem(project) } };
    },
  },
  {
    method: "DELETE", path: "/project/:projectId", summary: "حذف نرم پروژه همراه با تسک‌ها و کامنت‌ها", backend: "partial",
    note: "با paranoid، ON DELETE CASCADE اجرا نمی‌شود؛ در بک‌اند باید تسک‌ها را هم داخل یک transaction حذف کنید.",
    errors: [[403, "مالک نیستید"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ user, params }) => {
      const project = loadProject(params.projectId, user, { manage: true });
      const taskIds = new Set(Task.findAll({ where: { project_id: project.id } }).map((task) => task.id));
      Comment.destroy({ where: (comment) => taskIds.has(comment.task_id) });
      Task.destroy({ where: { project_id: project.id } });
      return { status: 200, body: { message: "پروژه حذف شد", result: Project.destroy({ where: { id: project.id } }) } };
    },
  },
  {
    method: "GET", path: "/project/:projectId/members", summary: "اعضای پروژه با آمار تسک هر نفر", backend: "todo",
    errors: [[403, "بدون دسترسی"], [404, "پروژه پیدا نشد"]],
    sample: { params: { projectId: 6 } },
    handler: ({ user, params }) => ({ status: 200, body: { members: projectMembers(loadProject(params.projectId, user)) } }),
  },
  {
    method: "POST", path: "/project/:projectId/members", summary: "افزودن عضو به پروژه", backend: "todo",
    bodySchema: memberSchema,
    errors: [[400, "کاربر وجود ندارد"], [403, "مالک نیستید"], [404, "پروژه پیدا نشد"], [409, "از قبل عضو است"]],
    sample: { params: { projectId: 6 }, body: { user_id: 8 } },
    handler: ({ user, params, body }) => {
      const project = loadProject(params.projectId, user, { manage: true });
      const member = User.findByPk(body.user_id);
      if (!member) throw fieldError("user_id", "این کاربر وجود ندارد");
      if (isInProject(project, member.id)) throw new AppError("این کاربر از قبل در پروژه است", 409);
      ProjectMember.create({ project_id: project.id, user_id: member.id, createdAt: new Date().toISOString() });
      logActivity(user, project.id, "member.added", { name: `${member.first_name} ${member.last_name}` });
      return { status: 201, body: { message: "عضو اضافه شد", members: projectMembers(project) } };
    },
  },
  {
    method: "DELETE", path: "/project/:projectId/members/:userId", summary: "حذف عضو؛ تسک‌هایش بدون مسئول می‌شوند", backend: "todo",
    errors: [[403, "مالک نیستید"], [404, "پروژه یا عضو پیدا نشد"]],
    sample: { params: { projectId: 6, userId: 5 } },
    handler: ({ user, params }) => {
      const project = loadProject(params.projectId, user, { manage: true });
      const user_id = Number(params.userId);
      const result = ProjectMember.destroy({ where: { project_id: project.id, user_id } });
      if (!result) throw new AppError("این کاربر عضو پروژه نیست", 404);
      Task.findAll({ where: { project_id: project.id, assignee_id: user_id } })
        .forEach((task) => Task.update(task, { assignee_id: null }));
      const member = User.findByPk(user_id, { paranoid: false });
      logActivity(user, project.id, "member.removed", { name: `${member.first_name} ${member.last_name}` });
      return { status: 200, body: { message: "عضو از پروژه حذف شد", result } };
    },
  },
];

import * as yup from "yup";

// Body schemas mirror the backend's validators/ folder
const idField = (label) =>
  yup.number().typeError(`${label} باید عدد باشد`).integer(`${label} معتبر نیست`).positive(`${label} معتبر نیست`);

const updateObject = (fields) =>
  yup.object(fields).test(
    "not-empty",
    "حداقل یک فیلد برای ویرایش ارسال کنید",
    (value) => Object.keys(value ?? {}).length > 0
  );

const isRealDate = (value) => {
  if (value == null || value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const STATUSES = ["todo", "in_progress", "done"];
const PRIORITIES = ["low", "medium", "high"];

const firstName = yup.string().trim().max(50, "نام حداکثر ۵۰ کاراکتر است");
const lastName = yup.string().trim().max(50, "نام خانوادگی حداکثر ۵۰ کاراکتر است");
const email = yup.string().trim().lowercase().email("ایمیل معتبر نیست").max(255, "ایمیل حداکثر ۲۵۵ کاراکتر است");
const password = yup.string().min(8, "رمز عبور حداقل ۸ کاراکتر است").max(72, "رمز عبور حداکثر ۷۲ کاراکتر است");
const role = yup.string().oneOf(["admin", "member"], "نقش معتبر نیست");
const title = yup.string().trim().min(3, "عنوان حداقل ۳ کاراکتر است").max(150, "عنوان حداکثر ۱۵۰ کاراکتر است");
const description = yup.string().trim().nullable();
const status = yup.string().oneOf(STATUSES, "وضعیت معتبر نیست");
const assignee = idField("شناسه‌ی مسئول").nullable();
const tagName = yup.string().trim().min(2, "نام حداقل ۲ کاراکتر است").max(50, "نام حداکثر ۵۰ کاراکتر است");
const tagColor = yup.string().matches(/^#[0-9A-Fa-f]{6}$/, "رنگ باید Hex باشد، مثل #6366F1");

const registerFields = {
  first_name: firstName.required("نام الزامی است"),
  last_name: lastName.required("نام خانوادگی الزامی است"),
  email: email.required("ایمیل الزامی است"),
  password: password.required("رمز عبور الزامی است"),
};
const taskFields = {
  description,
  status,
  priority: yup.string().oneOf(PRIORITIES, "اولویت معتبر نیست"),
  due_date: yup.string().nullable().test("date", "تاریخ باید معتبر و به شکل YYYY-MM-DD باشد", isRealDate),
  assignee_id: assignee,
};

export const registerSchema = yup.object(registerFields);
export const loginSchema = yup.object({
  email: email.required("ایمیل الزامی است"),
  password: yup.string().required("رمز عبور الزامی است"),
});
export const profileSchema = updateObject({
  first_name: firstName.min(1, "نام الزامی است"),
  last_name: lastName.min(1, "نام خانوادگی الزامی است"),
  email: email.min(1, "ایمیل الزامی است"),
});
export const passwordSchema = yup.object({
  current_password: yup.string().required("رمز فعلی الزامی است"),
  new_password: password.required("رمز جدید الزامی است"),
});
export const createUserSchema = yup.object({ ...registerFields, role });
export const updateUserSchema = updateObject({
  first_name: firstName.min(1, "نام الزامی است"),
  last_name: lastName.min(1, "نام خانوادگی الزامی است"),
  email: email.min(1, "ایمیل الزامی است"),
  role,
});
export const createProjectSchema = yup.object({ title: title.required("عنوان الزامی است"), description });
export const updateProjectSchema = updateObject({ title, description });
export const memberSchema = yup.object({ user_id: idField("شناسه‌ی کاربر").required("کاربر را انتخاب کنید") });
export const createTaskSchema = yup.object({
  title: title.required("عنوان الزامی است"),
  project_id: idField("شناسه‌ی پروژه").required("پروژه را انتخاب کنید"),
  ...taskFields,
});
export const updateTaskSchema = updateObject({ title, ...taskFields });
export const taskStatusSchema = yup.object({ status: status.required("وضعیت الزامی است") });
export const assignSchema = yup.object({
  assignee_id: assignee.test("sent", "شناسه‌ی مسئول الزامی است (برای حذف مسئول null بفرستید)", (v) => v !== undefined),
});
export const taskTagSchema = yup.object({ tag_id: idField("شناسه‌ی تگ").required("تگ را انتخاب کنید") });
export const commentSchema = yup.object({ content: yup.string().trim().required("متن کامنت الزامی است") });
export const createTagSchema = yup.object({ name: tagName.required("نام الزامی است"), color: tagColor });
export const updateTagSchema = updateObject({ name: tagName, color: tagColor });

// Query schemas. Empty strings count as "not sent".
const blank = (value, original) => (original === "" ? undefined : value);
const paging = (sorts, defaultSort, defaultOrder = "desc") => ({
  search: yup.string().trim(),
  sort: yup.string().transform(blank).oneOf(sorts, "ستون مرتب‌سازی معتبر نیست").default(defaultSort),
  order: yup.string().transform(blank).oneOf(["asc", "desc"], "جهت مرتب‌سازی معتبر نیست").default(defaultOrder),
  page: yup.number().transform(blank).typeError("شماره‌ی صفحه باید عدد باشد").integer("شماره‌ی صفحه معتبر نیست").min(1, "شماره‌ی صفحه معتبر نیست").default(1),
  limit: yup.number().transform(blank).typeError("تعداد در صفحه باید عدد باشد").integer("تعداد در صفحه معتبر نیست").min(1, "حداقل ۱ مورد").max(100, "حداکثر ۱۰۰ مورد در هر صفحه").default(10),
});
const queryId = (label) => idField(label).transform(blank);

export const projectQuery = yup.object(paging(["createdAt", "title", "progress"], "createdAt"));
export const userQuery = yup.object({ ...paging(["createdAt", "first_name", "open_tasks"], "createdAt", "asc"), role: role.transform(blank) });
export const tagQuery = yup.object({ search: yup.string().trim() });
export const taskQuery = yup.object({
  ...paging(["createdAt", "due_date", "priority", "title", "status"], "createdAt"),
  status: status.transform(blank),
  priority: yup.string().transform(blank).oneOf(PRIORITIES, "اولویت معتبر نیست"),
  project_id: queryId("شناسه‌ی پروژه"),
  assignee_id: yup.string().transform(blank).matches(/^(me|none|[1-9]\d*)$/, "شناسه‌ی مسئول معتبر نیست"),
  tag_ids: yup.string().transform(blank).matches(/^[1-9]\d*(,[1-9]\d*)*$/, "تگ‌ها باید با کاما جدا شوند"),
  overdue: yup.string().transform(blank).oneOf(["true", "false"], "مقدار overdue معتبر نیست"),
  due_from: yup.string().transform(blank).test("date", "تاریخ شروع معتبر نیست", isRealDate),
  due_to: yup.string().transform(blank).test("date", "تاریخ پایان معتبر نیست", isRealDate),
});
export const dashboardQuery = yup.object({
  project_id: queryId("شناسه‌ی پروژه"),
  days: yup.number().transform(blank).typeError("بازه معتبر نیست").oneOf([7, 14, 30], "بازه باید ۷، ۱۴ یا ۳۰ روز باشد").default(14),
});

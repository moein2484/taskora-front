import { randomBytes } from "node:crypto";
import { Session, Task, User } from "../db.js";
import { AppError } from "../errors.js";
import { hashPassword, verifyPassword } from "../password.js";
import { publicUser, taskStats } from "../serializers.js";
import { loginSchema, passwordSchema, profileSchema, registerSchema } from "../validators.js";

const ACCESS_SECONDS = 15 * 60;
const REFRESH_SECONDS = 7 * 24 * 60 * 60;

const issue = (user_id, type, seconds) => {
  const token = randomBytes(24).toString("hex");
  Session.create({ token, type, user_id, expires_at: Date.now() + seconds * 1000 });
  return token;
};

const startSession = (userId) => {
  Session.destroy({ where: (session) => session.expires_at < Date.now() });
  const accessToken = issue(userId, "access", ACCESS_SECONDS);
  const refreshToken = issue(userId, "refresh", REFRESH_SECONDS);
  return {
    tokens: { accessToken, refreshToken },
    cookies: [
      { name: "accessToken", value: accessToken, maxAge: ACCESS_SECONDS },
      { name: "refreshToken", value: refreshToken, maxAge: REFRESH_SECONDS },
    ],
  };
};

export const assertEmailFree = (email, exceptId) => {
  // paranoid: false, because the unique index also covers soft-deleted rows
  const existing = User.findOne({ where: { email }, paranoid: false });
  if (existing && existing.id !== exceptId) throw new AppError("این ایمیل از قبل ثبت شده است", 409);
};

const meResponse = (user) => ({
  user: { ...publicUser(user), stats: taskStats(Task.findAll({ where: { assignee_id: user.id } })) },
});

export default [
  {
    method: "POST", path: "/auth/register", summary: "ثبت‌نام و ورود خودکار", auth: false, backend: "ready",
    bodySchema: registerSchema,
    errors: [[400, "ورودی نامعتبر"], [409, "ایمیل تکراری"]],
    sample: { body: { first_name: "لیلا", last_name: "نادری", email: "leila@example.com", password: "Leila@12345" } },
    handler: ({ body }) => {
      assertEmailFree(body.email);
      const user = User.create({ ...body, password: hashPassword(body.password), role: "member" });
      const { tokens, cookies } = startSession(user.id);
      return { status: 201, cookies, body: { message: "با موفقیت ثبت نام کردید", user: publicUser(user), ...tokens } };
    },
  },
  {
    method: "POST", path: "/auth/login", summary: "ورود با ایمیل و رمز عبور", auth: false, backend: "partial",
    note: "بک‌اند فعلی user را برنمی‌گرداند و برای رمز اشتباه 402 می‌دهد؛ کد درست 401 است.",
    bodySchema: loginSchema,
    errors: [[400, "ورودی نامعتبر"], [401, "ایمیل یا رمز اشتباه"]],
    sample: { body: { email: "admin@taskora.dev", password: "Taskora@123" } },
    handler: ({ body }) => {
      const user = User.findOne({ where: { email: body.email } });
      // One message for both cases, so the response does not reveal which emails exist
      if (!user || !verifyPassword(body.password, user.password)) {
        throw new AppError("ایمیل یا رمز عبور اشتباه است", 401);
      }
      const { tokens, cookies } = startSession(user.id);
      return { status: 200, cookies, body: { message: "ورود با موفقیت بود", user: publicUser(user), ...tokens } };
    },
  },
  {
    method: "POST", path: "/auth/refresh", summary: "گرفتن توکن دسترسی جدید با کوکی refreshToken", auth: false, backend: "todo",
    errors: [[401, "توکن نامعتبر یا منقضی"]],
    sample: { cookie: "refreshToken" },
    handler: ({ cookies: sent }) => {
      const session = Session.findOne({
        where: (row) => row.token === sent.refreshToken && row.type === "refresh" && row.expires_at > Date.now(),
      });
      if (!session || !User.findByPk(session.user_id)) throw new AppError("نشست شما منقضی شده است", 401);
      const accessToken = issue(session.user_id, "access", ACCESS_SECONDS);
      return {
        status: 200,
        cookies: [{ name: "accessToken", value: accessToken, maxAge: ACCESS_SECONDS }],
        body: { message: "نشست تمدید شد", accessToken },
      };
    },
  },
  {
    method: "POST", path: "/auth/logout", summary: "خروج و پاک شدن کوکی‌ها", backend: "ready",
    errors: [[401, "وارد نشده"]],
    handler: ({ cookies: sent }) => {
      Session.destroy({ where: (row) => row.token === sent.accessToken || row.token === sent.refreshToken });
      return {
        status: 200,
        cookies: [{ name: "accessToken", value: "", maxAge: 0 }, { name: "refreshToken", value: "", maxAge: 0 }],
        body: { message: "با موفقیت از حساب کاربری خارج شدید" },
      };
    },
  },
  {
    method: "GET", path: "/auth/me", summary: "کاربر واردشده همراه با آمار تسک‌هایش", backend: "partial",
    note: "بک‌اند فعلی role و stats را برنمی‌گرداند.",
    errors: [[401, "وارد نشده"]],
    handler: ({ user }) => ({ status: 200, body: meResponse(user) }),
  },
  {
    method: "PATCH", path: "/auth/me", summary: "ویرایش پروفایل", backend: "todo",
    bodySchema: profileSchema,
    errors: [[400, "ورودی نامعتبر"], [409, "ایمیل تکراری"]],
    sample: { body: { first_name: "نیلوفر" } },
    handler: ({ user, body }) => {
      if (body.email) assertEmailFree(body.email, user.id);
      User.update(user, body);
      return { status: 200, body: { message: "پروفایل ویرایش شد", ...meResponse(user) } };
    },
  },
  {
    method: "PATCH", path: "/auth/password", summary: "تغییر رمز عبور", backend: "todo",
    bodySchema: passwordSchema,
    errors: [[400, "رمز فعلی اشتباه یا رمز جدید نامعتبر"]],
    sample: { body: { current_password: "Taskora@123", new_password: "Taskora@456" } },
    handler: ({ user, body, cookies: sent }) => {
      if (!verifyPassword(body.current_password, user.password)) {
        throw new AppError("Validation failed", 400, [{ field: "current_password", message: "رمز فعلی اشتباه است" }]);
      }
      User.update(user, { password: hashPassword(body.new_password) });
      // Other devices are signed out
      Session.destroy({
        where: (row) => row.user_id === user.id && row.token !== sent.accessToken && row.token !== sent.refreshToken,
      });
      return { status: 200, body: { message: "رمز عبور تغییر کرد" } };
    },
  },
];

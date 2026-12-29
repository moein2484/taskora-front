import { hashPassword } from "./password.js";

const DAY = 86_400_000;

const USERS = [
  ["نیلوفر", "شریفی", "admin@taskora.dev", "admin"],
  ["آرش", "کاویانی", "arash@taskora.dev", "member"],
  ["مهسا", "توکلی", "mahsa@taskora.dev", "member"],
  ["پویا", "رستگار", "pouya@taskora.dev", "member"],
  ["الهام", "صادقیان", "elham@taskora.dev", "member"],
  ["سینا", "فرهمند", "sina@taskora.dev", "member"],
  ["ترانه", "بهرامی", "taraneh@taskora.dev", "member"],
  ["کیان", "مرادی", "kian@taskora.dev", "member"],
];

const TAGS = [
  ["بک‌اند", "#1D4ED8"], ["فرانت‌اند", "#0F766E"], ["باگ", "#B91C1C"], ["طراحی", "#A21CAF"],
  ["مستندات", "#57534E"], ["امنیت", "#C2410C"], ["دیتابیس", "#4D7C0F"], ["کارایی", "#A16207"],
];

// s: status (t/i/d) · p: priority (l/m/h) · a: assignee · due: days from today · g: tag ids
const PROJECTS = [
  {
    title: "بازطراحی فروشگاه آنلاین", owner: 2, members: [3, 4, 5, 7], age: 48,
    description: "نسخه‌ی تازه‌ی فروشگاه با تمرکز بر سرعت صفحه‌ی محصول و ساده‌تر شدن مسیر خرید.",
    tasks: [
      ["طراحی صفحه‌ی جزئیات محصول", "d", "h", 5, -20, [4]],
      ["پیاده‌سازی سبد خرید", "d", "h", 3, -12, [2]],
      ["اتصال درگاه پرداخت آزمایشی", "i", "h", 4, -2, [1, 6]],
      ["جست‌وجوی محصول با فیلتر قیمت و دسته", "i", "m", 3, 4, [2, 8]],
      ["بهینه‌سازی تصاویر محصولات", "t", "m", 7, 9, [8]],
      ["خطای محاسبه‌ی تخفیف در سبد خرید", "t", "h", 4, -1, [3, 1]],
      ["صفحه‌ی پیگیری سفارش", "t", "m", 7, 14, [2, 4]],
      ["نوشتن راهنمای ثبت محصول برای پشتیبانی", "t", "l", null, 21, [5]],
    ],
  },
  {
    title: "اپلیکیشن رزرو کلینیک", owner: 3, members: [2, 6, 8], age: 40,
    description: "رزرو آنلاین نوبت، یادآوری پیامکی و پنل مدیریت برای پزشکان.",
    tasks: [
      ["مدل داده‌ی نوبت و پزشک", "d", "h", 2, -25, [7, 1]],
      ["تقویم انتخاب نوبت", "d", "m", 6, -9, [2]],
      ["جلوگیری از رزرو هم‌زمان یک نوبت", "i", "h", 2, 1, [1, 7]],
      ["ارسال پیامک یادآوری", "i", "m", 8, -4, [1]],
      ["پنل برنامه‌ی هفتگی پزشک", "t", "m", 6, 7, [2, 4]],
      ["گزارش نوبت‌های لغوشده", "t", "l", 8, 16, [7]],
      ["بازبینی دسترسی منشی و پزشک", "t", "h", null, 5, [6]],
    ],
  },
  {
    title: "سامانه‌ی گزارش فروش", owner: 1, members: [2, 4, 5], age: 34,
    description: "گزارش روزانه و ماهانه‌ی فروش شعب با خروجی اکسل.",
    tasks: [
      ["جمع‌آوری داده‌ی فروش شعب", "d", "h", 4, -15, [1, 7]],
      ["نمودار مقایسه‌ی ماهانه", "d", "m", 5, -6, [2]],
      ["خروجی اکسل از گزارش‌ها", "d", "m", 4, -3, [1]],
      ["کندی گزارش سالانه", "i", "h", 2, -5, [8, 7, 3]],
      ["فیلتر گزارش بر اساس شعبه", "t", "m", 5, 6, [2]],
      ["ارسال خودکار گزارش هفتگی", "t", "l", 4, 18, [1]],
    ],
  },
  {
    title: "وب‌سایت معرفی شرکت", owner: 5, members: [3, 7], age: 28,
    description: "سایت چندزبانه با بخش فرصت‌های شغلی و وبلاگ.",
    tasks: [
      ["نوشتن متن صفحه‌ی اصلی", "d", "m", 7, -14, [5]],
      ["طراحی صفحه‌ی فرصت‌های شغلی", "d", "m", 5, -8, [4]],
      ["نسخه‌ی انگلیسی صفحات", "i", "m", 7, 3, [5, 2]],
      ["بهبود امتیاز سرعت در موبایل", "i", "h", 3, 2, [8, 2]],
      ["فرم تماس و ضد اسپم", "t", "m", 3, 8, [2, 6]],
      ["چیدمان وبلاگ در تبلت به‌هم می‌ریزد", "t", "l", null, 12, [3, 2]],
    ],
  },
  {
    title: "زیرساخت و امنیت", owner: 1, members: [4, 6, 8], age: 22,
    description: "پشتیبان‌گیری، مانیتورینگ و سخت‌سازی سرویس‌های مشترک.",
    tasks: [
      ["پشتیبان‌گیری روزانه از دیتابیس", "d", "h", 8, -10, [7, 6]],
      ["محدود کردن تعداد درخواست ورود", "d", "h", 6, -4, [6, 1]],
      ["چرخش کلیدهای سرویس‌ها", "i", "h", 8, -3, [6]],
      ["داشبورد مانیتورینگ سرورها", "i", "m", 4, 6, [8]],
      ["تمرین بازیابی از پشتیبان", "t", "h", 8, 10, [7, 6]],
      ["مستندسازی روند رخدادها", "t", "l", 6, 24, [5, 6]],
    ],
  },
  {
    title: "باشگاه مشتریان", owner: 6, members: [2, 5], age: 9,
    description: "امتیازدهی خرید، سطح‌بندی مشتری و کد تخفیف اختصاصی.",
    tasks: [
      ["تعریف قوانین امتیازدهی", "d", "m", 6, -1, [5]],
      ["جدول تراکنش‌های امتیاز", "i", "h", 2, 3, [7, 1]],
      ["طراحی کارت سطح مشتری", "i", "m", 5, 5, [4]],
      ["تولید کد تخفیف یک‌بارمصرف", "t", "m", 2, 11, [1, 6]],
      ["صفحه‌ی تاریخچه‌ی امتیاز", "t", "l", null, 19, [2]],
    ],
  },
];

const COMMENTS = [
  "نسخه‌ی اول را آماده کردم. لطفاً قبل از ادامه یک نگاه بیندازید.",
  "این مورد به تصمیم تیم محصول وابسته است؛ تا فردا جوابش را می‌گیرم.",
  "روی داده‌ی واقعی تست کردم و مشکلی ندیدم.",
  "یک حالت خاص جا مانده: وقتی لیست خالی باشد پیام مناسبی نمایش داده نمی‌شود.",
  "بازبینی شد. دو نکته‌ی کوچک گذاشتم، بقیه‌اش خوب است.",
  "پیشنهاد می‌کنم این را به دو تسک کوچک‌تر بشکنیم.",
  "تغییرات روی محیط آزمایشی قرار گرفت.",
  "برای این بخش به دسترسی سرور نیاز دارم.",
];

const STATUS = { t: "todo", i: "in_progress", d: "done" };
const PRIORITY = { l: "low", m: "medium", h: "high" };

const localDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// Dates are relative to the day of seeding, so "overdue" always has real examples.
export const createSeed = (now = new Date()) => {
  const at = (daysAgo, hour = 10) => {
    const date = new Date(now.getTime() - daysAgo * DAY);
    date.setHours(hour, (daysAgo * 17) % 60, 0, 0);
    return (date > now ? now : date).toISOString();
  };
  const stamp = (iso) => ({ createdAt: iso, updatedAt: iso });
  const db = {
    users: [], projects: [], project_members: [], tasks: [], tags: [], task_tags: [],
    comments: [], activities: [], sessions: [],
  };
  const password = hashPassword("Taskora@123", "taskora-seed");

  USERS.forEach(([first_name, last_name, email, role], i) =>
    db.users.push({ id: i + 1, first_name, last_name, email, password, role, ...stamp(at(60 - i)), deletedAt: null })
  );
  TAGS.forEach(([name, color], i) =>
    db.tags.push({ id: i + 1, name, color, ...stamp(at(55)), deletedAt: null })
  );

  const log = (iso, user_id, project_id, task_id, action, meta = {}) =>
    db.activities.push({ user_id, project_id, task_id, action, meta, ...stamp(iso) });

  PROJECTS.forEach((project, p) => {
    const project_id = p + 1;
    db.projects.push({
      id: project_id, title: project.title, description: project.description,
      user_id: project.owner, ...stamp(at(project.age)), deletedAt: null,
    });
    log(at(project.age), project.owner, project_id, null, "project.created");
    project.members.forEach((user_id) =>
      db.project_members.push({ project_id, user_id, createdAt: at(project.age - 1) })
    );

    project.tasks.forEach(([title, s, pr, assignee_id, due, tags], t) => {
      const id = db.tasks.length + 1;
      const created = Math.max(project.age - 2 - t * 2, 3);
      const due_date = localDate(new Date(now.getTime() + due * DAY));
      const task = {
        id, title, description: `${title} در پروژه‌ی «${project.title}». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.`,
        status: STATUS[s], priority: PRIORITY[pr], due_date, project_id, assignee_id,
        ...stamp(at(created, 9)), deletedAt: null,
      };
      db.tasks.push(task);
      log(at(created, 9), project.owner, project_id, id, "task.created");
      tags.forEach((tag_id) => db.task_tags.push({ task_id: id, tag_id }));

      const actor = assignee_id ?? project.owner;
      if (s !== "t") {
        log(at(Math.max(created - 1, 1), 11), actor, project_id, id, "task.status_changed", { from: "todo", to: "in_progress" });
      }
      if (s === "d") {
        const doneAt = at(Math.min((id * 5) % 13, created - 1), 15);
        task.updatedAt = doneAt;
        log(doneAt, actor, project_id, id, "task.status_changed", { from: "in_progress", to: "done" });
      }

      const people = [project.owner, ...project.members];
      for (let c = 0; c < (id * 7) % 4; c += 1) {
        const iso = at(Math.max(created - 2 - c, 0), 12 + c);
        const user_id = people[(id + c) % people.length];
        db.comments.push({
          id: db.comments.length + 1, content: COMMENTS[(id * 3 + c) % COMMENTS.length],
          task_id: id, user_id, ...stamp(iso), deletedAt: null,
        });
        log(iso, user_id, project_id, id, "comment.created");
      }
    });
  });

  db.activities.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  db.activities.forEach((activity, i) => (activity.id = i + 1));
  db.sequences = Object.fromEntries(
    ["users", "projects", "tasks", "tags", "comments", "activities"].map((table) => [table, db[table].length])
  );
  return db;
};

# Taskora API

> این فایل با `npm run docs` ساخته می‌شود؛ آن را دستی ویرایش نکنید. پاسخ‌ها خروجی واقعی Mock API هستند و فهرست‌های بلند کوتاه شده‌اند.

- آدرس پایه: `/api`
- احراز هویت: کوکی httpOnly با نام `accessToken`. به‌جز register، login و refresh همه‌ی مسیرها به ورود نیاز دارند و بدون آن `401` می‌دهند.
- خطای اعتبارسنجی: `400` با `{ status, message, errors: [{ field, message }] }`
- بقیه‌ی خطاها: `{ status, message }`

## فهرست

| متد | مسیر | کار | وضعیت در بک‌اند |
|---|---|---|---|
| POST | `/api/auth/register` | ثبت‌نام و ورود خودکار | آماده |
| POST | `/api/auth/login` | ورود با ایمیل و رمز عبور | نیازمند تکمیل |
| POST | `/api/auth/refresh` | گرفتن توکن دسترسی جدید با کوکی refreshToken | ساخته نشده |
| POST | `/api/auth/logout` | خروج و پاک شدن کوکی‌ها | آماده |
| GET | `/api/auth/me` | کاربر واردشده همراه با آمار تسک‌هایش | نیازمند تکمیل |
| PATCH | `/api/auth/me` | ویرایش پروفایل | ساخته نشده |
| PATCH | `/api/auth/password` | تغییر رمز عبور | ساخته نشده |
| GET | `/api/dashboard` | آمار تجمیعی از پروژه‌ها، تسک‌ها، اعضا و فعالیت‌ها | ساخته نشده |
| GET | `/api/project` | پروژه‌های در دسترس کاربر، با مالک و آمار | نیازمند تکمیل |
| POST | `/api/project` | ساخت پروژه؛ سازنده مالک آن می‌شود | آماده |
| GET | `/api/project/:projectId` | جزئیات پروژه: مالک، اعضا، تسک‌ها، آمار و فعالیت‌های اخیر | ساخته نشده |
| PATCH | `/api/project/:projectId` | ویرایش پروژه (مالک یا مدیر) | آماده |
| DELETE | `/api/project/:projectId` | حذف نرم پروژه همراه با تسک‌ها و کامنت‌ها | نیازمند تکمیل |
| GET | `/api/project/:projectId/members` | اعضای پروژه با آمار تسک هر نفر | ساخته نشده |
| POST | `/api/project/:projectId/members` | افزودن عضو به پروژه | ساخته نشده |
| DELETE | `/api/project/:projectId/members/:userId` | حذف عضو؛ تسک‌هایش بدون مسئول می‌شوند | ساخته نشده |
| GET | `/api/task` | فهرست تسک‌ها با فیلتر ترکیبی، مرتب‌سازی و صفحه‌بندی | ساخته نشده |
| GET | `/api/task/project/:projectId` | همه‌ی تسک‌های یک پروژه | نیازمند تکمیل |
| POST | `/api/task` | ساخت تسک در پروژه | نیازمند تکمیل |
| GET | `/api/task/:id` | جزئیات تسک: پروژه و مالک، مسئول، تگ‌ها، کامنت‌ها و نویسنده‌ها | ساخته نشده |
| PATCH | `/api/task/:id` | ویرایش تسک | نیازمند تکمیل |
| DELETE | `/api/task/:id` | حذف نرم تسک (مسئول تسک، مالک پروژه یا مدیر) | نیازمند تکمیل |
| PATCH | `/api/task/:id/status` | تغییر وضعیت (جابه‌جایی کارت در Kanban) | ساخته نشده |
| PATCH | `/api/task/:id/assign` | تخصیص تسک به عضو پروژه؛ null مسئول را حذف می‌کند | ساخته نشده |
| POST | `/api/task/:id/tags` | افزودن تگ به تسک | ساخته نشده |
| DELETE | `/api/task/:id/tags/:tagId` | حذف تگ از تسک | ساخته نشده |
| GET | `/api/task/:id/comments` | کامنت‌های تسک با اطلاعات نویسنده | ساخته نشده |
| POST | `/api/task/:id/comments` | ثبت کامنت روی تسک | ساخته نشده |
| PATCH | `/api/comment/:id` | ویرایش کامنت (فقط نویسنده) | ساخته نشده |
| DELETE | `/api/comment/:id` | حذف کامنت (نویسنده، مالک پروژه یا مدیر) | ساخته نشده |
| GET | `/api/tag` | تگ‌ها با تعداد تسک هرکدام | ساخته نشده |
| POST | `/api/tag` | ساخت تگ | ساخته نشده |
| PATCH | `/api/tag/:id` | ویرایش تگ (فقط مدیر) | ساخته نشده |
| DELETE | `/api/tag/:id` | حذف تگ از سیستم و همه‌ی تسک‌ها (فقط مدیر) | ساخته نشده |
| GET | `/api/user` | کاربران با تعداد پروژه و آمار تسک | ساخته نشده |
| GET | `/api/user/:id` | جزئیات کاربر با پروژه‌ها و تسک‌هایش | ساخته نشده |
| POST | `/api/user` | ساخت کاربر توسط مدیر | ساخته نشده |
| PATCH | `/api/user/:id` | ویرایش کاربر و نقش او (فقط مدیر) | ساخته نشده |
| DELETE | `/api/user/:id` | حذف نرم کاربر؛ تسک‌هایش بدون مسئول می‌شوند (فقط مدیر) | ساخته نشده |
| POST | `/api/mock/reset` | برگرداندن داده‌های آزمایشی به حالت اول | فقط Mock |

## احراز هویت

### POST /api/auth/register

ثبت‌نام و ورود خودکار

```http
POST /api/auth/register
```

Body:

```json
{
  "first_name": "لیلا",
  "last_name": "نادری",
  "email": "leila@example.com",
  "password": "Leila@12345"
}
```

پاسخ `201`:

```json
{
  "message": "با موفقیت ثبت نام کردید",
  "user": {
    "first_name": "لیلا",
    "last_name": "نادری",
    "email": "leila@example.com",
    "role": "member",
    "id": 9,
    "createdAt": "2026-12-29T18:21:44.368Z",
    "updatedAt": "2026-12-29T18:21:44.368Z"
  },
  "accessToken": "<token>",
  "refreshToken": "<token>"
}
```

خطاها: `400` ورودی نامعتبر · `409` ایمیل تکراری

### POST /api/auth/login

ورود با ایمیل و رمز عبور

> بک‌اند فعلی user را برنمی‌گرداند و برای رمز اشتباه 402 می‌دهد؛ کد درست 401 است.

```http
POST /api/auth/login
```

Body:

```json
{
  "email": "admin@taskora.dev",
  "password": "Taskora@123"
}
```

پاسخ `200`:

```json
{
  "message": "ورود با موفقیت بود",
  "user": {
    "id": 1,
    "first_name": "نیلوفر",
    "last_name": "شریفی",
    "email": "admin@taskora.dev",
    "role": "admin",
    "createdAt": "2026-10-30T06:30:00.000Z",
    "updatedAt": "2026-10-30T06:30:00.000Z"
  },
  "accessToken": "<token>",
  "refreshToken": "<token>"
}
```

خطاها: `400` ورودی نامعتبر · `401` ایمیل یا رمز اشتباه

### POST /api/auth/refresh

گرفتن توکن دسترسی جدید با کوکی refreshToken

```http
POST /api/auth/refresh
```

پاسخ `200`:

```json
{
  "message": "نشست تمدید شد",
  "accessToken": "<token>"
}
```

خطاها: `401` توکن نامعتبر یا منقضی

### POST /api/auth/logout

خروج و پاک شدن کوکی‌ها

```http
POST /api/auth/logout
```

پاسخ `200`:

```json
{
  "message": "با موفقیت از حساب کاربری خارج شدید"
}
```

خطاها: `401` وارد نشده

### GET /api/auth/me

کاربر واردشده همراه با آمار تسک‌هایش

> بک‌اند فعلی role و stats را برنمی‌گرداند.

```http
GET /api/auth/me
```

پاسخ `200`:

```json
{
  "user": {
    "id": 1,
    "first_name": "نیلوفر",
    "last_name": "شریفی",
    "email": "admin@taskora.dev",
    "role": "admin",
    "createdAt": "2026-10-30T06:30:00.000Z",
    "updatedAt": "2026-10-30T06:30:00.000Z",
    "stats": {
      "total": 0,
      "todo": 0,
      "in_progress": 0,
      "done": 0,
      "overdue": 0,
      "progress": 0
    }
  }
}
```

خطاها: `401` وارد نشده

### PATCH /api/auth/me

ویرایش پروفایل

```http
PATCH /api/auth/me
```

Body:

```json
{
  "first_name": "نیلوفر"
}
```

پاسخ `200`:

```json
{
  "message": "پروفایل ویرایش شد",
  "user": {
    "id": 1,
    "first_name": "نیلوفر",
    "last_name": "شریفی",
    "email": "admin@taskora.dev",
    "role": "admin",
    "createdAt": "2026-10-30T06:30:00.000Z",
    "updatedAt": "2026-12-29T18:21:45.175Z",
    "stats": {
      "total": 0,
      "todo": 0,
      "in_progress": 0,
      "done": 0,
      "overdue": 0,
      "progress": 0
    }
  }
}
```

خطاها: `400` ورودی نامعتبر · `409` ایمیل تکراری

### PATCH /api/auth/password

تغییر رمز عبور

```http
PATCH /api/auth/password
```

Body:

```json
{
  "current_password": "Taskora@123",
  "new_password": "Taskora@456"
}
```

پاسخ `200`:

```json
{
  "message": "رمز عبور تغییر کرد"
}
```

خطاها: `400` رمز فعلی اشتباه یا رمز جدید نامعتبر

## داشبورد

### GET /api/dashboard

آمار تجمیعی از پروژه‌ها، تسک‌ها، اعضا و فعالیت‌ها

> مدیر سیستم همه‌ی پروژه‌ها را می‌بیند؛ بقیه فقط پروژه‌هایی که مالک یا عضوشان هستند.

| Query | توضیح |
|---|---|
| `project_id` | محدود کردن آمار به یک پروژه |
| `days` | بازه‌ی روند تکمیل: 7، 14 یا 30 (پیش‌فرض 14) |

```http
GET /api/dashboard?days=7
```

پاسخ `200`:

```json
{
  "summary": {
    "projects": 6,
    "members": 8,
    "tasks": 38,
    "open_tasks": 26,
    "overdue_tasks": 5,
    "completion_rate": 32
  },
  "tasks_by_status": [
    {
      "status": "todo",
      "count": 15
    },
    {
      "status": "in_progress",
      "count": 11
    }
  ],
  "tasks_by_priority": [
    {
      "priority": "high",
      "count": 9
    },
    {
      "priority": "medium",
      "count": 11
    }
  ],
  "completed_trend": [
    {
      "date": "2026-12-23",
      "count": 2
    },
    {
      "date": "2026-12-24",
      "count": 1
    }
  ],
  "overdue_tasks": [
    {
      "id": 19,
      "title": "کندی گزارش سالانه",
      "description": "کندی گزارش سالانه در پروژه‌ی «سامانه‌ی گزارش فروش». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2026-12-24",
      "project_id": 3,
      "assignee_id": 2,
      "createdAt": "2026-12-03T05:52:00.000Z",
      "updatedAt": "2026-12-03T05:52:00.000Z",
      "deletedAt": null,
      "is_overdue": true,
      "project": {
        "id": 3,
        "title": "سامانه‌ی گزارش فروش"
      },
      "assignee": {
        "id": 2,
        "first_name": "آرش",
        "last_name": "کاویانی",
        "email": "arash@taskora.dev"
      },
      "tags": [
        {
          "id": 8,
          "name": "کارایی",
          "color": "#A16207"
        }
      ],
      "comments_count": 1
    },
    {
      "id": 12,
      "title": "ارسال پیامک یادآوری",
      "description": "ارسال پیامک یادآوری در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "in_progress",
      "priority": "medium",
      "due_date": "2026-12-25",
      "project_id": 2,
      "assignee_id": 8,
      "createdAt": "2026-11-27T05:34:00.000Z",
      "updatedAt": "2026-11-27T05:34:00.000Z",
      "deletedAt": null,
      "is_overdue": true,
      "project": {
        "id": 2,
        "title": "اپلیکیشن رزرو کلینیک"
      },
      "assignee": {
        "id": 8,
        "first_name": "کیان",
        "last_name": "مرادی",
        "email": "kian@taskora.dev"
      },
      "tags": [
        {
          "id": 1,
          "name": "بک‌اند",
          "color": "#1D4ED8"
        }
      ],
      "comments_count": 0
    }
  ],
  "member_performance": [
    {
      "user": {
        "id": 5,
        "first_name": "الهام",
        "last_name": "صادقیان",
        "email": "elham@taskora.dev"
      },
      "total": 5,
      "todo": 1,
      "in_progress": 1,
      "done": 3,
      "overdue": 0,
      "progress": 60
    },
    {
      "user": {
        "id": 6,
        "first_name": "سینا",
        "last_name": "فرهمند",
        "email": "sina@taskora.dev"
      },
      "total": 5,
      "todo": 2,
      "in_progress": 0,
      "done": 3,
      "overdue": 0,
      "progress": 60
    }
  ],
  "project_progress": [
    {
      "id": 3,
      "title": "سامانه‌ی گزارش فروش",
      "total": 6,
      "todo": 2,
      "in_progress": 1,
      "done": 3,
      "overdue": 1,
      "progress": 50
    },
    {
      "id": 4,
      "title": "وب‌سایت معرفی شرکت",
      "total": 6,
      "todo": 2,
      "in_progress": 2,
      "done": 2,
      "overdue": 0,
      "progress": 33
    }
  ],
  "recent_activities": [
    {
      "id": 138,
      "action": "comment.created",
      "meta": {},
      "createdAt": "2026-12-29T10:30:00.000Z",
      "user": {
        "id": 6,
        "first_name": "سینا",
        "last_name": "فرهمند",
        "email": "sina@taskora.dev"
      },
      "project": {
        "id": 6,
        "title": "باشگاه مشتریان"
      },
      "task": {
        "id": 37,
        "title": "تولید کد تخفیف یک‌بارمصرف"
      }
    },
    {
      "id": 137,
      "action": "comment.created",
      "meta": {},
      "createdAt": "2026-12-29T09:30:00.000Z",
      "user": {
        "id": 6,
        "first_name": "سینا",
        "last_name": "فرهمند",
        "email": "sina@taskora.dev"
      },
      "project": {
        "id": 6,
        "title": "باشگاه مشتریان"
      },
      "task": {
        "id": 38,
        "title": "صفحه‌ی تاریخچه‌ی امتیاز"
      }
    }
  ]
}
```

خطاها: `400` پارامتر نامعتبر · `403` بدون دسترسی به پروژه · `404` پروژه پیدا نشد

## پروژه

### GET /api/project

پروژه‌های در دسترس کاربر، با مالک و آمار

> بک‌اند فعلی فقط پروژه‌های خود کاربر را بدون owner، stats، فیلتر و صفحه‌بندی برمی‌گرداند.

| Query | توضیح |
|---|---|
| `search` | جست‌وجو در عنوان و توضیحات |
| `sort` | createdAt \| title \| progress |
| `order` | asc \| desc |
| `page` | پیش‌فرض 1 |
| `limit` | پیش‌فرض 10، حداکثر 100 |

```http
GET /api/project?limit=2
```

پاسخ `200`:

```json
{
  "projectList": [
    {
      "id": 6,
      "title": "باشگاه مشتریان",
      "description": "امتیازدهی خرید، سطح‌بندی مشتری و کد تخفیف اختصاصی.",
      "user_id": 6,
      "createdAt": "2026-12-20T07:03:00.000Z",
      "updatedAt": "2026-12-20T07:03:00.000Z",
      "deletedAt": null,
      "owner": {
        "id": 6,
        "first_name": "سینا",
        "last_name": "فرهمند",
        "email": "sina@taskora.dev"
      },
      "members_count": 2,
      "stats": {
        "total": 5,
        "todo": 2,
        "in_progress": 2,
        "done": 1,
        "overdue": 0,
        "progress": 20
      }
    },
    {
      "id": 5,
      "title": "زیرساخت و امنیت",
      "description": "پشتیبان‌گیری، مانیتورینگ و سخت‌سازی سرویس‌های مشترک.",
      "user_id": 1,
      "createdAt": "2026-12-07T06:44:00.000Z",
      "updatedAt": "2026-12-07T06:44:00.000Z",
      "deletedAt": null,
      "owner": {
        "id": 1,
        "first_name": "نیلوفر",
        "last_name": "شریفی",
        "email": "admin@taskora.dev"
      },
      "members_count": 3,
      "stats": {
        "total": 6,
        "todo": 2,
        "in_progress": 2,
        "done": 2,
        "overdue": 1,
        "progress": 33
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 2,
    "total": 6,
    "total_pages": 3
  }
}
```

خطاها: `400` پارامتر نامعتبر

### POST /api/project

ساخت پروژه؛ سازنده مالک آن می‌شود

```http
POST /api/project
```

Body:

```json
{
  "title": "پروژه‌ی نمونه",
  "description": "توضیح کوتاه"
}
```

پاسخ `201`:

```json
{
  "message": "پروژه با موفقیت ساخته شد",
  "project": {
    "title": "پروژه‌ی نمونه",
    "description": "توضیح کوتاه",
    "user_id": 1,
    "id": 7,
    "createdAt": "2026-12-29T18:21:45.869Z",
    "updatedAt": "2026-12-29T18:21:45.869Z",
    "deletedAt": null,
    "owner": {
      "id": 1,
      "first_name": "نیلوفر",
      "last_name": "شریفی",
      "email": "admin@taskora.dev"
    },
    "members_count": 0,
    "stats": {
      "total": 0,
      "todo": 0,
      "in_progress": 0,
      "done": 0,
      "overdue": 0,
      "progress": 0
    }
  }
}
```

خطاها: `400` ورودی نامعتبر

### GET /api/project/:projectId

جزئیات پروژه: مالک، اعضا، تسک‌ها، آمار و فعالیت‌های اخیر

```http
GET /api/project/6
```

پاسخ `200`:

```json
{
  "project": {
    "id": 6,
    "title": "باشگاه مشتریان",
    "description": "امتیازدهی خرید، سطح‌بندی مشتری و کد تخفیف اختصاصی.",
    "user_id": 6,
    "createdAt": "2026-12-20T07:03:00.000Z",
    "updatedAt": "2026-12-20T07:03:00.000Z",
    "deletedAt": null,
    "owner": {
      "id": 6,
      "first_name": "سینا",
      "last_name": "فرهمند",
      "email": "sina@taskora.dev"
    },
    "members_count": 2,
    "stats": {
      "total": 5,
      "todo": 2,
      "in_progress": 2,
      "done": 1,
      "overdue": 0,
      "progress": 20
    },
    "members": [
      {
        "id": 2,
        "first_name": "آرش",
        "last_name": "کاویانی",
        "email": "arash@taskora.dev",
        "joinedAt": "2026-12-21T06:46:00.000Z",
        "stats": {
          "total": 2,
          "todo": 1,
          "in_progress": 1,
          "done": 0,
          "overdue": 0,
          "progress": 0
        }
      }
    ],
    "tasks": [
      {
        "id": 38,
        "title": "صفحه‌ی تاریخچه‌ی امتیاز",
        "description": "صفحه‌ی تاریخچه‌ی امتیاز در پروژه‌ی «باشگاه مشتریان». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
        "status": "todo",
        "priority": "low",
        "due_date": "2027-01-17",
        "project_id": 6,
        "assignee_id": null,
        "createdAt": "2026-12-26T06:21:00.000Z",
        "updatedAt": "2026-12-26T06:21:00.000Z",
        "deletedAt": null,
        "is_overdue": false,
        "project": {
          "id": 6,
          "title": "باشگاه مشتریان"
        },
        "assignee": null,
        "tags": [
          {
            "id": 2,
            "name": "فرانت‌اند",
            "color": "#0F766E"
          }
        ],
        "comments_count": 2
      }
    ],
    "recent_activities": [
      {
        "id": 138,
        "action": "comment.created",
        "meta": {},
        "createdAt": "2026-12-29T10:30:00.000Z",
        "user": {
          "id": 6,
          "first_name": "سینا",
          "last_name": "فرهمند",
          "email": "sina@taskora.dev"
        },
        "project": {
          "id": 6,
          "title": "باشگاه مشتریان"
        },
        "task": {
          "id": 37,
          "title": "تولید کد تخفیف یک‌بارمصرف"
        }
      }
    ]
  }
}
```

خطاها: `403` بدون دسترسی · `404` پروژه پیدا نشد

### PATCH /api/project/:projectId

ویرایش پروژه (مالک یا مدیر)

```http
PATCH /api/project/6
```

Body:

```json
{
  "title": "باشگاه مشتریان وفادار"
}
```

پاسخ `200`:

```json
{
  "message": "پروژه با موفقیت ویرایش شد",
  "project": {
    "id": 6,
    "title": "باشگاه مشتریان وفادار",
    "description": "امتیازدهی خرید، سطح‌بندی مشتری و کد تخفیف اختصاصی.",
    "user_id": 6,
    "createdAt": "2026-12-20T07:03:00.000Z",
    "updatedAt": "2026-12-29T18:21:46.123Z",
    "deletedAt": null,
    "owner": {
      "id": 6,
      "first_name": "سینا",
      "last_name": "فرهمند",
      "email": "sina@taskora.dev"
    },
    "members_count": 2,
    "stats": {
      "total": 5,
      "todo": 2,
      "in_progress": 2,
      "done": 1,
      "overdue": 0,
      "progress": 20
    }
  }
}
```

خطاها: `400` ورودی نامعتبر · `403` مالک نیستید · `404` پروژه پیدا نشد

### DELETE /api/project/:projectId

حذف نرم پروژه همراه با تسک‌ها و کامنت‌ها

> با paranoid، ON DELETE CASCADE اجرا نمی‌شود؛ در بک‌اند باید تسک‌ها را هم داخل یک transaction حذف کنید.

```http
DELETE /api/project/6
```

پاسخ `200`:

```json
{
  "message": "پروژه حذف شد",
  "result": 1
}
```

خطاها: `403` مالک نیستید · `404` پروژه پیدا نشد

### GET /api/project/:projectId/members

اعضای پروژه با آمار تسک هر نفر

```http
GET /api/project/6/members
```

پاسخ `200`:

```json
{
  "members": [
    {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev",
      "joinedAt": "2026-12-21T06:46:00.000Z",
      "stats": {
        "total": 2,
        "todo": 1,
        "in_progress": 1,
        "done": 0,
        "overdue": 0,
        "progress": 0
      }
    },
    {
      "id": 5,
      "first_name": "الهام",
      "last_name": "صادقیان",
      "email": "elham@taskora.dev",
      "joinedAt": "2026-12-21T06:46:00.000Z",
      "stats": {
        "total": 1,
        "todo": 0,
        "in_progress": 1,
        "done": 0,
        "overdue": 0,
        "progress": 0
      }
    }
  ]
}
```

خطاها: `403` بدون دسترسی · `404` پروژه پیدا نشد

### POST /api/project/:projectId/members

افزودن عضو به پروژه

```http
POST /api/project/6/members
```

Body:

```json
{
  "user_id": 8
}
```

پاسخ `201`:

```json
{
  "message": "عضو اضافه شد",
  "members": [
    {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev",
      "joinedAt": "2026-12-21T06:46:00.000Z",
      "stats": {
        "total": 2,
        "todo": 1,
        "in_progress": 1,
        "done": 0,
        "overdue": 0,
        "progress": 0
      }
    },
    {
      "id": 5,
      "first_name": "الهام",
      "last_name": "صادقیان",
      "email": "elham@taskora.dev",
      "joinedAt": "2026-12-21T06:46:00.000Z",
      "stats": {
        "total": 1,
        "todo": 0,
        "in_progress": 1,
        "done": 0,
        "overdue": 0,
        "progress": 0
      }
    }
  ]
}
```

خطاها: `400` کاربر وجود ندارد · `403` مالک نیستید · `404` پروژه پیدا نشد · `409` از قبل عضو است

### DELETE /api/project/:projectId/members/:userId

حذف عضو؛ تسک‌هایش بدون مسئول می‌شوند

```http
DELETE /api/project/6/members/5
```

پاسخ `200`:

```json
{
  "message": "عضو از پروژه حذف شد",
  "result": 1
}
```

خطاها: `403` مالک نیستید · `404` پروژه یا عضو پیدا نشد

## تسک

### GET /api/task

فهرست تسک‌ها با فیلتر ترکیبی، مرتب‌سازی و صفحه‌بندی

| Query | توضیح |
|---|---|
| `search` | جست‌وجو در عنوان و توضیحات |
| `status` | todo \| in_progress \| done |
| `priority` | low \| medium \| high |
| `project_id` | شناسه‌ی پروژه |
| `assignee_id` | شناسه‌ی کاربر، me یا none |
| `tag_ids` | شناسه‌ها با کاما؛ تسک باید همه را داشته باشد |
| `overdue` | true \| false |
| `due_from` | YYYY-MM-DD |
| `due_to` | YYYY-MM-DD |
| `sort` | createdAt \| due_date \| priority \| title \| status |
| `order` | asc \| desc |
| `page` | پیش‌فرض 1 |
| `limit` | پیش‌فرض 10، حداکثر 100 |

```http
GET /api/task?status=in_progress&priority=high&tag_ids=1&sort=due_date&order=asc&limit=2
```

پاسخ `200`:

```json
{
  "tasks": [
    {
      "id": 3,
      "title": "اتصال درگاه پرداخت آزمایشی",
      "description": "اتصال درگاه پرداخت آزمایشی در پروژه‌ی «بازطراحی فروشگاه آنلاین». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2026-12-27",
      "project_id": 1,
      "assignee_id": 4,
      "createdAt": "2026-11-17T06:24:00.000Z",
      "updatedAt": "2026-11-17T06:24:00.000Z",
      "deletedAt": null,
      "is_overdue": true,
      "project": {
        "id": 1,
        "title": "بازطراحی فروشگاه آنلاین"
      },
      "assignee": {
        "id": 4,
        "first_name": "پویا",
        "last_name": "رستگار",
        "email": "pouya@taskora.dev"
      },
      "tags": [
        {
          "id": 1,
          "name": "بک‌اند",
          "color": "#1D4ED8"
        }
      ],
      "comments_count": 1
    },
    {
      "id": 11,
      "title": "جلوگیری از رزرو هم‌زمان یک نوبت",
      "description": "جلوگیری از رزرو هم‌زمان یک نوبت در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2026-12-30",
      "project_id": 2,
      "assignee_id": 2,
      "createdAt": "2026-11-25T06:08:00.000Z",
      "updatedAt": "2026-11-25T06:08:00.000Z",
      "deletedAt": null,
      "is_overdue": false,
      "project": {
        "id": 2,
        "title": "اپلیکیشن رزرو کلینیک"
      },
      "assignee": {
        "id": 2,
        "first_name": "آرش",
        "last_name": "کاویانی",
        "email": "arash@taskora.dev"
      },
      "tags": [
        {
          "id": 1,
          "name": "بک‌اند",
          "color": "#1D4ED8"
        }
      ],
      "comments_count": 1
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 2,
    "total": 3,
    "total_pages": 2
  }
}
```

خطاها: `400` پارامتر نامعتبر

### GET /api/task/project/:projectId

همه‌ی تسک‌های یک پروژه

> بک‌اند فعلی تسک خام برمی‌گرداند؛ project، assignee، tags و comments_count را با include اضافه کنید.

```http
GET /api/task/project/6
```

پاسخ `200`:

```json
{
  "message": "تسک‌ها با موفقیت دریافت شدند",
  "tasks": [
    {
      "id": 34,
      "title": "تعریف قوانین امتیازدهی",
      "description": "تعریف قوانین امتیازدهی در پروژه‌ی «باشگاه مشتریان». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "done",
      "priority": "medium",
      "due_date": "2026-12-28",
      "project_id": 6,
      "assignee_id": 6,
      "createdAt": "2026-12-22T06:29:00.000Z",
      "updatedAt": "2026-12-28T11:47:00.000Z",
      "deletedAt": null,
      "is_overdue": false,
      "project": {
        "id": 6,
        "title": "باشگاه مشتریان"
      },
      "assignee": {
        "id": 6,
        "first_name": "سینا",
        "last_name": "فرهمند",
        "email": "sina@taskora.dev"
      },
      "tags": [
        {
          "id": 5,
          "name": "مستندات",
          "color": "#57534E"
        }
      ],
      "comments_count": 2
    },
    {
      "id": 35,
      "title": "جدول تراکنش‌های امتیاز",
      "description": "جدول تراکنش‌های امتیاز در پروژه‌ی «باشگاه مشتریان». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2027-01-01",
      "project_id": 6,
      "assignee_id": 2,
      "createdAt": "2026-12-24T05:55:00.000Z",
      "updatedAt": "2026-12-24T05:55:00.000Z",
      "deletedAt": null,
      "is_overdue": false,
      "project": {
        "id": 6,
        "title": "باشگاه مشتریان"
      },
      "assignee": {
        "id": 2,
        "first_name": "آرش",
        "last_name": "کاویانی",
        "email": "arash@taskora.dev"
      },
      "tags": [
        {
          "id": 7,
          "name": "دیتابیس",
          "color": "#4D7C0F"
        }
      ],
      "comments_count": 1
    }
  ]
}
```

خطاها: `403` بدون دسترسی به پروژه · `404` پروژه پیدا نشد

### POST /api/task

ساخت تسک در پروژه

> بک‌اند فعلی assignee_id ارسالی را نادیده می‌گیرد و سازنده را مسئول می‌کند.

```http
POST /api/task
```

Body:

```json
{
  "title": "تست بار صفحه‌ی امتیاز",
  "project_id": 6,
  "priority": "high",
  "due_date": "2027-02-10",
  "assignee_id": 2
}
```

پاسخ `201`:

```json
{
  "message": "تسک شما با موفقیت ساخته شد",
  "task": {
    "title": "تست بار صفحه‌ی امتیاز",
    "description": null,
    "status": "todo",
    "priority": "high",
    "due_date": "2027-02-10",
    "project_id": 6,
    "assignee_id": 2,
    "id": 39,
    "createdAt": "2026-12-29T18:21:47.098Z",
    "updatedAt": "2026-12-29T18:21:47.098Z",
    "deletedAt": null,
    "is_overdue": false,
    "project": {
      "id": 6,
      "title": "باشگاه مشتریان"
    },
    "assignee": {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev"
    },
    "tags": [],
    "comments_count": 0
  }
}
```

خطاها: `400` ورودی نامعتبر یا مسئول غیرعضو · `403` بدون دسترسی به پروژه · `404` پروژه پیدا نشد

### GET /api/task/:id

جزئیات تسک: پروژه و مالک، مسئول، تگ‌ها، کامنت‌ها و نویسنده‌ها

```http
GET /api/task/11
```

پاسخ `200`:

```json
{
  "task": {
    "id": 11,
    "title": "جلوگیری از رزرو هم‌زمان یک نوبت",
    "description": "جلوگیری از رزرو هم‌زمان یک نوبت در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
    "status": "in_progress",
    "priority": "high",
    "due_date": "2026-12-30",
    "project_id": 2,
    "assignee_id": 2,
    "createdAt": "2026-11-25T06:08:00.000Z",
    "updatedAt": "2026-11-25T06:08:00.000Z",
    "deletedAt": null,
    "is_overdue": false,
    "project": {
      "id": 2,
      "title": "اپلیکیشن رزرو کلینیک",
      "description": "رزرو آنلاین نوبت، یادآوری پیامکی و پنل مدیریت برای پزشکان.",
      "user_id": 3,
      "owner": {
        "id": 3,
        "first_name": "مهسا",
        "last_name": "توکلی",
        "email": "mahsa@taskora.dev"
      }
    },
    "assignee": {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev"
    },
    "tags": [
      {
        "id": 1,
        "name": "بک‌اند",
        "color": "#1D4ED8"
      }
    ],
    "comments_count": 1,
    "comments": [
      {
        "id": 18,
        "content": "این مورد به تصمیم تیم محصول وابسته است؛ تا فردا جوابش را می‌گیرم.",
        "task_id": 11,
        "createdAt": "2026-11-27T08:34:00.000Z",
        "updatedAt": "2026-11-27T08:34:00.000Z",
        "deletedAt": null,
        "user_id": 8,
        "author": {
          "id": 8,
          "first_name": "کیان",
          "last_name": "مرادی",
          "email": "kian@taskora.dev"
        }
      }
    ],
    "recent_activities": [
      {
        "id": 41,
        "action": "comment.created",
        "meta": {},
        "createdAt": "2026-11-27T08:34:00.000Z",
        "user": {
          "id": 8,
          "first_name": "کیان",
          "last_name": "مرادی",
          "email": "kian@taskora.dev"
        },
        "project": {
          "id": 2,
          "title": "اپلیکیشن رزرو کلینیک"
        },
        "task": {
          "id": 11,
          "title": "جلوگیری از رزرو هم‌زمان یک نوبت"
        }
      }
    ]
  }
}
```

خطاها: `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

### PATCH /api/task/:id

ویرایش تسک

> بک‌اند فعلی فقط به مسئول تسک اجازه می‌دهد، assignee_id را تغییر نمی‌دهد و برای تسک ناموجود 409 می‌دهد.

```http
PATCH /api/task/11
```

Body:

```json
{
  "priority": "medium",
  "due_date": "2027-01-20"
}
```

پاسخ `200`:

```json
{
  "message": "تسک با موفقیت ویرایش شد",
  "task": {
    "id": 11,
    "title": "جلوگیری از رزرو هم‌زمان یک نوبت",
    "description": "جلوگیری از رزرو هم‌زمان یک نوبت در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
    "status": "in_progress",
    "priority": "medium",
    "due_date": "2027-01-20",
    "project_id": 2,
    "assignee_id": 2,
    "createdAt": "2026-11-25T06:08:00.000Z",
    "updatedAt": "2026-12-29T18:21:47.364Z",
    "deletedAt": null,
    "is_overdue": false,
    "project": {
      "id": 2,
      "title": "اپلیکیشن رزرو کلینیک"
    },
    "assignee": {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev"
    },
    "tags": [
      {
        "id": 1,
        "name": "بک‌اند",
        "color": "#1D4ED8"
      }
    ],
    "comments_count": 1
  }
}
```

خطاها: `400` ورودی نامعتبر یا مسئول غیرعضو · `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

### DELETE /api/task/:id

حذف نرم تسک (مسئول تسک، مالک پروژه یا مدیر)

> بک‌اند فعلی فقط به مسئول تسک اجازه می‌دهد و برای تسک ناموجود 409 می‌دهد.

```http
DELETE /api/task/11
```

پاسخ `200`:

```json
{
  "message": "تسک با موفقیت حذف شد",
  "result": 1
}
```

خطاها: `403` اجازه‌ی حذف ندارید · `404` تسک پیدا نشد

### PATCH /api/task/:id/status

تغییر وضعیت (جابه‌جایی کارت در Kanban)

```http
PATCH /api/task/11/status
```

Body:

```json
{
  "status": "done"
}
```

پاسخ `200`:

```json
{
  "message": "وضعیت تسک تغییر کرد",
  "task": {
    "id": 11,
    "title": "جلوگیری از رزرو هم‌زمان یک نوبت",
    "description": "جلوگیری از رزرو هم‌زمان یک نوبت در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
    "status": "done",
    "priority": "high",
    "due_date": "2026-12-30",
    "project_id": 2,
    "assignee_id": 2,
    "createdAt": "2026-11-25T06:08:00.000Z",
    "updatedAt": "2026-12-29T18:21:47.620Z",
    "deletedAt": null,
    "is_overdue": false,
    "project": {
      "id": 2,
      "title": "اپلیکیشن رزرو کلینیک"
    },
    "assignee": {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev"
    },
    "tags": [
      {
        "id": 1,
        "name": "بک‌اند",
        "color": "#1D4ED8"
      }
    ],
    "comments_count": 1
  }
}
```

خطاها: `400` وضعیت نامعتبر · `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

### PATCH /api/task/:id/assign

تخصیص تسک به عضو پروژه؛ null مسئول را حذف می‌کند

```http
PATCH /api/task/11/assign
```

Body:

```json
{
  "assignee_id": 8
}
```

پاسخ `200`:

```json
{
  "message": "مسئول تسک تغییر کرد",
  "task": {
    "id": 11,
    "title": "جلوگیری از رزرو هم‌زمان یک نوبت",
    "description": "جلوگیری از رزرو هم‌زمان یک نوبت در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
    "status": "in_progress",
    "priority": "high",
    "due_date": "2026-12-30",
    "project_id": 2,
    "assignee_id": 8,
    "createdAt": "2026-11-25T06:08:00.000Z",
    "updatedAt": "2026-12-29T18:21:47.748Z",
    "deletedAt": null,
    "is_overdue": false,
    "project": {
      "id": 2,
      "title": "اپلیکیشن رزرو کلینیک"
    },
    "assignee": {
      "id": 8,
      "first_name": "کیان",
      "last_name": "مرادی",
      "email": "kian@taskora.dev"
    },
    "tags": [
      {
        "id": 1,
        "name": "بک‌اند",
        "color": "#1D4ED8"
      }
    ],
    "comments_count": 1
  }
}
```

خطاها: `400` کاربر عضو پروژه نیست · `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

### POST /api/task/:id/tags

افزودن تگ به تسک

```http
POST /api/task/11/tags
```

Body:

```json
{
  "tag_id": 8
}
```

پاسخ `201`:

```json
{
  "message": "تگ اضافه شد",
  "tags": [
    {
      "id": 1,
      "name": "بک‌اند",
      "color": "#1D4ED8"
    },
    {
      "id": 7,
      "name": "دیتابیس",
      "color": "#4D7C0F"
    }
  ]
}
```

خطاها: `400` تگ وجود ندارد · `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد · `409` تگ از قبل روی تسک هست

### DELETE /api/task/:id/tags/:tagId

حذف تگ از تسک

```http
DELETE /api/task/11/tags/1
```

پاسخ `200`:

```json
{
  "message": "تگ حذف شد",
  "tags": [
    {
      "id": 7,
      "name": "دیتابیس",
      "color": "#4D7C0F"
    }
  ]
}
```

خطاها: `403` بدون دسترسی به پروژه · `404` تسک یا تگ پیدا نشد

### GET /api/task/:id/comments

کامنت‌های تسک با اطلاعات نویسنده

```http
GET /api/task/11/comments
```

پاسخ `200`:

```json
{
  "comments": [
    {
      "id": 18,
      "content": "این مورد به تصمیم تیم محصول وابسته است؛ تا فردا جوابش را می‌گیرم.",
      "task_id": 11,
      "createdAt": "2026-11-27T08:34:00.000Z",
      "updatedAt": "2026-11-27T08:34:00.000Z",
      "deletedAt": null,
      "user_id": 8,
      "author": {
        "id": 8,
        "first_name": "کیان",
        "last_name": "مرادی",
        "email": "kian@taskora.dev"
      }
    }
  ]
}
```

خطاها: `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

### POST /api/task/:id/comments

ثبت کامنت روی تسک

> نویسنده همیشه کاربر واردشده است و از body خوانده نمی‌شود.

```http
POST /api/task/11/comments
```

Body:

```json
{
  "content": "تست شد و آماده‌ی انتشار است."
}
```

پاسخ `201`:

```json
{
  "message": "کامنت ثبت شد",
  "comment": {
    "content": "تست شد و آماده‌ی انتشار است.",
    "task_id": 11,
    "id": 60,
    "createdAt": "2026-12-29T18:21:48.273Z",
    "updatedAt": "2026-12-29T18:21:48.273Z",
    "deletedAt": null,
    "user_id": 1,
    "author": {
      "id": 1,
      "first_name": "نیلوفر",
      "last_name": "شریفی",
      "email": "admin@taskora.dev"
    }
  }
}
```

خطاها: `400` متن خالی · `403` بدون دسترسی به پروژه · `404` تسک پیدا نشد

## کامنت

### PATCH /api/comment/:id

ویرایش کامنت (فقط نویسنده)

```http
PATCH /api/comment/1
```

Body:

```json
{
  "content": "متن ویرایش‌شده"
}
```

پاسخ `200`:

```json
{
  "message": "کامنت ویرایش شد",
  "comment": {
    "id": 1,
    "content": "متن ویرایش‌شده",
    "task_id": 1,
    "createdAt": "2026-11-15T08:58:00.000Z",
    "updatedAt": "2026-12-29T18:21:48.400Z",
    "deletedAt": null,
    "user_id": 3,
    "author": {
      "id": 3,
      "first_name": "مهسا",
      "last_name": "توکلی",
      "email": "mahsa@taskora.dev"
    }
  }
}
```

خطاها: `400` متن خالی · `403` نویسنده نیستید · `404` کامنت پیدا نشد

### DELETE /api/comment/:id

حذف کامنت (نویسنده، مالک پروژه یا مدیر)

```http
DELETE /api/comment/1
```

پاسخ `200`:

```json
{
  "message": "کامنت حذف شد",
  "result": 1
}
```

خطاها: `403` اجازه‌ی حذف ندارید · `404` کامنت پیدا نشد

## تگ

### GET /api/tag

تگ‌ها با تعداد تسک هرکدام

| Query | توضیح |
|---|---|
| `search` | جست‌وجو در نام |

```http
GET /api/tag
```

پاسخ `200`:

```json
{
  "tags": [
    {
      "id": 1,
      "name": "بک‌اند",
      "color": "#1D4ED8",
      "createdAt": "2026-11-04T07:05:00.000Z",
      "updatedAt": "2026-11-04T07:05:00.000Z",
      "tasks_count": 11
    },
    {
      "id": 2,
      "name": "فرانت‌اند",
      "color": "#0F766E",
      "createdAt": "2026-11-04T07:05:00.000Z",
      "updatedAt": "2026-11-04T07:05:00.000Z",
      "tasks_count": 12
    }
  ]
}
```

خطاها: `401` وارد نشده

### POST /api/tag

ساخت تگ

```http
POST /api/tag
```

Body:

```json
{
  "name": "فوری",
  "color": "#BE123C"
}
```

پاسخ `201`:

```json
{
  "message": "تگ ساخته شد",
  "tag": {
    "name": "فوری",
    "color": "#BE123C",
    "id": 9,
    "createdAt": "2026-12-29T18:21:48.796Z",
    "updatedAt": "2026-12-29T18:21:48.796Z",
    "tasks_count": 0
  }
}
```

خطاها: `400` ورودی نامعتبر · `409` نام تکراری

### PATCH /api/tag/:id

ویرایش تگ (فقط مدیر)

```http
PATCH /api/tag/3
```

Body:

```json
{
  "color": "#DC2626"
}
```

پاسخ `200`:

```json
{
  "message": "تگ ویرایش شد",
  "tag": {
    "id": 3,
    "name": "باگ",
    "color": "#DC2626",
    "createdAt": "2026-11-04T07:05:00.000Z",
    "updatedAt": "2026-12-29T18:21:48.922Z",
    "tasks_count": 3
  }
}
```

خطاها: `400` ورودی نامعتبر · `403` فقط مدیر سیستم · `404` تگ پیدا نشد · `409` نام تکراری

### DELETE /api/tag/:id

حذف تگ از سیستم و همه‌ی تسک‌ها (فقط مدیر)

```http
DELETE /api/tag/3
```

پاسخ `200`:

```json
{
  "message": "تگ حذف شد",
  "result": 1
}
```

خطاها: `403` فقط مدیر سیستم · `404` تگ پیدا نشد

## کاربر

### GET /api/user

کاربران با تعداد پروژه و آمار تسک

| Query | توضیح |
|---|---|
| `search` | جست‌وجو در نام و ایمیل |
| `role` | admin \| member |
| `sort` | createdAt \| first_name \| open_tasks |
| `order` | asc \| desc |
| `page` | پیش‌فرض 1 |
| `limit` | پیش‌فرض 10، حداکثر 100 |

```http
GET /api/user?search=taskora&limit=2
```

پاسخ `200`:

```json
{
  "users": [
    {
      "id": 1,
      "first_name": "نیلوفر",
      "last_name": "شریفی",
      "email": "admin@taskora.dev",
      "role": "admin",
      "createdAt": "2026-10-30T06:30:00.000Z",
      "updatedAt": "2026-10-30T06:30:00.000Z",
      "projects_count": 2,
      "stats": {
        "total": 0,
        "todo": 0,
        "in_progress": 0,
        "done": 0,
        "overdue": 0,
        "progress": 0
      }
    },
    {
      "id": 2,
      "first_name": "آرش",
      "last_name": "کاویانی",
      "email": "arash@taskora.dev",
      "role": "member",
      "createdAt": "2026-10-31T07:13:00.000Z",
      "updatedAt": "2026-10-31T07:13:00.000Z",
      "projects_count": 4,
      "stats": {
        "total": 5,
        "todo": 1,
        "in_progress": 3,
        "done": 1,
        "overdue": 1,
        "progress": 20
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 2,
    "total": 8,
    "total_pages": 4
  }
}
```

خطاها: `400` پارامتر نامعتبر

### GET /api/user/:id

جزئیات کاربر با پروژه‌ها و تسک‌هایش

> پروژه‌ها و تسک‌ها فقط تا جایی نمایش داده می‌شوند که درخواست‌کننده هم به آن‌ها دسترسی دارد.

```http
GET /api/user/8
```

پاسخ `200`:

```json
{
  "user": {
    "id": 8,
    "first_name": "کیان",
    "last_name": "مرادی",
    "email": "kian@taskora.dev",
    "role": "member",
    "createdAt": "2026-11-06T06:31:00.000Z",
    "updatedAt": "2026-11-06T06:31:00.000Z",
    "projects_count": 2,
    "stats": {
      "total": 5,
      "todo": 2,
      "in_progress": 2,
      "done": 1,
      "overdue": 2,
      "progress": 20
    },
    "projects": [
      {
        "id": 2,
        "title": "اپلیکیشن رزرو کلینیک",
        "description": "رزرو آنلاین نوبت، یادآوری پیامکی و پنل مدیریت برای پزشکان.",
        "user_id": 3,
        "createdAt": "2026-11-19T06:50:00.000Z",
        "updatedAt": "2026-11-19T06:50:00.000Z",
        "deletedAt": null,
        "owner": {
          "id": 3,
          "first_name": "مهسا",
          "last_name": "توکلی",
          "email": "mahsa@taskora.dev"
        },
        "members_count": 3,
        "stats": {
          "total": 7,
          "todo": 3,
          "in_progress": 2,
          "done": 2,
          "overdue": 1,
          "progress": 29
        }
      }
    ],
    "tasks": [
      {
        "id": 12,
        "title": "ارسال پیامک یادآوری",
        "description": "ارسال پیامک یادآوری در پروژه‌ی «اپلیکیشن رزرو کلینیک». معیار پذیرش: در محیط آزمایشی بررسی و توسط مالک پروژه تأیید شود.",
        "status": "in_progress",
        "priority": "medium",
        "due_date": "2026-12-25",
        "project_id": 2,
        "assignee_id": 8,
        "createdAt": "2026-11-27T05:34:00.000Z",
        "updatedAt": "2026-11-27T05:34:00.000Z",
        "deletedAt": null,
        "is_overdue": true,
        "project": {
          "id": 2,
          "title": "اپلیکیشن رزرو کلینیک"
        },
        "assignee": {
          "id": 8,
          "first_name": "کیان",
          "last_name": "مرادی",
          "email": "kian@taskora.dev"
        },
        "tags": [
          {
            "id": 1,
            "name": "بک‌اند",
            "color": "#1D4ED8"
          }
        ],
        "comments_count": 0
      }
    ]
  }
}
```

خطاها: `404` کاربر پیدا نشد

### POST /api/user

ساخت کاربر توسط مدیر

```http
POST /api/user
```

Body:

```json
{
  "first_name": "بهار",
  "last_name": "اکبری",
  "email": "bahar@example.com",
  "password": "Bahar@12345",
  "role": "member"
}
```

پاسخ `201`:

```json
{
  "message": "کاربر ساخته شد",
  "user": {
    "first_name": "بهار",
    "last_name": "اکبری",
    "email": "bahar@example.com",
    "role": "member",
    "id": 9,
    "createdAt": "2026-12-29T18:21:49.498Z",
    "updatedAt": "2026-12-29T18:21:49.498Z",
    "projects_count": 0,
    "stats": {
      "total": 0,
      "todo": 0,
      "in_progress": 0,
      "done": 0,
      "overdue": 0,
      "progress": 0
    }
  }
}
```

خطاها: `400` ورودی نامعتبر · `403` فقط مدیر سیستم · `409` ایمیل تکراری

### PATCH /api/user/:id

ویرایش کاربر و نقش او (فقط مدیر)

```http
PATCH /api/user/8
```

Body:

```json
{
  "role": "admin"
}
```

پاسخ `200`:

```json
{
  "message": "کاربر ویرایش شد",
  "user": {
    "id": 8,
    "first_name": "کیان",
    "last_name": "مرادی",
    "email": "kian@taskora.dev",
    "role": "admin",
    "createdAt": "2026-11-06T06:31:00.000Z",
    "updatedAt": "2026-12-29T18:21:49.630Z",
    "projects_count": 2,
    "stats": {
      "total": 5,
      "todo": 2,
      "in_progress": 2,
      "done": 1,
      "overdue": 2,
      "progress": 20
    }
  }
}
```

خطاها: `400` ورودی نامعتبر · `403` فقط مدیر سیستم · `404` کاربر پیدا نشد · `409` ایمیل تکراری یا تغییر نقش خودتان

### DELETE /api/user/:id

حذف نرم کاربر؛ تسک‌هایش بدون مسئول می‌شوند (فقط مدیر)

```http
DELETE /api/user/8
```

پاسخ `200`:

```json
{
  "message": "کاربر حذف شد",
  "result": 1
}
```

خطاها: `403` فقط مدیر سیستم · `404` کاربر پیدا نشد · `409` حذف خودتان یا کاربری که مالک پروژه است

## ابزار توسعه

### POST /api/mock/reset

برگرداندن داده‌های آزمایشی به حالت اول

> فقط در Mock API وجود دارد و نباید در بک‌اند ساخته شود. بعد از آن باید دوباره وارد شوید.

```http
POST /api/mock/reset
```

پاسخ `200`:

```json
{
  "message": "داده‌ها به حالت اول برگشتند"
}
```

خطاها: `403` فقط مدیر سیستم

// Calls every endpoint against fresh seed data and writes the real responses to
// docs/API.md and src/mock/samples.json.
process.env.MOCK_PERSIST = "false";

import fs from "node:fs";

const { groups } = await import("../src/mock/contract.js");
const { dispatch } = await import("../src/mock/dispatch.js");
const { resetDb, Comment, Project, Task, User } = await import("../src/mock/db.js");

const BACKEND = { ready: "آماده", partial: "نیازمند تکمیل", todo: "ساخته نشده", mock: "فقط Mock" };
const login = (email) =>
  Object.fromEntries(
    dispatch({ method: "POST", path: "/auth/login", body: { email, password: "Taskora@123" } })
      .cookies.map(({ name, value }) => [name, value])
  );

// Long lists are cut to keep the docs readable
const shorten = (value, depth = 0) => {
  if (Array.isArray(value)) return value.slice(0, depth > 1 ? 1 : 2).map((item) => shorten(item, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, /Token$/.test(key) ? "<token>" : shorten(item, depth + 1)])
    );
  }
  return value;
};

const samples = {};
let md = `# Taskora API

> این فایل با \`npm run docs\` ساخته می‌شود؛ آن را دستی ویرایش نکنید. پاسخ‌ها خروجی واقعی Mock API هستند و فهرست‌های بلند کوتاه شده‌اند.

- آدرس پایه: \`/api\`
- احراز هویت: کوکی httpOnly با نام \`accessToken\`. به‌جز register، login و refresh همه‌ی مسیرها به ورود نیاز دارند و بدون آن \`401\` می‌دهند.
- دسترسی: نقش وجود ندارد. همه‌ی اعضای تیم همه‌چیز را می‌بینند و هر کس فقط پروژه‌ی خودش، تسک‌هایی که مسئولشان است، کامنت خودش و پروفایل خودش را تغییر می‌دهد. تسک بدون مسئول برای همه باز است.
- خطای اعتبارسنجی: \`400\` با \`{ status, message, errors: [{ field, message }] }\`
- بقیه‌ی خطاها: \`{ status, message }\`

## فهرست

| متد | مسیر | کار | وضعیت در بک‌اند |
|---|---|---|---|
${groups.flatMap((g) => g.routes).map((r) => `| ${r.method} | \`/api${r.path}\` | ${r.summary} | ${BACKEND[r.backend]} |`).join("\n")}
`;

for (const group of groups) {
  md += `\n## ${group.title}\n`;
  for (const route of group.routes) {
    resetDb();
    const { params = {}, query = {}, body, asAuthor } = route.sample ?? {};
    // Sign in as whoever is allowed to run the sample
    const ownerId = asAuthor
      ? Comment.findByPk(params.id).user_id
      : route.path.startsWith("/task/:id") ? Task.findByPk(params.id).assignee_id
      : route.path === "/project/:projectId" ? Project.findByPk(params.projectId).user_id : 1;
    const email = User.findByPk(ownerId).email;
    const path = route.path.replace(/:(\w+)/g, (_, name) => params[name]);
    const result = dispatch({ method: route.method, path, query, body, cookies: login(email) });
    if (result.status >= 400) throw new Error(`${route.method} ${path}: ${JSON.stringify(result.body)}`);

    const response = shorten(result.body);
    const search = new URLSearchParams(query).toString();
    const example = `${route.method} /api${path}${search ? `?${search}` : ""}`;
    samples[`${route.method} ${route.path}`] = { example, body: body ?? null, status: result.status, response };

    md += `\n### ${route.method} /api${route.path}\n\n${route.summary}\n\n`;
    if (route.note) md += `> ${route.note}\n\n`;
    if (route.query) md += `| Query | توضیح |\n|---|---|\n${route.query.map(([n, d]) => `| \`${n}\` | ${d.replaceAll("|", "\\|")} |`).join("\n")}\n\n`;
    md += `\`\`\`http\n${example}\n\`\`\`\n\n`;
    if (body) md += `Body:\n\n\`\`\`json\n${JSON.stringify(body, null, 2)}\n\`\`\`\n\n`;
    md += `پاسخ \`${result.status}\`:\n\n\`\`\`json\n${JSON.stringify(response, null, 2)}\n\`\`\`\n\n`;
    md += `خطاها: ${route.errors.map(([code, when]) => `\`${code}\` ${when}`).join(" · ")}\n`;
  }
}

fs.writeFileSync("docs/API.md", md);
fs.writeFileSync("src/mock/samples.json", JSON.stringify(samples, null, 1));
console.log(`Documented ${Object.keys(samples).length} endpoints.`);

process.env.MOCK_PERSIST = "false";

import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const { dispatch } = await import("../src/mock/dispatch.js");
const { resetDb } = await import("../src/mock/db.js");

const client = (cookies = {}) => {
  const call = (method) => (url, body) => {
    const [path, search = ""] = url.split("?");
    return dispatch({ method, path, query: Object.fromEntries(new URLSearchParams(search)), body, cookies });
  };
  return { get: call("GET"), post: call("POST"), patch: call("PATCH"), del: call("DELETE"), cookies };
};
const login = (name) => {
  const { status, cookies } = client().post("/auth/login", { email: `${name}@taskora.dev`, password: "Taskora@123" });
  assert.equal(status, 200);
  return client(Object.fromEntries(cookies.map((c) => [c.name, c.value])));
};

let arash, pouya, kian;
beforeEach(() => {
  resetDb();
  arash = login("arash"); // created project 1
  pouya = login("pouya"); // assignee of task 3, in project 1
  kian = login("kian"); // has nothing in project 1
});

test("auth: errors, register, refresh and logout", () => {
  assert.equal(client().get("/auth/me").status, 401);
  assert.equal(client().post("/auth/login", { email: "arash@taskora.dev", password: "wrong" }).status, 401);
  const invalid = client().post("/auth/register", { email: "x" });
  assert.equal(invalid.status, 400);
  assert.deepEqual([...new Set(invalid.body.errors.map((e) => e.field))].sort(), ["email", "first_name", "last_name", "password"]);

  const body = { first_name: "a", last_name: "b", email: " New@Example.com ", password: "12345678", role: "admin" };
  const created = client().post("/auth/register", body);
  assert.equal(created.status, 201);
  assert.equal(created.body.user.email, "new@example.com");
  assert.equal(created.body.user.role, undefined, "there are no roles");
  assert.equal(created.body.user.password, undefined);
  assert.equal(client().post("/auth/register", body).status, 409);

  const refreshed = client({ refreshToken: arash.cookies.refreshToken }).post("/auth/refresh");
  assert.equal(client({ accessToken: refreshed.body.accessToken }).get("/auth/me").status, 200);
  assert.equal(arash.post("/auth/logout").status, 200);
  assert.equal(arash.get("/auth/me").status, 401);
});

test("no response ever contains a password hash", () => {
  for (const url of ["/auth/me", "/user", "/user/2", "/project/1", "/task/3", "/dashboard"]) {
    assert.ok(!JSON.stringify(arash.get(url).body).includes("taskora-seed"), url);
  }
});

test("task detail joins project, owner, assignee, tags, comments and authors", () => {
  const { task } = arash.get("/task/3").body;
  assert.equal(task.project.id, 1);
  assert.equal(task.project.owner.id, 2);
  assert.equal(task.assignee.id, 4);
  assert.deepEqual(task.tags.map((t) => t.id), [1, 6]);
  assert.ok(task.comments.length > 0);
  assert.ok(task.comments.every((c) => c.author.first_name));
});

test("project detail stats agree with its tasks", () => {
  const { project } = arash.get("/project/1").body;
  assert.equal(project.owner.id, 2);
  assert.deepEqual(project.members.map((m) => m.id).sort(), [3, 4, 5, 7]);
  assert.equal(project.stats.total, project.tasks.length);
  assert.equal(project.stats.todo + project.stats.in_progress + project.stats.done, project.stats.total);
  assert.equal(project.stats.overdue, project.tasks.filter((t) => t.is_overdue).length);
  assert.ok(project.recent_activities.length > 0);
});

test("combined filters, sorting and pagination", () => {
  const { tasks } = arash.get("/task?status=in_progress&priority=high&tag_ids=1,6&project_id=1").body;
  assert.deepEqual(tasks.map((t) => t.id), [3]);

  const seen = [];
  let page = 1, last;
  do {
    const { body } = arash.get(`/task?limit=10&page=${page}&sort=due_date&order=asc`);
    seen.push(...body.tasks);
    last = body.pagination;
    page += 1;
  } while (page <= last.total_pages);
  assert.equal(seen.length, last.total);
  assert.equal(new Set(seen.map((t) => t.id)).size, last.total);
  assert.deepEqual(seen.map((t) => t.due_date), seen.map((t) => t.due_date).toSorted());

  assert.ok(arash.get("/task?assignee_id=me").body.tasks.every((t) => t.assignee.id === 2));
  assert.ok(arash.get("/task?assignee_id=none").body.tasks.every((t) => t.assignee === null));
  const overdue = arash.get("/task?overdue=true&limit=100").body.tasks;
  assert.ok(overdue.length > 0 && overdue.every((t) => t.is_overdue));
  for (const bad of ["page=0", "limit=500", "status=x", "sort=password", "due_from=2026-02-31", "tag_ids=a"]) {
    assert.equal(arash.get(`/task?${bad}`).status, 400, bad);
  }
});

test("status change is stored, logged and reflected in the dashboard", () => {
  const before = arash.get("/dashboard").body;
  assert.equal(pouya.patch("/task/3/status", { status: "done" }).status, 200);
  const after = arash.get("/dashboard").body;
  const count = (d, s) => d.tasks_by_status.find((x) => x.status === s).count;
  assert.equal(count(after, "done"), count(before, "done") + 1);
  assert.equal(after.completed_trend.at(-1).count, before.completed_trend.at(-1).count + 1);
  assert.equal(after.recent_activities[0].action, "task.status_changed");
  assert.equal(pouya.patch("/task/3/status", { status: "nope" }).status, 400);
});

test("tasks belong to their assignee; unassigned tasks are open to anyone", () => {
  for (const attempt of [
    () => arash.patch("/task/3", { title: "عنوان تازه" }), // even the project's creator
    () => arash.patch("/task/3/status", { status: "done" }),
    () => arash.patch("/task/3/assign", { assignee_id: 2 }),
    () => arash.post("/task/3/tags", { tag_id: 2 }),
    () => arash.del("/task/3/tags/1"),
    () => arash.del("/task/3"),
  ]) assert.equal(attempt().status, 403);

  assert.equal(pouya.patch("/task/3/assign", { assignee_id: 99 }).body.errors[0].field, "assignee_id");
  assert.equal(pouya.patch("/task/3/assign", {}).status, 400);
  assert.equal(pouya.patch("/task/3", { title: "عنوان تازه", assignee_id: 99 }).status, 400);
  assert.notEqual(pouya.get("/task/3").body.task.title, "عنوان تازه", "a rejected update changes nothing");

  assert.equal(pouya.patch("/task/3/assign", { assignee_id: null }).body.task.assignee, null);
  assert.equal(kian.patch("/task/3/assign", { assignee_id: 8 }).body.task.assignee.id, 8);
  assert.equal(pouya.patch("/task/3/status", { status: "done" }).status, 403);
});

test("tags and comments on a task", () => {
  assert.equal(pouya.post("/task/3/tags", { tag_id: 2 }).status, 201);
  assert.equal(pouya.post("/task/3/tags", { tag_id: 2 }).status, 409);
  assert.equal(pouya.post("/task/3/tags", { tag_id: 99 }).status, 400);
  assert.ok(!pouya.del("/task/3/tags/2").body.tags.some((t) => t.id === 2));
  assert.equal(pouya.del("/task/3/tags/2").status, 404);

  const { comment } = arash.post("/task/3/comments", { content: "سلام", user_id: 1 }).body;
  assert.equal(comment.author.id, 2, "author comes from the session");
  assert.equal(kian.patch(`/comment/${comment.id}`, { content: "x" }).status, 403);
  assert.equal(arash.post("/task/3/comments", { content: "  " }).status, 400);
  assert.equal(kian.del(`/comment/${comment.id}`).status, 403);
  assert.equal(arash.del(`/comment/${comment.id}`).status, 200);
});

test("everyone sees the same data and can add to any project", () => {
  for (const url of ["/project", "/task?limit=100", "/user", "/tag", "/dashboard"]) {
    assert.deepEqual(kian.get(url).body, arash.get(url).body, url);
  }
  assert.equal(kian.get("/project/1").status, 200);
  assert.equal(kian.post("/task", { title: "تسک تازه", project_id: 1, assignee_id: 3 }).status, 201);
  assert.equal(kian.post("/tag", { name: "فوری" }).status, 201);
  assert.equal(kian.patch("/tag/1", { color: "#000000" }).status, 200);
  assert.ok(!JSON.stringify(arash.get("/user/1").body).includes('"role"'));
});

test("projects belong to their creator, and deleting one removes its tasks", () => {
  assert.equal(kian.patch("/project/1", { title: "abc" }).status, 403);
  assert.equal(kian.del("/project/1").status, 403);
  assert.equal(arash.patch("/project/1", { title: "abc" }).status, 200);
  assert.equal(arash.del("/project/1").status, 200);
  assert.equal(arash.get("/task/3").status, 404);
  assert.equal(arash.get("/nothing").status, 404);
});

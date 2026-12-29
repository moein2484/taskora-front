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

let admin, arash, kian;
beforeEach(() => {
  resetDb();
  admin = login("admin");
  arash = login("arash"); // owns project 1, member of 2, 3, 6
  kian = login("kian"); // member of 2 and 5 only
});

test("auth: errors, register, refresh and logout", () => {
  assert.equal(client().get("/auth/me").status, 401);
  assert.equal(client().post("/auth/login", { email: "admin@taskora.dev", password: "wrong" }).status, 401);
  const invalid = client().post("/auth/register", { email: "x" });
  assert.equal(invalid.status, 400);
  assert.deepEqual([...new Set(invalid.body.errors.map((e) => e.field))].sort(), ["email", "first_name", "last_name", "password"]);

  const body = { first_name: "a", last_name: "b", email: " New@Example.com ", password: "12345678", role: "admin" };
  const created = client().post("/auth/register", body);
  assert.equal(created.status, 201);
  assert.equal(created.body.user.email, "new@example.com");
  assert.equal(created.body.user.role, "member", "role from the body must be ignored");
  assert.equal(created.body.user.password, undefined);
  assert.equal(client().post("/auth/register", body).status, 409);

  const refreshed = client({ refreshToken: arash.cookies.refreshToken }).post("/auth/refresh");
  assert.equal(client({ accessToken: refreshed.body.accessToken }).get("/auth/me").status, 200);
  assert.equal(arash.post("/auth/logout").status, 200);
  assert.equal(arash.get("/auth/me").status, 401);
});

test("no response ever contains a password hash", () => {
  for (const url of ["/auth/me", "/user", "/user/2", "/project/1", "/task/3", "/dashboard"]) {
    assert.ok(!JSON.stringify(admin.get(url).body).includes("taskora-seed"), url);
  }
});

test("task detail joins project, owner, assignee, tags, comments and authors", () => {
  const { task } = admin.get("/task/3").body;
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
  assert.equal(project.members.length, 4);
  assert.equal(project.stats.total, project.tasks.length);
  assert.equal(project.stats.todo + project.stats.in_progress + project.stats.done, project.stats.total);
  assert.equal(project.stats.overdue, project.tasks.filter((t) => t.is_overdue).length);
  assert.ok(project.recent_activities.length > 0);
});

test("combined filters, sorting and pagination", () => {
  const { tasks } = admin.get("/task?status=in_progress&priority=high&tag_ids=1,6&project_id=1").body;
  assert.deepEqual(tasks.map((t) => t.id), [3]);

  const seen = [];
  let page = 1, last;
  do {
    const { body } = admin.get(`/task?limit=10&page=${page}&sort=due_date&order=asc`);
    seen.push(...body.tasks);
    last = body.pagination;
    page += 1;
  } while (page <= last.total_pages);
  assert.equal(seen.length, last.total);
  assert.equal(new Set(seen.map((t) => t.id)).size, last.total);
  assert.deepEqual(seen.map((t) => t.due_date), seen.map((t) => t.due_date).toSorted());

  assert.ok(arash.get("/task?assignee_id=me").body.tasks.every((t) => t.assignee.id === 2));
  assert.ok(admin.get("/task?assignee_id=none").body.tasks.every((t) => t.assignee === null));
  const overdue = admin.get("/task?overdue=true&limit=100").body.tasks;
  assert.ok(overdue.length > 0 && overdue.every((t) => t.is_overdue));
  for (const bad of ["page=0", "limit=500", "status=x", "sort=password", "due_from=2026-02-31", "tag_ids=a"]) {
    assert.equal(admin.get(`/task?${bad}`).status, 400, bad);
  }
});

test("status change is stored, logged and reflected in the dashboard", () => {
  const before = admin.get("/dashboard").body;
  assert.equal(admin.patch("/task/3/status", { status: "done" }).status, 200);
  const after = admin.get("/dashboard").body;
  const count = (d, s) => d.tasks_by_status.find((x) => x.status === s).count;
  assert.equal(count(after, "done"), count(before, "done") + 1);
  assert.equal(after.completed_trend.at(-1).count, before.completed_trend.at(-1).count + 1);
  assert.equal(after.recent_activities[0].action, "task.status_changed");
  assert.equal(admin.patch("/task/3/status", { status: "nope" }).status, 400);
});

test("assignment only accepts people in the project, and a rejected update changes nothing", () => {
  assert.equal(arash.patch("/task/3/assign", { assignee_id: 8 }).body.errors[0].field, "assignee_id");
  assert.equal(arash.patch("/task/3/assign", { assignee_id: 5 }).body.task.assignee.id, 5);
  assert.equal(arash.patch("/task/3/assign", { assignee_id: null }).body.task.assignee, null);
  assert.equal(arash.patch("/task/3/assign", {}).status, 400);
  assert.equal(arash.patch("/task/3", { title: "عنوان تازه", assignee_id: 8 }).status, 400);
  assert.notEqual(arash.get("/task/3").body.task.title, "عنوان تازه");
});

test("tags and comments on a task", () => {
  assert.equal(arash.post("/task/3/tags", { tag_id: 2 }).status, 201);
  assert.equal(arash.post("/task/3/tags", { tag_id: 2 }).status, 409);
  assert.equal(arash.post("/task/3/tags", { tag_id: 99 }).status, 400);
  assert.ok(!arash.del("/task/3/tags/2").body.tags.some((t) => t.id === 2));
  assert.equal(arash.del("/task/3/tags/2").status, 404);

  const { comment } = arash.post("/task/3/comments", { content: "سلام", user_id: 1 }).body;
  assert.equal(comment.author.id, 2, "author comes from the session");
  assert.equal(admin.patch(`/comment/${comment.id}`, { content: "x" }).status, 403);
  assert.equal(arash.post("/task/3/comments", { content: "  " }).status, 400);
  assert.equal(admin.del(`/comment/${comment.id}`).status, 200);
});

test("access: outsiders, members and owners", () => {
  assert.equal(kian.get("/project/1").status, 403);
  assert.equal(kian.get("/task/3").status, 403);
  assert.equal(kian.patch("/project/2", { title: "abc" }).status, 403, "members cannot edit the project");
  assert.equal(kian.get("/project").body.pagination.total, 2);
  assert.ok(kian.get("/task?limit=100").body.tasks.every((t) => [2, 5].includes(t.project_id)));
  assert.equal(kian.post("/user", {}).status, 400);
  assert.equal(kian.del("/user/2").status, 403);
  assert.equal(kian.del("/tag/1").status, 403);
});

test("members: add, duplicate, remove unassigns tasks", () => {
  assert.equal(arash.post("/project/1/members", { user_id: 8 }).status, 201);
  assert.equal(arash.post("/project/1/members", { user_id: 8 }).status, 409);
  assert.equal(arash.del("/project/1/members/4").status, 200);
  assert.equal(arash.get("/task/3").body.task.assignee, null);
});

test("deletes are soft and cascade", () => {
  assert.equal(admin.del("/user/2").status, 409, "project owners cannot be deleted");
  assert.equal(admin.del("/user/1").status, 409);
  assert.equal(admin.del("/user/8").status, 200);
  assert.equal(kian.get("/auth/me").status, 401);
  assert.equal(client().post("/auth/register", { first_name: "a", last_name: "b", email: "kian@taskora.dev", password: "12345678" }).status, 409);
  assert.equal(admin.get("/project/5").status, 200);

  assert.equal(arash.del("/project/1").status, 200);
  assert.equal(admin.get("/task/3").status, 404);
  assert.equal(admin.get("/nothing").status, 404);
});

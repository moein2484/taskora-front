import fs from "node:fs";
import path from "node:path";
import { createSeed } from "./seed.js";

const FILE = path.join(process.cwd(), ".mock-data", "db.json");
const PARANOID = new Set(["users", "projects", "tasks", "comments", "tags"]);
const persist = () => process.env.MOCK_PERSIST !== "false";

// globalThis keeps one instance across hot reloads and route bundles
const store = () => {
  if (!globalThis.__taskoraDb) {
    let data;
    if (persist() && fs.existsSync(FILE)) {
      try {
        data = JSON.parse(fs.readFileSync(FILE, "utf8"));
      } catch (error) {
        console.warn("Mock DB file is unreadable, seeding again:", error.message);
      }
    }
    globalThis.__taskoraDb = data ?? createSeed();
    save();
  }
  return globalThis.__taskoraDb;
};

let warned = false;
export const save = () => {
  if (!persist()) return;
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(globalThis.__taskoraDb));
  } catch (error) {
    // Read-only hosts: keep working from memory
    if (!warned) console.warn("Mock DB is memory-only:", error.message);
    warned = true;
  }
};

export const resetDb = () => {
  globalThis.__taskoraDb = createSeed();
  save();
};

const matches = (row, where) =>
  typeof where === "function"
    ? where(row)
    : Object.entries(where).every(([key, value]) => row[key] === value);

// A small Sequelize-like model: findAll, findOne, findByPk, create, update, destroy
const model = (table) => {
  const visible = (row, paranoid) => !PARANOID.has(table) || !paranoid || !row.deletedAt;
  const api = {
    findAll: ({ where = {}, paranoid = true } = {}) =>
      store()[table].filter((row) => visible(row, paranoid) && matches(row, where)),
    findOne: (options) => api.findAll(options)[0] ?? null,
    findByPk: (id, options = {}) => api.findOne({ ...options, where: { id: Number(id) } }),
    create(values) {
      const now = new Date().toISOString();
      const db = store();
      const row = { ...values };
      if (db.sequences[table] !== undefined) {
        db.sequences[table] += 1;
        row.id = db.sequences[table];
        row.createdAt = now;
        row.updatedAt = now;
        if (PARANOID.has(table)) row.deletedAt = null;
      }
      db[table].push(row);
      return row;
    },
    update(row, values) {
      for (const [key, value] of Object.entries(values)) {
        if (value !== undefined) row[key] = value;
      }
      row.updatedAt = new Date().toISOString();
      return row;
    },
    destroy({ where }) {
      const rows = api.findAll({ where });
      if (PARANOID.has(table)) {
        const now = new Date().toISOString();
        rows.forEach((row) => (row.deletedAt = now));
      } else {
        const removed = new Set(rows);
        store()[table] = store()[table].filter((row) => !removed.has(row));
      }
      return rows.length;
    },
  };
  return api;
};

export const User = model("users");
export const Project = model("projects");
export const ProjectMember = model("project_members");
export const Task = model("tasks");
export const Tag = model("tags");
export const TaskTag = model("task_tags");
export const Comment = model("comments");
export const Activity = model("activities");
export const Session = model("sessions");

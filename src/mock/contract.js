import auth from "./routes/auth.js";
import dashboard from "./routes/dashboard.js";
import { commentRoutes, mockRoutes, tagRoutes, userRoutes } from "./routes/misc.js";
import project from "./routes/project.js";
import task from "./routes/task.js";

// One definition per endpoint. The router, docs/API.md and the /api-docs page all read from here.
export const groups = [
  { name: "Auth", title: "احراز هویت", routes: auth },
  { name: "Dashboard", title: "داشبورد", routes: dashboard },
  { name: "Project", title: "پروژه", routes: project },
  { name: "Task", title: "تسک", routes: task },
  { name: "Comment", title: "کامنت", routes: commentRoutes },
  { name: "Tag", title: "تگ", routes: tagRoutes },
  { name: "User", title: "کاربر", routes: userRoutes },
  { name: "Mock", title: "ابزار توسعه", routes: mockRoutes },
];

export const routes = groups.flatMap((group) => group.routes);

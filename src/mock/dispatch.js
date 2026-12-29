import { routes } from "./contract.js";
import { Session, User, save } from "./db.js";
import { AppError } from "./errors.js";

const table = routes.map((route) => ({ route, parts: route.path.split("/").filter(Boolean) }));

// Static segments win over params, so /task/project/1 never matches /task/:id/...
const findRoute = (method, path) => {
  const segments = path.split("/").filter(Boolean);
  const candidates = table
    .filter(({ route, parts }) =>
      route.method === method &&
      parts.length === segments.length &&
      parts.every((part, i) => part.startsWith(":") || part === segments[i]))
    .sort((a, b) => a.parts.filter((p) => p.startsWith(":")).length - b.parts.filter((p) => p.startsWith(":")).length);
  if (!candidates.length) throw new AppError("مسیر پیدا نشد", 404);
  const { route, parts } = candidates[0];
  const params = {};
  parts.forEach((part, i) => part.startsWith(":") && (params[part.slice(1)] = segments[i]));
  return { route, params };
};

const authenticate = (cookies) => {
  if (!cookies.accessToken) throw new AppError("لطفا وارد حساب کاربری خود شوید", 401);
  const session = Session.findOne({
    where: (row) => row.token === cookies.accessToken && row.type === "access" && row.expires_at > Date.now(),
  });
  const user = session && User.findByPk(session.user_id);
  if (!user) throw new AppError("توکن نامعتبر یا منقضی شده است", 401);
  return user;
};

const validate = (schema, value) => schema.validateSync(value ?? {}, { abortEarly: false, stripUnknown: true });

// Mirrors middlewares/errorHandler.js of the backend
const toErrorResponse = (error) => {
  if (error.name === "ValidationError") {
    const list = error.inner.length ? error.inner : [error];
    return {
      status: 400,
      body: {
        status: "fail",
        message: "Validation failed",
        errors: list.map(({ path, message }) => ({ field: path ?? "", message })),
      },
    };
  }
  if (error.isOperational) {
    return {
      status: error.statusCode,
      body: { status: error.status, message: error.message, ...(error.errors && { errors: error.errors }) },
    };
  }
  console.error(error);
  return { status: 500, body: { status: "error", message: "Internal Server Error" } };
};

// Handlers are synchronous, so two requests can never interleave inside one.
export const dispatch = ({ method, path, query = {}, body, cookies = {} }) => {
  try {
    const { route, params } = findRoute(method, path);
    const user = route.auth === false ? null : authenticate(cookies);
    const result = route.handler({
      user,
      params,
      cookies,
      query: route.querySchema ? validate(route.querySchema, query) : query,
      body: route.bodySchema ? validate(route.bodySchema, body) : undefined,
    });
    // Responses are copies; callers can never change stored rows
    const response = { ...result, body: JSON.parse(JSON.stringify(result.body)) };
    if (method !== "GET") save();
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
};

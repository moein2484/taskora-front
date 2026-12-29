import { NextResponse } from "next/server";
import { dispatch } from "@/mock/dispatch.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (status, message) =>
  NextResponse.json({ status: status < 500 ? "fail" : "error", message }, { status });

const handler = async (request, { params }) => {
  const { path } = await params;

  const latency = Number(process.env.MOCK_LATENCY_MS ?? 250);
  if (latency > 0) await new Promise((resolve) => setTimeout(resolve, latency));

  // Send "x-mock-error: 500" to see how the client copes with a failing server
  const forced = Number(request.headers.get("x-mock-error"));
  if (forced >= 400 && forced <= 599) return fail(forced, "خطای شبیه‌سازی‌شده");

  let body;
  if (request.method !== "GET") {
    const text = await request.text();
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      return fail(400, "بدنه‌ی درخواست JSON معتبر نیست");
    }
  }

  const result = dispatch({
    method: request.method,
    path: `/${path.join("/")}`,
    query: Object.fromEntries(request.nextUrl.searchParams),
    body,
    cookies: Object.fromEntries(request.cookies.getAll().map(({ name, value }) => [name, value])),
  });

  const response = NextResponse.json(result.body, { status: result.status });
  for (const { name, value, maxAge } of result.cookies ?? []) {
    response.cookies.set(name, value, { httpOnly: true, sameSite: "lax", path: "/", maxAge });
  }
  return response;
};

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };

import { timingSafeEqual } from "node:crypto";

export function requireAdmin(request: Request): Response | null {
  const expected = process.env.ADMIN_TOKEN?.trim() ?? "";
  if (!expected) {
    return Response.json({ error: "Admin API is not configured." }, { status: 503 });
  }
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

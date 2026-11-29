import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, callBackend, failure, isSameOrigin, sessionCookieOptions } from "@/lib/server/backend";

// Backend-for-frontend: browser memanggil /api/proxy/<path>, route ini
// meneruskan ke backend-utama /api/<path> dengan JWT dari cookie httpOnly.
// Hanya endpoint dashboard (admin/* dan auth/me) yang boleh diteruskan.

const ALLOWED_PREFIXES = ["admin", "auth/me"];
/**
 * Endpoint non-admin yang dipakai dashboard, dibatasi per method:
 * ulasan tempat (baca & moderasi hapus). Fitur AI hanya untuk aplikasi mobile.
 */
const ALLOWED_EXTRA: { pattern: RegExp; methods: string[] }[] = [
  { pattern: /^tempat\/\d+\/ulasan$/, methods: ["GET"] },
  { pattern: /^ulasan\/\d+$/, methods: ["DELETE"] },
];
const SEGMENT = /^[A-Za-z0-9_\-.%]+$/;

const isAllowed = (path: string, method: string) =>
  ALLOWED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)) ||
  ALLOWED_EXTRA.some((rule) => rule.pattern.test(path) && rule.methods.includes(method));

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  if (!path.every((segment) => SEGMENT.test(segment) && segment !== "." && segment !== "..")) {
    return failure(400, "VALIDATION_ERROR", "Path tidak valid.");
  }
  const joined = path.join("/");
  if (!isAllowed(joined, request.method)) {
    return failure(404, "NOT_FOUND", "Endpoint tidak ditemukan.");
  }
  if (request.method !== "GET" && !isSameOrigin(request)) {
    return failure(403, "FORBIDDEN", "Permintaan ditolak.");
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return failure(401, "UNAUTHORIZED", "Sesi berakhir. Silakan login kembali.");

  const headers: Record<string, string> = { Authorization: `Bearer ${token}`, Accept: "application/json" };
  const contentType = request.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType; // termasuk boundary multipart

  const res = await callBackend(`/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "DELETE" ? undefined : await request.arrayBuffer(),
  });

  const response = new NextResponse(await res.arrayBuffer(), {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" },
  });
  // Token kedaluwarsa / akun dinonaktifkan: hapus cookie agar diarahkan ke login.
  if (res.status === 401) response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return response;
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };

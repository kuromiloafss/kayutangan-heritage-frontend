import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, callBackend, failure, isSameOrigin, sessionCookieOptions } from "@/lib/server/backend";

// POST /api/auth/login  { identifier, kata_sandi }
// Login ke backend-utama, hanya role admin yang boleh masuk dashboard.
// Token disimpan di cookie httpOnly (tidak bisa dibaca JavaScript browser).
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return failure(403, "FORBIDDEN", "Permintaan ditolak.");

  const body = (await request.json().catch(() => null)) as { identifier?: unknown; kata_sandi?: unknown } | null;
  const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";
  const kataSandi = typeof body?.kata_sandi === "string" ? body.kata_sandi : "";
  if (!identifier || !kataSandi) {
    return failure(400, "VALIDATION_ERROR", "Email/username dan password wajib diisi.");
  }

  const res = await callBackend("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, kata_sandi: kataSandi }),
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) {
    return NextResponse.json(
      payload ?? { success: false, message: "Gagal masuk.", error: { code: "INTERNAL_ERROR" } },
      { status: res.status >= 400 ? res.status : 502 },
    );
  }

  const { token, expires_in: expiresIn, user } = payload.data ?? {};
  if (typeof token !== "string" || !user) return failure(502, "INTERNAL_ERROR", "Respons login tidak valid.");
  if (user.role !== "admin") {
    return failure(403, "FORBIDDEN", "Akun ini tidak memiliki akses ke dashboard admin.");
  }

  const response = NextResponse.json({ success: true, message: "Berhasil masuk.", data: { user } });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(typeof expiresIn === "number" ? expiresIn : 60 * 60 * 24));
  return response;
}

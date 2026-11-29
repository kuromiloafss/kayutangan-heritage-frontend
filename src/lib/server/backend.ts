// HANYA untuk kode server (route handler / proxy). Jangan di-import dari
// komponen client: URL backend & token sesi tidak boleh sampai ke browser.
import { NextResponse, type NextRequest } from "next/server";

/** Base URL REST API backend-utama, mis. http://127.0.0.1:3000/api */
export const BACKEND_API_URL = (process.env.BACKEND_API_URL || "http://127.0.0.1:3000/api").replace(/\/+$/, "");

/** Cookie httpOnly berisi JWT admin. */
export const SESSION_COOKIE = "kh_admin_session";

export const sessionCookieOptions = (maxAgeSeconds: number) => ({
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: maxAgeSeconds,
});

/** Respons gagal dengan format yang sama seperti backend. */
export function failure(status: number, code: string, message: string) {
  return NextResponse.json({ success: false, message, error: { code } }, { status });
}

/**
 * Proteksi CSRF untuk request yang mengubah data: header Origin wajib ada
 * dan sama dengan host aplikasi ini (cookie juga SameSite=Strict).
 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** fetch ke backend dengan timeout; error jaringan dijadikan respons 503. */
export async function callBackend(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${BACKEND_API_URL}${path}`, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return Response.json(
      { success: false, message: "Server tidak dapat dihubungi. Coba lagi nanti.", error: { code: "BACKEND_UNAVAILABLE" } },
      { status: 503 },
    );
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, failure, isSameOrigin, sessionCookieOptions } from "@/lib/server/backend";

// POST /api/auth/logout — menghapus cookie sesi admin.
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return failure(403, "FORBIDDEN", "Permintaan ditolak.");
  const response = NextResponse.json({ success: true, message: "Berhasil keluar.", data: null });
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return response;
}

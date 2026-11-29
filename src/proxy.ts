import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/backend";
import { safeNext, verifyAdminSession } from "@/lib/server/session";

// Proteksi server-side seluruh halaman admin (/dashboard dan semua subroute):
// token di cookie httpOnly diverifikasi ke backend-utama (valid, aktif, role
// admin) di SETIAP request halaman — bukan sekadar cek keberadaan cookie.
// Respons dashboard tidak boleh di-cache agar tombol Back setelah logout
// tidak menampilkan halaman lama.

/** URL lama ?tab=<menu> → /dashboard/<menu>. */
const LEGACY_TABS = new Set(["tempat", "kategori", "tiket", "pendapatan", "pengguna"]);

const NO_STORE = "no-store, no-cache, max-age=0, must-revalidate, private";

function toLogin(request: NextRequest, reason?: string) {
  const url = new URL("/", request.url);
  const { pathname } = request.nextUrl;
  if (pathname !== "/dashboard") url.searchParams.set("next", pathname);
  if (reason) url.searchParams.set("alasan", reason);
  const response = NextResponse.redirect(url);
  // Cookie tidak valid / kedaluwarsa dihapus agar tidak dipakai lagi.
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  response.headers.set("Cache-Control", NO_STORE);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (pathname.startsWith("/dashboard")) {
    const tab = searchParams.get("tab");
    if (pathname === "/dashboard" && tab) {
      const url = new URL(LEGACY_TABS.has(tab) ? `/dashboard/${tab}` : "/dashboard", request.url);
      return NextResponse.redirect(url, 308);
    }
    if (!token) return toLogin(request);
    const session = await verifyAdminSession(token);
    if (session.status === "unavailable") return toLogin(request, "server");
    if (session.status !== "admin") return toLogin(request, "sesi");
    const response = NextResponse.next();
    response.headers.set("Cache-Control", NO_STORE);
    response.headers.set("Pragma", "no-cache");
    return response;
  }

  // Halaman login: sesi admin yang masih valid langsung masuk dashboard.
  if (pathname === "/" && token) {
    const session = await verifyAdminSession(token);
    if (session.status === "admin") {
      return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), request.url));
    }
    const response = NextResponse.next();
    if (session.status === "invalid") response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard", "/dashboard/:path*"],
};

// HANYA untuk kode server. Verifikasi sesi admin ke backend-utama: token
// harus valid, akun aktif, dan role "admin". Dipakai proxy.ts & layout
// dashboard (lapisan kedua). Backend tetap memverifikasi setiap endpoint.
import { callBackend } from "./backend";

export type SessionCheck =
  | { status: "admin"; user: { id: number; nama_lengkap?: string; role: string } }
  | { status: "invalid" } // tidak ada / kedaluwarsa / dicabut / bukan admin
  | { status: "unavailable" }; // backend tidak dapat dihubungi

export async function verifyAdminSession(token: string | undefined): Promise<SessionCheck> {
  if (!token) return { status: "invalid" };
  const res = await callBackend("/auth/me", {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });
  if (res.status === 503) return { status: "unavailable" };
  if (!res.ok) return { status: "invalid" };
  const body = (await res.json().catch(() => null)) as { data?: { id: number; role?: string; nama_lengkap?: string } } | null;
  const user = body?.data;
  if (!user || user.role !== "admin") return { status: "invalid" };
  return { status: "admin", user: { id: user.id, nama_lengkap: user.nama_lengkap, role: user.role } };
}

/** Hanya path internal dashboard yang boleh jadi tujuan setelah login (cegah open redirect). */
export function safeNext(next: string | null | undefined): string {
  if (!next || !/^\/dashboard(\/[a-z0-9-]+)*\/?$/.test(next)) return "/dashboard";
  return next;
}

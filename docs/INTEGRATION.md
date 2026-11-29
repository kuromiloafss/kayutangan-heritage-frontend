# Integrasi Dashboard Admin dengan Backend Utama

Semua data dashboard berasal dari **backend-utama** (kontrak: `backend-utama/README.md`).
Web tidak terhubung ke database dan tidak menyimpan secret di browser.

## Menjalankan

```bash
cp .env.example .env.local     # BACKEND_API_URL=http://127.0.0.1:3000/api
npm install
npm run dev                    # http://localhost:3001  (port 3000 dipakai backend)
```

Login memakai akun **role admin** (`npm run seed:admin` di backend-utama).

> `BACKEND_API_URL` juga dipakai rewrite `/uploads/*`, yang dihitung **saat build**.
> Set variabel ini sebelum `npm run build` di server production.

## Arsitektur (Backend-for-Frontend)

```
Browser ──► Next.js (/api/auth/*, /api/proxy/*, /uploads/*) ──► backend-utama /api
```

| Lapisan | Lokasi |
|---|---|
| Halaman (App Router) | `src/app/**` |
| Komponen UI | `src/components/**`, `src/features/*/components/**` |
| Hooks (state halaman) | `src/hooks/**` |
| Services (pemetaan DTO backend → tipe UI) | `src/services/**` |
| API client & error | `src/lib/api/client.ts` |
| Tipe API & tipe UI | `src/types/api.types.ts`, `src/types/*.types.ts` |
| BFF server (login, logout, proxy) | `src/app/api/**`, `src/lib/server/backend.ts` |
| Proteksi halaman | `src/proxy.ts` (Next 16, pengganti middleware) |

## Fitur → endpoint

| Menu | Endpoint backend |
|---|---|
| Login / logout | `POST /auth/login` (hanya role admin), cookie dihapus saat logout |
| Dashboard | `GET /admin/dashboard/ringkasan?dari=&sampai=` |
| Kelola Tempat | `GET/POST/PUT/DELETE /admin/tempat`, `POST /admin/tempat/:id/foto` |
| Kelola Rute | `GET/POST/PUT/DELETE /admin/rute`, `POST /admin/rute/:id/gambar` |
| Peta titik rute (`?tab=rute&peta=<id>`) | `GET /admin/rute?kategori_id=&dengan_titik=1`, `POST /admin/rute/:id/titik`, `PUT/DELETE /admin/titik-rute/:id`, `PUT /admin/rute/:id/titik/urutan` |
| Kelola Kategori | `GET/POST/PUT/DELETE /admin/kategori` |
| Kelola Tiket | `GET /admin/tiket`, `PUT /admin/verifikasi-tiket/:kode`, `PUT /admin/tolak-tiket/:kode` |
| Laporan Pendapatan | `GET /admin/pendapatan?dari=&sampai=` |
| Pengguna | `GET/POST /admin/users`, `PUT /admin/users/:id` (status), `DELETE /admin/users/:id` |

Kolom **Lokasi** pada form tempat/rute diisi koordinat `latitude, longitude`
(mis. `-7.9784, 112.6304`). Badge status di tabel tempat/rute dapat diklik untuk
mengubah Aktif ↔ Nonaktif. Tombol edit pada tabel pengguna mengaktifkan/menonaktifkan akun.

## Peta (OpenStreetMap, gratis)

Editor titik rute memakai `leaflet` + `react-leaflet` (dimuat client-side lewat
`next/dynamic` dengan `ssr: false`) dan tile OpenStreetMap — tanpa Google Maps API.
Pilih kategori → rute, lalu klik peta / geser pin: latitude & longitude di form
ter-update real-time, dan mengetik koordinat memindahkan pin. Garis hijau menunjukkan
urutan rute aktif; rute lain di kategori yang sama tampil abu-abu putus-putus.

## Keamanan

- JWT admin di cookie **httpOnly, SameSite=Strict** (Secure di production); tidak bisa dibaca JavaScript.
- Proxy hanya meneruskan `admin/*` dan `auth/me`; path traversal ditolak; request yang mengubah data wajib header `Origin` yang sama (CSRF).
- URL backend hanya ada di env server (tanpa `NEXT_PUBLIC_`), tidak masuk bundle browser.
- 401 dari backend menghapus cookie dan mengarahkan kembali ke halaman login.

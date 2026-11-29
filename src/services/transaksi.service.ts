// Tiket (daftar, transaksi, scanner QR), pengguna, dashboard & laporan pendapatan.
import { api, authApi } from "@/lib/api/client";
import { formatRupiah, formatTanggal, formatTanggalWaktu } from "@/lib/format";
import type {
  DashboardDto,
  Paged,
  PendapatanDto,
  PesananDto,
  ScanDto,
  ScanResultDto,
  StatusPembayaranDto,
  StatusPesananDto,
  TiketDetailDto,
  TiketDto,
  UserDto,
} from "@/types/api.types";
import type { ActiveStatus, TransactionStatus } from "@/types/common.types";
import type { TransaksiItem } from "@/types/pendapatan.types";
import type { PenggunaFormData, UserItem } from "@/types/pengguna.types";
import type { OrderItem, ScanResult, TicketItem } from "@/types/tickets.types";

export type Range = { dari?: string; sampai?: string };

export function toTransactionStatus(status: StatusPembayaranDto): TransactionStatus {
  switch (status) {
    case "Berhasil":
      return "Berhasil";
    case "Menunggu Verifikasi Admin":
      return "Perlu Verifikasi";
    case "Menunggu":
      return "Menunggu";
    default:
      return "Gagal";
  }
}

// ---------------- Auth ----------------

export const authService = {
  login: (identifier: string, password: string) =>
    authApi<{ user: { nama_lengkap: string; email: string } }>("login", { identifier, kata_sandi: password }),
  logout: () => authApi<null>("logout"),
};

// ---------------- Tiket (tanpa verifikasi manual) ----------------

const PEMBAYARAN_LABEL: Record<string, string> = {
  Berhasil: "Berhasil",
  Menunggu: "Menunggu",
  "Menunggu Verifikasi Admin": "Menunggu Verifikasi (sistem lama)",
  Batal: "Batal",
};

export const toTicket = (dto: TiketDto): TicketItem => ({
  id: dto.id,
  ticketCode: dto.kode_tiket,
  orderCode: dto.kode_pesanan,
  buyerName: dto.pemesan?.nama_lengkap || dto.nama_pengunjung,
  email: dto.pemesan?.email ?? null,
  visitorName: dto.nama_pengunjung,
  visitDate: formatTanggal(dto.tanggal_kunjungan),
  visitDateRaw: dto.tanggal_kunjungan,
  category: dto.kategori_pengunjung,
  ticketCount: dto.jumlah_tiket,
  totalPrice: formatRupiah(dto.total_harga),
  paymentStatus: PEMBAYARAN_LABEL[dto.status_pembayaran] ?? dto.status_pembayaran,
  paymentMethod: dto.metode_pembayaran ?? "-",
  paidAt: dto.dibayar_pada ? formatTanggalWaktu(dto.dibayar_pada) : "-",
  usageStatus: dto.status_penggunaan,
  firstCheckIn: dto.check_in_pertama ? formatTanggalWaktu(dto.check_in_pertama) : "-",
});

const PESANAN_LABEL: Record<StatusPesananDto, string> = {
  MENUNGGU_PEMBAYARAN: "Menunggu Pembayaran",
  DIBAYAR: "Dibayar",
  GAGAL: "Gagal",
  DIBATALKAN: "Dibatalkan",
  KEDALUWARSA: "Kedaluwarsa",
};
export const statusPesananLabel = (status: StatusPesananDto) => PESANAN_LABEL[status] ?? status;

const toOrder = (dto: PesananDto): OrderItem => ({
  orderCode: dto.kode_pesanan,
  buyerName: dto.nama_pemesan,
  email: dto.email_pemesan,
  visitDate: formatTanggal(dto.tanggal_kunjungan),
  ticketCount: dto.jumlah_tiket,
  total: formatRupiah(dto.total),
  status: dto.status,
  paymentMethod: dto.pembayaran?.metode_label ?? "-",
  paymentStatus: dto.pembayaran?.status ?? "-",
  createdAt: formatTanggalWaktu(dto.created_at),
  ticketCode: dto.kode_tiket,
});

const toScanResult = (dto: ScanResultDto): ScanResult => ({
  result: dto.hasil,
  label: dto.label,
  message: dto.pesan,
  canEnter: dto.boleh_masuk,
  ticket: dto.tiket ? toTicket(dto.tiket) : null,
  todayScans: dto.riwayat_hari_ini,
});

export type TicketFilter = Range & { q?: string; status_penggunaan?: string };

export const tiketService = {
  async list(filter: TicketFilter): Promise<TicketItem[]> {
    const query = Object.fromEntries(Object.entries({ ...filter, limit: 100 }).filter(([, v]) => v !== undefined && v !== ""));
    const data = await api<Paged<TiketDto>>("admin/tiket", { query });
    return data.items.map(toTicket);
  },
  async detail(kode: string): Promise<{ ticket: TicketItem; scans: ScanDto[] }> {
    const dto = await api<TiketDetailDto>(`admin/tiket/${encodeURIComponent(kode)}`);
    return { ticket: toTicket(dto), scans: dto.riwayat_scan };
  },
  async orders(filter: { q?: string; status?: string }): Promise<OrderItem[]> {
    const query = Object.fromEntries(Object.entries({ ...filter, limit: 100 }).filter(([, v]) => v !== undefined && v !== ""));
    const data = await api<Paged<PesananDto>>("admin/pesanan", { query });
    return data.items.map(toOrder);
  },
  /** Kirim isi QR ke backend: validasi status (tanpa check-in). */
  validateScan: async (qr: string) =>
    toScanResult(await api<ScanResultDto>("admin/tiket/scan/validasi", { method: "POST", body: { qr } })),
  /** Konfirmasi masuk: check-in pertama / re-entry (keputusan di backend). */
  confirmScan: async (qr: string) =>
    toScanResult(await api<ScanResultDto>("admin/tiket/scan/konfirmasi", { method: "POST", body: { qr } })),
};

// ---------------- Pengguna ----------------

const toUser = (dto: UserDto): UserItem => ({
  id: dto.id,
  name: dto.nama_lengkap,
  email: dto.email,
  status: dto.status_akun,
  phone: dto.nomor_telepon,
  role: dto.role,
  joinedAt: dto.created_at ? formatTanggal(dto.created_at) : undefined,
});

/** Kelola Pengguna = akun ADMIN saja (difilter Backend Utama). */
export const penggunaService = {
  async list(): Promise<UserItem[]> {
    const data = await api<Paged<UserDto>>("admin/users", { query: { limit: 100 } });
    return data.items.map(toUser);
  },
  create: (form: PenggunaFormData) =>
    api<UserDto>("admin/users", {
      method: "POST",
      body: {
        nama_lengkap: form.fullName,
        email: form.email,
        nomor_telepon: form.phoneNumber,
        kata_sandi: form.password,
      },
    }),
  setStatus: (id: number, status: ActiveStatus) =>
    api<UserDto>(`admin/users/${id}`, { method: "PUT", body: { status_akun: status } }),
  remove: (id: number) => api<null>(`admin/users/${id}`, { method: "DELETE" }),
};

// ---------------- Dashboard & pendapatan ----------------

export const laporanService = {
  dashboard: (range: Range) => api<DashboardDto>("admin/dashboard/ringkasan", { query: range }),
  async pendapatan(range: Range): Promise<{ data: PendapatanDto; transaksi: TransaksiItem[] }> {
    const data = await api<PendapatanDto>("admin/pendapatan", { query: range });
    const transaksi: TransaksiItem[] = data.transaksi.map((row) => ({
      id: row.id,
      ticketCode: row.kode_tiket,
      buyerName: row.nama_pemesan,
      date: formatTanggal(row.created_at),
      category: row.kategori_pengunjung === "Lokal" ? "Warlok" : "Turis",
      paymentMethod: row.metode_pembayaran ?? "-",
      status: toTransactionStatus(row.status_pembayaran),
      price: formatRupiah(row.total_harga),
    }));
    return { data, transaksi };
  },
};

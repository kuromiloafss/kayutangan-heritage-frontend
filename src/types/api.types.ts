// Bentuk data dari backend-utama (lihat backend-utama/README.md).
// Komponen UI tidak memakai tipe ini langsung; services memetakannya ke
// tipe UI di src/types/*.types.ts.

export type StatusAktifDto = "Aktif" | "Nonaktif";
export type StatusPembayaranDto = "Menunggu" | "Menunggu Verifikasi Admin" | "Berhasil" | "Batal";
export type StatusTiketDto = "Belum Aktif" | "Aktif" | "Sudah Dipakai" | "Kadaluarsa";

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface Paged<T> {
  items: T[];
  pagination: Pagination;
}

export interface UserDto {
  id: number;
  nama_lengkap: string;
  email: string;
  nomor_telepon: string;
  role: "pengunjung" | "admin";
  /** Klasifikasi otomatis dari kode negara nomor telepon (dihitung server; bukan role). */
  jenis_pengguna?: "LOKAL" | "TURIS" | null;
  status_akun: StatusAktifDto;
  created_at: string;
}

export interface KategoriDto {
  id: number;
  nama_kategori: string;
  icon_kategori: string | null;
  deskripsi: string | null;
  jumlah_tempat?: number;
}

export interface TempatDto {
  id: number;
  kategori_id: number | null;
  nama_kategori: string | null;
  nama_tempat: string;
  deskripsi: string;
  jam_operasional: string | null;
  latitude: number | null;
  longitude: number | null;
  status: StatusAktifDto;
  foto_utama: string | null;
  rating_rata: number | null;
  jumlah_ulasan: number;
  jumlah_foto?: number;
  foto?: FotoTempatDto[];
  jadwal_operasional?: JadwalOperasionalDto;
  status_operasional?: StatusOperasionalDto;
}

export interface FotoTempatDto {
  id: number;
  url_foto: string;
  urutan?: number;
  is_utama?: boolean;
}

/** Aturan satu hari/tanggal. jam_tutup < jam_buka = tutup lewat tengah malam. */
export interface AturanJamDto {
  tutup: boolean;
  buka_24_jam: boolean;
  jam_buka: string | null;
  jam_tutup: string | null;
}

export interface JadwalMingguanDto extends AturanJamDto {
  /** 1 = Senin ... 7 = Minggu */
  hari: number;
  nama_hari?: string;
}

export interface JadwalKhususDto extends AturanJamDto {
  tanggal: string;
  keterangan: string | null;
}

export interface JadwalOperasionalDto {
  mingguan: JadwalMingguanDto[];
  khusus: JadwalKhususDto[];
  /** Teks lama (fallback/catatan). */
  catatan: string | null;
}

export type StatusOperasional = "buka" | "akan_tutup" | "tutup" | "tidak_diketahui";

export interface StatusOperasionalDto {
  status: StatusOperasional;
  label: string;
  keterangan: string;
  jam_tutup_berikutnya: string | null;
  buka_berikutnya: { tanggal: string; hari: string; jam: string; label: string } | null;
  jadwal_khusus: string | null;
}

export interface UlasanDto {
  id: number;
  tempat_id: number;
  user_id: number;
  nama_pengguna: string | null;
  rating: number;
  komentar: string | null;
  created_at: string;
  updated_at: string | null;
  foto: { id: number; url_foto: string }[];
}

export interface DaftarUlasanDto {
  ringkasan: { rating_rata: number | null; jumlah_ulasan: number };
  items: UlasanDto[];
}

/** Status penggunaan tiket (terpisah dari status pembayaran). */
export type StatusPenggunaanDto = "ACTIVE" | "CHECKED_IN" | "EXPIRED" | "CANCELLED";

export interface TiketDto {
  id: number;
  kode_tiket: string;
  kode_pesanan: string | null;
  nama_pengunjung: string;
  tanggal_kunjungan: string;
  waktu_kunjungan: string;
  kategori_pengunjung: "Lokal" | "Turis";
  jumlah_tiket: number;
  harga_satuan: number;
  total_harga: number;
  status_pembayaran: StatusPembayaranDto;
  status_penggunaan: StatusPenggunaanDto | null;
  berlaku_hari_ini: boolean;
  check_in_pertama: string | null;
  metode_pembayaran: string | null;
  dibayar_pada: string | null;
  created_at: string;
  pemesan?: { id: number; nama_lengkap: string | null; email: string | null };
}

export interface ScanDto {
  id: number;
  jenis: "CHECK_IN" | "RE_ENTRY" | "DITOLAK";
  hasil: string;
  tanggal_scan: string;
  dipindai_pada: string;
  petugas: string | null;
}

export interface TiketDetailDto extends TiketDto {
  riwayat_scan: ScanDto[];
}

export type HasilScanDto =
  | "VALID"
  | "CHECK_IN"
  | "SUDAH_DIPINDAI_HARI_INI"
  | "RE_ENTRY_DIIZINKAN"
  | "EXPIRED"
  | "BELUM_BERLAKU"
  | "DI_LUAR_JAM_KUNJUNGAN"
  | "BELUM_DIBAYAR"
  | "CANCELLED"
  | "TIDAK_DITEMUKAN";

export interface ScanResultDto {
  hasil: HasilScanDto;
  label: string;
  pesan: string;
  boleh_masuk: boolean;
  tiket: TiketDto | null;
  riwayat_hari_ini: ScanDto[];
}

export type StatusPesananDto = "MENUNGGU_PEMBAYARAN" | "DIBAYAR" | "GAGAL" | "DIBATALKAN" | "KEDALUWARSA";

export interface PesananDto {
  kode_pesanan: string;
  nama_pemesan: string;
  email_pemesan: string | null;
  tanggal_kunjungan: string;
  jumlah_tiket: number;
  kategori_pengunjung: "Lokal" | "Turis" | null;
  total: number;
  status: StatusPesananDto;
  batas_bayar: string | null;
  dibayar_pada: string | null;
  created_at: string;
  kode_tiket: string | null;
  pembayaran: { metode: string; metode_label: string; status: string; invoice_number: string } | null;
}

export interface RingkasanPendapatanDto {
  total_pendapatan: number;
  pendapatan_lokal: number;
  pendapatan_turis: number;
  tiket_terjual: number;
  jumlah_transaksi: number;
}

export interface SeriPendapatanDto {
  tanggal: string;
  pendapatan: number;
  tiket: number;
}

export interface DashboardDto extends RingkasanPendapatanDto {
  periode: { dari: string; sampai: string };
  total_tempat: number;
  total_kategori: number;
  total_pengguna: number;
  menunggu_pembayaran: number;
  check_in_hari_ini: number;
  pengunjung_hari_ini: number;
  pendapatan_harian: SeriPendapatanDto[];
  kunjungan_harian: { tanggal: string; pengunjung: number }[];
  aktivitas_terbaru: { waktu: string; aktivitas: string; pengguna: string }[];
}

export interface PendapatanDto {
  periode: { dari: string; sampai: string };
  ringkasan: RingkasanPendapatanDto;
  harian: SeriPendapatanDto[];
  transaksi: {
    id: number;
    kode_tiket: string;
    nama_pemesan: string;
    kategori_pengunjung: "Lokal" | "Turis";
    jumlah_tiket: number;
    total_harga: number;
    status_pembayaran: StatusPembayaranDto;
    created_at: string;
    kode_pesanan: string | null;
    metode_pembayaran: string | null;
  }[];
}

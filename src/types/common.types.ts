/** Status aktif/nonaktif untuk data master (tempat, rute, pengguna). */
export type ActiveStatus = "Aktif" | "Nonaktif";

/**
 * Status transaksi tiket (kelola tiket & laporan pendapatan), dipetakan dari
 * status_pembayaran backend: Berhasil → "Berhasil", Menunggu → "Menunggu",
 * Batal → "Gagal". "Perlu Verifikasi" hanya untuk pesanan sistem lama
 * (QRIS manual) — verifikasi manual sudah dihapus.
 */
export type TransactionStatus = "Berhasil" | "Perlu Verifikasi" | "Menunggu" | "Gagal";

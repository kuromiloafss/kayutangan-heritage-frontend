import type { StatusPenggunaanDto, StatusPesananDto } from "@/types/api.types";
import { statusPesananLabel } from "@/services/transaksi.service";

const USAGE: Record<StatusPenggunaanDto, { label: string; className: string }> = {
  ACTIVE: { label: "Aktif", className: "bg-[#6f8054] text-white" },
  CHECKED_IN: { label: "Sudah Masuk", className: "bg-sky-100 text-sky-800" },
  EXPIRED: { label: "Kedaluwarsa", className: "bg-red-100 text-red-700" },
  CANCELLED: { label: "Dibatalkan", className: "bg-neutral-200 text-neutral-700" },
};

/** Status penggunaan tiket (teks jelas, tidak hanya warna). */
export function UsageBadge({ status }: { status: StatusPenggunaanDto | null }) {
  if (!status) return <span className="text-[11px] text-neutral-400">Belum terbit</span>;
  const s = USAGE[status];
  return <span className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${s.className}`}>{s.label}</span>;
}

const ORDER_CLASS: Record<StatusPesananDto, string> = {
  MENUNGGU_PEMBAYARAN: "bg-amber-100 text-amber-800",
  DIBAYAR: "bg-[#6f8054] text-white",
  GAGAL: "bg-red-100 text-red-700",
  DIBATALKAN: "bg-neutral-200 text-neutral-700",
  KEDALUWARSA: "bg-neutral-200 text-neutral-700",
};

/** Status pembayaran pesanan (dari verifikasi payment gateway di backend). */
export function OrderStatusBadge({ status }: { status: StatusPesananDto }) {
  return (
    <span className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${ORDER_CLASS[status]}`}>
      {statusPesananLabel(status)}
    </span>
  );
}

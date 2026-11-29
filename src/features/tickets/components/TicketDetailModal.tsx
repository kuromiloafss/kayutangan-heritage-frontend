"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import DataStatus from "@/components/ui/DataStatus";
import { useRemoteData } from "@/hooks/useRemoteData";
import { formatTanggalWaktu } from "@/lib/format";
import { tiketService } from "@/services/transaksi.service";
import type { ScanDto } from "@/types/api.types";
import type { TicketItem } from "@/types/tickets.types";
import { UsageBadge } from "./TicketStatusBadge";

const JENIS_SCAN: Record<ScanDto["jenis"], string> = {
  CHECK_IN: "Masuk pertama",
  RE_ENTRY: "Masuk kembali",
  DITOLAK: "Ditolak",
};

/** Riwayat pemindaian (check-in, re-entry, ditolak) — dipakai detail & scanner. */
export function ScanHistory({ scans }: { scans: ScanDto[] }) {
  if (scans.length === 0) return <p className="text-xs text-neutral-400">Belum pernah dipindai.</p>;
  return (
    <ol className="space-y-1.5 text-xs">
      {scans.map((s) => (
        <li key={s.id} className="flex justify-between gap-3 border-b border-neutral-100 pb-1.5">
          <span className="font-medium text-neutral-800">
            {JENIS_SCAN[s.jenis]}
            {s.jenis === "DITOLAK" && <span className="text-red-600"> ({s.hasil})</span>}
          </span>
          <span className="text-neutral-500 text-right">
            {formatTanggalWaktu(s.dipindai_pada)}
            {s.petugas && <span className="block text-[11px]">{s.petugas}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface TicketDetailModalProps {
  ticket: TicketItem | null;
  onClose: () => void;
}

/** Detail tiket + riwayat scan. Tidak ada aksi verifikasi pembayaran manual. */
export default function TicketDetailModal({ ticket, onClose }: TicketDetailModalProps) {
  const kode = ticket?.ticketCode ?? "";
  const detail = useRemoteData(() => (kode ? tiketService.detail(kode) : Promise.resolve(null)), null, [kode]);
  const t = detail.data?.ticket ?? ticket;

  const rows: [string, React.ReactNode][] = t
    ? [
        ["Kode Tiket", t.ticketCode],
        ["Nomor Transaksi", t.orderCode ?? "Sistem lama"],
        ["Pemesan", t.email ? `${t.buyerName} (${t.email})` : t.buyerName],
        ["Nama Pengunjung", t.visitorName],
        ["Tanggal Kunjungan", t.visitDate],
        ["Jumlah & Kategori", `${t.ticketCount} × ${t.category}`],
        ["Total", <span key="total" className="font-bold text-[#2a3821]">{t.totalPrice}</span>],
        ["Metode Pembayaran", t.paymentMethod],
        ["Status Pembayaran", t.paymentStatus],
        ["Waktu Pembayaran", t.paidAt],
        ["Status Tiket", <UsageBadge key="usage" status={t.usageStatus} />],
        ["Masuk Pertama", t.firstCheckIn],
      ]
    : [];

  return (
    <AnimatePresence>
      {ticket && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" />
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-dialog-title"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8 shadow-2xl z-10 text-neutral-800 max-h-[92dvh] overflow-y-auto overscroll-contain"
          >
            <header className="flex items-start justify-between mb-5">
              <div>
                <h2 id="ticket-dialog-title" className="text-xl font-bold text-[#2a3821] tracking-tight">
                  Detail Tiket
                </h2>
                <p className="text-xs text-neutral-400 mt-1">Tiket terbit otomatis setelah pembayaran terverifikasi.</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Tutup detail tiket" className="text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100 cursor-pointer">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <dl className="divide-y divide-neutral-100 text-xs border border-neutral-100 rounded-2xl px-4">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-neutral-500">{label}</dt>
                  <dd className="text-right font-medium text-neutral-800 break-all">{value}</dd>
                </div>
              ))}
            </dl>

            <section className="mt-5">
              <h3 className="text-sm font-semibold text-neutral-800 mb-2">Riwayat Pemindaian</h3>
              <DataStatus isLoading={detail.isLoading} error={detail.error} isEmpty={false} onRetry={detail.reload} />
              {detail.data && <ScanHistory scans={detail.data.scans} />}
            </section>

            <button
              type="button"
              onClick={onClose}
              className="w-full mt-6 py-3 sm:py-2.5 px-4 text-sm sm:text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 rounded-xl hover:bg-neutral-50 cursor-pointer"
            >
              Tutup
            </button>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  );
}

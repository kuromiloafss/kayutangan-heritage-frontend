"use client";

import React from "react";
import { motion } from "framer-motion";
import { pageEnterVariants } from "@/lib/animations";
import { useTickets, type TicketTab } from "@/hooks/useTickets";
import { usePagination } from "@/hooks/usePagination";
import DataStatus from "@/components/ui/DataStatus";
import TicketHeader from "./TicketHeader";
import TicketTable from "./TicketTable";
import OrderTable from "./OrderTable";
import TicketDetailModal from "./TicketDetailModal";
import TicketScanner from "./TicketScanner";

const TABS: { id: TicketTab; label: string }[] = [
  { id: "tiket", label: "Daftar Tiket" },
  { id: "transaksi", label: "Transaksi" },
  { id: "scan", label: "Pindai QR" },
];

const selectClass =
  "px-3 py-2.5 bg-white border border-neutral-200/90 rounded-2xl text-xs text-neutral-700 focus:outline-none focus:ring-2 focus:ring-[#718255] shadow-xs";

/**
 * Kelola Tiket: daftar tiket, transaksi (status pembayaran payment gateway), detail +
 * riwayat scan, dan scanner QR. Tidak ada verifikasi pembayaran manual.
 */
export default function TicketView() {
  const t = useTickets();
  const ticketPages = usePagination(t.tickets.data);
  const orderPages = usePagination(t.orders.data);

  return (
    <motion.section variants={pageEnterVariants} initial="hidden" animate="visible" className="space-y-6">
      <TicketHeader
        searchTerm={t.searchTerm}
        onSearchChange={t.setSearchTerm}
        selectedPeriod={t.selectedPeriod}
        onPeriodChange={t.setSelectedPeriod}
      />

      <div role="tablist" aria-label="Menu tiket" className="flex gap-2 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={t.tab === tab.id}
            onClick={() => t.setTab(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition ${
              t.tab === tab.id ? "bg-[#718255] text-white" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {t.tab === "tiket" && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="filter-status-tiket" className="text-xs text-neutral-500">
              Status tiket
            </label>
            <select id="filter-status-tiket" value={t.usageFilter} onChange={(e) => t.setUsageFilter(e.target.value)} className={selectClass}>
              <option value="">Semua</option>
              <option value="ACTIVE">Aktif</option>
              <option value="CHECKED_IN">Sudah Masuk</option>
              <option value="EXPIRED">Kedaluwarsa</option>
              <option value="CANCELLED">Dibatalkan</option>
            </select>
          </div>
          <DataStatus
            isLoading={t.tickets.isLoading}
            error={t.tickets.error}
            isEmpty={t.tickets.data.length === 0}
            onRetry={t.tickets.reload}
            emptyText="Belum ada tiket yang cocok."
          />
          <TicketTable data={ticketPages.pageItems} pagination={ticketPages.pagination} onDetail={t.openDetail} />
        </>
      )}

      {t.tab === "transaksi" && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="filter-status-pesanan" className="text-xs text-neutral-500">
              Status pembayaran
            </label>
            <select id="filter-status-pesanan" value={t.orderFilter} onChange={(e) => t.setOrderFilter(e.target.value)} className={selectClass}>
              <option value="">Semua</option>
              <option value="MENUNGGU_PEMBAYARAN">Menunggu Pembayaran</option>
              <option value="DIBAYAR">Dibayar</option>
              <option value="GAGAL">Gagal</option>
              <option value="KEDALUWARSA">Kedaluwarsa</option>
              <option value="DIBATALKAN">Dibatalkan</option>
            </select>
          </div>
          <DataStatus
            isLoading={t.orders.isLoading}
            error={t.orders.error}
            isEmpty={t.orders.data.length === 0}
            onRetry={t.orders.reload}
            emptyText="Belum ada transaksi."
          />
          <OrderTable data={orderPages.pageItems} pagination={orderPages.pagination} />
        </>
      )}

      {t.tab === "scan" && <TicketScanner />}

      <TicketDetailModal ticket={t.selectedTicket} onClose={t.closeDetail} />
    </motion.section>
  );
}

"use client";

import React from "react";
import StatCard from "@/components/shared/StatCard";
import { formatAngka, formatRupiah } from "@/lib/format";
import type { RingkasanPendapatanDto } from "@/types/api.types";

interface PendapatanStatsProps {
  ringkasan?: RingkasanPendapatanDto;
  /** Jumlah tiket per kategori pengunjung (transaksi terverifikasi). */
  tiketLokal?: number;
  tiketTuris?: number;
  periodeText?: string;
}

export default function PendapatanStats({ ringkasan, tiketLokal = 0, tiketTuris = 0, periodeText = "" }: PendapatanStatsProps) {
  return (
    <section aria-label="Statistik Pendapatan" className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
      <StatCard
        title="Total Pendapatan"
        value={formatRupiah(ringkasan?.total_pendapatan ?? 0)}
        growth={periodeText}
        icon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
      <StatCard
        title="Total Tiket terjual"
        value={formatAngka(ringkasan?.tiket_terjual ?? 0)}
        growth={`${formatAngka(ringkasan?.jumlah_transaksi ?? 0)} transaksi`}
        icon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
        }
      />
      <StatCard
        title="Tiket warlok"
        value={formatAngka(tiketLokal)}
        growth={formatRupiah(ringkasan?.pendapatan_lokal ?? 0)}
        icon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        }
      />
      <StatCard
        title="Tiket Turis"
        value={formatAngka(tiketTuris)}
        growth={formatRupiah(ringkasan?.pendapatan_turis ?? 0)}
        icon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        }
      />
    </section>
  );
}
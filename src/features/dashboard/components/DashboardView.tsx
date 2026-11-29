"use client";

import React, { useState } from "react";
import { motion, Variants } from "framer-motion";
import StatCard from "@/components/shared/StatCard";
import IncomeChartCard from "@/components/shared/IncomeChartCard";
import CategoryPieCard from "@/components/shared/CategoryPieCard";
import DashboardHeader from "./DashboardHeader";
import VisitChartCard from "./VisitChartCard";
import RecentActivitiesTable from "./RecentActivitiesTable";
import DataStatus from "@/components/ui/DataStatus";
import { useDashboard } from "@/hooks/useLaporan";
import { formatAngka, formatRupiah, formatTanggalWaktu } from "@/lib/format";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
    },
  },
};

export default function DashboardView() {
  const [period, setPeriod] = useState<string>("Bulan Ini");
  const { data, isLoading, error, reload } = useDashboard(period);
  const d = data;
  const periodeText = d ? `Periode ${d.periode.dari} s/d ${d.periode.sampai}` : "Memuat...";

  return (
    <motion.main
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <DashboardHeader selectedPeriod={period} onPeriodChange={setPeriod} />

      <DataStatus isLoading={isLoading && !d} error={error} isEmpty={false} onRetry={reload} />

      {/* 5 Kartu Statistik Ringkasan */}
      <motion.section
        variants={itemVariants}
        aria-label="Statistik Utama"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5 [&>*:last-child]:col-span-2 md:[&>*:last-child]:col-span-1"
      >
        <StatCard
          title="Tiket Turis"
          value={formatRupiah(d?.pendapatan_turis ?? 0)}
          growth={periodeText}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="Total Tempat Wisata"
          value={formatAngka(d?.total_tempat ?? 0)}
          growth={`${formatAngka(d?.total_kategori ?? 0)} kategori`}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
          }
        />
        <StatCard
          title="Total Pengguna"
          value={formatAngka(d?.total_pengguna ?? 0)}
          growth={`${formatAngka(d?.pengunjung_hari_ini ?? 0)} pengunjung hari ini`}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          title="Total Tiket Terjual"
          value={formatAngka(d?.tiket_terjual ?? 0)}
          growth={`${formatAngka(d?.menunggu_pembayaran ?? 0)} menunggu pembayaran`}
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          }
        />
        <StatCard
          title="Total Pendapatan"
          value={formatRupiah(d?.total_pendapatan ?? 0)}
          growth="Dari tiket terverifikasi"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </motion.section>

      {/* Baris 1: Pendapatan & Kategori */}
      <motion.section
        variants={itemVariants}
        aria-label="Grafik Pendapatan & Kategori"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <div className="lg:col-span-7">
          <IncomeChartCard series={d?.pendapatan_harian} />
        </div>
        <div className="lg:col-span-5">
          <CategoryPieCard lokal={d?.pendapatan_lokal} turis={d?.pendapatan_turis} />
        </div>
      </motion.section>

      {/* Baris 2: Kunjungan & Tabel Aktivitas */}
      <motion.section
        variants={itemVariants}
        aria-label="Aktivitas & Kunjungan"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <div className="lg:col-span-6">
          <VisitChartCard series={d?.kunjungan_harian} />
        </div>
        <div className="lg:col-span-6">
          <RecentActivitiesTable
            items={(d?.aktivitas_terbaru ?? []).map((a) => ({
              time: formatTanggalWaktu(a.waktu),
              action: a.aktivitas,
              user: a.pengguna,
            }))}
          />
        </div>
      </motion.section>
    </motion.main>
  );
}

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import IncomeChartCard from "@/components/shared/IncomeChartCard";
import CategoryPieCard from "@/components/shared/CategoryPieCard";
import { pageEnterVariants } from "@/lib/animations";
import PendapatanHeader from "./PendapatanHeader";
import PendapatanStats from "./PendapatanStats";
import PendapatanTransactionTable from "./PendapatanTransactionTable";
import DataStatus from "@/components/ui/DataStatus";
import { usePendapatan } from "@/hooks/useLaporan";

export default function PendapatanView() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("Bulan Ini");
  const { data, isLoading, error, reload } = usePendapatan(selectedPeriod);
  const laporan = data?.data;
  const berhasil = (data?.transaksi ?? []).filter((t) => t.status === "Berhasil");
  const tiketPer = (kategori: "Lokal" | "Turis") =>
    (laporan?.transaksi ?? [])
      .filter((t) => t.status_pembayaran === "Berhasil" && t.kategori_pengunjung === kategori)
      .reduce((sum, t) => sum + t.jumlah_tiket, 0);

  return (
    <motion.section
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <PendapatanHeader
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
      />

      <DataStatus isLoading={isLoading && !data} error={error} isEmpty={false} onRetry={reload} />

      <PendapatanStats
        ringkasan={laporan?.ringkasan}
        tiketLokal={tiketPer("Lokal")}
        tiketTuris={tiketPer("Turis")}
        periodeText={laporan ? `${laporan.periode.dari} s/d ${laporan.periode.sampai}` : ""}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <IncomeChartCard series={laporan?.harian} />
        </div>
        <div className="lg:col-span-5">
          <CategoryPieCard lokal={laporan?.ringkasan.pendapatan_lokal} turis={laporan?.ringkasan.pendapatan_turis} />
        </div>
      </div>

      <PendapatanTransactionTable data={data?.transaksi ?? []} />
      {berhasil.length === 0 && data && (
        <p className="text-xs text-neutral-400 text-center">Belum ada transaksi terverifikasi pada periode ini.</p>
      )}
    </motion.section>
  );
}
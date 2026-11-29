import React from "react";
import { formatRupiah } from "@/lib/format";

interface CategoryPieCardProps {
  /** Pendapatan pengunjung lokal (warlok) & turis pada periode terpilih. */
  lokal?: number;
  turis?: number;
}

export default function CategoryPieCard({ lokal = 0, turis = 0 }: CategoryPieCardProps) {
  const total = lokal + turis;
  const lokalPct = total > 0 ? Math.round((lokal / total) * 100) : 0;
  const turisPct = total > 0 ? 100 - lokalPct : 0;

  return (
    <article className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)]">
      <header className="mb-4">
        <h2 className="text-sm font-bold text-neutral-800">Penjualan Tiket Berdasarkan Kategori</h2>
        <p className="text-[11px] text-neutral-400">Perbandingan jumlah warlok dan turis.</p>
      </header>

      <div className="h-44 w-full flex items-center justify-around gap-4 bg-neutral-50/60 rounded-xl border border-dashed border-neutral-200 px-4">
        <div
          className="w-24 h-24 rounded-full shrink-0"
          role="img"
          aria-label={`Warlok ${lokalPct}%, Turis ${turisPct}%`}
          style={{
            background:
              total > 0 ? `conic-gradient(#34402c 0 ${lokalPct}%, #6f8054 ${lokalPct}% 100%)` : "#e5e5e5",
          }}
        />
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34402c]" />
            <span className="text-neutral-600">
              Warlok: {formatRupiah(lokal)} ({lokalPct}%)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6f8054]" />
            <span className="text-neutral-600">
              Turis: {formatRupiah(turis)} ({turisPct}%)
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

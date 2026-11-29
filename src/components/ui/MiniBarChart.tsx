"use client";

import React from "react";

interface MiniBarChartProps {
  data: { label: string; value: number }[];
  formatValue?: (value: number) => string;
  emptyText: string;
}

/** Grafik batang ringan (CSS) untuk area grafik kartu dashboard. */
export default function MiniBarChart({ data, formatValue = String, emptyText }: MiniBarChartProps) {
  if (data.length === 0 || data.every((d) => d.value === 0)) {
    return <span className="text-xs text-neutral-400 font-medium">{emptyText}</span>;
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="w-full h-full flex items-end gap-1 px-3 pt-4 pb-2" role="img" aria-label="Grafik batang">
      {data.map((d) => (
        <div key={d.label} className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group">
          <div
            className="w-full max-w-6 rounded-t-md bg-[#6f8054]/80 group-hover:bg-[#495734] transition-colors"
            style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
            title={`${d.label}: ${formatValue(d.value)}`}
          />
          {data.length <= 12 && (
            <span className="mt-1 text-[9px] text-neutral-400 truncate w-full text-center">{d.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}

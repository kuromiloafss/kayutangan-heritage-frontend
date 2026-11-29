"use client";

import React from "react";

interface DataStatusProps {
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  onRetry?: () => void;
  emptyText?: string;
}

/** Keadaan memuat / gagal / kosong dengan gaya kartu yang sama seperti dashboard. */
export default function DataStatus({ isLoading, error, isEmpty, onRetry, emptyText = "Belum ada data." }: DataStatusProps) {
  if (!isLoading && !error && !isEmpty) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      className="p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm text-center relative z-10"
    >
      {error ? (
        <>
          <p className="text-sm text-red-600 font-medium">{error}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 px-4 py-2 text-xs font-semibold rounded-xl bg-[#718255] hover:bg-[#607044] text-white transition cursor-pointer"
            >
              Coba lagi
            </button>
          )}
        </>
      ) : (
        <p className="text-sm text-neutral-500 font-medium">{isLoading ? "Memuat data..." : emptyText}</p>
      )}
    </div>
  );
}

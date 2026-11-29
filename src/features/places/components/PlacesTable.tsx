"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import RowActions from "@/components/shared/RowActions";
import { STATUS_STYLE } from "@/lib/jadwal";
import TablePagination, { paginationProps } from "@/components/ui/TablePagination";
import type { PaginationState } from "@/hooks/usePagination";
import type { PlaceItem } from "@/types/places.types";

interface PlacesTableProps {
  data: PlaceItem[];
  onEdit?: (place: PlaceItem) => void;
  onDelete?: (id: number) => void;
  pagination: PaginationState;
  /** Klik badge status untuk Aktif <-> Nonaktif. */
  onToggleStatus?: (item: PlaceItem) => void;
  /** Buka detail (galeri, jam operasional, ulasan). */
  onView?: (item: PlaceItem) => void;
}

/** Badge Buka / Akan Tutup / Tutup dari backend (zona Asia/Jakarta). */
function JamBadge({ item }: { item: PlaceItem }) {
  const s = item.statusOperasional;
  if (!s) return null;
  return (
    <span
      title={s.keterangan}
      data-testid="status-operasional"
      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_STYLE[s.status]}`}
    >
      {s.label}
    </span>
  );
}

export default function PlacesTable({ data, onEdit, onDelete, pagination, onToggleStatus, onView }: PlacesTableProps) {
  return (
    <article className="bg-white rounded-3xl p-4 sm:p-7 border border-neutral-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)] relative z-10">
      {/* Tampilan Kartu (Mobile) */}
      <ul className="md:hidden divide-y divide-neutral-100">
        {data.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <div className="relative w-16 h-14 rounded-xl overflow-hidden shadow-sm border border-neutral-100 bg-neutral-100 shrink-0">
              <Image
                src={item.image}
                alt={item.name}
                fill
                unoptimized={item.image.startsWith("/uploads/")}
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-800 truncate">
                {item.name}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span className="inline-block px-2.5 py-0.5 bg-neutral-100/90 text-neutral-600 rounded-full text-[11px] font-medium border border-neutral-200/50">
                  {item.category}
                </span>
                <button
 type="button"
 onClick={() => onToggleStatus?.(item)}
 disabled={!onToggleStatus}
 title={onToggleStatus ? "Klik untuk mengubah status" : undefined}
                  className={`inline-block shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                    item.status === "Aktif"
                      ? "bg-[#6f8054] text-white"
                      : "bg-neutral-200 text-neutral-600"
                  }`}
                >
                  {item.status}
                </button>
                <JamBadge item={item} />
              </div>
            </div>
            <RowActions
              label="Tempat"
              variant="card"
              mapAction={onView ? { title: "Lihat Detail Tempat", onClick: () => onView(item) } : undefined}
              onEdit={() => onEdit && onEdit(item)}
              onDelete={() => onDelete && onDelete(item.id)}
            />
          </li>
        ))}
      </ul>

      {/* Tampilan Tabel (Tablet & Desktop) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs font-bold text-neutral-800 border-b border-neutral-100">
              <th className="pb-4 font-semibold w-12 text-center">No</th>
              <th className="pb-4 font-semibold w-28">Gambar</th>
              <th className="pb-4 font-semibold">Nama Tempat</th>
              <th className="pb-4 font-semibold text-center">Kategori</th>
              <th className="pb-4 font-semibold text-center">Jam Operasional</th>
              <th className="pb-4 font-semibold text-center">Status</th>
              <th className="pb-4 font-semibold text-center w-28">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-xs">
            {data.map((item, index) => (
              <motion.tr
                key={item.id}
                whileHover={{ backgroundColor: "rgba(250, 249, 245, 0.7)" }}
                className="transition-colors group"
              >
                {/* Kolom No */}
                <td className="py-4 text-center text-neutral-600 font-medium">
                  {pagination.offset + index + 1}
                </td>

                {/* Kolom Gambar Thumbnail */}
                <td className="py-4">
                  <div className="relative w-16 h-12 rounded-xl overflow-hidden shadow-sm border border-neutral-100 bg-neutral-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized={item.image.startsWith("/uploads/")}
                      className="object-cover"
                    />
                  </div>
                </td>

                {/* Kolom Nama Tempat */}
                <td className="py-4 font-medium text-neutral-800">
                  {item.name}
                </td>

                {/* Kolom Kategori Badge */}
                <td className="py-4 text-center">
                  <span className="inline-block px-3 py-1 bg-neutral-100/90 text-neutral-600 rounded-full text-[11px] font-medium border border-neutral-200/50">
                    {item.category}
                  </span>
                </td>

                {/* Kolom Jam Operasional */}
                <td className="py-4 text-center">
                  <JamBadge item={item} />
                  {item.statusOperasional && (
                    <p className="text-[10px] text-neutral-400 mt-1">{item.statusOperasional.keterangan}</p>
                  )}
                </td>

                {/* Kolom Status Badge */}
                <td className="py-4 text-center">
                  <button
 type="button"
 onClick={() => onToggleStatus?.(item)}
 disabled={!onToggleStatus}
 title={onToggleStatus ? "Klik untuk mengubah status" : undefined}
                    className={`inline-block px-4 py-1 rounded-full text-[11px] font-medium ${
                      item.status === "Aktif"
                        ? "bg-[#6f8054] text-white"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {item.status}
                  </button>
                </td>

                {/* Kolom Aksi (Edit & Hapus) */}
                <td className="py-4 text-center">
                  <RowActions
                    label="Tempat"
                    variant="table"
                    mapAction={onView ? { title: "Lihat Detail Tempat", onClick: () => onView(item) } : undefined}
                    onEdit={() => onEdit && onEdit(item)}
                    onDelete={() => onDelete && onDelete(item.id)}
                  />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bagian Bawah: Informasi Data & Pagination Semantik */}
      <TablePagination {...paginationProps(pagination)} />
    </article>
  );
}
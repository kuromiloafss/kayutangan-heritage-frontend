"use client";

import React from "react";
import { motion } from "framer-motion";
import TablePagination, { paginationProps } from "@/components/ui/TablePagination";
import type { PaginationState } from "@/hooks/usePagination";
import type { TicketItem } from "@/types/tickets.types";
import { UsageBadge } from "./TicketStatusBadge";

interface TicketTableProps {
  data: TicketItem[];
  onDetail: (item: TicketItem) => void;
  pagination: PaginationState;
}

/** Daftar tiket terbit: status pembayaran & status penggunaan dipisah. */
export default function TicketTable({ data, onDetail, pagination }: TicketTableProps) {
  return (
    <article className="bg-white rounded-3xl p-4 sm:p-7 border border-neutral-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)] relative z-10">
      <ul className="md:hidden divide-y divide-neutral-100">
        {data.map((item) => (
          <li key={item.id} className="py-3 first:pt-0 last:pb-0">
            <button type="button" onClick={() => onDetail(item)} className="w-full text-left cursor-pointer" aria-label={`Detail tiket ${item.ticketCode}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-neutral-800 truncate">{item.ticketCode}</p>
                <UsageBadge status={item.usageStatus} />
              </div>
              <p className="text-xs text-neutral-700 mt-1 truncate">{item.buyerName}</p>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {item.visitDate} · {item.orderCode ?? "Sistem lama"}
              </p>
            </button>
          </li>
        ))}
      </ul>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs font-bold text-neutral-800 border-b border-neutral-100">
              <th className="pb-4 font-semibold w-12 text-center">No</th>
              <th className="pb-4 font-semibold">Kode Tiket</th>
              <th className="pb-4 font-semibold">No. Transaksi</th>
              <th className="pb-4 font-semibold">Pemesan</th>
              <th className="pb-4 font-semibold">Tgl Kunjungan</th>
              <th className="pb-4 font-semibold text-center">Pembayaran</th>
              <th className="pb-4 font-semibold text-center">Status Tiket</th>
              <th className="pb-4 font-semibold text-center w-24">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-xs">
            {data.map((item, index) => (
              <motion.tr key={item.id} whileHover={{ backgroundColor: "rgba(250, 249, 245, 0.7)" }} className="transition-colors">
                <td className="py-4 text-center text-neutral-600 font-medium">{pagination.offset + index + 1}</td>
                <td className="py-4 font-medium text-neutral-700">{item.ticketCode}</td>
                <td className="py-4 text-neutral-600">{item.orderCode ?? <span className="text-neutral-400">Sistem lama</span>}</td>
                <td className="py-4 font-medium text-neutral-800">{item.buyerName}</td>
                <td className="py-4 text-neutral-500">{item.visitDate}</td>
                <td className="py-4 text-center text-neutral-700">{item.paymentStatus}</td>
                <td className="py-4 text-center">
                  <UsageBadge status={item.usageStatus} />
                </td>
                <td className="py-4 text-center">
                  <button
                    type="button"
                    onClick={() => onDetail(item)}
                    className="px-3 py-1.5 rounded-lg border border-neutral-200 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  >
                    Detail
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <TablePagination activeShadow="xs" {...paginationProps(pagination)} />
    </article>
  );
}

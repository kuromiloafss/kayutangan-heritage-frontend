"use client";

import React from "react";
import TablePagination, { paginationProps } from "@/components/ui/TablePagination";
import type { PaginationState } from "@/hooks/usePagination";
import type { OrderItem } from "@/types/tickets.types";
import { OrderStatusBadge } from "./TicketStatusBadge";

interface OrderTableProps {
  data: OrderItem[];
  pagination: PaginationState;
}

/** Riwayat transaksi & status pembayaran payment gateway (hanya baca — tidak ada verifikasi manual). */
export default function OrderTable({ data, pagination }: OrderTableProps) {
  return (
    <article className="bg-white rounded-3xl p-4 sm:p-7 border border-neutral-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)]">
      <ul className="md:hidden divide-y divide-neutral-100">
        {data.map((o) => (
          <li key={o.orderCode} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-neutral-800 truncate">{o.orderCode}</p>
              <OrderStatusBadge status={o.status} />
            </div>
            <p className="text-xs text-neutral-700 mt-1">
              {o.buyerName} · {o.total}
            </p>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {o.visitDate} · {o.paymentMethod}
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs font-bold text-neutral-800 border-b border-neutral-100">
              <th className="pb-4 font-semibold">No. Transaksi</th>
              <th className="pb-4 font-semibold">Pemesan</th>
              <th className="pb-4 font-semibold">Tgl Kunjungan</th>
              <th className="pb-4 font-semibold">Total</th>
              <th className="pb-4 font-semibold">Metode</th>
              <th className="pb-4 font-semibold text-center">Status Pembayaran</th>
              <th className="pb-4 font-semibold">Kode Tiket</th>
              <th className="pb-4 font-semibold">Dibuat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-xs">
            {data.map((o) => (
              <tr key={o.orderCode}>
                <td className="py-4 font-medium text-neutral-700">{o.orderCode}</td>
                <td className="py-4 text-neutral-800">
                  {o.buyerName}
                  {o.email && <span className="block text-[11px] text-neutral-400">{o.email}</span>}
                </td>
                <td className="py-4 text-neutral-500">{o.visitDate}</td>
                <td className="py-4 text-neutral-700">{o.total}</td>
                <td className="py-4 text-neutral-600">{o.paymentMethod}</td>
                <td className="py-4 text-center">
                  <OrderStatusBadge status={o.status} />
                </td>
                <td className="py-4 text-neutral-600">{o.ticketCode ?? "-"}</td>
                <td className="py-4 text-neutral-500">{o.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination activeShadow="xs" {...paginationProps(pagination)} />
    </article>
  );
}

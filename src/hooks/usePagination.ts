import { useMemo, useState } from "react";

export interface PaginationState {
  page: number;
  totalPages: number;
  offset: number;
  summary: string;
  onPageChange: (page: number) => void;
}

/** Paginasi sisi klien untuk tabel (default 10 baris per halaman). */
export function usePagination<T>(items: T[], pageSize = 10) {
  const [requestedPage, setRequestedPage] = useState<number>(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;

  const pageItems = useMemo(() => items.slice(offset, offset + pageSize), [items, offset, pageSize]);
  const summary =
    items.length === 0
      ? "Tidak ada data"
      : `Menampilkan ${offset + 1}-${offset + pageItems.length} dari ${items.length} data`;

  const pagination: PaginationState = { page, totalPages, offset, summary, onPageChange: setRequestedPage };
  return { pageItems, pagination };
}

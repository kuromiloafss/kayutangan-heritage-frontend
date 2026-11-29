import { useEffect, useState } from "react";
import { periodToRange } from "@/lib/format";
import { tiketService } from "@/services/transaksi.service";
import type { OrderItem, TicketItem } from "@/types/tickets.types";
import { useRemoteData } from "./useRemoteData";

export type TicketTab = "tiket" | "transaksi" | "scan";

/** Kata kunci pencarian ditunda sebentar agar tidak memanggil API tiap ketikan. */
function useDebounced(value: string, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/** Daftar tiket & transaksi dari backend (pencarian kode tiket / nomor transaksi di server). */
export function useTickets() {
  const [tab, setTab] = useState<TicketTab>("tiket");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const [usageFilter, setUsageFilter] = useState<string>("");
  const [orderFilter, setOrderFilter] = useState<string>("");
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);
  const q = useDebounced(searchTerm.trim());

  const tickets = useRemoteData<TicketItem[]>(
    () => tiketService.list({ ...periodToRange(selectedPeriod), q, status_penggunaan: usageFilter }),
    [],
    [selectedPeriod, q, usageFilter],
  );
  const orders = useRemoteData<OrderItem[]>(() => tiketService.orders({ q, status: orderFilter }), [], [q, orderFilter]);

  return {
    tab,
    setTab,
    searchTerm,
    setSearchTerm,
    selectedPeriod,
    setSelectedPeriod,
    usageFilter,
    setUsageFilter,
    orderFilter,
    setOrderFilter,
    tickets,
    orders,
    selectedTicket,
    openDetail: (item: TicketItem) => setSelectedTicket(item),
    closeDetail: () => setSelectedTicket(null),
  };
}

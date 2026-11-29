import { periodToRange } from "@/lib/format";
import { laporanService } from "@/services/transaksi.service";
import type { DashboardDto, PendapatanDto } from "@/types/api.types";
import type { TransaksiItem } from "@/types/pendapatan.types";
import { useRemoteData } from "./useRemoteData";

/** Data dashboard utama untuk periode terpilih (default 30 hari terakhir). */
export function useDashboard(period: string) {
  return useRemoteData<DashboardDto | null>(() => laporanService.dashboard(periodToRange(period)), null, [period]);
}

/** Laporan pendapatan + daftar transaksi untuk periode terpilih. */
export function usePendapatan(period: string) {
  return useRemoteData<{ data: PendapatanDto; transaksi: TransaksiItem[] } | null>(
    () => laporanService.pendapatan(periodToRange(period)),
    null,
    [period],
  );
}

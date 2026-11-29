import type { HasilScanDto, ScanDto, StatusPenggunaanDto, StatusPesananDto } from "@/types/api.types";

/** Baris daftar tiket (tiket yang sudah terbit). */
export interface TicketItem {
  id: number;
  ticketCode: string;
  orderCode: string | null;
  buyerName: string;
  email: string | null;
  visitorName: string;
  visitDate: string;
  visitDateRaw: string;
  category: string;
  ticketCount: number;
  totalPrice: string;
  paymentStatus: string;
  paymentMethod: string;
  paidAt: string;
  usageStatus: StatusPenggunaanDto | null;
  firstCheckIn: string;
}

/** Baris transaksi (pesanan + status pembayaran payment gateway). */
export interface OrderItem {
  orderCode: string;
  buyerName: string;
  email: string | null;
  visitDate: string;
  ticketCount: number;
  total: string;
  status: StatusPesananDto;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  ticketCode: string | null;
}

export interface ScanResult {
  result: HasilScanDto;
  label: string;
  message: string;
  canEnter: boolean;
  ticket: TicketItem | null;
  todayScans: ScanDto[];
}

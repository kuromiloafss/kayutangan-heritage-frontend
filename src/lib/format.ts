// Format tampilan (Indonesia) & konversi periode filter ke rentang tanggal.

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const angka = new Intl.NumberFormat("id-ID");
const tanggalWaktu = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const tanggal = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" });

export const formatRupiah = (value: number) => rupiah.format(value || 0).replace(/ /g, " ");
export const formatAngka = (value: number) => angka.format(value || 0);

export function formatTanggalWaktu(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "-" : tanggalWaktu.format(date);
}

export function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return "-";
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return Number.isNaN(date.getTime()) ? "-" : tanggal.format(date);
}

const pad = (n: number) => String(n).padStart(2, "0");
export const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Label periode dari PeriodModal ("Hari Ini", "Minggu Ini", "Bulan Ini",
 * "YYYY-MM-DD - YYYY-MM-DD") → rentang tanggal untuk query backend.
 * Label kosong / tidak dikenal = tanpa filter (backend memakai default).
 */
export function periodToRange(label: string | undefined | null): { dari?: string; sampai?: string } {
  const today = new Date();
  switch (label) {
    case "Hari Ini":
      return { dari: toIsoDate(today), sampai: toIsoDate(today) };
    case "Minggu Ini": {
      const start = new Date(today);
      const day = (today.getDay() + 6) % 7; // Senin = 0
      start.setDate(today.getDate() - day);
      return { dari: toIsoDate(start), sampai: toIsoDate(today) };
    }
    case "Bulan Ini":
      return { dari: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)), sampai: toIsoDate(today) };
    default: {
      const match = label?.match(/^(\d{4}-\d{2}-\d{2}) - (\d{4}-\d{2}-\d{2})$/);
      return match ? { dari: match[1], sampai: match[2] } : {};
    }
  }
}

/** "lat, lng" (dari kolom Lokasi) → koordinat; null bila kosong/tidak valid. */
export function parseKoordinat(text: string): { latitude: number; longitude: number } | null {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

export const formatKoordinat = (latitude: number | null, longitude: number | null) =>
  latitude === null || longitude === null ? "" : `${latitude}, ${longitude}`;

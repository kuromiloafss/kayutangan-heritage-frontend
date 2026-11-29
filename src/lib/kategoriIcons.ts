/**
 * Pilihan ikon kategori tempat wisata (emoji). Nilai yang dipilih admin
 * disimpan apa adanya di `kategori_tempat.icon_kategori` lewat Backend Utama
 * dan ditampilkan sama persis di Flutter (daftar yang sama ada di
 * `frontend-flutter/lib/features/category/domain/kategori_icon.dart`).
 */
export interface KategoriIconOption {
  id: string;
  label: string;
  icon: string;
  /** Kata kunci nama kategori untuk fallback ikon kategori lama. */
  keywords: string[];
}

export const KATEGORI_ICON_FALLBACK = "📍";

export const KATEGORI_ICONS: KategoriIconOption[] = [
  { id: "kuliner", label: "Kuliner / Restoran", icon: "🍽️", keywords: ["kuliner", "restoran", "rumah makan", "makan", "food"] },
  { id: "kafe", label: "Kafe", icon: "☕", keywords: ["kafe", "cafe", "kopi", "coffee"] },
  { id: "toilet", label: "Toilet", icon: "🚻", keywords: ["toilet", "wc", "kamar mandi"] },
  { id: "ibadah", label: "Masjid / Ibadah", icon: "🕌", keywords: ["masjid", "musholla", "mushola", "ibadah", "gereja", "klenteng"] },
  { id: "parkir", label: "Tempat Parkir", icon: "🅿️", keywords: ["parkir", "parking"] },
  { id: "sejarah", label: "Wisata Sejarah", icon: "🏛️", keywords: ["sejarah", "heritage", "bersejarah", "cagar"] },
  { id: "museum", label: "Museum", icon: "🖼️", keywords: ["museum", "galeri"] },
  { id: "taman", label: "Taman", icon: "🌳", keywords: ["taman", "park", "hutan"] },
  { id: "spot_foto", label: "Spot Foto", icon: "📷", keywords: ["foto", "photo", "spot"] },
  { id: "belanja", label: "Belanja", icon: "🛍️", keywords: ["belanja", "toko", "pasar", "shop", "oleh"] },
  { id: "cinderamata", label: "Cinderamata", icon: "🎁", keywords: ["cinderamata", "souvenir", "kerajinan"] },
  { id: "penginapan", label: "Penginapan", icon: "🏨", keywords: ["penginapan", "hotel", "homestay", "hostel"] },
  { id: "transportasi", label: "Transportasi", icon: "🚌", keywords: ["transportasi", "halte", "stasiun", "terminal", "bus", "angkot"] },
  { id: "informasi", label: "Pusat Informasi", icon: "ℹ️", keywords: ["informasi", "info", "pusat informasi"] },
  { id: "kesehatan", label: "Kesehatan / P3K", icon: "🏥", keywords: ["kesehatan", "p3k", "klinik", "apotek", "rumah sakit"] },
  { id: "fasilitas", label: "Fasilitas Umum", icon: "🏢", keywords: ["fasilitas", "umum", "kantor"] },
  { id: "lainnya", label: "Lainnya", icon: "📍", keywords: ["lainnya", "lain"] },
];

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2100}-\u{214F}]/u;

/** Ikon dari nama kategori (untuk kategori lama tanpa ikon). */
export function ikonDariNama(nama?: string | null): string {
  const n = (nama ?? "").toLowerCase();
  if (!n) return KATEGORI_ICON_FALLBACK;
  return KATEGORI_ICONS.find((o) => o.keywords.some((k) => n.includes(k)))?.icon ?? KATEGORI_ICON_FALLBACK;
}

/** Ikon tersimpan bila berupa emoji; kosong / tidak dikenali -> sesuai nama kategori. */
export function resolveKategoriIcon(raw?: string | null, nama?: string | null): string {
  const value = (raw ?? "").trim();
  if (value && [...value].length <= 8 && EMOJI.test(value)) return value;
  return ikonDariNama(nama);
}

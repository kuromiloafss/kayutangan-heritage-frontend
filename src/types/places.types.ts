import type { ActiveStatus } from "@/types/common.types";
import type { JadwalOperasionalDto, StatusOperasionalDto } from "@/types/api.types";

export interface PlaceItem {
  id: number;
  image: string;
  name: string;
  category: string;
  status: ActiveStatus;
  kategoriId?: number | null;
  description?: string;
  /** "lat, lng" */
  location?: string;
  /** Catatan jam operasional lama (teks bebas, fallback). */
  jamOperasional?: string;
  jadwal?: JadwalOperasionalDto;
  statusOperasional?: StatusOperasionalDto;
  jumlahFoto: number;
  rating: number | null;
  jumlahUlasan: number;
}

// ---------------- Galeri ----------------

/** Foto di form: yang sudah tersimpan atau file baru yang belum diunggah. */
export type GalleryItem =
  | { key: string; kind: "existing"; id: number; url: string }
  | {
      key: string;
      kind: "new";
      file: File;
      preview: string;
      /** 0..1 selama unggah */
      progress: number;
      error?: string;
      /** ID foto setelah berhasil diunggah (tidak diunggah ulang). */
      uploadedId?: number;
    };

// ---------------- Jadwal ----------------

export type ModeJam = "jam" | "24" | "tutup";

export interface DayDraft {
  /** 1 = Senin ... 7 = Minggu */
  hari: number;
  mode: ModeJam;
  buka: string;
  tutup: string;
}

export interface SpecialDraft {
  key: string;
  tanggal: string;
  mode: ModeJam;
  buka: string;
  tutup: string;
  keterangan: string;
}

export interface ScheduleDraft {
  /** false = jam operasional belum tersedia (dikirim null). */
  enabled: boolean;
  mingguan: DayDraft[];
  khusus: SpecialDraft[];
}

/** Data dari form "Tambah/Edit Tempat". */
export interface PlaceFormData {
  name: string;
  category: string;
  /** ID kategori backend; null = tanpa kategori, undefined = cari dari nama. */
  categoryId?: number | null;
  description: string;
  location: string;
  /** Catatan tambahan jam operasional (opsional, teks). */
  catatanJam: string;
  schedule: ScheduleDraft;
  /** Urutan tampil galeri. */
  gallery: GalleryItem[];
  /** Key item galeri yang menjadi foto utama. */
  utamaKey: string | null;
  /** Foto tersimpan yang dihapus admin di form ini. */
  removedFotoIds: number[];
}

/** Hasil simpan: tempat tersimpan + jumlah foto yang gagal diunggah. */
export interface SavePlaceResult {
  placeId: number;
  failed: number;
}

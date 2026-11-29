// Konversi jadwal operasional antara DTO backend dan draft form admin.
import type { AturanJamDto, JadwalOperasionalDto, StatusOperasional } from "@/types/api.types";
import type { DayDraft, ModeJam, ScheduleDraft, SpecialDraft } from "@/types/places.types";

export const NAMA_HARI = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const keMode = (a: AturanJamDto): ModeJam => (a.tutup ? "tutup" : a.buka_24_jam ? "24" : "jam");

let seq = 0;
export const newKey = (prefix = "k") => `${prefix}-${Date.now().toString(36)}-${(seq += 1)}`;

export function defaultSchedule(): ScheduleDraft {
  return {
    enabled: false,
    mingguan: [1, 2, 3, 4, 5, 6, 7].map((hari) => ({ hari, mode: "jam", buka: "08:00", tutup: "17:00" })),
    khusus: [],
  };
}

export function scheduleFromDto(dto?: JadwalOperasionalDto | null): ScheduleDraft {
  const base = defaultSchedule();
  if (!dto || (dto.mingguan.length === 0 && dto.khusus.length === 0)) return base;
  return {
    enabled: true,
    mingguan: base.mingguan.map((d) => {
      const found = dto.mingguan.find((m) => m.hari === d.hari);
      // Hari yang belum diisi di data lama dianggap tutup agar admin melihatnya.
      if (!found) return { ...d, mode: "tutup" as ModeJam };
      return { hari: d.hari, mode: keMode(found), buka: found.jam_buka ?? d.buka, tutup: found.jam_tutup ?? d.tutup };
    }),
    khusus: dto.khusus.map((k) => ({
      key: newKey("khusus"),
      tanggal: k.tanggal,
      mode: keMode(k),
      buka: k.jam_buka ?? "08:00",
      tutup: k.jam_tutup ?? "17:00",
      keterangan: k.keterangan ?? "",
    })),
  };
}

const aturan = (d: { mode: ModeJam; buka: string; tutup: string }) => ({
  tutup: d.mode === "tutup",
  buka_24_jam: d.mode === "24",
  jam_buka: d.mode === "jam" ? d.buka : null,
  jam_tutup: d.mode === "jam" ? d.tutup : null,
});

/** Body `jadwal_operasional` untuk backend (null = belum tersedia). */
export function scheduleToBody(draft: ScheduleDraft) {
  if (!draft.enabled) return null;
  return {
    mingguan: draft.mingguan.map((d) => ({ hari: d.hari, ...aturan(d) })),
    khusus: draft.khusus
      .filter((k) => k.tanggal)
      .map((k) => ({ tanggal: k.tanggal, keterangan: k.keterangan.trim() || null, ...aturan(k) })),
  };
}

/** Pesan error per baris (key: "hari-1", "khusus-<key>"), kosong = valid. */
export function validateSchedule(draft: ScheduleDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.enabled) return errors;
  const cek = (key: string, d: DayDraft | SpecialDraft) => {
    if (d.mode !== "jam") return;
    if (!d.buka || !d.tutup) errors[key] = "Jam buka dan tutup wajib diisi.";
    else if (d.buka === d.tutup) errors[key] = "Jam tutup tidak boleh sama dengan jam buka (pilih Buka 24 jam).";
  };
  draft.mingguan.forEach((d) => cek(`hari-${d.hari}`, d));
  const tanggal = new Set<string>();
  draft.khusus.forEach((k) => {
    if (!k.tanggal) errors[`khusus-${k.key}`] = "Tanggal wajib diisi.";
    else if (tanggal.has(k.tanggal)) errors[`khusus-${k.key}`] = "Tanggal ini sudah ada.";
    else cek(`khusus-${k.key}`, k);
    tanggal.add(k.tanggal);
  });
  return errors;
}

/** Ringkasan satu aturan untuk tampilan. */
export function teksAturan(a: AturanJamDto): string {
  if (a.tutup) return "Tutup";
  if (a.buka_24_jam) return "Buka 24 jam";
  const lewat = a.jam_buka && a.jam_tutup && a.jam_tutup <= a.jam_buka;
  return `${a.jam_buka} – ${a.jam_tutup}${lewat ? " (+1 hari)" : ""}`;
}

export const STATUS_STYLE: Record<StatusOperasional, string> = {
  buka: "bg-emerald-50 text-emerald-700 border-emerald-200",
  akan_tutup: "bg-amber-50 text-amber-700 border-amber-200",
  tutup: "bg-rose-50 text-rose-700 border-rose-200",
  tidak_diketahui: "bg-neutral-100 text-neutral-500 border-neutral-200",
};

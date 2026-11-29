"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { parseKoordinat } from "@/lib/format";
import { errorMessage } from "@/lib/api/client";
import { scheduleFromDto, validateSchedule } from "@/lib/jadwal";
import { tempatService } from "@/services/katalog.service";
import { motion, AnimatePresence } from "framer-motion";
import CategoryPickerModal from "@/components/shared/CategoryPickerModal";
import type { CategoryOption } from "@/components/shared/CategoryPickerModal";
import type { GalleryItem, PlaceFormData, PlaceItem, SavePlaceResult, ScheduleDraft } from "@/types/places.types";
import ScheduleEditor from "./ScheduleEditor";
import GalleryEditor from "./GalleryEditor";

// Leaflet butuh `window`: peta hanya dimuat di browser.
const LocationPickerMap = dynamic(() => import("@/components/maps/LocationPickerMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center text-[11px] text-neutral-400">Memuat peta...</div>,
});

const fmtCoord = (value: number) => String(Number(value.toFixed(7)));

interface AddPlaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Menyimpan tempat + galeri; modal menunggu hasilnya. */
  onSubmit: (
    formData: PlaceFormData,
    savedId: number | undefined,
    onItem: (key: string, patch: Partial<Extract<GalleryItem, { kind: "new" }>>) => void,
  ) => Promise<SavePlaceResult>;
  /** Data yang diedit; kosong = mode tambah. Beri `key` berbeda per item. */
  initialData?: PlaceItem | null;
  /** Kategori dari backend untuk pilihan kategori. */
  categories?: CategoryOption[];
}

export default function AddPlaceModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  categories,
}: AddPlaceModalProps) {
  const initial = {
    name: initialData?.name ?? "",
    category: initialData?.category ?? "",
    description: initialData?.description ?? "",
    location: initialData?.location ?? "",
  };
  const initialCoord = parseKoordinat(initial.location);
  const [name, setName] = useState<string>(initial.name);
  const [category, setCategory] = useState<string>(initial.category);
  const [description, setDescription] = useState<string>(initial.description);
  // Koordinat sebagai teks agar ketikan manual tidak "melompat".
  const [latText, setLatText] = useState<string>(initialCoord ? fmtCoord(initialCoord.latitude) : "");
  const [lngText, setLngText] = useState<string>(initialCoord ? fmtCoord(initialCoord.longitude) : "");
  /** Bertambah saat koordinat diketik → peta mengikuti pin. */
  const [panKey, setPanKey] = useState<number>(0);
  const pinValue = parseKoordinat(`${latText}, ${lngText}`);

  const setFromMap = (latitude: number, longitude: number) => {
    setLatText(fmtCoord(latitude));
    setLngText(fmtCoord(longitude));
  };
  // Jam operasional terjadwal (+ catatan teks lama sebagai pelengkap).
  const [schedule, setSchedule] = useState<ScheduleDraft>(() => scheduleFromDto(initialData?.jadwal));
  const [catatanJam, setCatatanJam] = useState<string>(initialData?.jamOperasional ?? "");
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({});

  // Galeri: foto tersimpan dimuat dari detail tempat (mode edit).
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [utamaKey, setUtamaKey] = useState<string | null>(null);
  const [removedFotoIds, setRemovedFotoIds] = useState<number[]>([]);
  const [galleryLoading, setGalleryLoading] = useState<boolean>(Boolean(initialData));
  const [galleryError, setGalleryError] = useState<string | null>(null);

  /** ID tempat yang sudah tersimpan (mengulang setelah sebagian foto gagal). */
  const [savedId, setSavedId] = useState<number | undefined>(undefined);
  const [saving, setSaving] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // State untuk pop-up kategori
  const [isCatModalOpen, setIsCatModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!initialData) return;
    let active = true;
    tempatService.get(initialData.id).then(
      (detail) => {
        if (!active) return;
        const foto = detail.foto ?? [];
        const items: GalleryItem[] = foto.map((f) => ({ key: `foto-${f.id}`, kind: "existing", id: f.id, url: f.url_foto }));
        setGallery(items);
        const utama = foto.find((f) => f.is_utama) ?? foto[0];
        setUtamaKey(utama ? `foto-${utama.id}` : null);
        setSchedule(scheduleFromDto(detail.jadwal_operasional));
        setGalleryLoading(false);
      },
      (error: unknown) => {
        if (!active) return;
        setGalleryError(errorMessage(error));
        setGalleryLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [initialData]);

  const patchItem = (key: string, patch: Partial<Extract<GalleryItem, { kind: "new" }>>) =>
    setGallery((items) => items.map((item) => (item.key === key && item.kind === "new" ? { ...item, ...patch } : item)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const errors = validateSchedule(schedule);
    setScheduleErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSubmitError("Periksa kembali jam operasional.");
      return;
    }
    // Kategori dikirim sebagai ID (tanpa default diam-diam); kosong = tanpa kategori.
    const selected = categories?.find((c) => c.name === category);
    setSaving(true);
    setSubmitError(null);
    try {
      const result = await onSubmit(
        {
          name,
          category,
          categoryId: selected ? Number(selected.id) : category ? undefined : null,
          description,
          location: latText.trim() || lngText.trim() ? `${latText.trim()}, ${lngText.trim()}` : "",
          catatanJam,
          schedule,
          gallery,
          utamaKey,
          removedFotoIds,
        },
        savedId,
        patchItem,
      );
      setSavedId(result.placeId);
      setRemovedFotoIds([]);
      if (result.failed > 0) {
        setSubmitError(
          `Tempat tersimpan, tetapi ${result.failed} foto gagal diunggah. Hapus atau biarkan foto bertanda merah lalu Simpan lagi untuk mencoba ulang.`,
        );
      } else {
        setSaving(false);
        finishClose();
        return;
      }
    } catch (error) {
      setSubmitError(errorMessage(error));
    }
    setSaving(false);
  };

  const finishClose = () => {
    gallery.forEach((item) => item.kind === "new" && URL.revokeObjectURL(item.preview));
    onClose();
  };
  const handleClose = () => {
    if (!saving) finishClose();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />

            <motion.article
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8 shadow-2xl z-10 text-neutral-800 max-h-[92dvh] overflow-y-auto overscroll-contain"
            >
              <header className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[#2a3821] tracking-tight">
                    {initialData ? "Ubah Tempat" : "Tambah Tempat"}
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1 font-normal">
                    Isi detail tempat wisata yang akan ditambahkan.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="text-neutral-400 hover:text-neutral-600 transition p-1 rounded-full hover:bg-neutral-100 cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </header>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 1. Nama Tempat */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Nama Tempat
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Cafe"
                    className="w-full px-3.5 py-2.5 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition"
                  />
                </div>

                {/* 2. Kategori -> Klik tombol ini membuka CategoryPickerModal */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Kategori
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCatModalOpen(true)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-base sm:text-xs text-left focus:outline-none focus:ring-2 focus:ring-[#718255] transition cursor-pointer"
                  >
                    <span className={category ? "text-neutral-800 font-medium" : "text-neutral-400"}>
                      {category || "Pilih Kategori"}
                    </span>
                    <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* 3. Deskripsi */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tambah deskripsi tempat"
                    className="w-full px-3.5 py-2.5 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition resize-none"
                  />
                </div>

                {/* 4. Galeri foto (multi upload) */}
                {galleryLoading ? (
                  <p className="text-[11px] text-neutral-400">Memuat galeri...</p>
                ) : galleryError ? (
                  <p className="text-[11px] text-rose-600" role="alert">Galeri gagal dimuat: {galleryError}</p>
                ) : (
                  <GalleryEditor
                    items={gallery}
                    utamaKey={utamaKey}
                    disabled={saving}
                    onChange={(items, key) => {
                      setGallery(items);
                      setUtamaKey(key);
                    }}
                    onRemoveExisting={(fotoId) => setRemovedFotoIds((ids) => [...ids, fotoId])}
                  />
                )}

                {/* 5. Lokasi */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Lokasi
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label="Latitude"
                        value={latText}
                        onChange={(e) => {
                          setLatText(e.target.value);
                          setPanKey((k) => k + 1);
                        }}
                        placeholder="Latitude, contoh: -7.9826"
                        className="w-full px-3.5 py-2 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition"
                      />
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label="Longitude"
                        value={lngText}
                        onChange={(e) => {
                          setLngText(e.target.value);
                          setPanKey((k) => k + 1);
                        }}
                        placeholder="Longitude, contoh: 112.6308"
                        className="w-full px-3.5 py-2 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition"
                      />
                      <p className="text-[11px] text-neutral-400 leading-snug">
                        {pinValue
                          ? `Pin: ${pinValue.latitude.toFixed(6)}, ${pinValue.longitude.toFixed(6)}`
                          : latText || lngText
                            ? "Koordinat belum valid."
                            : "Klik peta di bawah untuk menaruh pin."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Peta pemilih lokasi: klik untuk menaruh pin, geser untuk memindahkan */}
                <div className="w-full h-56 border border-neutral-200/90 rounded-2xl bg-[#f6f7f8] overflow-hidden" data-testid="peta-lokasi-tempat">
                  {isOpen && <LocationPickerMap value={pinValue} onChange={setFromMap} panKey={panKey} />}
                </div>

                {/* 6. Jam operasional */}
                <ScheduleEditor value={schedule} onChange={setSchedule} errors={scheduleErrors} />
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    Catatan jam operasional <span className="font-normal text-neutral-400">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={255}
                    value={catatanJam}
                    onChange={(e) => setCatatanJam(e.target.value)}
                    placeholder="Contoh: Dapur tutup 30 menit sebelum jam tutup"
                    className="w-full px-3.5 py-2.5 bg-[#f6f7f8] border border-neutral-200/80 rounded-xl text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition"
                  />
                </div>

                {submitError && (
                  <p className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2" role="alert">
                    {submitError}
                  </p>
                )}

                {/* Footer Buttons */}
                <footer className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleClose}
                    disabled={saving}
                    className="px-6 py-3 sm:py-2 text-sm sm:text-xs font-medium text-neutral-600 bg-white border border-neutral-300 rounded-xl hover:bg-neutral-50 transition cursor-pointer"
                  >
                    Batal
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={saving || galleryLoading}
                    className="px-6 py-3 sm:py-2 text-sm sm:text-xs font-medium text-white bg-[#718255] hover:bg-[#607044] rounded-xl shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {saving ? "Menyimpan..." : "Simpan"}
                  </motion.button>
                </footer>
              </form>
            </motion.article>
          </div>
        )}
      </AnimatePresence>

      {/* Pop-up Grid Kartu Kategori */}
      <CategoryPickerModal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        onSelectCategory={(catName) => setCategory(catName)}
        selectedCategory={category}
        categories={categories}
      />
    </>
  );
}
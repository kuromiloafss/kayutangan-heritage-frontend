// Kategori dan tempat wisata (endpoint /admin/* backend-utama).
import { ApiError, api, uploadWithProgress } from "@/lib/api/client";
import { resolveKategoriIcon } from "@/lib/kategoriIcons";
import { scheduleToBody } from "@/lib/jadwal";
import { formatKoordinat, parseKoordinat } from "@/lib/format";
import type {
  DaftarUlasanDto,
  FotoTempatDto,
  KategoriDto,
  TempatDto,
} from "@/types/api.types";
import type { CategoryData, CategoryFormData } from "@/types/category.types";
import type { ActiveStatus } from "@/types/common.types";
import type { GalleryItem, PlaceFormData, PlaceItem, SavePlaceResult } from "@/types/places.types";

export const DEFAULT_IMAGE = "/images/gereja_kayutangan.png";

export interface CategoryOption {
  id: string;
  name: string;
  icon: string;
}

// ---------------- Kategori ----------------

const toCategory = (dto: KategoriDto): CategoryData => ({
  id: dto.id,
  name: dto.nama_kategori,
  count: dto.jumlah_tempat ?? 0,
  // Ikon pilihan admin; kategori lama tanpa ikon / tak dikenali -> sesuai nama.
  icon: resolveKategoriIcon(dto.icon_kategori, dto.nama_kategori),
  description: dto.deskripsi ?? undefined,
});

const categoryBody = (form: CategoryFormData) => ({
  nama_kategori: form.name,
  icon_kategori: form.icon || null,
  deskripsi: form.description || null,
});

export const kategoriService = {
  async list(): Promise<CategoryData[]> {
    return (await api<KategoriDto[]>("admin/kategori")).map(toCategory);
  },
  create: (form: CategoryFormData) => api<KategoriDto>("admin/kategori", { method: "POST", body: categoryBody(form) }),
  update: (id: number, form: CategoryFormData) =>
    api<KategoriDto>(`admin/kategori/${id}`, { method: "PUT", body: categoryBody(form) }),
  remove: (id: number) => api<null>(`admin/kategori/${id}`, { method: "DELETE" }),
  toOptions: (categories: CategoryData[]): CategoryOption[] =>
    categories.map((c) => ({ id: String(c.id), name: c.name, icon: resolveKategoriIcon(c.icon, c.name) })),
};

/** Nama kategori dari form → id kategori backend (null bila tidak dipilih). */
function kategoriIdDari(nama: string, categories: CategoryData[]): number | null {
  const found = categories.find((c) => c.name.toLowerCase() === nama.trim().toLowerCase());
  return found ? found.id : null;
}

function koordinatDari(location: string) {
  const text = location.trim();
  if (!text) return { latitude: null, longitude: null };
  const parsed = parseKoordinat(text);
  if (!parsed) {
    throw new Error('Format lokasi harus "latitude, longitude", contoh: -7.9784, 112.6304');
  }
  return parsed;
}

// ---------------- Tempat wisata ----------------

const toPlace = (dto: TempatDto): PlaceItem => ({
  id: dto.id,
  image: dto.foto_utama || DEFAULT_IMAGE,
  name: dto.nama_tempat,
  category: dto.nama_kategori || "Tanpa Kategori",
  status: dto.status,
  kategoriId: dto.kategori_id,
  description: dto.deskripsi,
  location: formatKoordinat(dto.latitude, dto.longitude),
  jamOperasional: dto.jam_operasional ?? undefined,
  jadwal: dto.jadwal_operasional,
  statusOperasional: dto.status_operasional,
  jumlahFoto: dto.jumlah_foto ?? 0,
  rating: dto.rating_rata,
  jumlahUlasan: dto.jumlah_ulasan,
});

function placeBody(
  input: { name: string; category: string; description: string; location: string; jamOperasional?: string },
  categories: CategoryData[],
  status: ActiveStatus,
) {
  return {
    nama_tempat: input.name,
    kategori_id: kategoriIdDari(input.category, categories),
    deskripsi: input.description,
    jam_operasional: input.jamOperasional || null,
    ...koordinatDari(input.location),
    status,
  };
}

type GalleryPatch = Partial<Extract<GalleryItem, { kind: "new" }>>;

export const tempatService = {
  async list(): Promise<PlaceItem[]> {
    return (await api<TempatDto[]>("admin/tempat")).map(toPlace);
  },
  /** Detail lengkap (galeri + jadwal) untuk form edit & tampilan detail. */
  get: (id: number) => api<TempatDto>(`admin/tempat/${id}`),
  toPlace,

  /** Simpan data tempat + jadwal. `existingId` = mode edit. */
  async saveDetails(form: PlaceFormData, categories: CategoryData[], existing?: PlaceItem, existingId?: number) {
    const body = {
      ...placeBody(
        { ...form, jamOperasional: form.catatanJam.trim() || undefined },
        categories,
        existing?.status ?? "Aktif",
      ),
      jadwal_operasional: scheduleToBody(form.schedule),
    };
    if (form.categoryId !== undefined) body.kategori_id = form.categoryId;
    const id = existing?.id ?? existingId;
    return id
      ? api<TempatDto>(`admin/tempat/${id}`, { method: "PUT", body })
      : api<TempatDto>("admin/tempat", { method: "POST", body });
  },

  /**
   * Sinkronisasi galeri: hapus foto yang dibuang, unggah file baru satu per
   * satu (progress & error per file), lalu simpan urutan + foto utama.
   * Foto lama tidak disentuh kecuali dihapus admin.
   */
  async syncGallery(
    placeId: number,
    form: PlaceFormData,
    onItem: (key: string, patch: GalleryPatch) => void,
  ): Promise<number> {
    for (const fotoId of form.removedFotoIds) {
      await api<null>(`admin/foto/${fotoId}`, { method: "DELETE" }).catch((error: unknown) => {
        // Sudah terhapus sebelumnya = bukan kegagalan.
        if (!(error instanceof ApiError && error.status === 404)) throw error;
      });
    }
    const ids = new Map<string, number>();
    let failed = 0;
    for (const item of form.gallery) {
      if (item.kind === "existing") {
        ids.set(item.key, item.id);
        continue;
      }
      if (item.uploadedId) {
        ids.set(item.key, item.uploadedId);
        continue;
      }
      onItem(item.key, { progress: 0.01, error: undefined });
      try {
        const formData = new FormData();
        formData.append("foto", item.file);
        const saved = await uploadWithProgress<FotoTempatDto>(`admin/tempat/${placeId}/foto`, formData, (p) =>
          onItem(item.key, { progress: Math.max(p, 0.01) }),
        );
        ids.set(item.key, saved.id);
        onItem(item.key, { progress: 1, uploadedId: saved.id });
      } catch (error) {
        failed += 1;
        onItem(item.key, { progress: 0, error: error instanceof Error ? error.message : "Unggahan gagal." });
      }
    }
    const urutan = form.gallery.map((item) => ids.get(item.key)).filter((id): id is number => typeof id === "number");
    if (urutan.length > 0) {
      const utama = form.utamaKey ? ids.get(form.utamaKey) : undefined;
      await api(`admin/tempat/${placeId}/foto/urutan`, {
        method: "PUT",
        body: { foto_ids: urutan, ...(utama ? { foto_utama_id: utama } : {}) },
      });
    }
    return failed;
  },

  async save(
    form: PlaceFormData,
    categories: CategoryData[],
    existing: PlaceItem | undefined,
    existingId: number | undefined,
    onItem: (key: string, patch: GalleryPatch) => void,
  ): Promise<SavePlaceResult> {
    const saved = await tempatService.saveDetails(form, categories, existing, existingId);
    const failed = await tempatService.syncGallery(saved.id, form, onItem);
    return { placeId: saved.id, failed };
  },

  // jadwal_operasional tidak dikirim → jadwal tersimpan tidak berubah.
  setStatus: (item: PlaceItem, status: ActiveStatus, categories: CategoryData[]) =>
    api<TempatDto>(`admin/tempat/${item.id}`, {
      method: "PUT",
      body: placeBody(
        {
          name: item.name,
          category: item.category,
          description: item.description ?? "",
          location: item.location ?? "",
          jamOperasional: item.jamOperasional,
        },
        categories,
        status,
      ),
    }),
  remove: (id: number) => api<null>(`admin/tempat/${id}`, { method: "DELETE" }),
};

// ---------------- Ulasan (moderasi) ----------------

export const ulasanService = {
  list: (tempatId: number) => api<DaftarUlasanDto>(`tempat/${tempatId}/ulasan`),
  remove: (id: number) => api<null>(`ulasan/${id}`, { method: "DELETE" }),
};

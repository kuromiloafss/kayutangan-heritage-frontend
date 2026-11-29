import { useState } from "react";
import { kategoriService, tempatService } from "@/services/katalog.service";
import type { CategoryData } from "@/types/category.types";
import type { PlaceFormData, PlaceItem, SavePlaceResult } from "@/types/places.types";
import { runAction, useRemoteData } from "./useRemoteData";

/** Daftar tempat dari backend beserta pencarian, filter kategori, dan aksi tambah/edit/hapus. */
export function usePlaces() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [editingPlace, setEditingPlace] = useState<PlaceItem | null>(null);
  const { data, isLoading, error, reload } = useRemoteData<{ places: PlaceItem[]; categories: CategoryData[] }>(
    async () => {
      const [places, categories] = await Promise.all([tempatService.list(), kategoriService.list()]);
      return { places, categories };
    },
    { places: [], categories: [] },
  );

  const handleEdit = (place: PlaceItem) => setEditingPlace(place);
  const closeEdit = () => setEditingPlace(null);

  const handleDelete = (id: number) => {
    if (confirm("Apakah kamu yakin ingin menghapus data tempat ini?")) {
      void runAction(() => tempatService.remove(id), reload);
    }
  };

  const handleToggleStatus = (place: PlaceItem) => {
    const next = place.status === "Aktif" ? "Nonaktif" : "Aktif";
    if (confirm(`Ubah status "${place.name}" menjadi ${next}?`)) {
      void runAction(() => tempatService.setStatus(place, next, data.categories), reload);
    }
  };

  /**
   * Dipakai modal untuk tambah maupun edit. Modal menunggu hasilnya agar
   * progress & error tiap file terlihat; `savedId` dipakai saat mengulang
   * setelah sebagian foto gagal (tempat sudah tersimpan).
   */
  const savePlace = async (
    form: PlaceFormData,
    savedId: number | undefined,
    onItem: Parameters<typeof tempatService.save>[4],
  ): Promise<SavePlaceResult> => {
    try {
      return await tempatService.save(form, data.categories, editingPlace ?? undefined, savedId, onItem);
    } finally {
      reload();
    }
  };

  const filteredPlaces = data.places.filter((place) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = place.name.toLowerCase().includes(term) || place.category.toLowerCase().includes(term);
    const matchesCategory =
      selectedCategory === "all" || place.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    filteredPlaces,
    categoryOptions: kategoriService.toOptions(data.categories),
    editingPlace,
    closeEdit,
    isLoading,
    error,
    reload,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    savePlace,
  };
}

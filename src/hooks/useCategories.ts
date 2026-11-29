import { useState } from "react";
import { kategoriService } from "@/services/katalog.service";
import type { CategoryData, CategoryFormData } from "@/types/category.types";
import { runAction, useRemoteData } from "./useRemoteData";

/** Daftar kategori dari backend beserta pencarian, filter, dan aksi tambah/edit/hapus. */
export function useCategories() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [editingCategory, setEditingCategory] = useState<CategoryData | null>(null);
  const { data: categoryList, isLoading, error, reload } = useRemoteData<CategoryData[]>(
    () => kategoriService.list(),
    [],
  );

  const handleEdit = (item: CategoryData) => setEditingCategory(item);
  const closeEdit = () => setEditingCategory(null);

  const handleDelete = (id: number) => {
    if (confirm("Apakah kamu yakin ingin menghapus kategori ini?")) {
      void runAction(() => kategoriService.remove(id), reload);
    }
  };

  /** Dipakai modal untuk tambah maupun edit (bila sedang mengedit). */
  const handleAddNewCategory = (data: CategoryFormData) => {
    const editing = editingCategory;
    setEditingCategory(null);
    void runAction(
      () => (editing ? kategoriService.update(editing.id, data) : kategoriService.create(data)),
      reload,
    );
  };

  const filteredCategories = categoryList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || item.name.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    filteredCategories,
    categoryOptions: kategoriService.toOptions(categoryList),
    editingCategory,
    closeEdit,
    isLoading,
    error,
    reload,
    handleEdit,
    handleDelete,
    handleAddNewCategory,
  };
}

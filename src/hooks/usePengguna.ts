import { useState } from "react";
import { penggunaService } from "@/services/transaksi.service";
import type { PenggunaFormData, UserItem } from "@/types/pengguna.types";
import { runAction, useRemoteData } from "./useRemoteData";

/** Daftar akun admin dari backend (difilter server) beserta pencarian dan aksi tambah/ubah status/hapus. */
export function usePengguna() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const { data: users, isLoading, error, reload } = useRemoteData<UserItem[]>(() => penggunaService.list(), []);

  /** Tombol edit: aktifkan / nonaktifkan akun (akun nonaktif tidak bisa login). */
  const handleEdit = (item: UserItem) => {
    const next = item.status === "Aktif" ? "Nonaktif" : "Aktif";
    if (confirm(`${next === "Nonaktif" ? "Nonaktifkan" : "Aktifkan"} akun ${item.name}?`)) {
      void runAction(() => penggunaService.setStatus(item.id, next), reload);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Apakah kamu yakin ingin menghapus akun admin ini?")) {
      void runAction(() => penggunaService.remove(id), reload);
    }
  };

  const handleAddNewUser = (data: PenggunaFormData) => {
    void runAction(() => penggunaService.create(data), reload, "Akun admin berhasil ditambahkan.");
  };

  const term = searchTerm.toLowerCase();
  const filteredUsers = users.filter(
    (item) => item.name.toLowerCase().includes(term) || item.email.toLowerCase().includes(term),
  );

  return {
    searchTerm,
    setSearchTerm,
    filteredUsers,
    isLoading,
    error,
    reload,
    handleEdit,
    handleDelete,
    handleAddNewUser,
  };
}

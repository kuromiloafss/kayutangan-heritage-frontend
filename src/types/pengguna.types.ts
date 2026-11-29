import type { ActiveStatus } from "@/types/common.types";

export interface UserItem {
  id: number;
  name: string;
  email: string;
  status: ActiveStatus;
  phone?: string;
  role?: "pengunjung" | "admin";
  /** Tanggal akun dibuat (sudah diformat). */
  joinedAt?: string;
}

/** Data dari form "Tambah Admin" (role selalu admin, ditentukan server). */
export interface PenggunaFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

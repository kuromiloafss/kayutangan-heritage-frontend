"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { pageEnterVariants } from "@/lib/animations";
import { usePengguna } from "@/hooks/usePengguna";
import { usePagination } from "@/hooks/usePagination";
import DataStatus from "@/components/ui/DataStatus";
import PenggunaHeader from "./PenggunaHeader";
import PenggunaTable from "./PenggunaTable";
import AddPenggunaModal from "./AddPenggunaModal";

export default function PenggunaView() {
  const {
    searchTerm,
    setSearchTerm,
    filteredUsers,
    isLoading,
    error,
    reload,
    handleEdit,
    handleDelete,
    handleAddNewUser,
  } = usePengguna();

  // State untuk modal Tambah Pengguna
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const { pageItems, pagination } = usePagination(filteredUsers);

  return (
    <>
      <motion.section
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <PenggunaHeader
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onAddClick={() => setIsAddModalOpen(true)}
        />

        <DataStatus isLoading={isLoading} error={error} isEmpty={filteredUsers.length === 0} onRetry={reload} emptyText="Belum ada akun admin." />

        <PenggunaTable
          data={pageItems}
          pagination={pagination}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </motion.section>

      {/* Pop-up Tambah Pengguna */}
      <AddPenggunaModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddNewUser}
      />
    </>
  );
}

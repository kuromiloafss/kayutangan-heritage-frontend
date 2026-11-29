"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import ManagementHeader from "@/components/shared/ManagementHeader";
import { pageEnterVariants } from "@/lib/animations";
import { usePlaces } from "@/hooks/usePlaces";
import { usePagination } from "@/hooks/usePagination";
import DataStatus from "@/components/ui/DataStatus";
import PlacesTable from "./PlacesTable";
import AddPlaceModal from "./AddPlaceModal";
import PlaceDetailModal from "./PlaceDetailModal";

export default function PlacesView() {
  const {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    filteredPlaces,
    categoryOptions,
    editingPlace,
    closeEdit,
    isLoading,
    error,
    reload,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    savePlace,
  } = usePlaces();
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const { pageItems, pagination } = usePagination(filteredPlaces);

  return (
    <>
      <motion.section
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <ManagementHeader
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          title="Kelola Tempat"
          description="Kelola data wisata yang tersedia di aplikasi."
          addLabel="Tambah Tempat"
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onAddClick={() => setIsAddModalOpen(true)}
          categoryOptions={categoryOptions}
        />

        <DataStatus isLoading={isLoading} error={error} isEmpty={filteredPlaces.length === 0} onRetry={reload} emptyText="Belum ada data tempat." />

        <PlacesTable
          data={pageItems}
          pagination={pagination}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
          onView={(place) => setDetailId(place.id)}
        />
      </motion.section>

      <AddPlaceModal
        key={editingPlace ? `edit-${editingPlace.id}` : "new"}
        isOpen={isAddModalOpen || editingPlace !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          closeEdit();
        }}
        onSubmit={savePlace}
        initialData={editingPlace}
        categories={categoryOptions}
      />

      <PlaceDetailModal placeId={detailId} onClose={() => setDetailId(null)} />
    </>
  );
}

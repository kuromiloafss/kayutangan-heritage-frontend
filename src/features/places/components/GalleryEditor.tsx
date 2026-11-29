"use client";

import React, { useRef, useState } from "react";
import { newKey } from "@/lib/jadwal";
import type { GalleryItem } from "@/types/places.types";

export const MAX_FOTO = 20;
export const MAX_MB = 5;
const TIPE = ["image/jpeg", "image/png", "image/webp"];

interface GalleryEditorProps {
  items: GalleryItem[];
  utamaKey: string | null;
  onChange: (items: GalleryItem[], utamaKey: string | null) => void;
  onRemoveExisting: (fotoId: number) => void;
  disabled?: boolean;
}

const srcOf = (item: GalleryItem) => (item.kind === "existing" ? item.url : item.preview);

/**
 * Galeri tempat: pilih banyak gambar sekaligus, preview, hapus, foto utama,
 * dan urutan. File divalidasi (format & ukuran) sebelum ditambahkan.
 */
export default function GalleryEditor({ items, utamaKey, onChange, onRemoveExisting, disabled }: GalleryEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState<string[]>([]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const ditolak: string[] = [];
    const baru: GalleryItem[] = [];
    for (const file of Array.from(files)) {
      if (items.length + baru.length >= MAX_FOTO) {
        ditolak.push(`${file.name}: maksimal ${MAX_FOTO} foto per tempat.`);
        continue;
      }
      if (!TIPE.includes(file.type)) {
        ditolak.push(`${file.name}: format harus JPG, PNG, atau WEBP.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        ditolak.push(`${file.name}: ukuran ${(file.size / 1024 / 1024).toFixed(1)} MB melebihi ${MAX_MB} MB.`);
        continue;
      }
      baru.push({ key: newKey("foto"), kind: "new", file, preview: URL.createObjectURL(file), progress: 0 });
    }
    setRejected(ditolak);
    const next = [...items, ...baru];
    onChange(next, utamaKey ?? next[0]?.key ?? null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const remove = (item: GalleryItem) => {
    if (item.kind === "existing") onRemoveExisting(item.id);
    else URL.revokeObjectURL(item.preview);
    const next = items.filter((i) => i.key !== item.key);
    onChange(next, utamaKey === item.key ? (next[0]?.key ?? null) : utamaKey);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next, utamaKey);
  };

  return (
    <div data-testid="editor-galeri">
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-neutral-700">
          Galeri Foto <span className="font-normal text-neutral-400">({items.length}/{MAX_FOTO})</span>
        </label>
        <button
          type="button"
          disabled={disabled || items.length >= MAX_FOTO}
          onClick={() => inputRef.current?.click()}
          className="text-[11px] font-medium text-[#718255] hover:underline disabled:opacity-40 cursor-pointer"
        >
          + Pilih gambar
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        aria-label="Pilih gambar tempat"
        onChange={(e) => addFiles(e.target.files)}
        className="hidden"
      />

      {items.length === 0 ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="w-full h-24 border border-dashed border-neutral-300 rounded-2xl bg-[#f6f7f8] text-[11px] text-neutral-400 hover:bg-neutral-100 transition cursor-pointer"
        >
          Klik untuk memilih beberapa gambar sekaligus (JPG/PNG/WEBP, maks {MAX_MB} MB per file)
        </button>
      ) : (
        <ul className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {items.map((item, index) => {
            const utama = item.key === utamaKey;
            const isNew = item.kind === "new";
            return (
              <li
                key={item.key}
                data-testid="item-galeri"
                className={`relative rounded-xl overflow-hidden border ${utama ? "border-[#718255] ring-2 ring-[#718255]/40" : "border-neutral-200"} ${
                  isNew && item.error ? "border-rose-400" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={srcOf(item)} alt={`Foto ${index + 1}`} className="w-full h-20 object-cover" />
                {utama && (
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-[#718255] text-white text-[9px] font-semibold">
                    Utama
                  </span>
                )}
                {isNew && !item.uploadedId && (
                  <span className="absolute top-1 right-1 px-1 rounded bg-black/55 text-white text-[9px]">Baru</span>
                )}
                {isNew && item.progress > 0 && item.progress < 1 && !item.error && (
                  <div className="absolute bottom-7 left-1 right-1 h-1.5 bg-white/70 rounded" role="progressbar" aria-valuenow={Math.round(item.progress * 100)}>
                    <div className="h-full bg-[#718255] rounded" style={{ width: `${Math.round(item.progress * 100)}%` }} />
                  </div>
                )}
                {isNew && item.error && (
                  <p className="absolute inset-x-0 bottom-7 bg-rose-600/90 text-white text-[9px] px-1 py-0.5 leading-tight" role="alert">
                    {item.error}
                  </p>
                )}
                <div className="flex items-center justify-between bg-white px-1 py-0.5">
                  <div className="flex">
                    <button type="button" disabled={disabled || index === 0} aria-label={`Geser foto ${index + 1} ke kiri`} onClick={() => move(index, -1)} className="px-1 text-xs text-neutral-500 disabled:opacity-30 cursor-pointer">
                      ‹
                    </button>
                    <button type="button" disabled={disabled || index === items.length - 1} aria-label={`Geser foto ${index + 1} ke kanan`} onClick={() => move(index, 1)} className="px-1 text-xs text-neutral-500 disabled:opacity-30 cursor-pointer">
                      ›
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={disabled || utama}
                    aria-label={`Jadikan foto ${index + 1} foto utama`}
                    title="Jadikan foto utama"
                    onClick={() => onChange(items, item.key)}
                    className={`px-1 text-xs cursor-pointer ${utama ? "text-amber-500" : "text-neutral-400 hover:text-amber-500"}`}
                  >
                    ★
                  </button>
                  <button type="button" disabled={disabled} aria-label={`Hapus foto ${index + 1}`} onClick={() => remove(item)} className="px-1 text-xs text-neutral-400 hover:text-rose-600 cursor-pointer">
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {rejected.length > 0 && (
        <ul className="mt-1.5 space-y-0.5" role="alert">
          {rejected.map((msg) => (
            <li key={msg} className="text-[10px] text-rose-600">
              {msg}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { errorMessage } from "@/lib/api/client";
import { formatTanggal, formatTanggalWaktu } from "@/lib/format";
import { NAMA_HARI, STATUS_STYLE, teksAturan } from "@/lib/jadwal";
import { DEFAULT_IMAGE, tempatService, ulasanService } from "@/services/katalog.service";
import type { DaftarUlasanDto, TempatDto } from "@/types/api.types";

interface PlaceDetailModalProps {
  placeId: number | null;
  onClose: () => void;
}

/** Detail tempat: galeri, jam operasional + status, dan ulasan beserta fotonya. */
export default function PlaceDetailModal({ placeId, onClose }: PlaceDetailModalProps) {
  const [detail, setDetail] = useState<TempatDto | null>(null);
  const [ulasan, setUlasan] = useState<DaftarUlasanDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<number>(0);
  const [version, setVersion] = useState<number>(0);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (placeId === null) return;
    let alive = true;
    Promise.all([tempatService.get(placeId), ulasanService.list(placeId)]).then(
      ([d, u]) => {
        if (!alive) return;
        setDetail(d);
        setUlasan(u);
        setError(null);
      },
      (err: unknown) => alive && setError(errorMessage(err)),
    );
    return () => {
      alive = false;
    };
  }, [placeId, version]);

  const close = () => {
    setDetail(null);
    setUlasan(null);
    setActive(0);
    onClose();
  };

  const hapusUlasan = async (id: number) => {
    if (!confirm("Hapus ulasan ini? Foto ulasan juga akan dihapus.")) return;
    try {
      await ulasanService.remove(id);
      setVersion((v) => v + 1);
    } catch (err) {
      alert(errorMessage(err));
    }
  };

  const foto = detail?.foto ?? [];
  const jadwal = detail?.jadwal_operasional;
  const status = detail?.status_operasional;

  return (
    <AnimatePresence>
      {placeId !== null && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" />
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-label="Detail tempat"
            data-testid="detail-tempat"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="relative w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl z-10 max-h-[92dvh] overflow-y-auto overscroll-contain text-neutral-800"
          >
            <button type="button" onClick={close} aria-label="Tutup detail" className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100 cursor-pointer">
              ✕
            </button>
            {error ? (
              <p className="text-sm text-rose-600" role="alert">{error}</p>
            ) : !detail ? (
              <p className="text-xs text-neutral-400">Memuat detail...</p>
            ) : (
              <div className="space-y-5">
                <header className="pr-8">
                  <h2 className="text-xl font-bold text-[#2a3821]">{detail.nama_tempat}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="px-2.5 py-0.5 bg-neutral-100 text-neutral-600 rounded-full text-[11px] border border-neutral-200/60">
                      {detail.nama_kategori || "Tanpa Kategori"}
                    </span>
                    {status && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_STYLE[status.status]}`} data-testid="status-operasional-detail">
                        {status.label} · {status.keterangan}
                      </span>
                    )}
                    {detail.rating_rata !== null && (
                      <span className="text-[11px] text-amber-600">★ {detail.rating_rata} ({detail.jumlah_ulasan} ulasan)</span>
                    )}
                  </div>
                </header>

                {/* Galeri (sama dengan yang tampil di aplikasi Flutter) */}
                <section aria-label="Galeri foto" data-testid="galeri-detail">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto[active]?.url_foto || detail.foto_utama || DEFAULT_IMAGE} alt={`Foto ${detail.nama_tempat}`} className="w-full h-56 object-cover rounded-2xl bg-neutral-100" />
                  {foto.length > 1 && (
                    <ul className="flex gap-2 mt-2 overflow-x-auto pb-1">
                      {foto.map((f, i) => (
                        <li key={f.id}>
                          <button type="button" onClick={() => setActive(i)} aria-label={`Lihat foto ${i + 1}`} className={`block w-16 h-12 rounded-lg overflow-hidden border-2 ${i === active ? "border-[#718255]" : "border-transparent"} cursor-pointer`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={f.url_foto} alt="" className="w-full h-full object-cover" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {foto.length === 0 && <p className="text-[11px] text-neutral-400 mt-1">Belum ada foto.</p>}
                </section>

                <p className="text-xs leading-relaxed text-neutral-600 whitespace-pre-line">{detail.deskripsi}</p>

                {/* Jam operasional */}
                <section aria-label="Jam operasional" data-testid="jam-operasional-detail">
                  <h3 className="text-sm font-semibold text-[#2a3821] mb-2">Jam Operasional <span className="text-[10px] font-normal text-neutral-400">(WIB)</span></h3>
                  {!jadwal || (jadwal.mingguan.length === 0 && jadwal.khusus.length === 0) ? (
                    <p className="text-xs text-neutral-500">{jadwal?.catatan || "Jam operasional belum tersedia."}</p>
                  ) : (
                    <>
                      <table className="w-full text-xs">
                        <tbody>
                          {[1, 2, 3, 4, 5, 6, 7].map((hari) => {
                            const aturan = jadwal.mingguan.find((m) => m.hari === hari);
                            return (
                              <tr key={hari} className="border-b border-neutral-50">
                                <td className="py-1 w-24 text-neutral-500">{NAMA_HARI[hari]}</td>
                                <td className={`py-1 ${aturan?.tutup ? "text-rose-600" : "text-neutral-700"}`}>{aturan ? teksAturan(aturan) : "Belum diatur"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      {jadwal.khusus.length > 0 && (
                        <div className="mt-2">
                          <p className="text-[11px] font-semibold text-neutral-600">Jadwal khusus</p>
                          <ul className="text-[11px] text-neutral-600">
                            {jadwal.khusus.map((k) => (
                              <li key={k.tanggal}>
                                {formatTanggal(k.tanggal)}: {teksAturan(k)}
                                {k.keterangan ? ` — ${k.keterangan}` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {jadwal.catatan && <p className="text-[11px] text-neutral-500 mt-2">Catatan: {jadwal.catatan}</p>}
                    </>
                  )}
                </section>

                {/* Ulasan + foto */}
                <section aria-label="Ulasan" data-testid="ulasan-detail">
                  <h3 className="text-sm font-semibold text-[#2a3821] mb-2">
                    Ulasan {ulasan ? `(${ulasan.ringkasan.jumlah_ulasan})` : ""}
                  </h3>
                  {!ulasan || ulasan.items.length === 0 ? (
                    <p className="text-xs text-neutral-500">Belum ada ulasan.</p>
                  ) : (
                    <ul className="space-y-3">
                      {ulasan.items.map((u) => (
                        <li key={u.id} className="border border-neutral-100 rounded-2xl p-3" data-testid="item-ulasan">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold">{u.nama_pengguna || "Pengunjung"}</p>
                              <p className="text-[10px] text-neutral-400">
                                {"★".repeat(u.rating)}
                                {"☆".repeat(5 - u.rating)} · {formatTanggalWaktu(u.created_at)}
                                {u.updated_at ? " · diedit" : ""}
                              </p>
                            </div>
                            <button type="button" onClick={() => void hapusUlasan(u.id)} className="text-[11px] text-rose-500 hover:underline cursor-pointer">
                              Hapus
                            </button>
                          </div>
                          {u.komentar && <p className="text-xs text-neutral-600 mt-1.5">{u.komentar}</p>}
                          {u.foto.length > 0 && (
                            <ul className="flex gap-2 mt-2 flex-wrap">
                              {u.foto.map((f) => (
                                <li key={f.id}>
                                  <button type="button" onClick={() => setLightbox(f.url_foto)} aria-label="Perbesar foto ulasan" className="block w-16 h-16 rounded-lg overflow-hidden cursor-zoom-in">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={f.url_foto} alt="Foto ulasan" className="w-full h-full object-cover" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            )}
            {lightbox && (
              <button type="button" onClick={() => setLightbox(null)} aria-label="Tutup foto" className="fixed inset-0 z-20 bg-black/80 flex items-center justify-center p-6 cursor-zoom-out">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lightbox} alt="Foto ulasan" className="max-w-full max-h-full rounded-xl" />
              </button>
            )}
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  );
}

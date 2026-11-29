"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { errorMessage } from "@/lib/api/client";
import { tiketService } from "@/services/transaksi.service";
import type { HasilScanDto } from "@/types/api.types";
import type { ScanResult } from "@/types/tickets.types";
import { ScanHistory } from "./TicketDetailModal";
import { UsageBadge } from "./TicketStatusBadge";

/** Gaya hasil scan — selalu disertai teks status (tidak hanya warna). */
const TONE: Record<HasilScanDto, { box: string; icon: string }> = {
  VALID: { box: "bg-emerald-50 border-emerald-300 text-emerald-900", icon: "✔" },
  CHECK_IN: { box: "bg-emerald-50 border-emerald-300 text-emerald-900", icon: "✔" },
  SUDAH_DIPINDAI_HARI_INI: { box: "bg-sky-50 border-sky-300 text-sky-900", icon: "↻" },
  RE_ENTRY_DIIZINKAN: { box: "bg-sky-50 border-sky-300 text-sky-900", icon: "↻" },
  EXPIRED: { box: "bg-red-50 border-red-300 text-red-900", icon: "✖" },
  BELUM_BERLAKU: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "!" },
  DI_LUAR_JAM_KUNJUNGAN: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "!" },
  BELUM_DIBAYAR: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "!" },
  CANCELLED: { box: "bg-neutral-100 border-neutral-300 text-neutral-800", icon: "✖" },
  TIDAK_DITEMUKAN: { box: "bg-red-50 border-red-300 text-red-900", icon: "?" },
};

/** Label hasil pemindaian (Bahasa Indonesia). Keputusan tetap dari backend. */
const LABEL_HASIL: Record<HasilScanDto, string> = {
  VALID: "VALID",
  CHECK_IN: "VALID · MASUK PERTAMA",
  SUDAH_DIPINDAI_HARI_INI: "SUDAH DIPINDAI HARI INI",
  RE_ENTRY_DIIZINKAN: "MASUK KEMBALI DIIZINKAN",
  EXPIRED: "KEDALUWARSA",
  BELUM_BERLAKU: "BELUM BERLAKU",
  DI_LUAR_JAM_KUNJUNGAN: "DI LUAR JAM KUNJUNGAN",
  BELUM_DIBAYAR: "BELUM DIBAYAR",
  CANCELLED: "DIBATALKAN",
  TIDAK_DITEMUKAN: "TIKET TIDAK DITEMUKAN",
};

const MAX_SIDE = 1600;

/** Membaca QR dari gambar (ImageBitmap/HTMLImageElement) dengan decoder QR (bukan OCR). */
function decodeFromImage(source: CanvasImageSource, width: number, height: number, canvas: HTMLCanvasElement): string | null {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  return jsQR(image.data, w, h, { inversionAttempts: "attemptBoth" })?.data ?? null;
}

function cameraError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Izin kamera ditolak. Izinkan akses kamera di browser, atau gunakan Unggah Foto.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "Kamera tidak ditemukan di perangkat ini. Gunakan Unggah Foto.";
  if (name === "NotReadableError") return "Kamera sedang dipakai aplikasi lain.";
  return "Kamera tidak dapat dibuka. Gunakan Unggah Foto.";
}

export default function TicketScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const stopCamera = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  /** Kirim isi QR ke backend untuk divalidasi (keputusan sepenuhnya di server). */
  const validate = useCallback(async (data: string) => {
    setBusy(true);
    setNotice(null);
    setConfirmed(false);
    try {
      setQr(data);
      setResult(await tiketService.validateScan(data));
    } catch (err) {
      setResult(null);
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }, []);

  const startCamera = async () => {
    setNotice(null);
    setResult(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice("Browser tidak mendukung kamera (butuh HTTPS atau localhost). Gunakan Unggah Foto.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setCameraOn(true);
      timerRef.current = window.setInterval(() => {
        const v = videoRef.current;
        const canvas = canvasRef.current;
        if (!v || !canvas || v.readyState < 2 || !v.videoWidth) return;
        const data = decodeFromImage(v, v.videoWidth, v.videoHeight, canvas);
        if (data) {
          stopCamera();
          void validate(data);
        }
      }, 250);
    } catch (err) {
      stopCamera();
      setNotice(cameraError(err));
    }
  };

  const onFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    stopCamera();
    setResult(null);
    if (!file.type.startsWith("image/")) {
      setNotice("File harus berupa gambar.");
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const data = canvasRef.current ? decodeFromImage(img, img.naturalWidth, img.naturalHeight, canvasRef.current) : null;
      if (!data) {
        setNotice("QR tidak terbaca dari foto. Pastikan QR terlihat jelas, tidak buram, dan tidak terpotong.");
        return;
      }
      await validate(data);
    } catch {
      setNotice("Gambar tidak dapat dibaca.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const confirm = async () => {
    if (!qr) return;
    setBusy(true);
    try {
      setResult(await tiketService.confirmScan(qr));
      setConfirmed(true);
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setQr(null);
    setResult(null);
    setConfirmed(false);
    setNotice(null);
  };

  const tone = result ? TONE[result.result] : null;
  const t = result?.ticket;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <article className="bg-white rounded-3xl p-5 sm:p-7 border border-neutral-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)]">
        <h2 className="text-base font-bold text-[#2a3821]">Pindai QR Tiket</h2>
        <p className="text-xs text-neutral-500 mt-1">Arahkan kamera ke QR pada aplikasi pengunjung, atau unggah foto QR.</p>

        <div className="mt-4 relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden bg-neutral-900">
          <video ref={videoRef} data-testid="scanner-video" className={`w-full h-full object-cover ${cameraOn ? "" : "hidden"}`} muted playsInline />
          {cameraOn && <div aria-hidden className="absolute inset-[15%] border-4 border-white/80 rounded-2xl pointer-events-none" />}
          {!cameraOn && (
            <div className="absolute inset-0 flex items-center justify-center text-center text-xs text-neutral-300 px-6">
              Kamera belum aktif. Tekan &quot;Mulai Pindai dengan Kamera&quot; dan izinkan akses kamera.
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />

        <div className="grid grid-cols-2 gap-3 mt-4">
          {cameraOn ? (
            <button type="button" onClick={stopCamera} className="py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer">
              Hentikan Kamera
            </button>
          ) : (
            <button type="button" onClick={startCamera} disabled={busy} className="py-2.5 rounded-xl bg-[#718255] hover:bg-[#5f6f45] text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
              Mulai Pindai dengan Kamera
            </button>
          )}
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="py-2.5 rounded-xl border border-[#718255] text-[#4d5a37] text-xs font-semibold hover:bg-[#f4f6ef] cursor-pointer disabled:opacity-60">
            Unggah Foto
          </button>
          <input ref={fileRef} type="file" accept="image/*" data-testid="scanner-upload" className="hidden" onChange={onFile} aria-label="Unggah foto QR" />
        </div>

        {notice && (
          <p role="alert" data-testid="scanner-notice" className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {notice}
          </p>
        )}
        {busy && <p className="mt-3 text-xs text-neutral-500">Memvalidasi ke server...</p>}
      </article>

      <article aria-live="polite" className="bg-white rounded-3xl p-5 sm:p-7 border border-neutral-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.04)]">
        <h2 className="text-base font-bold text-[#2a3821]">Hasil Validasi</h2>
        {!result ? (
          <p className="text-xs text-neutral-400 mt-3">Belum ada QR yang dipindai.</p>
        ) : (
          <div className="mt-3 space-y-4" data-testid="scan-result" data-hasil={result.result}>
            <div className={`border-2 rounded-2xl px-4 py-3 ${tone!.box}`}>
              <p className="text-2xl font-extrabold tracking-wide" data-testid="scan-label">
                <span aria-hidden className="mr-2">{tone!.icon}</span>
                {LABEL_HASIL[result.result] ?? result.label}
              </p>
              <p className="text-xs mt-1">{result.message}</p>
            </div>

            {t && (
              <dl className="divide-y divide-neutral-100 text-xs border border-neutral-100 rounded-2xl px-4">
                {(
                  [
                    ["Nama Pemesan", t.buyerName],
                    ["Kode Tiket", t.ticketCode],
                    ["Nomor Transaksi", t.orderCode ?? "Sistem lama"],
                    ["Tanggal Kunjungan", t.visitDate],
                    ["Jumlah Tiket", `${t.ticketCount} × ${t.category}`],
                    ["Metode Pembayaran", t.paymentMethod],
                    ["Status Pembayaran", t.paymentStatus],
                    ["Status Tiket", <UsageBadge key="u" status={t.usageStatus} />],
                    ["Masuk Pertama", t.firstCheckIn],
                  ] as [string, React.ReactNode][]
                ).map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <dt className="text-neutral-500">{label}</dt>
                    <dd className="text-right font-medium text-neutral-800 break-all">{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {t && (
              <section>
                <h3 className="text-sm font-semibold text-neutral-800 mb-2">Riwayat Pemindaian Hari Ini</h3>
                <ScanHistory scans={result.todayScans} />
              </section>
            )}

            <div className="grid grid-cols-2 gap-3">
              {!confirmed && result.canEnter && (
                <button type="button" data-testid="scan-confirm" onClick={confirm} disabled={busy} className="py-2.5 rounded-xl bg-[#718255] hover:bg-[#5f6f45] text-white text-xs font-semibold cursor-pointer disabled:opacity-60">
                  {result.result === "VALID" ? "Konfirmasi Masuk" : "Izinkan Masuk Kembali"}
                </button>
              )}
              <button type="button" onClick={reset} className={`py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer ${!confirmed && result.canEnter ? "" : "col-span-2"}`}>
                Pindai Berikutnya
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

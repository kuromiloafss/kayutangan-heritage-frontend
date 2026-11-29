"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { errorMessage } from "@/lib/api/client";
import { authService } from "@/services/transaksi.service";

/** Tujuan setelah login: hanya path internal dashboard (cegah open redirect). */
const tujuanAman = (next: string | null) => (next && /^\/dashboard(\/[a-z0-9-]+)*\/?$/.test(next) ? next : "/dashboard");

const PESAN_ALASAN: Record<string, string> = {
  sesi: "Sesi Anda berakhir atau tidak valid. Silakan login kembali.",
  server: "Server sedang tidak dapat dihubungi. Coba login lagi sebentar lagi.",
};

export default function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const alasan = searchParams?.get("alasan");
  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Login lewat BFF Next.js: token disimpan di cookie httpOnly, hanya role admin.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await authService.login(identifier.trim(), password);
      router.replace(tujuanAman(searchParams?.get("next") ?? null));
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-dvh md:h-dvh md:overflow-hidden grid grid-cols-1 md:grid-cols-2 bg-[#f8f7f2]">
      {/* SISI KIRI */}
      <motion.aside
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative hidden md:flex flex-col justify-between h-full bg-[#f4f2ea] border-r border-[#e6e2d8] shadow-[6px_0_25px_-5px_rgba(0,0,0,0.08)] z-10 overflow-hidden"
      >
        <div className="pt-10 lg:pt-12 px-8 flex flex-col items-center text-center z-20">
          <div className="relative w-24 h-16 mb-2">
            <Image alt="Logo Kampoeng Heritage" className="object-contain" fill priority src="/images/logo_login.png"/>
          </div>
          <h2 className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-[#2c3d25] uppercase">
            KAMPOENG HERITAGE
          </h2>
          <span
            className="text-4xl lg:text-5xl text-[#2c3d25] italic font-serif mt-1 font-normal tracking-wide"
            style={{ fontFamily: "'Playfair Display', 'Georgia', serif" }}
          >
            Kayutangan
          </span>
        </div>

        <div className="relative w-full h-[62%] mt-auto z-10">
          <Image alt="Sketsa Gereja Kayutangan" className="object-cover object-bottom pointer-events-none select-none" fill priority src="/images/gereja_kayutangan.png"/>
        </div>
      </motion.aside>

      {/* SISI KANAN */}
      <section className="relative flex flex-col justify-center items-center min-h-dvh md:min-h-0 md:h-full px-6 sm:px-16 md:px-14 lg:px-20 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:py-0 bg-[#f8f7f2] z-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-lg relative z-20 pb-16"
        >
          {/* Logo (Mobile) - sisi kiri disembunyikan di layar kecil */}
          <div className="md:hidden flex flex-col items-center text-center mb-10">
            <div className="relative w-20 h-14 mb-1">
              <Image alt="Logo Kampoeng Heritage" className="object-contain" fill priority src="/images/logo_login.png"/>
            </div>
            <p className="text-[11px] font-semibold tracking-[0.25em] text-[#2c3d25] uppercase">
              KAMPOENG HERITAGE
            </p>
            <span
              className="text-3xl text-[#2c3d25] italic font-serif font-normal tracking-wide"
              style={{ fontFamily: "'Playfair Display', 'Georgia', serif" }}
            >
              Kayutangan
            </span>
          </div>

          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2a3821] tracking-tight">
              Masuk Admin
            </h1>
            <p className="text-sm sm:text-base text-neutral-400 mt-2 font-normal">
              Masuk untuk mengakses dasbor admin.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative flex items-center">
              <label htmlFor="identifier" className="sr-only">Email atau nama pengguna</label>
              <span className="absolute left-5 text-neutral-400 pointer-events-none">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email atau nama pengguna"
                className="w-full pl-14 pr-5 py-3.5 bg-[#f3f4f6] border border-neutral-200/90 rounded-2xl text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition-all text-base shadow-sm"
              />
            </div>

            <div className="relative flex items-center">
              <label htmlFor="password" className="sr-only">Kata sandi</label>
              <span className="absolute left-5 text-neutral-400 pointer-events-none">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </span>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kata sandi"
                className="w-full pl-14 pr-5 py-3.5 bg-[#f3f4f6] border border-neutral-200/90 rounded-2xl text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#718255] focus:bg-white transition-all text-base shadow-sm"
              />
            </div>

            {!error && alasan && PESAN_ALASAN[alasan] && (
              <p role="status" className="text-sm text-amber-700 font-medium px-1">
                {PESAN_ALASAN[alasan]}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-600 font-medium px-1">
                {error}
              </p>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 bg-[#718255] hover:bg-[#607044] text-white font-semibold rounded-2xl transition duration-200 shadow-md shadow-[#718255]/25 text-base mt-2 cursor-pointer disabled:opacity-70 disabled:cursor-wait"
            >
              {isSubmitting ? "Memproses..." : "Masuk"}
            </motion.button>
          </form>
        </motion.div>

        <figure className="absolute bottom-0 left-0 right-0 w-full h-[22vh] sm:h-[32vh] pointer-events-none opacity-30 select-none z-10 flex items-end">
          <div className="relative w-full h-full">
            <Image alt="Pattern Heritage" className="object-contain object-bottom" fill priority src="/images/pattern.png"/>
          </div>
        </figure>
      </section>
    </main>
  );
}
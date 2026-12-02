import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Kampoeng Heritage Kayutangan" };

/** / — halaman utama (Home). Login admin ada di /login. */
export default function HomePage() {
  return (
    <main className="min-h-dvh bg-[#f8f7f2] flex flex-col">
      <header className="flex items-center justify-between px-5 sm:px-10 py-5">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-9">
            <Image alt="Logo Kampoeng Heritage" className="object-contain" fill priority src="/images/logo_login.png" />
          </div>
          <span className="text-sm font-semibold tracking-[0.2em] text-[#2c3d25] uppercase">Kampoeng Heritage</span>
        </div>
        <Link
          href="/login"
          className="rounded-full bg-[#2c3d25] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3d5232] transition"
        >
          Masuk Admin
        </Link>
      </header>

      <section className="flex-1 grid grid-cols-1 md:grid-cols-2 items-center gap-8 px-5 sm:px-10 pb-12">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#6f8054] uppercase">Malang, Jawa Timur</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-serif italic text-[#2c3d25] leading-tight">Kayutangan Heritage</h1>
          <p className="mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
            Kampung heritage di jantung Kota Malang. Jelajahi bangunan bersejarah, kuliner, dan spot foto melalui
            aplikasi mobile Kayutangan Heritage: beli tiket, buka peta wisata, dan dapatkan rekomendasi tempat terdekat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-[#2c3d25] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3d5232] transition"
            >
              Masuk ke Dasbor Admin
            </Link>
          </div>
        </div>
        <div className="relative w-full aspect-[4/3] max-h-[420px] rounded-3xl overflow-hidden border border-[#e6e2d8] bg-white">
          <Image
            alt="Ilustrasi Gereja Kayutangan"
            className="object-contain p-6"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            src="/images/gereja_kayutangan.png"
          />
        </div>
      </section>

      <footer className="px-5 sm:px-10 py-6 text-xs text-neutral-400">© Kampoeng Heritage Kayutangan</footer>
    </main>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import LogoutModal from "./LogoutModal";
import { authService } from "@/services/transaksi.service";
import { SESSION_EXPIRED_EVENT } from "@/lib/api/client";

export default function Sidebar() {
  const router = useRouter();
  // Menu aktif dari path: /dashboard → "dashboard", /dashboard/kategori → "kategori".
  const pathname = usePathname() ?? "/dashboard";
  const currentTab = pathname.replace(/^\/dashboard\/?/, "").split("/")[0] || "dashboard";

  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Sesi admin berakhir (401 dari server) -> kembali ke halaman login.
  useEffect(() => {
    const onExpired = () => {
      router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      router.refresh();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [router]);

  const menuItems = [
    {
      id: "dashboard",
      name: "Dasbor",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: "tempat",
      name: "Kelola Tempat",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      id: "kategori",
      name: "Kelola Kategori",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      id: "tiket",
      name: "Kelola Tiket",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      ),
    },
    {
      id: "pendapatan",
      name: "Laporan Pendapatan",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      id: "pengguna",
      name: "Kelola Pengguna",
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
  ];

  const handleTabClick = (id: string) => {
    setIsMobileMenuOpen(false);
    router.push(id === "dashboard" ? "/dashboard" : `/dashboard/${id}`);
  };

  // Hapus cookie sesi di server, lalu kembali ke halaman login.
  const handleConfirmLogout = async () => {
    setIsLogoutModalOpen(false);
    try {
      await authService.logout();
    } finally {
      // Navigasi penuh (bukan router client) agar cache halaman di memori ikut
      // dibuang; replace() mencegah kembali ke dashboard lewat tombol Back.
      window.location.replace("/login");
    }
  };

  return (
    <>
      <motion.aside
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ duration: 0.35, ease: "easeInOut" }}
        className="relative bg-[#2b3a24] text-[#cfd7c7] hidden md:flex flex-col justify-between h-dvh sticky top-0 py-6 shadow-xl select-none z-30 shrink-0"
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3.5 top-8 w-7 h-7 bg-[#6f8054] text-white rounded-full flex items-center justify-center shadow-md hover:bg-[#5e6e45] cursor-pointer z-40 border-2 border-[#2b3a24]"
        >
          <motion.svg
            animate={{ rotate: isCollapsed ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </motion.svg>
        </motion.button>

        <div>
          <header className="mb-8 flex items-center justify-center h-12 px-2 overflow-hidden">
            <AnimatePresence mode="wait">
              {isCollapsed ? (
                <motion.div
                  key="mini-logo"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  className="relative w-8 h-8"
                >
                  <Image
                    src="/images/logo_login.png"
                    alt="Ikon Logo"
                    fill
                    className="object-contain brightness-200"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="full-logo"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="relative w-full h-12"
                >
                  <Image
                    src="/images/logo_dashboard.png"
                    alt="Logo Kampoeng Heritage Kayutangan"
                    fill
                    priority
                    className="object-contain object-left"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <nav aria-label="Menu Utama" className="px-3">
            <ul className="space-y-1.5">
              {menuItems.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleTabClick(item.id)}
                      className="w-full text-left"
                    >
                      <motion.div
                        whileHover={{ scale: 1.02, x: 3 }}
                        whileTap={{ scale: 0.98 }}
                        className={`flex items-center gap-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isCollapsed ? "justify-center px-0" : "px-4"
                        } ${
                          isActive
                            ? "bg-[#6f8054] text-white shadow-sm"
                            : "text-[#d1d8cb] hover:bg-[#384a30] hover:text-white"
                        }`}
                      >
                        <span>{item.icon}</span>
                        {!isCollapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="truncate whitespace-nowrap"
                          >
                            {item.name}
                          </motion.span>
                        )}
                      </motion.div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Footer Sidebar dengan Tombol Pemicu Logout Modal */}
        <footer className="pt-4 border-t border-[#3e4f37] px-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsLogoutModalOpen(true)}
            className={`flex items-center gap-3 w-full py-2.5 rounded-xl text-sm font-medium text-[#d1d8cb] hover:bg-red-950/40 hover:text-red-300 transition-colors cursor-pointer ${
              isCollapsed ? "justify-center px-0" : "px-4"
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!isCollapsed && <span>Keluar</span>}
          </motion.button>
        </footer>
      </motion.aside>

      {/* Header Mobile (layar < md) */}
      <header className="md:hidden sticky top-0 z-30 shrink-0 bg-[#2b3a24] text-white shadow-md pt-[env(safe-area-inset-top)] select-none">
        <div className="flex items-center justify-between gap-3 h-14 px-3">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Buka menu"
            aria-expanded={isMobileMenuOpen}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#384a30] active:bg-[#384a30] transition-colors cursor-pointer"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="relative flex-1 h-9">
            <Image
              src="/images/logo_dashboard.png"
              alt="Logo Kampoeng Heritage Kayutangan"
              fill
              priority
              className="object-contain object-left"
            />
          </div>

          <div
            aria-label="Admin"
            className="w-9 h-9 rounded-full bg-[#6f8054] flex items-center justify-center shrink-0"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        </div>
      </header>

      {/* Drawer Menu Mobile */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-40">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Menu navigasi"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 left-0 w-[80%] max-w-xs bg-[#2b3a24] text-[#cfd7c7] flex flex-col justify-between shadow-2xl select-none pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
            >
              <div className="min-h-0 overflow-y-auto">
                <header className="mb-6 flex items-center justify-between gap-2 px-4">
                  <div className="relative flex-1 h-11">
                    <Image
                      src="/images/logo_dashboard.png"
                      alt="Logo Kampoeng Heritage Kayutangan"
                      fill
                      className="object-contain object-left"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label="Tutup menu"
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-[#d1d8cb] hover:bg-[#384a30] transition-colors cursor-pointer shrink-0"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </header>

                <nav aria-label="Menu Utama Mobile" className="px-3">
                  <ul className="space-y-1">
                    {menuItems.map((item) => {
                      const isActive = currentTab === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleTabClick(item.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-left transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#6f8054] text-white shadow-sm"
                                : "text-[#d1d8cb] hover:bg-[#384a30] active:bg-[#384a30] hover:text-white"
                            }`}
                          >
                            {item.icon}
                            <span className="truncate">{item.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              <footer className="pt-4 mt-4 border-t border-[#3e4f37] px-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-[#d1d8cb] hover:bg-red-950/40 hover:text-red-300 transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Keluar</span>
                </button>
              </footer>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Dialog Pop-up Konfirmasi Logout */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
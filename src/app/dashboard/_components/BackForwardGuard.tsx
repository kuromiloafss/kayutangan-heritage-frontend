"use client";

import { useEffect } from "react";

/**
 * Halaman yang dipulihkan dari back/forward cache browser (mis. tombol Back
 * setelah logout) dimuat ulang dari server agar pemeriksaan sesi berjalan lagi.
 */
export default function BackForwardGuard() {
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  return null;
}

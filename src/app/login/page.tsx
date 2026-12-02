import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginView } from "@/features/auth";

export const metadata: Metadata = { title: "Masuk | Admin Kayutangan Heritage" };

/** /login — halaman masuk admin (implementasi LoginView yang sudah ada). */
export default function LoginPage() {
  // Suspense: LoginView membaca ?next= & ?alasan= (useSearchParams).
  return (
    <Suspense fallback={null}>
      <LoginView />
    </Suspense>
  );
}

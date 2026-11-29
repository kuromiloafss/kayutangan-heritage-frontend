import { Suspense } from "react";
import { LoginView } from "@/features/auth";

export default function Home() {
  // Suspense: LoginView membaca ?next= & ?alasan= (useSearchParams).
  return (
    <Suspense fallback={null}>
      <LoginView />
    </Suspense>
  );
}

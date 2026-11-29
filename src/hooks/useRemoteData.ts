import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/api/client";

interface Result<T> {
  key: string | null;
  data: T;
  error: string | null;
}

/**
 * Memuat data dari API. Status loading diturunkan dari "kunci" permintaan
 * (deps + versi muat ulang) sehingga tidak ada setState sinkron di effect.
 * `deps` harus berupa nilai sederhana (string/angka).
 */
export function useRemoteData<T>(loader: () => Promise<T>, initial: T, deps: (string | number)[] = []) {
  const [version, setVersion] = useState<number>(0);
  const [result, setResult] = useState<Result<T>>({ key: null, data: initial, error: null });
  const key = JSON.stringify([...deps, version]);

  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let active = true;
    loaderRef.current().then(
      (data) => {
        if (active) setResult({ key, data, error: null });
      },
      (err: unknown) => {
        if (active) setResult((prev) => ({ key, data: prev.data, error: errorMessage(err) }));
      },
    );
    return () => {
      active = false;
    };
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: result.data,
    isLoading: result.key !== key,
    error: result.key === key ? result.error : null,
    reload,
  };
}

/** Menjalankan aksi (simpan/hapus) lalu memuat ulang; error ditampilkan via alert. */
export async function runAction(action: () => Promise<unknown>, reload: () => void, successMessage?: string) {
  try {
    await action();
    reload();
    if (successMessage) alert(successMessage);
    return true;
  } catch (err) {
    alert(err instanceof Error && !("status" in err) ? err.message : errorMessage(err));
    return false;
  }
}

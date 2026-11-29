// API client untuk komponen browser. Semua request lewat BFF Next.js
// (/api/proxy/*), token tidak pernah disentuh JavaScript (cookie httpOnly).

/** Dipancarkan saat server membalas 401 (token kedaluwarsa / dicabut). */
export const SESSION_EXPIRED_EVENT = "kh:session-expired";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code?: string; fields?: Record<string, string> };
}

type Query = Record<string, string | number | undefined | null>;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  formData?: FormData;
  query?: Query;
}

function buildQuery(query?: Query): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

async function request<T>(url: string, { method = "GET", body, formData, query }: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${url}${buildQuery(query)}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: formData ? undefined : body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Tidak dapat terhubung ke server. Periksa koneksi Anda.");
  }

  const payload = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !payload?.success) {
    const status = response.status;
    if (status === 401 && typeof window !== "undefined" && !url.startsWith("/api/auth/")) {
      // Sesi habis: layout dashboard mendengarkan event ini lalu kembali ke login.
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(
      status,
      payload?.error?.code ?? (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED"),
      payload?.message ?? (status >= 500 ? "Terjadi kesalahan pada server." : "Permintaan gagal."),
      payload?.error?.fields,
    );
  }
  return payload.data as T;
}

/** Endpoint backend-utama melalui BFF, mis. `api("admin/kategori")`. */
export function api<T>(path: string, options?: RequestOptions): Promise<T> {
  return request<T>(`/api/proxy/${path.replace(/^\/+/, "")}`, options);
}

/**
 * Upload multipart dengan progress (fetch belum mendukung progress upload).
 * `onProgress` menerima 0..1.
 */
export function uploadWithProgress<T>(
  path: string,
  formData: FormData,
  onProgress?: (fraction: number) => void,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/proxy/${path.replace(/^\/+/, "")}`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onerror = () => reject(new ApiError(0, "NETWORK_ERROR", "Tidak dapat terhubung ke server. Periksa koneksi Anda."));
    xhr.onload = () => {
      let payload: Envelope<T> | null = null;
      try {
        payload = JSON.parse(xhr.responseText) as Envelope<T>;
      } catch {
        payload = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload?.success) {
        onProgress?.(1);
        resolve(payload.data as T);
        return;
      }
      if (xhr.status === 401) window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      reject(
        new ApiError(
          xhr.status,
          payload?.error?.code ?? "REQUEST_FAILED",
          payload?.message ?? (xhr.status === 413 ? "Ukuran file terlalu besar." : "Unggahan gagal."),
          payload?.error?.fields,
        ),
      );
    };
    xhr.send(formData);
  });
}

/** Endpoint auth milik BFF (login/logout). */
export function authApi<T>(action: "login" | "logout", body?: unknown): Promise<T> {
  return request<T>(`/api/auth/${action}`, { method: "POST", body: body ?? {} });
}

/** Pesan aman untuk ditampilkan dari error apa pun. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

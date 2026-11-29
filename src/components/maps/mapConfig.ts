// Konfigurasi peta bersama (OpenStreetMap, gratis tanpa API key).
// Satu tempat untuk mengganti penyedia tile (mis. Geoapify) di kemudian hari.
import L from "leaflet";

export const MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
export const MAP_MAX_ZOOM = 19;

// Pusat Kampoeng Heritage Kayutangan (konstanta tanpa Leaflet agar aman di server).
export const KAYUTANGAN_CENTER: [number, number] = [-7.9826, 112.6308];

const iconCache = new Map<string, L.DivIcon>();

/**
 * Ikon bulat berlabel. Di-cache per (label, warna, ukuran) sehingga objek ikon
 * SAMA dipakai di setiap render — react-leaflet tidak mengganti elemen DOM
 * marker (penyebab drag macet bila ikon dibuat ulang setiap render).
 */
export function pinIcon(label: string, color: string, size = 28, draggable = false): L.DivIcon {
  const key = `${label}|${color}|${size}|${draggable}`;
  const cached = iconCache.get(key);
  if (cached) return cached;
  const ring = draggable ? "box-shadow:0 0 0 6px rgba(217,119,6,.25),0 2px 8px rgba(0,0,0,.4);" : "box-shadow:0 2px 6px rgba(0,0,0,.35);";
  const icon = L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};color:#fff;border:2px solid #fff;${ring}display:flex;align-items:center;justify-content:center;font:700 12px/1 system-ui,sans-serif;cursor:${draggable ? "grab" : "pointer"};touch-action:none">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    tooltipAnchor: [0, -size / 2],
  });
  iconCache.set(key, icon);
  return icon;
}

/** Koordinat → teks 7 desimal (~1 cm), tanpa nol berlebih. */
export const formatCoord = (value: number) => String(Number(value.toFixed(7)));

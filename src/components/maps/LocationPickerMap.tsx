"use client";

// Pemilih satu titik lokasi (tempat wisata): klik peta untuk menaruh pin,
// geser pin untuk memindahkan. Koordinat dikirim ke induk secara real-time.
import React from "react";
import MapBase, { PanTo } from "./MapBase";
import DraggablePin from "./DraggablePin";
import { KAYUTANGAN_CENTER } from "./mapConfig";

export interface LocationPickerMapProps {
  value: { latitude: number; longitude: number } | null;
  onChange: (latitude: number, longitude: number) => void;
  /** Bertambah saat koordinat diketik manual → peta mengikuti pin. */
  panKey: number;
}

export default function LocationPickerMap({ value, onChange, panKey }: LocationPickerMapProps) {
  const position: [number, number] | null = value ? [value.latitude, value.longitude] : null;
  return (
    <MapBase center={position ?? KAYUTANGAN_CENTER} onMapClick={onChange} ariaLabel="Peta pemilih lokasi tempat">
      <PanTo target={position} panKey={panKey} />
      {position && <DraggablePin position={position} onMove={onChange} label="📍" tooltip="Geser pin untuk memindahkan lokasi" />}
    </MapBase>
  );
}

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type L from "leaflet";
import { Marker, Tooltip } from "react-leaflet";
import { pinIcon } from "./mapConfig";

interface DraggablePinProps {
  position: [number, number];
  /** Dipanggil terus-menerus saat digeser dan sekali lagi saat dilepas. */
  onMove: (latitude: number, longitude: number) => void;
  label?: string;
  color?: string;
  size?: number;
  tooltip?: string;
}

/**
 * Marker yang mudah digeser.
 *
 * Akar masalah sebelumnya: setiap event `drag` memperbarui state induk →
 * render ulang membuat ikon baru & menulis ulang posisi marker di tengah
 * drag, sehingga Leaflet mengganti elemen DOM dan drag terputus.
 * Solusi: ikon di-cache (objek sama), dan posisi dibekukan selama drag
 * (koordinat tetap dikirim real-time lewat `onMove`).
 */
export default function DraggablePin({
  position,
  onMove,
  label = "●",
  color = "#d97706",
  size = 38,
  tooltip = "Geser pin untuk memindahkan",
}: DraggablePinProps) {
  const markerRef = useRef<L.Marker>(null);
  const onMoveRef = useRef(onMove);
  useEffect(() => {
    onMoveRef.current = onMove;
  });
  const [frozen, setFrozen] = useState<[number, number] | null>(null);

  const handlers = useMemo(
    () => ({
      dragstart: () => {
        const ll = markerRef.current?.getLatLng();
        if (ll) setFrozen([ll.lat, ll.lng]);
      },
      drag: () => {
        const ll = markerRef.current?.getLatLng();
        if (ll) onMoveRef.current(ll.lat, ll.lng);
      },
      dragend: () => {
        const ll = markerRef.current?.getLatLng();
        if (ll) onMoveRef.current(ll.lat, ll.lng);
        setFrozen(null);
      },
    }),
    [],
  );

  return (
    <Marker
      ref={markerRef}
      position={frozen ?? position}
      draggable
      autoPan
      icon={pinIcon(label, color, size, true)}
      eventHandlers={handlers}
      zIndexOffset={1000}
      keyboard
      title={tooltip}
    >
      <Tooltip direction="top" offset={[0, -4]}>
        {tooltip}
      </Tooltip>
    </Marker>
  );
}

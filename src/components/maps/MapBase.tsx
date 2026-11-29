"use client";

// Dasar peta Leaflet bersama (tile OSM + atribusi + klik peta + ikuti pin).
// Hanya dimuat di browser lewat next/dynamic({ ssr: false }).
import "leaflet/dist/leaflet.css";
import React, { useEffect } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { MAP_ATTRIBUTION, MAP_MAX_ZOOM, MAP_TILE_URL } from "./mapConfig";

function ClickHandler({ onClick }: { onClick?: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (event) => onClick?.(event.latlng.lat, event.latlng.lng) });
  return null;
}

/** Geser peta ke `target` setiap kali `panKey` bertambah (koordinat diketik manual). */
export function PanTo({ target, panKey }: { target: [number, number] | null; panKey: number }) {
  const map = useMap();
  useEffect(() => {
    if (panKey > 0 && target) map.panTo(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panKey]);
  return null;
}

interface MapBaseProps {
  center: [number, number];
  zoom?: number;
  onMapClick?: (latitude: number, longitude: number) => void;
  className?: string;
  ariaLabel: string;
  children?: React.ReactNode;
}

export default function MapBase({ center, zoom = 17, onMapClick, className, ariaLabel, children }: MapBaseProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      minZoom={13}
      maxZoom={MAP_MAX_ZOOM}
      scrollWheelZoom
      className={className ?? "w-full h-full rounded-2xl z-0"}
      aria-label={ariaLabel}
    >
      <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_MAX_ZOOM} />
      <ClickHandler onClick={onMapClick} />
      {children}
    </MapContainer>
  );
}

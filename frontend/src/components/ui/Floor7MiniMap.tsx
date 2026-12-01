"use client";

import React, { useEffect, useRef, useState } from "react";
import { L7_ROOMS, Floor7RoomMeta } from "@/data/floor7Directory";
import { ViewFloorMode, ZoneId } from "@/data/buildingConfig";
import { RoomBooking } from "@/data/roomBookings";

export interface CameraTelemetry {
  x: number;
  y: number;
  z: number;
  yawRad: number;
}

type MapFloorTab = "LG" | "GF" | "L7";

type MiniMapRoom = Omit<Floor7RoomMeta, "id"> & { id: string };

interface Floor7MiniMapProps {
  activeZone: ZoneId;
  viewMode: ViewFloorMode;
  bookings: RoomBooking[];
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  onSelectZone: (zone: ZoneId) => void;
}

const LG_ROOMS: MiniMapRoom[] = [
  { id: "LG_CORE", name: "4 Lift LG", shortName: "4 Lift LG", xMin: -5.2, xMax: 5.2, zMin: -6.0, zMax: 1.5, category: "core", jumpZone: "LG_LIFT_CORE" },
  { id: "LG_SERAMBI", name: "Serambi Lift", shortName: "Serambi", xMin: -8.5, xMax: 8.5, zMin: 1.5, zMax: 6.2, category: "public", jumpZone: "LG_LIFT_CORE" },
  { id: "LG_MASJID", name: "Masjid Grha BPJSTK", shortName: "Masjid LG", xMin: -8.5, xMax: 8.5, zMin: 6.2, zMax: 15.8, category: "public", jumpZone: "LG_MASJID" },
  { id: "LG_LORONG_L", name: "Lorong Kiri", shortName: "Lorong Kiri", xMin: -12.5, xMax: -8.5, zMin: -7.8, zMax: 15.8, category: "facility", jumpZone: "LG_WUDHU_TOILET" },
  { id: "LG_LORONG_R", name: "Lorong Kanan", shortName: "Lorong Kanan", xMin: 8.5, xMax: 12.5, zMin: -13.2, zMax: 15.8, category: "facility", jumpZone: "LG_SMOKING_ACCESS" },
  { id: "LG_WUDHU_W", name: "Wudhu Wanita", shortName: "Wudhu (P)", xMin: -16.8, xMax: -12.5, zMin: 8.4, zMax: 14.8, category: "it", jumpZone: "LG_WUDHU_TOILET" },
  { id: "LG_TOILET_W", name: "Toilet Wanita", shortName: "Toilet (P)", xMin: -16.8, xMax: -12.5, zMin: 3.2, zMax: 8.3, category: "exec", jumpZone: "LG_WUDHU_TOILET" },
  { id: "LG_WUDHU_M", name: "Wudhu Pria", shortName: "Wudhu (L)", xMin: -5.2, xMax: 5.2, zMin: -13.2, zMax: -7.8, category: "it", jumpZone: "LG_WUDHU_TOILET" },
  { id: "LG_TOILET_M", name: "Toilet Pria", shortName: "Toilet (L)", xMin: -12.5, xMax: -5.3, zMin: -13.2, zMax: -7.8, category: "exec", jumpZone: "LG_WUDHU_TOILET" },
  { id: "LG_SMOKING", name: "Smoking Area", shortName: "Smoking", xMin: 12.5, xMax: 16.8, zMin: 4.5, zMax: 15.2, category: "exec", jumpZone: "LG_SMOKING_ACCESS" },
  { id: "LG_DINAS", name: "Akses Dinas & Mess", shortName: "Akses Dinas", xMin: 12.5, xMax: 16.8, zMin: -13.2, zMax: 4.4, category: "facility", jumpZone: "LG_SMOKING_ACCESS" },
];

const GF_ROOMS: MiniMapRoom[] = [
  { id: "GF_CORE", name: "Bank 4 Lift GF", shortName: "4 Lift GF", xMin: -5.2, xMax: 5.2, zMin: -6.0, zMax: 1.5, category: "core", jumpZone: "GROUND_LOBBY" },
  { id: "GF_FOYER", name: "Foyer Utama", shortName: "Lobby Utama", xMin: -6.0, xMax: 6.0, zMin: 1.5, zMax: 16.6, category: "public", jumpZone: "GROUND_LOBBY" },
  { id: "GF_PELAYANAN", name: "Pelayanan Cabang BPJSTK", shortName: "Pelayanan Cabang", xMin: 6.0, xMax: 16.6, zMin: -4.5, zMax: 14.5, category: "it", jumpZone: "GF_PELAYANAN" },
  { id: "GF_WAIT", name: "Ruang Tunggu (2 Bundar)", shortName: "R. Tunggu", xMin: -16.4, xMax: -6.0, zMin: 8.4, zMax: 16.2, category: "public", jumpZone: "GF_WAITING_RECEPTION" },
  { id: "GF_RECEP", name: "Meja Resepsionis", shortName: "Resepsionis", xMin: -16.4, xMax: -6.0, zMin: 1.4, zMax: 8.3, category: "exec", jumpZone: "GF_WAITING_RECEPTION" },
  { id: "GF_MANDIRI", name: "Bank Mandiri KCP & ATM", shortName: "Bank Mandiri", xMin: -16.6, xMax: -6.4, zMin: -15.0, zMax: 1.2, category: "it", jumpZone: "GF_MANDIRI" },
];

function getRoomFill(room: MiniMapRoom, isActive: boolean): string {
  if (isActive) return "#146c43";
  switch (room.category) {
    case "it":
      return "#dbeafe";
    case "exec":
      return "#fef3c7";
    case "public":
      return "#dcfce7";
    case "facility":
      return "#f1f5f9";
    case "core":
      return "#e2e8f0";
  }
}

function viewModeToTab(mode: ViewFloorMode): MapFloorTab {
  if (mode === "LOWER_GROUND") return "LG";
  if (mode === "GROUND_LOBBY") return "GF";
  return "L7";
}

export function Floor7MiniMap({
  activeZone,
  viewMode,
  bookings,
  cameraTelemetryRef,
  onSelectZone,
}: Floor7MiniMapProps) {
  const markerRef = useRef<SVGGElement>(null);
  const [selectedTab, setSelectedTab] = useState<MapFloorTab>(() => viewModeToTab(viewMode));

  // Auto-sync MiniMap tab whenever user enters LG, GF, or L7
  useEffect(() => {
    if (viewMode !== "EXTERIOR") {
      setSelectedTab(viewModeToTab(viewMode));
    }
  }, [viewMode]);

  useEffect(() => {
    let raf = 0;
    const syncMarker = () => {
      const el = markerRef.current;
      const t = cameraTelemetryRef.current;
      if (el && t) {
        const clampedX = Math.max(-17, Math.min(17, t.x));
        const clampedZ = Math.max(-17, Math.min(17, t.z));
        const deg = (t.yawRad * 180) / Math.PI;
        el.setAttribute(
          "transform",
          `translate(${clampedX.toFixed(2)}, ${clampedZ.toFixed(2)}) rotate(${deg.toFixed(1)})`,
        );
      }
      raf = window.requestAnimationFrame(syncMarker);
    };
    raf = window.requestAnimationFrame(syncMarker);
    return () => window.cancelAnimationFrame(raf);
  }, [cameraTelemetryRef]);

  const busyRooms = new Set(bookings.map((b) => b.roomId));
  const rooms =
    selectedTab === "LG" ? LG_ROOMS : selectedTab === "GF" ? GF_ROOMS : L7_ROOMS;

  const titleLabel =
    selectedTab === "LG"
      ? "Denah Lantai LG · Masjid"
      : selectedTab === "GF"
        ? "Denah Ground Lobby"
        : "Denah Lantai 7 · RPT IT";

  const isMarkerOnViewedFloor =
    (selectedTab === "LG" && viewMode === "LOWER_GROUND") ||
    (selectedTab === "GF" && viewMode === "GROUND_LOBBY") ||
    (selectedTab === "L7" && viewMode === "FLOOR_7_RPT");

  return (
    <div className="pointer-events-auto fixed bottom-4 left-4 z-20 w-[272px] rounded-2xl border border-slate-200/90 bg-white/94 p-3 shadow-xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold tracking-wide text-slate-900 uppercase">
            {titleLabel}
          </p>
          <p className="text-[10px] text-slate-500">Klik ruangan untuk pindah lantai</p>
        </div>
        {/* 3-Floor MiniMap Switcher */}
        <div className="flex shrink-0 items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
          {(["LG", "GF", "L7"] as MapFloorTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedTab(tab)}
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                selectedTab === tab
                  ? "bg-[#146c43] text-white"
                  : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="-18 -18 36 36"
        className="h-56 w-full rounded-xl border border-slate-200 bg-slate-50"
      >
        <rect
          x={-17}
          y={-17}
          width={34}
          height={34}
          fill="#ffffff"
          stroke="#475569"
          strokeWidth={0.4}
          rx={0.5}
        />

        {rooms.map((r) => {
          const w = r.xMax - r.xMin;
          const h = r.zMax - r.zMin;
          const cx = (r.xMin + r.xMax) / 2;
          const cz = (r.zMin + r.zMax) / 2;
          const isActive = r.jumpZone === activeZone;
          const hasBooking =
            selectedTab === "L7" && busyRooms.has(r.id as RoomBooking["roomId"]);

          return (
            <g
              key={r.id}
              onClick={() => {
                if (r.jumpZone) onSelectZone(r.jumpZone);
              }}
              className={r.jumpZone ? "cursor-pointer" : "cursor-default"}
            >
              <rect
                x={r.xMin}
                y={r.zMin}
                width={w}
                height={h}
                fill={getRoomFill(r, isActive)}
                stroke={isActive ? "#0f172a" : "#94a3b8"}
                strokeWidth={isActive ? 0.35 : 0.16}
                rx={0.2}
              />
              <text
                x={cx}
                y={cz + 0.35}
                textAnchor="middle"
                fontSize={Math.min(1.45, Math.max(0.78, w * 0.16))}
                fontWeight={isActive ? "700" : "600"}
                fill={isActive ? "#ffffff" : "#1e293b"}
              >
                {r.shortName}
              </text>
              {hasBooking && (
                <circle
                  cx={r.xMax - 0.75}
                  cy={r.zMin + 0.75}
                  r={0.48}
                  fill="#d97706"
                  stroke="#ffffff"
                  strokeWidth={0.18}
                />
              )}
            </g>
          );
        })}

        {/* Live camera position & look direction */}
        <g
          ref={markerRef}
          transform="translate(0, 14)"
          opacity={isMarkerOnViewedFloor ? 1 : 0.25}
        >
          <polygon points="0,-2.8 -1.4,0 1.4,0" fill="rgba(20,108,67,0.28)" />
          <circle r={0.75} fill="#dc2626" stroke="#ffffff" strokeWidth={0.25} />
        </g>
      </svg>

      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-600" />
          Kamera
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#146c43]" />
          Zona Aktif
        </span>
        <span className="font-mono">LG · GF · L7</span>
      </div>
    </div>
  );
}

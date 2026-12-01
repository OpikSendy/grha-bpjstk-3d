"use client";

import React, { useEffect, useRef } from "react";
import { L7_ROOMS, Floor7RoomMeta } from "@/data/floor7Directory";
import { ZoneId } from "@/data/buildingConfig";
import { RoomBooking } from "@/data/roomBookings";

export interface CameraTelemetry {
  x: number;
  y: number;
  z: number;
  yawRad: number;
}

interface Floor7MiniMapProps {
  activeZone: ZoneId;
  bookings: RoomBooking[];
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  onSelectZone: (zone: ZoneId) => void;
}

function getRoomFill(room: Floor7RoomMeta, isActive: boolean): string {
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

export function Floor7MiniMap({
  activeZone,
  bookings,
  cameraTelemetryRef,
  onSelectZone,
}: Floor7MiniMapProps) {
  const markerRef = useRef<SVGGElement>(null);

  useEffect(() => {
    let raf = 0;
    const syncMarker = () => {
      const el = markerRef.current;
      const t = cameraTelemetryRef.current;
      if (el && t) {
        const clampedX = Math.max(-17, Math.min(17, t.x));
        const clampedZ = Math.max(-17, Math.min(17, t.z));
        const deg = (t.yawRad * 180) / Math.PI;
        el.setAttribute("transform", `translate(${clampedX.toFixed(2)}, ${clampedZ.toFixed(2)}) rotate(${deg.toFixed(1)})`);
      }
      raf = window.requestAnimationFrame(syncMarker);
    };
    raf = window.requestAnimationFrame(syncMarker);
    return () => window.cancelAnimationFrame(raf);
  }, [cameraTelemetryRef]);

  const busyRooms = new Set(bookings.map((b) => b.roomId));

  return (
    <div className="pointer-events-auto fixed bottom-4 left-4 z-20 w-[264px] rounded-2xl border border-slate-200/90 bg-white/94 p-3 shadow-xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-wide text-slate-900 uppercase">
            Denah Lantai 7 · RPT IT
          </p>
          <p className="text-[10px] text-slate-500">Klik ruangan untuk pindah kamera</p>
        </div>
        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#146c43]">
          34×34m
        </span>
      </div>

      <svg
        viewBox="-18 -18 36 36"
        className="h-56 w-full rounded-xl border border-slate-200 bg-slate-50"
      >
        {/* Tower outer boundary */}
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

        {/* Room polygons */}
        {L7_ROOMS.map((r) => {
          const w = r.xMax - r.xMin;
          const h = r.zMax - r.zMin;
          const cx = (r.xMin + r.xMax) / 2;
          const cz = (r.zMin + r.zMax) / 2;
          const isActive = r.jumpZone === activeZone;
          const hasBooking = busyRooms.has(r.id as RoomBooking["roomId"]);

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
                fontSize={Math.min(1.45, Math.max(0.82, w * 0.18))}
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
        <g ref={markerRef} transform="translate(-3.2, 13.8)">
          <polygon points="0,-2.8 -1.4,0 1.4,0" fill="rgba(20,108,67,0.28)" />
          <circle r={0.75} fill="#dc2626" stroke="#ffffff" strokeWidth={0.25} />
        </g>
      </svg>

      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-600" />
          Posisi Kamera
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-600" />
          Terjadwal Booking
        </span>
        <span className="font-mono">WASD · Orbit</span>
      </div>
    </div>
  );
}

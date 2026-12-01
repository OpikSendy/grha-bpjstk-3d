"use client";

import React from "react";
import {
  Building2,
  CalendarClock,
  Camera,
  Eye,
  Layers,
  Map as MapIcon,
  Moon,
  Pause,
  Play,
  Sun,
  Users,
} from "lucide-react";
import {
  CCTV_CAMERAS,
  CctvId,
  ViewFloorMode,
  ZONE_CAMERA_PRESETS,
  ZoneId,
} from "@/data/buildingConfig";

interface TopControlBarProps {
  activeZone: ZoneId;
  viewMode: ViewFloorMode;
  isDaylight: boolean;
  isCutaway: boolean;
  simulationActive: boolean;
  activeCctvId: CctvId | null;
  showMiniMap: boolean;
  onSelectZone: (z: ZoneId) => void;
  onToggleDaylight: () => void;
  onToggleCutaway: () => void;
  onToggleSimulation: () => void;
  onSelectCctv: (id: CctvId | null) => void;
  onOpenDirectory: () => void;
  onOpenBooking: () => void;
  onToggleMiniMap: () => void;
}

const FLOOR_MODES: Array<{ label: string; mode: ViewFloorMode; defaultZone: ZoneId }> = [
  { label: "Eksterior", mode: "EXTERIOR", defaultZone: "EXTERIOR_OVERVIEW" },
  { label: "Lantai LG · Masjid", mode: "LOWER_GROUND", defaultZone: "LG_MASJID" },
  { label: "Lobby Dasar", mode: "GROUND_LOBBY", defaultZone: "GROUND_LOBBY" },
  { label: "Lantai 7 · RPT IT", mode: "FLOOR_7_RPT", defaultZone: "L7_LOBBY" },
];

const QUICK_L7_ZONES: ZoneId[] = [
  "L7_LOBBY",
  "L7_LIFT_CORE",
  "L7_PSI_1",
  "L7_PSI_2",
  "L7_PSI_3",
  "L7_PSI_4",
  "L7_ASDEP_1",
  "L7_DEPUTI",
  "L7_MEETING",
  "L7_DEEP_ROOM",
  "L7_SERBAGUNA",
  "L7_PANTRY",
  "L7_MUSHOLA",
  "L7_LOCKER",
  "L7_CUTAWAY",
];

export function TopControlBar({
  activeZone,
  viewMode,
  isDaylight,
  isCutaway,
  simulationActive,
  activeCctvId,
  showMiniMap,
  onSelectZone,
  onToggleDaylight,
  onToggleCutaway,
  onToggleSimulation,
  onSelectCctv,
  onOpenDirectory,
  onOpenBooking,
  onToggleMiniMap,
}: TopControlBarProps) {
  const cctvList = Object.values(CCTV_CAMERAS);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 sm:p-4">
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/92 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
        {/* Brand Identity */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#146c43] text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                GRHA BPJSTK 3D
              </h1>
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#146c43] ring-1 ring-emerald-200">
                GATOT SUBROTO 79
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {activeCctvId
                ? `Live CCTV · ${CCTV_CAMERAS[activeCctvId].label}`
                : ZONE_CAMERA_PRESETS[activeZone].label}
            </p>
          </div>
        </div>

        {/* Level Switcher */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {FLOOR_MODES.map((item) => {
            const active = viewMode === item.mode && !activeCctvId;
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => {
                  onSelectCctv(null);
                  onSelectZone(item.defaultZone);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#146c43] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Action & Functional Tools */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenDirectory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-[#146c43]"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Direktori IT (32)</span>
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-300 hover:bg-amber-50/60 hover:text-amber-800"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Booking Ruang</span>
          </button>

          {viewMode === "FLOOR_7_RPT" && (
            <button
              type="button"
              onClick={onToggleCutaway}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isCutaway
                  ? "border-amber-500 bg-amber-50 text-amber-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              title="Potong plafon & lantai atas untuk melihat denah Lantai 7"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isCutaway ? "Atap Terbuka" : "Potong Plafon"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMiniMap}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              showMiniMap
                ? "border-slate-800 bg-slate-800 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Denah 4L</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSelectCctv(
                activeCctvId
                  ? null
                  : viewMode === "LOWER_GROUND"
                    ? "CAM_LG_MASJID"
                    : viewMode === "GROUND_LOBBY"
                      ? "CAM_GF_LOBBY"
                      : viewMode === "EXTERIOR"
                        ? "CAM_EXT_GATE"
                        : "CAM_L7_LOBBY",
              )
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              activeCctvId
                ? "border-red-600 bg-red-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{activeCctvId ? "Tutup CCTV" : "CCTV Live"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSimulation}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              simulationActive
                ? "border-emerald-200 bg-emerald-50 text-[#146c43]"
                : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
            title="Hidup/Jeda simulasi staf, gerbang, dan lalu lintas"
          >
            {simulationActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{simulationActive ? "Sim: Hidup" : "Sim: Jeda"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleDaylight}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {isDaylight ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-slate-700" />}
            <span>{isDaylight ? "Siang" : "Malam"}</span>
          </button>
        </div>
      </div>

      {/* Quick Zone Pill Strip (Contextual to Exterior or Lantai 7 or CCTV switcher) */}
      <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200/75 bg-white/85 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
        {activeCctvId ? (
          <>
            <span className="inline-flex items-center gap-1 px-1.5 text-[11px] font-bold text-red-600">
              <Eye className="h-3.5 w-3.5" />
              CAMERA FEEDS:
            </span>
            {cctvList.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectCctv(cam.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeCctvId === cam.id
                    ? "bg-red-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cam.label}
              </button>
            ))}
          </>
        ) : viewMode === "FLOOR_7_RPT" ? (
          QUICK_L7_ZONES.map((zId) => {
            const p = ZONE_CAMERA_PRESETS[zId];
            const isActive = activeZone === zId;
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100/90 text-slate-700 hover:bg-emerald-50 hover:text-[#146c43]"
                }`}
              >
                {p.shortLabel}
              </button>
            );
          })
        ) : viewMode === "GROUND_LOBBY" ? (
          ([
            "GROUND_LOBBY",
            "GF_PELAYANAN",
            "GF_WAITING_RECEPTION",
            "GF_MANDIRI",
            "EXTERIOR_GATE",
            "L7_LOBBY",
          ] as ZoneId[]).map((zId) => {
            const p = ZONE_CAMERA_PRESETS[zId];
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeZone === zId
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100/90 text-slate-700 hover:bg-emerald-50 hover:text-[#146c43]"
                }`}
              >
                {p.shortLabel}
              </button>
            );
          })
        ) : viewMode === "LOWER_GROUND" ? (
          ([
            "LG_MASJID",
            "LG_LIFT_CORE",
            "LG_WUDHU_TOILET",
            "LG_SMOKING_ACCESS",
            "GROUND_LOBBY",
            "L7_LOBBY",
          ] as ZoneId[]).map((zId) => {
            const p = ZONE_CAMERA_PRESETS[zId];
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeZone === zId
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100/90 text-slate-700 hover:bg-emerald-50 hover:text-[#146c43]"
                }`}
              >
                {p.shortLabel}
              </button>
            );
          })
        ) : (
          ([
            "EXTERIOR_OVERVIEW",
            "EXTERIOR_GATE",
            "EXTERIOR_SIDE_GATE",
            "EXTERIOR_VIP_MESS",
            "EXTERIOR_REAR",
            "EXTERIOR_ROOFTOP",
            "GROUND_LOBBY",
            "LG_MASJID",
            "L7_LOBBY",
          ] as ZoneId[]).map((zId) => {
            const p = ZONE_CAMERA_PRESETS[zId];
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeZone === zId
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100/90 text-slate-700 hover:bg-emerald-50 hover:text-[#146c43]"
                }`}
              >
                {p.label}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

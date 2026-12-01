"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Building2, MapPin, Monitor, Users, X } from "lucide-react";
import {
  CctvId,
  ViewFloorMode,
  ZONE_CAMERA_PRESETS,
  ZoneId,
} from "@/data/buildingConfig";
import { DeskSeat } from "@/data/floor7Directory";
import {
  BOOKING_STORAGE_KEY,
  INITIAL_ROOM_BOOKINGS,
  RoomBooking,
} from "@/data/roomBookings";
import { TopControlBar } from "@/components/ui/TopControlBar";
import { CameraTelemetry, Floor7MiniMap } from "@/components/ui/Floor7MiniMap";
import { WorkspaceDirectoryDrawer } from "@/components/ui/WorkspaceDirectoryDrawer";
import { RoomBookingModal } from "@/components/ui/RoomBookingModal";

const GrhaScene3D = dynamic(
  () => import("@/components/scene/GrhaScene3D").then((m) => m.GrhaScene3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#d8e2ee] text-slate-800">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#146c43] text-white shadow-md">
          <Building2 className="h-6 w-6 animate-pulse" />
        </div>
        <p className="text-sm font-semibold">
          Memuat Grha BPJS Ketenagakerjaan 3D &amp; Denah Lantai 7 RPT...
        </p>
      </div>
    ),
  },
);

export default function GrhaDigitalTwinPage() {
  const [activeZone, setActiveZone] = useState<ZoneId>("EXTERIOR_OVERVIEW");
  const [isDaylight, setIsDaylight] = useState(true);
  const [isCutaway, setIsCutaway] = useState(false);
  const [simulationActive, setSimulationActive] = useState(true);
  const [activeCctvId, setActiveCctvId] = useState<CctvId | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<DeskSeat | null>(null);

  const [cameraSnapTick, setCameraSnapTick] = useState(0);
  const [focusSeatTick, setFocusSeatTick] = useState(0);
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const [bookings, setBookings] = useState<RoomBooking[]>(INITIAL_ROOM_BOOKINGS);

  // Hydrate persisted Lantai 7 room bookings on client
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RoomBooking[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBookings(parsed);
        }
      }
    } catch {
      // Fallback safely to INITIAL_ROOM_BOOKINGS
    }
  }, []);

  const persistBookings = useCallback((next: RoomBooking[]) => {
    setBookings(next);
    try {
      window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleAddBooking = useCallback(
    (entry: Omit<RoomBooking, "id">) => {
      const nextItem: RoomBooking = {
        ...entry,
        id: `bk-${Date.now()}`,
      };
      persistBookings([nextItem, ...bookings]);
    },
    [bookings, persistBookings],
  );

  const handleRemoveBooking = useCallback(
    (id: string) => {
      persistBookings(bookings.filter((b) => b.id !== id));
    },
    [bookings, persistBookings],
  );

  const cameraTelemetryRef = useRef<CameraTelemetry>({
    x: 36,
    y: 30,
    z: 84,
    yawRad: 0,
  });

  const viewMode: ViewFloorMode = useMemo(() => {
    if (activeZone === "GROUND_LOBBY") return "GROUND_LOBBY";
    return ZONE_CAMERA_PRESETS[activeZone].floor;
  }, [activeZone]);

  const handleSelectZone = useCallback((zone: ZoneId) => {
    setActiveCctvId(null);
    setActiveZone(zone);
    setCameraSnapTick((t) => t + 1);

    const nextFloor = ZONE_CAMERA_PRESETS[zone].floor;
    if (zone === "L7_CUTAWAY") {
      setIsCutaway(true);
      setShowMiniMap(true);
    } else if (nextFloor !== "EXTERIOR") {
      setIsCutaway(false);
      setShowMiniMap(true);
    } else {
      setIsCutaway(false);
    }
  }, []);

  const handleSelectSeat = useCallback((seat: DeskSeat) => {
    setActiveCctvId(null);
    const teamZoneMap: Record<DeskSeat["team"], ZoneId> = {
      "PSI 1": "L7_PSI_1",
      "PSI 2": "L7_PSI_2",
      "PSI 3": "L7_PSI_3",
      "PSI 4": "L7_PSI_4",
    };
    setActiveZone(teamZoneMap[seat.team]);
    setIsCutaway(false);
    setShowMiniMap(true);
    setSelectedSeat(seat);
    setFocusSeatTick((t) => t + 1);
  }, []);

  const handleSelectCctv = useCallback((id: CctvId | null) => {
    setActiveCctvId(id);
  }, []);

  const handleToggleCutaway = useCallback(() => {
    setIsCutaway((prev) => {
      const next = !prev;
      if (next && viewMode === "FLOOR_7_RPT") {
        setActiveZone("L7_CUTAWAY");
        setCameraSnapTick((t) => t + 1);
      } else if (!next && activeZone === "L7_CUTAWAY") {
        setActiveZone("L7_LOBBY");
        setCameraSnapTick((t) => t + 1);
      }
      return next;
    });
  }, [viewMode, activeZone]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#d8e2ee]">
      <GrhaScene3D
        activeZone={activeZone}
        viewMode={viewMode}
        isDaylight={isDaylight}
        isCutaway={isCutaway}
        simulationActive={simulationActive}
        activeCctvId={activeCctvId}
        selectedSeat={selectedSeat}
        cameraSnapTick={cameraSnapTick}
        focusSeatTick={focusSeatTick}
        bookings={bookings}
        cameraTelemetryRef={cameraTelemetryRef}
        onSelectZone={handleSelectZone}
        onSelectSeat={handleSelectSeat}
        onSelectCctv={(id) => handleSelectCctv(id)}
      />

      <TopControlBar
        activeZone={activeZone}
        viewMode={viewMode}
        isDaylight={isDaylight}
        isCutaway={isCutaway}
        simulationActive={simulationActive}
        activeCctvId={activeCctvId}
        showMiniMap={showMiniMap}
        onSelectZone={handleSelectZone}
        onToggleDaylight={() => setIsDaylight((d) => !d)}
        onToggleCutaway={handleToggleCutaway}
        onToggleSimulation={() => setSimulationActive((s) => !s)}
        onSelectCctv={handleSelectCctv}
        onOpenDirectory={() => setDirectoryOpen(true)}
        onOpenBooking={() => setBookingOpen(true)}
        onToggleMiniMap={() => setShowMiniMap((m) => !m)}
      />

      {/* Interactive Multi-Floor MiniMap (LG / GF / L7) */}
      {showMiniMap && (
        <Floor7MiniMap
          viewMode={viewMode}
          activeZone={activeZone}
          bookings={bookings}
          cameraTelemetryRef={cameraTelemetryRef}
          onSelectZone={handleSelectZone}
        />
      )}

      {/* Selected Workstation Floating Info Card */}
      {selectedSeat && viewMode === "FLOOR_7_RPT" && (
        <div className="pointer-events-auto fixed right-4 bottom-4 z-20 w-72 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                <Monitor className="h-3 w-3" />
                {selectedSeat.team} · {selectedSeat.seatCode}
              </span>
              <h3 className="mt-1 text-sm font-bold text-slate-900">
                {selectedSeat.occupantName}
              </h3>
              <p className="text-xs text-slate-500">{selectedSeat.role}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSeat(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#146c43]" />
              Status: <strong>{selectedSeat.status}</strong>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-slate-500">
              <MapPin className="h-3 w-3" /> Ext {selectedSeat.ext}
            </span>
          </div>
        </div>
      )}

      {/* Live CCTV NVR Overlay Border */}
      {activeCctvId && (
        <div className="pointer-events-none fixed inset-0 z-10 border-4 border-red-600/70">
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-slate-900/90 px-4 py-2 text-xs font-semibold text-white shadow-lg">
            Mode PTZ CCTV Aktif · Drag mouse untuk pan/tilt kamera · Klik &ldquo;Tutup CCTV&rdquo; di bar atas untuk kembali
          </div>
        </div>
      )}

      <WorkspaceDirectoryDrawer
        open={directoryOpen}
        selectedSeatId={selectedSeat?.id ?? null}
        onClose={() => setDirectoryOpen(false)}
        onSelectSeat={(seat) => {
          handleSelectSeat(seat);
          setDirectoryOpen(false);
        }}
      />

      <RoomBookingModal
        open={bookingOpen}
        bookings={bookings}
        onClose={() => setBookingOpen(false)}
        onAddBooking={handleAddBooking}
        onRemoveBooking={handleRemoveBooking}
        onJumpToRoom={handleSelectZone}
      />
    </main>
  );
}

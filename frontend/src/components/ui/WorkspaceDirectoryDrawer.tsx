"use client";

import React, { useMemo, useState } from "react";
import { MapPin, Search, Users, X } from "lucide-react";
import { DeskSeat, FLOOR7_DESKS, PsiTeamId } from "@/data/floor7Directory";

interface WorkspaceDirectoryDrawerProps {
  open: boolean;
  selectedSeatId: string | null;
  onClose: () => void;
  onSelectSeat: (seat: DeskSeat) => void;
}

const TEAM_TABS: Array<"ALL" | PsiTeamId> = ["ALL", "PSI 1", "PSI 2", "PSI 3", "PSI 4"];

export function WorkspaceDirectoryDrawer({
  open,
  selectedSeatId,
  onClose,
  onSelectSeat,
}: WorkspaceDirectoryDrawerProps) {
  const [teamFilter, setTeamFilter] = useState<"ALL" | PsiTeamId>("ALL");
  const [query, setQuery] = useState("");

  const filteredSeats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FLOOR7_DESKS.filter((seat) => {
      if (teamFilter !== "ALL" && seat.team !== teamFilter) return false;
      if (!q) return true;
      return (
        seat.occupantName.toLowerCase().includes(q) ||
        seat.role.toLowerCase().includes(q) ||
        seat.seatCode.toLowerCase().includes(q)
      );
    });
  }, [teamFilter, query]);

  if (!open) return null;

  return (
    <div className="pointer-events-auto fixed inset-y-4 right-4 z-30 flex w-full max-w-sm flex-col rounded-2xl border border-slate-200 bg-white/96 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#146c43] text-white">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Direktori Meja Tim IT</h2>
            <p className="text-[11px] text-slate-500">Lantai 7 RPT · PSI 1–4 (32 Workstation)</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Search & Team Tabs */}
      <div className="space-y-2.5 border-b border-slate-100 p-3.5">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, role, atau kode meja..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 outline-none focus:border-[#146c43] focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {TEAM_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTeamFilter(t)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                teamFilter === t
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t === "ALL" ? "Semua (32)" : t}
            </button>
          ))}
        </div>
      </div>

      {/* Desk List */}
      <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {filteredSeats.map((seat) => {
          const isSelected = selectedSeatId === seat.id;
          const badgeClass =
            seat.status === "WFO"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
              : seat.status === "MEETING"
                ? "bg-amber-50 text-amber-700 ring-amber-200"
                : "bg-slate-100 text-slate-600 ring-slate-200";

          return (
            <button
              key={seat.id}
              type="button"
              onClick={() => onSelectSeat(seat)}
              className={`flex w-full items-start justify-between rounded-xl border p-2.5 text-left transition-all ${
                isSelected
                  ? "border-[#146c43] bg-emerald-50/60 shadow-sm"
                  : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-slate-900">
                    {seat.occupantName}
                  </span>
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${badgeClass}`}>
                    {seat.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">{seat.role}</p>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-medium text-slate-400">
                  <span className="font-semibold text-blue-700">{seat.team}</span>
                  <span>·</span>
                  <span className="font-mono">{seat.seatCode}</span>
                  <span>·</span>
                  <span>Ext {seat.ext}</span>
                </div>
              </div>
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700">
                <MapPin className="h-3 w-3 text-[#146c43]" />
                Lihat
              </span>
            </button>
          );
        })}
        {filteredSeats.length === 0 && (
          <p className="py-8 text-center text-xs text-slate-400">
            Tidak ada personel IT yang cocok dengan pencarian.
          </p>
        )}
      </div>
    </div>
  );
}

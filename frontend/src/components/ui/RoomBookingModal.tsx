"use client";

import React, { useState } from "react";
import { CalendarClock, Plus, Trash2, Users, X } from "lucide-react";
import {
  BOOKABLE_ROOMS,
  BookableRoomId,
  RoomBooking,
} from "@/data/roomBookings";
import { ZoneId } from "@/data/buildingConfig";

interface RoomBookingModalProps {
  open: boolean;
  bookings: RoomBooking[];
  onClose: () => void;
  onAddBooking: (booking: Omit<RoomBooking, "id">) => void;
  onRemoveBooking: (id: string) => void;
  onJumpToRoom: (zoneId: ZoneId) => void;
}

export function RoomBookingModal({
  open,
  bookings,
  onClose,
  onAddBooking,
  onRemoveBooking,
  onJumpToRoom,
}: RoomBookingModalProps) {
  const [selectedRoom, setSelectedRoom] = useState<BookableRoomId>("L7_MEETING");
  const [title, setTitle] = useState("");
  const [pic, setPic] = useState("Rangga Pratama");
  const [team, setTeam] = useState("PSI 2");
  const [startTime, setStartTime] = useState("15:30");
  const [endTime, setEndTime] = useState("17:00");
  const [attendees, setAttendees] = useState(8);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onAddBooking({
      roomId: selectedRoom,
      title: cleanTitle,
      pic: pic.trim() || "Tim IT RPT",
      team,
      startTime,
      endTime,
      attendees,
    });
    setTitle("");
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Booking Ruangan Lantai 7 (RPT)
              </h2>
              <p className="text-xs text-slate-500">
                Meeting Room · Ruang Serbaguna · Deep Room — Status langsung tampil di papan 3D
              </p>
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

        <div className="grid flex-1 gap-5 overflow-y-auto p-5 md:grid-cols-2">
          {/* Room Schedule Column */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              Jadwal Terdaftar Hari Ini
            </h3>
            {BOOKABLE_ROOMS.map((room) => {
              const roomBookings = bookings.filter((b) => b.roomId === room.id);
              return (
                <div
                  key={room.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{room.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Kapasitas {room.capacity} org · {room.equipment[0]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToRoom(room.id);
                        onClose();
                      }}
                      className="rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-[#146c43] ring-1 ring-slate-200 hover:bg-emerald-50"
                    >
                      Lihat 3D
                    </button>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    {roomBookings.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-start justify-between gap-2 rounded-lg bg-white p-2 ring-1 ring-slate-200/80"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {b.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {b.startTime}–{b.endTime} · {b.pic} ({b.team}) ·{" "}
                            <Users className="inline h-2.5 w-2.5" /> {b.attendees}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveBooking(b.id)}
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Batalkan reservasi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    {roomBookings.length === 0 && (
                      <p className="rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-2.5 py-2 text-[11px] font-medium text-emerald-700">
                        Tersedia sepanjang hari
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Booking Form Column */}
          <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4">
            <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              Tambah Reservasi Baru
            </h3>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Pilih Ruangan
              </label>
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value as BookableRoomId)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#146c43]"
              >
                {BOOKABLE_ROOMS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (Maks {r.capacity} org)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Agenda / Judul Rapat
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Sinkronisasi API JHT & PKS"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#146c43]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  PIC Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#146c43]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Tim / Divisi
                </label>
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#146c43]"
                >
                  <option value="PSI 1">PSI 1</option>
                  <option value="PSI 2">PSI 2</option>
                  <option value="PSI 3">PSI 3</option>
                  <option value="PSI 4">PSI 4</option>
                  <option value="Asdep">Asdep / Deputi</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Mulai
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Selesai
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Peserta
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value) || 1)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#146c43] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Simpan Jadwal Booking
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

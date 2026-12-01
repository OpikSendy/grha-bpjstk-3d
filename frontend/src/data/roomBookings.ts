export type BookableRoomId = "L7_MEETING" | "L7_SERBAGUNA" | "L7_DEEP_ROOM";

export interface BookableRoomMeta {
  id: BookableRoomId;
  name: string;
  capacity: number;
  equipment: string[];
  accentColor: string;
}

export interface RoomBooking {
  id: string;
  roomId: BookableRoomId;
  title: string;
  pic: string;
  team: string;
  startTime: string;
  endTime: string;
  attendees: number;
}

export const BOOKABLE_ROOMS: BookableRoomMeta[] = [
  {
    id: "L7_MEETING",
    name: "Meeting Room (Lantai 7)",
    capacity: 12,
    equipment: ["Smart TV 75\"", "Video Conference Cam", "Whiteboard Kaca"],
    accentColor: "#0284c7",
  },
  {
    id: "L7_SERBAGUNA",
    name: "Ruang Serbaguna RPT",
    capacity: 36,
    equipment: ["LED Wall Presentation", "Podium Audio System", "Kursi Modular"],
    accentColor: "#146c43",
  },
  {
    id: "L7_DEEP_ROOM",
    name: "Deep Room (Quiet Focus Zone)",
    capacity: 8,
    equipment: ["3 Acoustic Focus Pods", "Wall Monitor 55\"", "Low-Noise Zone"],
    accentColor: "#b45309",
  },
];

export const INITIAL_ROOM_BOOKINGS: RoomBooking[] = [
  {
    id: "bk-01",
    roomId: "L7_MEETING",
    title: "Sprint Planning Core JHT & PKS · PSI 1 & 2",
    pic: "Satjan Lingga",
    team: "PSI 2",
    startTime: "09:00",
    endTime: "10:30",
    attendees: 10,
  },
  {
    id: "bk-02",
    roomId: "L7_SERBAGUNA",
    title: "All-Hands Arsitektur Digital Twin & RPT IT",
    pic: "Bagus Tri Wicaksono",
    team: "PSI 1",
    startTime: "13:30",
    endTime: "15:00",
    attendees: 28,
  },
  {
    id: "bk-03",
    roomId: "L7_DEEP_ROOM",
    title: "Security Threat Modeling & Audit SSO",
    pic: "Marcellinus Adi",
    team: "PSI 4",
    startTime: "10:00",
    endTime: "11:30",
    attendees: 5,
  },
];

export const BOOKING_STORAGE_KEY = "grha_bpjstk_l7_bookings_v1";

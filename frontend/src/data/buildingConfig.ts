export const TOWER_W = 34;
export const TOWER_D = 34;
export const TOWER_OUTER_W = 35.0;
export const CHAMFER_SIZE = 2.4;

// 4-Level Vertical Elevation Contract (Floor 7 locked at 26.60m)
export const LOWER_GROUND_Y = -1.2;
export const LG_CEILING_H = 3.2;
export const DROP_OFF_Y = 1.8;
export const PODIUM_Y = DROP_OFF_Y; // Backward-compatible alias
export const GROUND_Y = 2.4;
export const GROUND_CEILING_H = 4.8;
export const PODIUM_TOP_Y = 11.4;
export const FLOOR_H = 3.8;
export const FLOOR7_Y = 26.6;
export const CEILING_H = 3.2;
export const TOTAL_FLOORS = 12;

export type ViewFloorMode =
  | "EXTERIOR"
  | "LOWER_GROUND"
  | "GROUND_LOBBY"
  | "FLOOR_7_RPT";

export type ZoneId =
  | "EXTERIOR_OVERVIEW"
  | "EXTERIOR_GATE"
  | "EXTERIOR_SIDE_GATE"
  | "EXTERIOR_VIP_MESS"
  | "EXTERIOR_REAR"
  | "EXTERIOR_ROOFTOP"
  | "GROUND_LOBBY"
  | "GF_PELAYANAN"
  | "GF_WAITING_RECEPTION"
  | "GF_MANDIRI"
  | "LG_MASJID"
  | "LG_LIFT_CORE"
  | "LG_WUDHU_TOILET"
  | "LG_SMOKING_ACCESS"
  | "L7_LOBBY"
  | "L7_LIFT_CORE"
  | "L7_PSI_1"
  | "L7_PSI_2"
  | "L7_PSI_3"
  | "L7_PSI_4"
  | "L7_ASDEP_1"
  | "L7_ASDEP_2"
  | "L7_ASDEP_3"
  | "L7_ASDEP_4"
  | "L7_PMK"
  | "L7_DEPUTI"
  | "L7_MEETING"
  | "L7_DEEP_ROOM"
  | "L7_SERBAGUNA"
  | "L7_PANTRY"
  | "L7_MUSHOLA"
  | "L7_LOCKER"
  | "L7_CUTAWAY";

export interface ZoneCameraPreset {
  id: ZoneId;
  label: string;
  shortLabel: string;
  floor: ViewFloorMode;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

const EYE_LG = LOWER_GROUND_Y + 1.65;
const EYE_GF = GROUND_Y + 1.7;
const EYE_L7 = FLOOR7_Y + 1.65;

export const ZONE_CAMERA_PRESETS: Record<ZoneId, ZoneCameraPreset> = {
  EXTERIOR_OVERVIEW: {
    id: "EXTERIOR_OVERVIEW",
    label: "Eksterior Grha BPJSTK · Gatot Subroto",
    shortLabel: "Eksterior",
    floor: "EXTERIOR",
    position: [36, 30, 84],
    target: [0, 20, 8],
    fov: 50,
  },
  EXTERIOR_GATE: {
    id: "EXTERIOR_GATE",
    label: "Gerbang Utama, Ramp & Monumen",
    shortLabel: "Gerbang",
    floor: "EXTERIOR",
    position: [19, 3.4, 68],
    target: [4, 4.0, 36],
    fov: 52,
  },
  EXTERIOR_SIDE_GATE: {
    id: "EXTERIOR_SIDE_GATE",
    label: "Pos Satpam Samping · Jl. Komp. Polri",
    shortLabel: "Pos Samping",
    floor: "EXTERIOR",
    position: [-38.5, 4.4, 48.0],
    target: [-21.0, 2.0, 39.5],
    fov: 54,
  },
  EXTERIOR_VIP_MESS: {
    id: "EXTERIOR_VIP_MESS",
    label: "Parkir Dinas/Direksi, Smoking & Mess",
    shortLabel: "Dinas & Mess",
    floor: "EXTERIOR",
    position: [44.0, 12.5, 22.0],
    target: [26.0, 2.5, -14.0],
    fov: 52,
  },
  EXTERIOR_REAR: {
    id: "EXTERIOR_REAR",
    label: "Tampak Belakang · Jl. Komp. Polri",
    shortLabel: "Belakang",
    floor: "EXTERIOR",
    position: [-14, 7.5, -52],
    target: [0, 22, -8],
    fov: 54,
  },
  EXTERIOR_ROOFTOP: {
    id: "EXTERIOR_ROOFTOP",
    label: "Atap Menara & Sayap Skylight",
    shortLabel: "Atap",
    floor: "EXTERIOR",
    position: [34, 74, 42],
    target: [2, 48, 0],
    fov: 48,
  },

  // Ground Lobby (Y = +2.40m)
  GROUND_LOBBY: {
    id: "GROUND_LOBBY",
    label: "Ground Lobby · Pintu Utama & Bank 4 Lift",
    shortLabel: "Lobby Utama",
    floor: "GROUND_LOBBY",
    position: [0.0, EYE_GF, 15.6],
    target: [0.0, GROUND_Y + 1.6, 2.2],
    fov: 56,
  },
  GF_PELAYANAN: {
    id: "GF_PELAYANAN",
    label: "Ground Lobby · Pelayanan Cabang BPJSTK",
    shortLabel: "Pelayanan Cabang",
    floor: "GROUND_LOBBY",
    position: [5.4, EYE_GF, 11.8],
    target: [12.4, GROUND_Y + 1.25, 4.8],
    fov: 56,
  },
  GF_WAITING_RECEPTION: {
    id: "GF_WAITING_RECEPTION",
    label: "Ground Lobby · Ruang Tunggu & Resepsionis",
    shortLabel: "Resepsionis",
    floor: "GROUND_LOBBY",
    position: [-5.6, EYE_GF, 14.2],
    target: [-11.5, GROUND_Y + 1.1, 6.2],
    fov: 56,
  },
  GF_MANDIRI: {
    id: "GF_MANDIRI",
    label: "Ground Lobby · Bank Mandiri KCP & ATM",
    shortLabel: "Bank Mandiri",
    floor: "GROUND_LOBBY",
    position: [-8.2, EYE_GF, 2.2],
    target: [-12.2, GROUND_Y + 1.25, -7.8],
    fov: 56,
  },

  // Lower Ground (Y = -1.20m)
  LG_MASJID: {
    id: "LG_MASJID",
    label: "Lantai LG · Masjid Grha BPJSTK",
    shortLabel: "Masjid LG",
    floor: "LOWER_GROUND",
    position: [4.6, EYE_LG, 8.8],
    target: [-6.8, LOWER_GROUND_Y + 1.35, 11.2],
    fov: 58,
  },
  LG_LIFT_CORE: {
    id: "LG_LIFT_CORE",
    label: "Lantai LG · Serambi 4 Lift & Lorong",
    shortLabel: "Lift LG",
    floor: "LOWER_GROUND",
    position: [0.0, EYE_LG, 5.4],
    target: [0.0, LOWER_GROUND_Y + 1.35, 1.5],
    fov: 58,
  },
  LG_WUDHU_TOILET: {
    id: "LG_WUDHU_TOILET",
    label: "Lantai LG · Wudhu & Toilet Terpisah",
    shortLabel: "Wudhu & Toilet",
    floor: "LOWER_GROUND",
    position: [-10.4, EYE_LG, 8.6],
    target: [-14.8, LOWER_GROUND_Y + 1.15, 8.8],
    fov: 58,
  },
  LG_SMOKING_ACCESS: {
    id: "LG_SMOKING_ACCESS",
    label: "Lantai LG · Area Merokok & Akses Parkir Dinas",
    shortLabel: "Smoking & Dinas",
    floor: "LOWER_GROUND",
    position: [11.2, EYE_LG, 11.2],
    target: [15.4, LOWER_GROUND_Y + 1.1, 7.0],
    fov: 56,
  },

  // Lantai 7 RPT IT (Y = +26.60m — locked)
  L7_LOBBY: {
    id: "L7_LOBBY",
    label: "Lantai 7 · Lobby & Security Marmer",
    shortLabel: "Lobby L7",
    floor: "FLOOR_7_RPT",
    position: [-3.2, EYE_L7, 13.8],
    target: [-1.4, FLOOR7_Y + 1.35, 7.0],
    fov: 56,
  },
  L7_LIFT_CORE: {
    id: "L7_LIFT_CORE",
    label: "Lantai 7 · Area 4 Lift & Core",
    shortLabel: "Area Lift",
    floor: "FLOOR_7_RPT",
    position: [0.0, EYE_L7, 6.2],
    target: [0.0, FLOOR7_Y + 1.4, 1.8],
    fov: 58,
  },
  L7_PSI_1: {
    id: "L7_PSI_1",
    label: "Lantai 7 · Ruang Kerja PSI 1",
    shortLabel: "PSI 1",
    floor: "FLOOR_7_RPT",
    position: [0.2, EYE_L7, -7.2],
    target: [-0.2, FLOOR7_Y + 1.05, -10.8],
    fov: 56,
  },
  L7_PSI_2: {
    id: "L7_PSI_2",
    label: "Lantai 7 · Ruang Kerja PSI 2",
    shortLabel: "PSI 2",
    floor: "FLOOR_7_RPT",
    position: [-7.4, EYE_L7, -7.4],
    target: [-8.2, FLOOR7_Y + 1.05, -12.6],
    fov: 56,
  },
  L7_PSI_3: {
    id: "L7_PSI_3",
    label: "Lantai 7 · Ruang Kerja PSI 3",
    shortLabel: "PSI 3",
    floor: "FLOOR_7_RPT",
    position: [1.8, EYE_L7, -15.8],
    target: [-0.4, FLOOR7_Y + 1.05, -14.2],
    fov: 56,
  },
  L7_PSI_4: {
    id: "L7_PSI_4",
    label: "Lantai 7 · Ruang Kerja PSI 4",
    shortLabel: "PSI 4",
    floor: "FLOOR_7_RPT",
    position: [7.8, EYE_L7, -7.4],
    target: [8.0, FLOOR7_Y + 1.05, -12.6],
    fov: 56,
  },
  L7_ASDEP_4: {
    id: "L7_ASDEP_4",
    label: "Lantai 7 · Ruang Asdep 4",
    shortLabel: "Asdep 4",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, -10.8],
    target: [-14.6, FLOOR7_Y + 1.15, -10.8],
    fov: 55,
  },
  L7_ASDEP_3: {
    id: "L7_ASDEP_3",
    label: "Lantai 7 · Ruang Asdep 3",
    shortLabel: "Asdep 3",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, -5.6],
    target: [-14.6, FLOOR7_Y + 1.15, -5.6],
    fov: 55,
  },
  L7_ASDEP_2: {
    id: "L7_ASDEP_2",
    label: "Lantai 7 · Ruang Asdep 2",
    shortLabel: "Asdep 2",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, -0.5],
    target: [-14.6, FLOOR7_Y + 1.15, -0.5],
    fov: 55,
  },
  L7_ASDEP_1: {
    id: "L7_ASDEP_1",
    label: "Lantai 7 · Ruang Asdep 1",
    shortLabel: "Asdep 1",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, 4.5],
    target: [-14.6, FLOOR7_Y + 1.15, 4.5],
    fov: 55,
  },
  L7_PMK: {
    id: "L7_PMK",
    label: "Lantai 7 · Ruang PMK",
    shortLabel: "PMK",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, 9.3],
    target: [-14.6, FLOOR7_Y + 1.15, 9.3],
    fov: 55,
  },
  L7_DEPUTI: {
    id: "L7_DEPUTI",
    label: "Lantai 7 · Ruang Deputi",
    shortLabel: "Deputi",
    floor: "FLOOR_7_RPT",
    position: [-10.4, EYE_L7, 14.2],
    target: [-14.6, FLOOR7_Y + 1.15, 14.2],
    fov: 55,
  },
  L7_MEETING: {
    id: "L7_MEETING",
    label: "Lantai 7 · Meeting Room",
    shortLabel: "Meeting",
    floor: "FLOOR_7_RPT",
    position: [1.8, EYE_L7, 7.6],
    target: [1.8, FLOOR7_Y + 1.15, 13.0],
    fov: 56,
  },
  L7_DEEP_ROOM: {
    id: "L7_DEEP_ROOM",
    label: "Lantai 7 · Deep Room (Focus Zone)",
    shortLabel: "Deep Room",
    floor: "FLOOR_7_RPT",
    position: [6.8, EYE_L7, 7.6],
    target: [6.8, FLOOR7_Y + 1.15, 13.0],
    fov: 56,
  },
  L7_SERBAGUNA: {
    id: "L7_SERBAGUNA",
    label: "Lantai 7 · Ruang Serbaguna",
    shortLabel: "Serbaguna",
    floor: "FLOOR_7_RPT",
    position: [7.6, EYE_L7, -2.8],
    target: [13.2, FLOOR7_Y + 1.15, -2.8],
    fov: 58,
  },
  L7_PANTRY: {
    id: "L7_PANTRY",
    label: "Lantai 7 · Pantry Karyawan",
    shortLabel: "Pantry",
    floor: "FLOOR_7_RPT",
    position: [7.6, EYE_L7, 5.0],
    target: [13.2, FLOOR7_Y + 1.15, 5.0],
    fov: 56,
  },
  L7_MUSHOLA: {
    id: "L7_MUSHOLA",
    label: "Lantai 7 · Mushola & Wudhu",
    shortLabel: "Mushola",
    floor: "FLOOR_7_RPT",
    position: [9.0, EYE_L7, 10.6],
    target: [13.8, FLOOR7_Y + 1.05, 10.6],
    fov: 56,
  },
  L7_LOCKER: {
    id: "L7_LOCKER",
    label: "Lantai 7 · Locker Room",
    shortLabel: "Locker",
    floor: "FLOOR_7_RPT",
    position: [11.6, EYE_L7, -11.2],
    target: [14.8, FLOOR7_Y + 1.15, -11.2],
    fov: 56,
  },
  L7_CUTAWAY: {
    id: "L7_CUTAWAY",
    label: "Lantai 7 · Denah 3D Cutaway",
    shortLabel: "Cutaway L7",
    floor: "FLOOR_7_RPT",
    position: [0.0, FLOOR7_Y + 34.0, 22.0],
    target: [0.0, FLOOR7_Y, 0.0],
    fov: 48,
  },
};

export type CctvId =
  | "CAM_EXT_GATE"
  | "CAM_GF_LOBBY"
  | "CAM_GF_PELAYANAN"
  | "CAM_LG_MASJID"
  | "CAM_L7_LOBBY"
  | "CAM_L7_PSI"
  | "CAM_L7_SERBAGUNA";

export interface CctvCameraSpec {
  id: CctvId;
  label: string;
  zoneLabel: string;
  floor: ViewFloorMode;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export const CCTV_CAMERAS: Record<CctvId, CctvCameraSpec> = {
  CAM_EXT_GATE: {
    id: "CAM_EXT_GATE",
    label: "CAM-01 · Gerbang Gatot Subroto",
    zoneLabel: "Eksterior · Akses Utama & Parkir",
    floor: "EXTERIOR",
    position: [14.5, 4.6, 54.0],
    lookAt: [0.0, 2.2, 32.0],
    fov: 64,
  },
  CAM_GF_LOBBY: {
    id: "CAM_GF_LOBBY",
    label: "CAM-02 · Ground Lobby & 4 Lift",
    zoneLabel: "Ground Floor · Foyer Utama",
    floor: "GROUND_LOBBY",
    position: [4.8, GROUND_Y + 4.15, 15.6],
    lookAt: [-3.5, GROUND_Y + 1.5, 2.5],
    fov: 66,
  },
  CAM_GF_PELAYANAN: {
    id: "CAM_GF_PELAYANAN",
    label: "CAM-03 · Pelayanan Cabang BPJSTK",
    zoneLabel: "Ground Floor · Sayap Kanan",
    floor: "GROUND_LOBBY",
    position: [6.6, GROUND_Y + 3.85, 13.8],
    lookAt: [13.5, GROUND_Y + 1.2, 2.0],
    fov: 66,
  },
  CAM_LG_MASJID: {
    id: "CAM_LG_MASJID",
    label: "CAM-04 · Masjid Grha BPJSTK (LG)",
    zoneLabel: "Lantai LG · Ruang Sholat Utama",
    floor: "LOWER_GROUND",
    position: [7.6, LOWER_GROUND_Y + 2.58, 6.8],
    lookAt: [-6.5, LOWER_GROUND_Y + 1.1, 11.2],
    fov: 68,
  },
  CAM_L7_LOBBY: {
    id: "CAM_L7_LOBBY",
    label: "CAM-05 · Lobby & Security L7",
    zoneLabel: "Lantai 7 · Lobby Marmer",
    floor: "FLOOR_7_RPT",
    position: [-5.8, FLOOR7_Y + 2.88, 15.8],
    lookAt: [-0.8, FLOOR7_Y + 1.1, 6.4],
    fov: 66,
  },
  CAM_L7_PSI: {
    id: "CAM_L7_PSI",
    label: "CAM-06 · Open Plan PSI 1–4",
    zoneLabel: "Lantai 7 · Zona Utara RPT IT",
    floor: "FLOOR_7_RPT",
    position: [-11.5, FLOOR7_Y + 2.88, -16.1],
    lookAt: [3.5, FLOOR7_Y + 1.0, -10.5],
    fov: 68,
  },
  CAM_L7_SERBAGUNA: {
    id: "CAM_L7_SERBAGUNA",
    label: "CAM-07 · Ruang Serbaguna L7",
    zoneLabel: "Lantai 7 · Sayap Timur",
    floor: "FLOOR_7_RPT",
    position: [9.2, FLOOR7_Y + 2.88, -7.7],
    lookAt: [14.5, FLOOR7_Y + 1.1, 1.0],
    fov: 66,
  },
};

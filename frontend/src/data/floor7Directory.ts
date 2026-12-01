import type { ZoneId } from "./buildingConfig";

export type PsiTeamId = "PSI 1" | "PSI 2" | "PSI 3" | "PSI 4";

export interface DeskSeat {
  id: string;
  seatCode: string;
  team: PsiTeamId;
  occupantName: string;
  role: string;
  ext: string;
  status: "WFO" | "WFH" | "MEETING";
  /** Local Lantai 7 coordinate [x, y_local, z] */
  localPos: [number, number, number];
  /** rotY = 0 means sitter is at +Z facing -Z toward divider/monitor */
  rotY: number;
}

export interface Floor7RoomMeta {
  id: ZoneId | "CORE_TOILET" | "CORE_STAIRS" | "L7_SECURITY" | "TOILET_NW" | "TOILET_NE" | "TOILET_SE";
  name: string;
  shortName: string;
  category: "it" | "exec" | "public" | "core" | "facility";
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  jumpZone?: ZoneId;
}

const PSI2_MEMBERS: Array<[string, string, DeskSeat["status"]]> = [
  ["Satjan Lingga", "Lead Core Architecture", "WFO"],
  ["Cut Mutia", "Senior Backend Go", "WFO"],
  ["Rangga Pratama", "Backend Core Engineer", "WFO"],
  ["Ni Luh Putu Sari", "QA Automation Lead", "MEETING"],
  ["Alamsyah Siregar", "Platform DevOps", "WFO"],
  ["Fransiskus Xaverius", "Database Engineer", "WFO"],
  ["Dewi Sartika", "System Analyst PSI 2", "WFH"],
  ["Hendra Wijaya", "Cloud Infrastructure", "WFO"],
];

const PSI1_MEMBERS: Array<[string, string, DeskSeat["status"]]> = [
  ["Bagus Tri Wicaksono", "Lead Frontend Next.js", "WFO"],
  ["Kartika Sari", "UI/UX Engineer", "WFO"],
  ["I Made Suardana", "Fullstack Portal RPT", "WFO"],
  ["Rizky Ramadhan", "API Gateway Engineer", "MEETING"],
  ["Nadya Puspita", "Frontend Design System", "WFO"],
  ["Dimas Pratama", "Integration Engineer", "WFO"],
  ["Aulia Rahman", "Mobile Flutter Engineer", "WFO"],
  ["Yogi Saputra", "QA Manual & E2E", "WFH"],
];

const PSI3_MEMBERS: Array<[string, string, DeskSeat["status"]]> = [
  ["Tiara Anggraini", "Lead Data Engineering", "WFO"],
  ["Bima Sakti Nugroho", "Data Pipeline ETL", "WFO"],
  ["Raden Ajeng Kartini Putri", "BI Analytics Developer", "WFO"],
  ["Gede Mahendra", "MLOps & Telemetry", "WFO"],
  ["Siti Nurhaliza Azizah", "Data Governance", "MEETING"],
  ["Fajar Nugraha", "CDC Streaming Engineer", "WFO"],
  ["Tengku Zulkarnain", "Observability Engineer", "WFO"],
  ["Wulan Dari Kusuma", "Release Manager RPT", "WFO"],
];

const PSI4_MEMBERS: Array<[string, string, DeskSeat["status"]]> = [
  ["Marcellinus Adi", "Lead AppSec & SOC", "WFO"],
  ["Nabila Khairunnisa", "IAM & Access Specialist", "WFO"],
  ["Teuku Umar Faruq", "Penetration Tester", "WFO"],
  ["Luh Ayu Pradnya", "Security Compliance IT", "MEETING"],
  ["Galih Prawiro", "NOC Monitoring Lead", "WFO"],
  ["Anisa Rahmawati", "Incident Response Ops", "WFO"],
  ["Yusuf Mansyuruddin", "Service Desk L2", "WFO"],
  ["Clarissa Tanuwijaya", "IT Change Governance", "WFH"],
];

function buildCluster(
  team: PsiTeamId,
  prefix: string,
  xs: number[],
  rowZ: number,
  members: Array<[string, string, DeskSeat["status"]]>,
): DeskSeat[] {
  const out: DeskSeat[] = [];
  xs.forEach((x, idx) => {
    const northMember = members[idx];
    const southMember = members[idx + xs.length];
    out.push({
      id: `${prefix}-N${idx + 1}`,
      seatCode: `${prefix}-N0${idx + 1}`,
      team,
      occupantName: northMember[0],
      role: northMember[1],
      ext: `7${prefix.slice(-1)}${idx + 1}1`,
      status: northMember[2],
      localPos: [x, 0, rowZ - 0.39],
      rotY: Math.PI,
    });
    out.push({
      id: `${prefix}-S${idx + 1}`,
      seatCode: `${prefix}-S0${idx + 1}`,
      team,
      occupantName: southMember[0],
      role: southMember[1],
      ext: `7${prefix.slice(-1)}${idx + 1}2`,
      status: southMember[2],
      localPos: [x, 0, rowZ + 0.39],
      rotY: 0,
    });
  });
  return out;
}

export const FLOOR7_DESKS: DeskSeat[] = [
  ...buildCluster("PSI 2", "PSI2", [-10.35, -8.9, -7.45, -6.0], -12.6, PSI2_MEMBERS),
  ...buildCluster("PSI 1", "PSI1", [-2.25, -0.8, 0.65, 2.1], -10.8, PSI1_MEMBERS),
  ...buildCluster("PSI 3", "PSI3", [-2.25, -0.8, 0.65, 2.1], -14.6, PSI3_MEMBERS),
  ...buildCluster("PSI 4", "PSI4", [5.8, 7.25, 8.7, 10.15], -12.6, PSI4_MEMBERS),
];

export const L7_ROOMS: Floor7RoomMeta[] = [
  { id: "TOILET_NW", name: "Toilet NW", shortName: "WC NW", category: "core", xMin: -16.8, xMax: -14.2, zMin: -16.8, zMax: -14.0 },
  { id: "TOILET_NE", name: "Toilet NE", shortName: "WC NE", category: "core", xMin: 14.2, xMax: 16.8, zMin: -16.8, zMax: -14.2 },
  { id: "TOILET_SE", name: "Toilet SE", shortName: "WC SE", category: "core", xMin: 14.0, xMax: 16.8, zMin: 14.0, zMax: 16.8 },
  { id: "CORE_TOILET", name: "Core Toilet", shortName: "Toilet", category: "core", xMin: -5.2, xMax: 5.2, zMin: -6.2, zMax: -2.5 },
  { id: "CORE_STAIRS", name: "Tangga Darurat", shortName: "Tangga", category: "core", xMin: -5.2, xMax: 5.2, zMin: -2.5, zMax: 1.5 },
  { id: "L7_LIFT_CORE", name: "Area 4 Lift", shortName: "4 Lift", category: "core", xMin: -4.8, xMax: 4.8, zMin: 1.5, zMax: 5.2, jumpZone: "L7_LIFT_CORE" },
  { id: "L7_SECURITY", name: "Security Desk", shortName: "Security", category: "public", xMin: -3.0, xMax: 3.0, zMin: 5.5, zMax: 8.2, jumpZone: "L7_LOBBY" },
  { id: "L7_LOBBY", name: "Lobby & Lounge", shortName: "Lobby", category: "public", xMin: -6.2, xMax: -0.8, zMin: 8.2, zMax: 16.8, jumpZone: "L7_LOBBY" },
  { id: "L7_MEETING", name: "Meeting Room", shortName: "Meeting", category: "facility", xMin: -0.8, xMax: 4.4, zMin: 8.5, zMax: 16.8, jumpZone: "L7_MEETING" },
  { id: "L7_DEEP_ROOM", name: "Deep Room", shortName: "Deep Room", category: "facility", xMin: 4.4, xMax: 9.2, zMin: 8.5, zMax: 16.8, jumpZone: "L7_DEEP_ROOM" },
  { id: "L7_ASDEP_4", name: "Ruang Asdep 4", shortName: "Asdep 4", category: "exec", xMin: -16.8, xMax: -12.4, zMin: -13.5, zMax: -8.2, jumpZone: "L7_ASDEP_4" },
  { id: "L7_ASDEP_3", name: "Ruang Asdep 3", shortName: "Asdep 3", category: "exec", xMin: -16.8, xMax: -12.4, zMin: -8.2, zMax: -3.1, jumpZone: "L7_ASDEP_3" },
  { id: "L7_ASDEP_2", name: "Ruang Asdep 2", shortName: "Asdep 2", category: "exec", xMin: -16.8, xMax: -12.4, zMin: -3.1, zMax: 2.0, jumpZone: "L7_ASDEP_2" },
  { id: "L7_ASDEP_1", name: "Ruang Asdep 1", shortName: "Asdep 1", category: "exec", xMin: -16.8, xMax: -12.4, zMin: 2.0, zMax: 7.0, jumpZone: "L7_ASDEP_1" },
  { id: "L7_PMK", name: "Ruang PMK", shortName: "PMK", category: "exec", xMin: -16.8, xMax: -12.4, zMin: 7.0, zMax: 11.6, jumpZone: "L7_PMK" },
  { id: "L7_DEPUTI", name: "Ruang Deputi", shortName: "Deputi", category: "exec", xMin: -16.8, xMax: -12.4, zMin: 11.6, zMax: 16.8, jumpZone: "L7_DEPUTI" },
  { id: "L7_PSI_2", name: "PSI 2", shortName: "PSI 2", category: "it", xMin: -11.8, xMax: -4.4, zMin: -16.4, zMax: -8.6, jumpZone: "L7_PSI_2" },
  { id: "L7_PSI_3", name: "PSI 3", shortName: "PSI 3", category: "it", xMin: -3.4, xMax: 3.4, zMin: -16.6, zMax: -12.8, jumpZone: "L7_PSI_3" },
  { id: "L7_PSI_1", name: "PSI 1", shortName: "PSI 1", category: "it", xMin: -3.4, xMax: 3.4, zMin: -12.4, zMax: -8.6, jumpZone: "L7_PSI_1" },
  { id: "L7_PSI_4", name: "PSI 4", shortName: "PSI 4", category: "it", xMin: 4.4, xMax: 11.8, zMin: -16.4, zMax: -8.6, jumpZone: "L7_PSI_4" },
  { id: "L7_LOCKER", name: "Locker Room", shortName: "Locker", category: "facility", xMin: 12.8, xMax: 16.8, zMin: -14.2, zMax: -8.2, jumpZone: "L7_LOCKER" },
  { id: "L7_SERBAGUNA", name: "Ruang Serbaguna", shortName: "Serbaguna", category: "facility", xMin: 8.8, xMax: 16.8, zMin: -8.2, zMax: 2.5, jumpZone: "L7_SERBAGUNA" },
  { id: "L7_PANTRY", name: "Pantry", shortName: "Pantry", category: "facility", xMin: 8.8, xMax: 16.8, zMin: 2.5, zMax: 7.5, jumpZone: "L7_PANTRY" },
  { id: "L7_MUSHOLA", name: "Mushola & Wudhu", shortName: "Mushola", category: "facility", xMin: 10.5, xMax: 16.8, zMin: 7.5, zMax: 13.8, jumpZone: "L7_MUSHOLA" },
];

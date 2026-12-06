"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DROP_OFF_Y, GROUND_Y, TOWER_D, TOWER_W } from "@/data/buildingConfig";
import {
  getArchedShelterRoofGeometry,
  getBeveledPadGeometry,
  getEvChargingCableGeometry,
  getSlopedParapetGeometry,
  getSlopedRampGeometry,
  getTaperedSkyscraperGeometry,
} from "@/lib/geometries";
import {
  createSignTexture,
  getLightOakTexture,
  getVideotronBillboardTexture,
} from "@/lib/textures";

export interface GatotSubrotoCampusMeshProps {
  isDaylight: boolean;
}

const localTexCache = new Map<string, THREE.CanvasTexture>();
const localGeomCache = new Map<string, THREE.BufferGeometry>();

function getDropOffLoopGeometry(): THREE.BufferGeometry {
  const key = "drop_off_loop_podium_v5";
  const hit = localGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-22.2, -26.2);
  s.lineTo(24.2, -26.2);
  s.quadraticCurveTo(26.6, -26.2, 26.6, -24.1);
  s.quadraticCurveTo(26.6, -22.0, 24.2, -22.0);
  s.lineTo(-22.2, -22.0);
  s.quadraticCurveTo(-24.8, -22.0, -24.8, -24.1);
  s.quadraticCurveTo(-24.8, -26.2, -22.2, -26.2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: false,
    curveSegments: 16,
  });
  g.rotateX(-Math.PI / 2);
  localGeomCache.set(key, g);
  return g;
}

function getDirectionalArrowGeometry(): THREE.BufferGeometry {
  const key = "directional_arrow_v1";
  const hit = localGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-0.8, -0.2);
  s.lineTo(0.2, -0.2);
  s.lineTo(0.2, -0.45);
  s.lineTo(0.95, 0);
  s.lineTo(0.2, 0.45);
  s.lineTo(0.2, 0.2);
  s.lineTo(-0.8, 0.2);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  localGeomCache.set(key, g);
  return g;
}

function getPavingBlockTexture(repeatX = 22, repeatY = 16): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `paving_conblock_v2_${repeatX}_${repeatY}`;
  const hit = localTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#8a9199";
    g.fillRect(0, 0, 256, 256);

    const bw = 32;
    const bh = 16;
    for (let row = 0; row < 16; row++) {
      const offset = (row % 2) * (bw / 2);
      for (let col = -1; col < 9; col++) {
        const x = col * bw + offset;
        const y = row * bh;
        const hash = ((row * 37 + col * 73) & 15) / 15;
        const shade = Math.round(128 + (hash - 0.5) * 26);
        g.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 7})`;
        g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  localTexCache.set(key, tex);
  return tex;
}

function getAsphaltTexture(repeatX = 28, repeatY = 4): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `asphalt_v1_${repeatX}_${repeatY}`;
  const hit = localTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#343a42";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 79) % 256;
      const y = (i * 137) % 256;
      g.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.18)";
      g.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  localTexCache.set(key, tex);
  return tex;
}

function getSkyscraperGlassTexture(
  keySuffix: string,
  baseHex: string,
  windowHex: string,
  litHex: string,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `cbd_glass_${keySuffix}`;
  const hit = localTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 512);
    const cols = 10;
    const rows = 26;
    const cw = 256 / cols;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const hash = (r * 19 + col * 41) % 11;
        g.fillStyle = hash <= 2 ? litHex : windowHex;
        g.fillRect(col * cw + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  localTexCache.set(key, tex);
  return tex;
}

function getRibbonGlassTexture(
  keySuffix: string,
  spandrelHex: string,
  glassHex: string,
  litHex: string,
  rows = 12,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `cbd_ribbon_${keySuffix}_${rows}`;
  const hit = localTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = spandrelHex;
    g.fillRect(0, 0, 256, 512);
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      g.fillStyle = glassHex;
      g.fillRect(0, y + rh * 0.24, 256, rh * 0.58);
      for (let col = 0; col < 8; col++) {
        const hash = (r * 23 + col * 37) % 13;
        if (hash <= 2) {
          g.fillStyle = litHex;
          g.fillRect(col * 32 + 2, y + rh * 0.28, 28, rh * 0.5);
        }
        g.fillStyle = "rgba(15, 23, 42, 0.35)";
        g.fillRect(col * 32, y + rh * 0.24, 2, rh * 0.58);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  localTexCache.set(key, tex);
  return tex;
}

function getNoParkingHatchTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "yellow_no_parking_hatch_v4";
  const hit = localTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#3d444e";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#eab308";
    g.lineWidth = 10;
    g.strokeRect(8, 8, 240, 240);
    g.lineWidth = 8;
    for (let i = -256; i < 512; i += 36) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 256, 256);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  localTexCache.set(key, tex);
  return tex;
}

const PARKING_ROWS_Z = [31.9, 36.1, 43.0, 47.2];
const UPPER_PARKING_COLS_X = Array.from({ length: 17 }, (_, i) => -21.0 + i * 2.55); // X: -21.0 .. +19.8
const LOWER_PARKING_COLS_X = Array.from({ length: 14 }, (_, i) => -21.0 + i * 2.55); // X: -21.0 .. +12.15

// 4-Ramp Length & Slope Constants
const RAMP_FRONT_EAST_LEN = 10.5; // Ramp 1: Front Ascent to Drop-Off (Z: 38.0 -> 27.5)
const RAMP_FRONT_WEST_LEN = 9.5;  // Ramp 2: Front-West Descent to Exit (Z: 27.5 -> 37.0)
const RAMP_SIDE_WEST_LEN = 8.0; // Ramp 3: Mid-West Descent landing cleanly right at Smoking Area (Z: 17.4 -> 9.4)
const RAMP_SIDE_EAST_LEN = 9.5;   // Ramp 4: East Descent to Masjid & Car Parking (Z: 22.5 -> 13.0)

const RAMP1_SLOPE = Math.atan2(DROP_OFF_Y - 0.04, RAMP_FRONT_EAST_LEN);
const RAMP2_SLOPE = Math.atan2(DROP_OFF_Y - 0.04, RAMP_FRONT_WEST_LEN);
const RAMP3_SLOPE = Math.atan2(DROP_OFF_Y - 0.04, RAMP_SIDE_WEST_LEN);
const RAMP4_SLOPE = Math.atan2(DROP_OFF_Y - 0.04, RAMP_SIDE_EAST_LEN);

const JPO_X = 33.0;
const JPO_DECK_Y = 6.0;

// 10 Semi-Basement Retaining Wall Vents (cleanly split around Front Stairs #1 at X: -6.5..-1.5)
const RETAINING_VENT_XS = [-20.2, -16.8, -13.4, -10.0, 0.8, 3.6, 6.4, 9.2, 12.0, 14.8, 17.6, 20.4];

// 12 Ornamental Potted Plants along West Inner Garden & Rear Building Wall (matching image_9c864a & 9c8664)
const WALL_POT_COORDS: Array<[number, number]> = [
  [-18.35, 5.2], [-18.35, 1.4], [-18.35, -2.4], [-18.35, -6.2],
  [-18.35, -10.0], [-18.35, -13.8],
  [-13.5, -18.2], [-9.2, -18.2], [-4.8, -18.2], [-0.4, -18.2],
  [4.0, -18.2], [8.4, -18.2],
];

export function GatotSubrotoCampusMesh({ isDaylight }: GatotSubrotoCampusMeshProps) {
  const halfW = TOWER_W / 2; // 17
  const halfD = TOWER_D / 2; // 17
  const plinthX = halfW + 0.4; // 17.4
  const plinthZ = halfD + 0.4; // 17.4

  const pavingTex = useMemo(() => getPavingBlockTexture(22, 14), []);
  const rearPavingTex = useMemo(() => getPavingBlockTexture(18, 6), []);
  const polriPavingTex = useMemo(() => getPavingBlockTexture(5, 28), []);
  const roadTex = useMemo(() => getAsphaltTexture(32, 4), []);
  const localRoadTex = useMemo(() => getAsphaltTexture(4, 14), []);
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const noParkingTex = useMemo(() => getNoParkingHatchTexture(), []);

  const theTowerTex = useMemo(
    () =>
      getSkyscraperGlassTexture(
        isDaylight ? "thetower_day" : "thetower_night",
        isDaylight ? "#1e293b" : "#0b1322",
        isDaylight ? "#334155" : "#172554",
        isDaylight ? "#475569" : "#fde68a",
      ),
    [isDaylight],
  );

  const eastRibbonTex = useMemo(
    () =>
      getRibbonGlassTexture(
        isDaylight ? "east_ribbon_day" : "east_ribbon_night",
        isDaylight ? "#cbd5e1" : "#475569",
        isDaylight ? "#2c5f78" : "#0f1e2e",
        isDaylight ? "#6ba3be" : "#fde68a",
        12,
      ),
    [isDaylight],
  );

  const distantTowerTex = useMemo(
    () =>
      getSkyscraperGlassTexture(
        isDaylight ? "dist_day" : "dist_night",
        isDaylight ? "#64748b" : "#1e293b",
        isDaylight ? "#475569" : "#0f172a",
        isDaylight ? "#94a3b8" : "#fcd34d",
      ),
    [isDaylight],
  );

  const halteSignTex = useMemo(
    () =>
      createSignTexture("WIDYA CHANDRA TELKOMSEL", {
        width: 640,
        height: 112,
        bg: "#0c4a6e",
        fg: "#f8fafc",
        border: "#ef4444",
        fontSize: 34,
        subText: "TRANSJAKARTA 913 · KORIDOR 9 GATOT SUBROTO",
      }),
    [],
  );
  const videotronTex = useMemo(() => getVideotronBillboardTexture(), []);
  const theTowerTaperGeo = useMemo(
    () => getTaperedSkyscraperGeometry(18.5, 23.0, 13.4, 16.6, 146.0),
    [],
  );
  const evCableGeo = useMemo(() => getEvChargingCableGeometry(), []);

  const tollGantryTex = useMemo(
    () =>
      createSignTexture("TOL DALAM KOTA", {
        width: 768,
        height: 160,
        bg: "#15803d",
        fg: "#ffffff",
        border: "#f8fafc",
        fontSize: 48,
        subText: "◀ SEMANGGI · SLIPI     CAWANG · PANCORAN ▶",
      }),
    [],
  );

  const vipParkingSignTex = useMemo(
    () =>
      createSignTexture("PARKIR MOBIL & DINAS", {
        width: 512,
        height: 128,
        bg: "#0f172a",
        fg: "#f8fafc",
        border: "#eab308",
        fontSize: 34,
        subText: "OPERASIONAL · MASJID LG · HIACE",
      }),
    [],
  );

  const masjidLoadingSignTex = useMemo(
    () =>
      createSignTexture("AKSES MASJID (LG) & LOADING", {
        width: 512,
        height: 128,
        bg: "#065f46",
        fg: "#fef3c7",
        border: "#34d399",
        fontSize: 28,
        subText: "BEBAS PARKIR · JALUR MASJID & BARANG",
      }),
    [],
  );

  const guestParkingSignTex = useMemo(
    () =>
      createSignTexture("PARKIR KHUSUS TAMU", {
        width: 448,
        height: 112,
        bg: "#1e3a8a",
        fg: "#ffffff",
        border: "#93c5fd",
        fontSize: 32,
        subText: "PENGUNJUNG GRHA BPJSTK",
      }),
    [],
  );

  const evChargerSignTex = useMemo(
    () =>
      createSignTexture("EV CHARGING · SPKLU", {
        width: 448,
        height: 112,
        bg: "#047857",
        fg: "#ecfdf5",
        border: "#34d399",
        fontSize: 32,
        subText: "KHUSUS MOBIL LISTRIK",
      }),
    [],
  );

  const smokingSignTex = useMemo(
    () =>
      createSignTexture("SMOKING AREA", {
        width: 384,
        height: 112,
        bg: "#334155",
        fg: "#f8fafc",
        border: "#f59e0b",
        fontSize: 34,
        subText: "AREA MEROKOK SAMPING",
      }),
    [],
  );

  const motorParkSignTex = useMemo(
    () =>
      createSignTexture("PARKIR MOTOR GRHA BPJSTK", {
        width: 512,
        height: 128,
        bg: "#1e3a8a",
        fg: "#ffffff",
        border: "#93c5fd",
        fontSize: 30,
        subText: "5 BARIS PENUH · KARYAWAN & TAMU",
      }),
    [],
  );

  const messSignTex = useMemo(
    () =>
      createSignTexture("MESS OPERASIONAL", {
        width: 512,
        height: 128,
        bg: "#14532d",
        fg: "#f8fafc",
        border: "#86efac",
        fontSize: 34,
        subText: "DRIVER · SATPAM · OFFICE BOY",
      }),
    [],
  );

  // Cached structural geometries for all 4 Ramps & Compact Aligned Motor Canopy
  const dropOffLoopGeo = useMemo(() => getDropOffLoopGeometry(), []);
  const arrowGeo = useMemo(() => getDirectionalArrowGeometry(), []);
  const curbBevelGeo = useMemo(() => getBeveledPadGeometry(0.96, 0.16, 0.28, 0.03, 0.015), []);

  const ramp1Geo = useMemo(() => getSlopedRampGeometry(5.4, RAMP_FRONT_EAST_LEN, DROP_OFF_Y), []);
  const ramp1ParapetGeo = useMemo(() => getSlopedParapetGeometry(0.28, RAMP_FRONT_EAST_LEN, DROP_OFF_Y, 0.52), []);

  const ramp2Geo = useMemo(() => getSlopedRampGeometry(3.2, RAMP_FRONT_WEST_LEN, DROP_OFF_Y), []);
  const ramp2ParapetGeo = useMemo(() => getSlopedParapetGeometry(0.26, RAMP_FRONT_WEST_LEN, DROP_OFF_Y, 0.48), []);

  const ramp3Geo = useMemo(() => getSlopedRampGeometry(3.8, RAMP_SIDE_WEST_LEN, DROP_OFF_Y), []);
  const ramp3ParapetGeo = useMemo(() => getSlopedParapetGeometry(0.26, RAMP_SIDE_WEST_LEN, DROP_OFF_Y, 0.48), []);

  const ramp4Geo = useMemo(() => getSlopedRampGeometry(5.4, RAMP_SIDE_EAST_LEN, DROP_OFF_Y), []);
  const ramp4ParapetGeo = useMemo(() => getSlopedParapetGeometry(0.28, RAMP_SIDE_EAST_LEN, DROP_OFF_Y, 0.52), []);

  // 1 Compact Curved Side Motor Canopy shifted to Z: -14.2..-23.2 (9.0m long, aligned with Smoking Area!)
  const sideMotorCanopyGeo = useMemo(() => getArchedShelterRoofGeometry(3.5, 9.0, 0.46, 0.1), []);

  // Instanced refs
  const stallLineRef = useRef<THREE.InstancedMesh>(null);
  const wheelStopRef = useRef<THREE.InstancedMesh>(null);
  const curbBlockRef = useRef<THREE.InstancedMesh>(null);
  const bollardRef = useRef<THREE.InstancedMesh>(null);
  const roadDashRef = useRef<THREE.InstancedMesh>(null);
  const buswayCurbRef = useRef<THREE.InstancedMesh>(null);
  const streetLampRef = useRef<THREE.InstancedMesh>(null);
  const streetLampArmRef = useRef<THREE.InstancedMesh>(null);
  const streetLampHeadRef = useRef<THREE.InstancedMesh>(null);
  const jpoPostRef = useRef<THREE.InstancedMesh>(null);
  const coneBodyRef = useRef<THREE.InstancedMesh>(null);
  const coneBandRef = useRef<THREE.InstancedMesh>(null);
  const ventFrameRef = useRef<THREE.InstancedMesh>(null);
  const ventLouverRef = useRef<THREE.InstancedMesh>(null);
  const wallPotRef = useRef<THREE.InstancedMesh>(null);
  const wallBushRef = useRef<THREE.InstancedMesh>(null);
  const zebraRef = useRef<THREE.InstancedMesh>(null);
  const trashBinBodyRef = useRef<THREE.InstancedMesh>(null);
  const trashBinLidRef = useRef<THREE.InstancedMesh>(null);

  const stallLineCount = 100; // 36 upper + 30 lower + 4 backbones + 5 aisle + 7 eastLeft + 9 eastRight + 4 hiAce + 5 westGuest
  const wheelStopCount = 83;  // 34 upper + 28 lower + 5 eastLeft + 8 eastRight + 3 HiAce + 5 westEvGuest
  const curbBlockCount = 111; // 14 drvW + 17 drvE + 34 curvedWest + 28 polriW + 18 polriRear
  const bollardCount = 30;
  const roadDashCount = 156;
  const buswayCurbCount = 96;
  const streetLampCount = 16;
  const jpoPostCount = 36;
  const coneCount = 10;
  const ventCount = RETAINING_VENT_XS.length; // 10
  const zebraCount = 12; // 7 podium drop-off crossing + 5 lower parking aisle crossing
  const trashBinCount = 12; // 4 sets x 3 sorting bins (Organic / Inorganic / Residue)

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const white = new THREE.Color("#f8fafc");
    const dark = new THREE.Color("#1e293b");
    const amber = new THREE.Color("#eab308");

    // 1. White parking stall lines (100 total)
    if (stallLineRef.current) {
      let idx = 0;
      // Upper 2 rows (17 cols -> 18 dividers each = 36)
      for (const rz of [PARKING_ROWS_Z[0], PARKING_ROWS_Z[1]]) {
        for (let c = 0; c <= UPPER_PARKING_COLS_X.length; c++) {
          const lx = -21.0 - 1.275 + c * 2.55;
          dummy.position.set(lx, 0.032, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.11, 0.008, 4.1);
          dummy.updateMatrix();
          stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      // Lower 2 rows (14 cols -> 15 dividers each = 30)
      for (const rz of [PARKING_ROWS_Z[2], PARKING_ROWS_Z[3]]) {
        for (let c = 0; c <= LOWER_PARKING_COLS_X.length; c++) {
          const lx = -21.0 - 1.275 + c * 2.55;
          dummy.position.set(lx, 0.032, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.11, 0.008, 4.1);
          dummy.updateMatrix();
          stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      // 4 Horizontal backbones (Upper block spans -22.275..+21.075 = 43.35m; Lower spans -22.275..+13.425 = 35.7m)
      const backbones: Array<[number, number, number]> = [
        [-0.6, 34.0, 43.35],
        [-0.6, 34.05, 43.35],
        [-4.425, 45.1, 35.7],
        [-4.425, 45.15, 35.7],
      ];
      for (const [bx, bz, bw] of backbones) {
        dummy.position.set(bx, 0.032, bz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(bw, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // 5 Central Aisle Stop-Bar Stripes along Z = 39.6
      for (let s = 0; s < 5; s++) {
        dummy.position.set(-19.5 + s * 9.0, 0.032, 39.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.4, 0.008, 0.12);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // East Left Side (7 dividers)
      for (const lz of [11.9, 9.1, 5.6, 2.8, 0.0, -2.8, -5.6]) {
        dummy.position.set(19.65, 0.032, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(4.0, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // East Right Side shifted clear of Ramp 4 foot (9 dividers: Z = +12.375 .. -8.025)
      for (let r = 0; r <= 8; r++) {
        dummy.position.set(27.0, 0.032, 12.375 - r * 2.55);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(4.1, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // East Rear 3 HiAce Bays (4 dividers)
      for (let h = 0; h <= 3; h++) {
        dummy.position.set(18.5 + h * 3.2, 0.032, -12.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.11, 0.008, 5.4);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // West Guest 4 Bays (5 dividers)
      for (let g = 0; g <= 4; g++) {
        dummy.position.set(-25.8, 0.032, -0.8 - g * 2.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.5, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      stallLineRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Precast concrete wheel stops (83 total)
    if (wheelStopRef.current) {
      let idx = 0;
      for (const rz of [33.6, 34.4]) {
        for (const cx of UPPER_PARKING_COLS_X) {
          dummy.position.set(cx, 0.065, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.55, 0.09, 0.18);
          dummy.updateMatrix();
          wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      for (const rz of [44.7, 45.5]) {
        for (const cx of LOWER_PARKING_COLS_X) {
          dummy.position.set(cx, 0.065, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.55, 0.09, 0.18);
          dummy.updateMatrix();
          wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      for (const ez of [10.5, 4.2, 1.4, -1.4, -4.2]) {
        dummy.position.set(18.1, 0.065, ez);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1.55, 0.09, 0.18);
        dummy.updateMatrix();
        wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (const ez of [11.1, 8.55, 6.0, 3.45, 0.9, -1.65, -4.2, -6.75]) {
        dummy.position.set(28.55, 0.065, ez);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1.55, 0.09, 0.18);
        dummy.updateMatrix();
        wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (const hx of [20.1, 23.3, 26.5]) {
        dummy.position.set(hx, 0.065, -14.85);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1.85, 0.11, 0.22);
        dummy.updateMatrix();
        wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (const wz of [3.6, -2.1, -4.7, -7.3, -9.9]) {
        dummy.position.set(-27.2, 0.065, wz);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1.55, 0.09, 0.18);
        dummy.updateMatrix();
        wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      wheelStopRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Curbs: Front Driveway + Organic Curved West Inner Garden Curb (34) + Jl. Komp. Polri (46) = 112
    if (curbBlockRef.current) {
      let idx = 0;
      // Main Driveway West Curb bordering Lower Parking Block (X = 15.0, Z: 41.5..54.5 -> 14 blocks)
      for (let i = 0; i < 14; i++) {
        dummy.position.set(15.0, 0.09, 41.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Main Driveway East Curb hugging Slim Planter Strip along East Wall (X = 28.45, Z: 38.5..54.5 -> 17 blocks)
      for (let i = 0; i < 17; i++) {
        dummy.position.set(28.45, 0.09, 38.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 1 ? white : dark);
        idx++;
      }

      // Organic Curved Black-and-White Garden Curb hugging West Tower Footing & NW Corner (34 blocks)
      const gardenCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-19.65, 0.09, 8.2),
        new THREE.Vector3(-19.55, 0.09, 2.0),
        new THREE.Vector3(-19.45, 0.09, -5.0),
        new THREE.Vector3(-19.35, 0.09, -12.5),
        new THREE.Vector3(-18.6, 0.09, -17.4),
        new THREE.Vector3(-15.0, 0.09, -18.7),
        new THREE.Vector3(-9.5, 0.09, -18.85),
      ]);
      const pA = new THREE.Vector3();
      const tan = new THREE.Vector3();
      for (let i = 0; i < 34; i++) {
        const u = i / 33;
        gardenCurve.getPointAt(u, pA);
        gardenCurve.getTangentAt(u, tan);
        dummy.position.copy(pA);
        dummy.rotation.set(0, Math.atan2(tan.x, tan.z) + Math.PI / 2, 0);
        dummy.scale.set(0.96, 1.05, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }

      for (let i = 0; i < 28; i++) {
        dummy.position.set(-36.4, 0.09, -34.0 + i * 3.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(2.9, 1.0, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? amber : dark);
        idx++;
      }
      for (let i = 0; i < 18; i++) {
        dummy.position.set(-26.0 + i * 3.0, 0.09, -34.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(2.9, 1.0, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? amber : dark);
        idx++;
      }
      curbBlockRef.current.instanceMatrix.needsUpdate = true;
      if (curbBlockRef.current.instanceColor) curbBlockRef.current.instanceColor.needsUpdate = true;
    }

    // 4. Sidewalk & Elevated Drop-Off safety bollards
    if (bollardRef.current) {
      let idx = 0;
      const sidewalkXs = [
        -26, -23.5, -21, -18.5, -16, -13.5, -11, -8.5, -6, -3.5, -1, 1.5, 4.0, 6.5, 9.0, 11.5, 13.8,
        30.5,
      ];
      for (const bx of sidewalkXs) {
        dummy.position.set(bx, 0.45, 58.65);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bollardRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      const dropXs = [-9.8, -8.0, -6.2, -5.2, 5.2, 6.2, 7.6, 9.0, 10.4, 11.8, -11.6, 13.2];
      for (const dx of dropXs) {
        dummy.position.set(dx, DROP_OFF_Y + 0.43, 21.8);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bollardRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      bollardRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Dashed lane markings
    if (roadDashRef.current) {
      let idx = 0;
      const xStart = -108;
      const step = 9.0;
      const zLanes = [61.4, 63.8, 77.2, 80.3, 87.6, 90.7];
      for (const lz of zLanes) {
        for (let k = 0; k < 24; k++) {
          dummy.position.set(xStart + k * step, 0.01, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(3.8, 0.008, 0.16);
          dummy.updateMatrix();
          roadDashRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      for (let k = 0; k < 12; k++) {
        dummy.position.set(-32.2, 0.01, -40 + k * 8.2);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.14, 0.008, 3.4);
        dummy.updateMatrix();
        roadDashRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      roadDashRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. TransJakarta busway separator curb
    if (buswayCurbRef.current) {
      for (let i = 0; i < buswayCurbCount; i++) {
        dummy.position.set(-114 + i * 2.4, 0.09, 66.1);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(2.34, 0.18, 0.28);
        dummy.updateMatrix();
        buswayCurbRef.current.setMatrixAt(i, dummy.matrix);
        buswayCurbRef.current.setColorAt(i, i % 2 === 0 ? amber : dark);
      }
      buswayCurbRef.current.instanceMatrix.needsUpdate = true;
      if (buswayCurbRef.current.instanceColor) buswayCurbRef.current.instanceColor.needsUpdate = true;
    }

    // 7. Dual-Arm Highway LED Streetlights
    if (streetLampRef.current && streetLampArmRef.current && streetLampHeadRef.current) {
      let poleIdx = 0;
      let armIdx = 0;
      const writeLamp = (lx: number, lz: number) => {
        dummy.position.set(lx, 4.4, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        streetLampRef.current!.setMatrixAt(poleIdx++, dummy.matrix);

        for (const zDir of [-1, 1]) {
          dummy.position.set(lx, 8.65, lz + zDir * 0.95);
          dummy.rotation.set(zDir * -0.22, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          streetLampArmRef.current!.setMatrixAt(armIdx, dummy.matrix);

          dummy.position.set(lx, 8.84, lz + zDir * 1.9);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          streetLampHeadRef.current!.setMatrixAt(armIdx, dummy.matrix);
          armIdx++;
        }
      };

      for (let k = 0; k < 8; k++) {
        const lx = -84 + k * 24;
        writeLamp(lx, 73.5);
        writeLamp(lx + 12, 84.0);
      }
      streetLampRef.current.instanceMatrix.needsUpdate = true;
      streetLampArmRef.current.instanceMatrix.needsUpdate = true;
      streetLampHeadRef.current.instanceMatrix.needsUpdate = true;
    }

    // 8. JPO Vertical Steel Truss Posts
    if (jpoPostRef.current) {
      let idx = 0;
      for (let i = 0; i < 18; i++) {
        const pz = 58.2 + (i / 17) * 37.6;
        for (const xOff of [-1.45, 1.45]) {
          dummy.position.set(JPO_X + xOff, JPO_DECK_Y + 1.45, pz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          jpoPostRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      jpoPostRef.current.instanceMatrix.needsUpdate = true;
    }

    // 9. Orange safety cones
    if (coneBodyRef.current && coneBandRef.current) {
      const coneCoords: Array<[number, number, number]> = [
        [-6.8, DROP_OFF_Y, 22.4],
        [6.8, DROP_OFF_Y, 22.4],
        [22.2, 0, 28.4],
        [22.2, 0, 38.2],
        [20.2, 0, 48.2],
        [-11.8, 0, -21.0],
        [-2.2, 0, -21.0],
        [6.5, 0, -21.0],
        [20.2, 0, 8.6],
        [20.2, 0, 6.4],
      ];
      coneCoords.forEach(([cx, baseY, cz], i) => {
        dummy.position.set(cx, baseY + 0.34, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        coneBodyRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, baseY + 0.42, cz);
        dummy.updateMatrix();
        coneBandRef.current!.setMatrixAt(i, dummy.matrix);
      });
      coneBodyRef.current.instanceMatrix.needsUpdate = true;
      coneBandRef.current.instanceMatrix.needsUpdate = true;
    }

    // 10. Semi-Basement Retaining Wall Vents (10)
    if (ventFrameRef.current && ventLouverRef.current) {
      RETAINING_VENT_XS.forEach((vx, i) => {
        dummy.position.set(vx, 0.72, 27.54);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ventFrameRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(vx, 0.72, 27.57);
        dummy.updateMatrix();
        ventLouverRef.current!.setMatrixAt(i, dummy.matrix);
      });
      ventFrameRef.current.instanceMatrix.needsUpdate = true;
      ventLouverRef.current.instanceMatrix.needsUpdate = true;
    }

    // 11. 12 Ornamental Potted Plants along West Inner Garden & Rear Building Wall
    if (wallPotRef.current && wallBushRef.current) {
      WALL_POT_COORDS.forEach(([px, pz], i) => {
        dummy.position.set(px, 0.24, pz);
        dummy.rotation.set(0, i * 0.6, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        wallPotRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(px, 0.64, pz);
        dummy.scale.set(1.0 + (i % 3) * 0.14, 1.15, 1.0);
        dummy.updateMatrix();
        wallBushRef.current!.setMatrixAt(i, dummy.matrix);
      });
      wallPotRef.current.instanceMatrix.needsUpdate = true;
      wallBushRef.current.instanceMatrix.needsUpdate = true;
    }

    // 12. Pedestrian Zebra Crossings (7 on Drop-Off Podium between Stairs #1 & #2 + 5 on Lower Parking Aisle)
    if (zebraRef.current) {
      let idx = 0;
      for (let i = 0; i < 7; i++) {
        dummy.position.set(-3.4 + i * 0.65, DROP_OFF_Y + 0.029, 24.1);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.32, 0.008, 3.6);
        dummy.updateMatrix();
        zebraRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let i = 0; i < 5; i++) {
        dummy.position.set(-5.3 + i * 0.65, 0.032, 39.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.32, 0.008, 2.8);
        dummy.updateMatrix();
        zebraRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      zebraRef.current.instanceMatrix.needsUpdate = true;
    }

    // 13. 4 Sets of 3-Bin Waste Sorting Stations (Organic Green, Inorganic Yellow, B3/Residue Red)
    if (trashBinBodyRef.current && trashBinLidRef.current) {
      const binStations: Array<[number, number, number, number]> = [
        [7.4, DROP_OFF_Y, 19.6, 0],
        [-24.0, 0, 5.4, Math.PI / 2],
        [18.2, 0, 5.2, Math.PI / 2],
        [-15.6, 0, -17.9, 0],
      ];
      const binColors = [
        new THREE.Color("#16a34a"),
        new THREE.Color("#eab308"),
        new THREE.Color("#dc2626"),
      ];
      const lidColors = [
        new THREE.Color("#15803d"),
        new THREE.Color("#ca8a04"),
        new THREE.Color("#b91c1c"),
      ];
      let idx = 0;
      for (const [sx, baseY, sz, rotY] of binStations) {
        const sinY = Math.sin(rotY);
        const cosY = Math.cos(rotY);
        for (let b = 0; b < 3; b++) {
          const lx = (b - 1) * 0.42;
          const wx = sx + lx * cosY;
          const wz = sz - lx * sinY;
          dummy.position.set(wx, baseY + 0.36, wz);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          trashBinBodyRef.current.setMatrixAt(idx, dummy.matrix);
          trashBinBodyRef.current.setColorAt(idx, binColors[b]);

          dummy.position.set(wx, baseY + 0.74, wz);
          dummy.updateMatrix();
          trashBinLidRef.current.setMatrixAt(idx, dummy.matrix);
          trashBinLidRef.current.setColorAt(idx, lidColors[b]);
          idx++;
        }
      }
      trashBinBodyRef.current.instanceMatrix.needsUpdate = true;
      if (trashBinBodyRef.current.instanceColor) trashBinBodyRef.current.instanceColor.needsUpdate = true;
      trashBinLidRef.current.instanceMatrix.needsUpdate = true;
      if (trashBinLidRef.current.instanceColor) trashBinLidRef.current.instanceColor.needsUpdate = true;
    }
  }, [buswayCurbCount]);

  const groundTint = isDaylight ? "#475569" : "#18212f";
  const pavingColor = isDaylight ? "#cbd5e1" : "#64748b";
  const asphaltColor = isDaylight ? "#64748b" : "#334155";
  const sidewalkColor = isDaylight ? "#e2e8f0" : "#64748b";
  const concreteColor = isDaylight ? "#cbd5e1" : "#64748b";
  const retainingWallColor = isDaylight ? "#d5dbe2" : "#64748b";
  const perimeterWallColor = isDaylight ? "#e2e6ea" : "#64748b";
  const acpBridgeColor = isDaylight ? "#c4cbd4" : "#64748b";
  const grassGreen = isDaylight ? "#3d7a3e" : "#1b3a1f";

  return (
    <group>
      {/* ==================== 1. URBAN BASE TERRAIN (CARVED AROUND TOWER LG BASEMENT PIT & CANAL) ==================== */}
      <mesh position={[54.9, -0.13, 81.25]} receiveShadow>
        <boxGeometry args={[190.2, 0.06, 127.5]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[54.9, -0.13, -56.25]} receiveShadow>
        <boxGeometry args={[190.2, 0.06, 77.5]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-28.85, -0.13, 0]} receiveShadow>
        <boxGeometry args={[22.7, 0.06, 35.0]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[83.75, -0.13, 0]} receiveShadow>
        <boxGeometry args={[132.5, 0.06, 35.0]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-98.4, -0.13, 25]} receiveShadow>
        <boxGeometry args={[103.2, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-43.5, -0.13, -78]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 40]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-43.5, -0.13, 100]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 90]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>

      {/* ==================== 2. LOWER CAMPUS PAVING, WEST CORRIDOR (TAMU/EV/SMOKING/1 CANOPY), OPEN 5-ROW MOTOR & EAST CAR LOT ==================== */}
      {/* Front Lower Parking Plaza — FULL ALIGNED TO STRAIGHT EAST WALL X = +29.5 (NO PROTRUSION!) */}
      <mesh position={[0.85, -0.01, (27.5 + 56.0) / 2]} receiveShadow>
        <boxGeometry args={[57.3, 0.06, 56.0 - 27.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.84} />
      </mesh>
      {/* Slim 0.9m Planter Curb Strip hugging Straight East Wall (X: +28.45..+29.35, Z: +27.5..+54.8) */}
      <mesh position={[28.9, 0.16, 41.15]} receiveShadow>
        <boxGeometry args={[0.9, 0.32, 27.3]} />
        <meshStandardMaterial color={grassGreen} roughness={0.92} />
      </mesh>
      {/* West Internal Conblock Corridor (X: -27.8..-17.5, Z: -20.5..+27.5, flat Y=0) */}
      <mesh position={[-22.65, -0.01, 3.5]} receiveShadow>
        <boxGeometry args={[10.3, 0.06, 48.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.84} />
      </mesh>
      {/* Rear Open-Air Full Motorcycle Yard Paving (X: -27.8..+29.5, Z: -34.0..-17.5) */}
      <mesh position={[0.85, -0.01, -25.75]} receiveShadow>
        <boxGeometry args={[57.3, 0.06, 16.5]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>
      {/* Rear Asphalt Motorcycle Drive Lane transitioning into Open 5-Row Yard (Z: -21.2..-17.8) */}
      <mesh position={[-4.2, 0.016, -19.5]} receiveShadow>
        <boxGeometry args={[37.0, 0.024, 3.4]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.84} />
      </mesh>
      {/* Long Black Steel Linear Trench Drain Grate separating Drive Lane from 5 Open Motor Rows (Z = -21.35) */}
      <mesh position={[-4.2, 0.022, -21.35]}>
        <boxGeometry args={[36.5, 0.016, 0.42]} />
        <meshStandardMaterial color="#1f2937" metalness={0.55} roughness={0.52} />
      </mesh>

      {/* Rear Wall Hand-Wash Basin & 4-Globe Corner Lamp Post */}
      <group position={[-13.8, 0, -17.7]}>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.09, 0.12, 0.72, 10]} />
          <meshStandardMaterial color="#475569" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.24, 0.14, 0.14, 14]} />
          <meshStandardMaterial color="#64748b" roughness={0.45} />
        </mesh>
      </group>
      <group position={[11.2, 0, -19.2]}>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.05, 0.08, 4.4, 10]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
        </mesh>
        {[
          [-0.32, 4.35, 0], [0.32, 4.35, 0], [0, 4.35, -0.32], [0, 4.35, 0.32],
        ].map(([gx, gy, gz], gi) => (
          <mesh key={`rlg-${gi}`} position={[gx, gy, gz]}>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fef08a"
              emissiveIntensity={isDaylight ? 0.2 : 1.45}
            />
          </mesh>
        ))}
      </group>
      {motorParkSignTex && (
        <group position={[-7.6, 0, -21.5]}>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.24, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.28, 0]}>
            <boxGeometry args={[1.65, 0.44, 0.04]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.28, -0.024]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.6, 0.4]} />
            <meshBasicMaterial map={motorParkSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        </group>
      )}

      {/* ==================== 2B. WEST INNER GARDEN + TAMU -> EV CHARGER -> SMOKING AREA -> 1 KANOPI MOTOR (SELURUSAN!) ==================== */}
      <mesh position={[-18.5, 0.07, -4.75]} receiveShadow>
        <boxGeometry args={[2.0, 0.14, 25.5]} />
        <meshStandardMaterial color={grassGreen} roughness={0.92} />
      </mesh>
      <mesh position={[-25.8, 0.07, 13.0]} receiveShadow>
        <boxGeometry args={[3.5, 0.14, 8.4]} />
        <meshStandardMaterial color={grassGreen} roughness={0.92} />
      </mesh>
      {[3.8, -8.5].map((lz, li) => (
        <group key={`wgl-${li}`} position={[-18.7, 0.14, lz]}>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.04, 0.055, 1.24, 10]} />
            <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <sphereGeometry args={[0.17, 12, 10]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fef08a"
              emissiveIntensity={isDaylight ? 0.2 : 1.35}
            />
          </mesh>
        </group>
      ))}

      {/* 1. RUANG MEROKOK SAMPING — TEPAT DI KOTAK MERAH (X = -25.8, Z = +5.2..+10.0, persis di bawah turunan Ramp 3) */}
      <group position={[-25.8, 0, 7.6]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.16, 4.8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.68, 0]} castShadow>
          <boxGeometry args={[3.5, 0.12, 4.8]} />
          <meshStandardMaterial color="#2c2420" metalness={0.38} roughness={0.5} />
        </mesh>
        {[
          [-1.55, -2.2], [1.55, -2.2], [-1.55, 2.2], [1.55, 2.2],
        ].map(([px, pz], pi) => (
          <mesh key={`smcol-${pi}`} position={[px, 1.38, pz]}>
            <boxGeometry args={[0.11, 2.56, 0.11]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
          </mesh>
        ))}
        {/* Wood-Slat Privacy Backscreen + Standing Bar Ledge + Warm Canopy LED Strip */}
        <mesh position={[-1.62, 1.38, 0]}>
          <boxGeometry args={[0.08, 2.4, 4.5]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87948" roughness={0.58} />
        </mesh>
        <mesh position={[1.38, 1.05, 0]} castShadow>
          <boxGeometry args={[0.38, 0.06, 2.8]} />
          <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.48} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <boxGeometry args={[0.16, 0.03, 4.0]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#fde68a"
            emissiveIntensity={isDaylight ? 0.2 : 1.35}
          />
        </mesh>
        {[-1.15, 1.15].map((bz, bi) => (
          <group key={`smbench-${bi}`} position={[-0.95, 0.16, bz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[1.75, 0.07, 0.46]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.78, -0.2]}>
              <boxGeometry args={[1.75, 0.34, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
            </mesh>
            {[-0.72, 0.72].map((lx, li) => (
              <mesh key={`sbl-${li}`} position={[lx, 0.22, 0]}>
                <boxGeometry args={[0.07, 0.44, 0.42]} />
                <meshStandardMaterial color="#1e293b" roughness={0.48} />
              </mesh>
            ))}
          </group>
        ))}
        {[-1.75, 1.75].map((az, ai) => (
          <mesh key={`ash-${ai}`} position={[1.15, 0.56, az]}>
            <cylinderGeometry args={[0.13, 0.15, 0.8, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
        {smokingSignTex && (
          <mesh position={[1.76, 2.56, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.55, 0.44]} />
            <meshBasicMaterial map={smokingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* 2. EV CHARGER / SPKLU — DIGESER SEBELAH RUANG MEROKOK (X = -25.8, Z = +0.2..+4.8) */}
      <group position={[-25.8, 0, 2.5]}>
        {[1.1, -1.1].map((dz, di) => (
          <mesh key={`evpad-${di}`} position={[0, 0.025, dz]} receiveShadow>
            <boxGeometry args={[3.5, 0.012, 2.1]} />
            <meshStandardMaterial color="#059669" roughness={0.78} />
          </mesh>
        ))}
        <group position={[-1.5, 0, 0]}>
          <mesh position={[0, 0.92, 0]} castShadow>
            <boxGeometry args={[0.48, 1.84, 0.96]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.32} />
          </mesh>
          <mesh position={[0.25, 1.24, 0]}>
            <boxGeometry args={[0.03, 0.42, 0.56]} />
            <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.25, 1.66, 0]}>
            <boxGeometry args={[0.03, 0.14, 0.86]} />
            <meshStandardMaterial color="#10b981" emissive="#34d399" emissiveIntensity={1.25} />
          </mesh>
          {evChargerSignTex && (
            <mesh position={[0.05, 2.24, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.85, 0.46]} />
              <meshBasicMaterial map={evChargerSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
        {/* Plugged-in EV Fast-Charging Cable into White EV SUV at Z = +3.6 (local +1.1) */}
        <mesh geometry={evCableGeo} dispose={null}>
          <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.25} />
        </mesh>
      </group>

      {/* 3. PARKIRAN KHUSUS TAMU — DIGESER SETELAH EV CHARGER (Sign at Z = -1.2, 4 bays at Z = -2.1..-9.9) */}
      <group position={[-27.55, 0, -1.2]}>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.3, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
        </mesh>
        {guestParkingSignTex && (
          <mesh position={[0.05, 1.98, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.9, 0.48]} />
            <meshBasicMaterial map={guestParkingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* 4. 1 KANOPI MOTOR SAMPING — DIGESER KE KIRI & SELURUSAN DENGAN RUANG MEROKOK (X = -25.8, Z = -14.2..-23.2) */}
      <group position={[-25.8, 0, -18.7]}>
        <mesh geometry={sideMotorCanopyGeo} position={[0, 2.55, 0]} castShadow>
          <meshStandardMaterial color="#2c2420" roughness={0.6} metalness={0.28} />
        </mesh>
        {[-4.2, 0, 4.2].map((pz, pi) =>
          [-1.55, 1.55].map((px, xi) => (
            <mesh key={`smpost-${pi}-${xi}`} position={[px, 1.3, pz]} castShadow>
              <cylinderGeometry args={[0.065, 0.075, 2.6, 8]} />
              <meshStandardMaterial color="#27272a" metalness={0.55} roughness={0.38} />
            </mesh>
          )),
        )}
        <mesh position={[1.62, 2.52, -4.35]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#fef08a"
            emissiveIntensity={isDaylight ? 0.25 : 1.45}
          />
        </mesh>
      </group>

      {/* ==================== 2C. EAST CAR PARKING CORRIDOR (INSIDE STRAIGHT WALL X +17.5..+29.5, UNDER SKYLIGHT!) ==================== */}
      <mesh position={[23.5, -0.01, 5.0]} receiveShadow>
        <boxGeometry args={[12.0, 0.06, 45.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>
      {/* East Center Asphalt Drive Lane running Straight North from Bottom of Ramp 4 (Z=+13.0) to HiAce Bays */}
      <mesh position={[23.35, 0.016, -0.5]} receiveShadow>
        <boxGeometry args={[3.7, 0.024, 28.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* EMPTY SPACE (NO PARKING) + 1 DOORWAY ACCESS TO MASJID LG & LOADING DIRECTLY ON TOWER WALL (X = +17.52, Z = +7.5) */}
      <group position={[17.52, 0, 7.5]}>
        {noParkingTex && (
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[2.2, 0.032, 0]}>
            <planeGeometry args={[2.8, 3.8]} />
            <meshStandardMaterial map={noParkingTex} roughness={0.78} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        )}
        <mesh position={[0.55, 2.56, 0]} castShadow>
          <boxGeometry args={[1.2, 0.16, 2.8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.34} />
        </mesh>
        <mesh position={[0.04, 1.18, 0]} castShadow>
          <boxGeometry args={[0.14, 2.36, 2.25]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.36} />
        </mesh>
        {[-0.48, 0.48].map((dz, di) => (
          <mesh key={`mld-${di}`} position={[0.12, 1.35, dz]}>
            <boxGeometry args={[0.04, 1.45, 0.72]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#fef3c7"
              emissiveIntensity={isDaylight ? 0.15 : 0.65}
              transparent
              opacity={0.72}
            />
          </mesh>
        ))}
        {/* Heavy Black-Yellow Rubber Loading Dock Bumpers flanking Masjid/Loading Door */}
        {[-1.32, 1.32].map((bz, bi) => (
          <mesh key={`lbump-${bi}`} position={[0.1, 0.72, bz]}>
            <boxGeometry args={[0.14, 0.56, 0.2]} />
            <meshStandardMaterial color="#18181b" roughness={0.78} />
          </mesh>
        ))}
        {masjidLoadingSignTex && (
          <mesh position={[1.18, 2.58, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.55, 0.56]} />
            <meshBasicMaterial map={masjidLoadingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* East Car Parking & Masjid Descent Entrance Signpost */}
      <group position={[23.2, 0, 27.9]}>
        <mesh position={[0, 1.25, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 2.5, 10]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
        </mesh>
        {vipParkingSignTex && (
          <mesh position={[0, 2.15, 0.05]}>
            <planeGeometry args={[2.1, 0.54]} />
            <meshBasicMaterial map={vipParkingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* Main Entry/Exit Gate Driveway Corridor — FLUSH RIGHT ALIGNED TO RAMP 1 & EAST CAR LOT (X: +15.2..+28.3) */}
      <mesh position={[21.75, 0.016, 46.8]} receiveShadow>
        <boxGeometry args={[13.1, 0.024, 18.4]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* East Side Connector Lane from Main Driveway up to Ramp 1 Base (X: +21.8..+28.3, Z: 37.6..42.0) */}
      <mesh position={[25.05, 0.016, 39.8]} receiveShadow>
        <boxGeometry args={[6.5, 0.024, 4.4]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Gate Sidewalk Apron Crossing (X: +14.8..+28.0, Z: 56..59) */}
      <mesh position={[21.4, 0.012, 57.5]} receiveShadow>
        <boxGeometry args={[13.2, 0.026, 3.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Compact Front Parking Payment Booth beside West Edge of Main Driveway (X = +14.2, Z = 49.0) */}
      <group position={[14.2, 0, 49.0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.35, 2.1, 1.55]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.48} />
        </mesh>
        <mesh position={[0, 2.18, 0]} castShadow>
          <boxGeometry args={[1.65, 0.16, 1.85]} />
          <meshStandardMaterial color="#146c43" roughness={0.4} />
        </mesh>
        <mesh position={[0.69, 1.35, 0]}>
          <boxGeometry args={[0.04, 0.82, 1.05]} />
          <meshStandardMaterial color="#93c5fd" metalness={0.6} roughness={0.14} transparent opacity={0.72} />
        </mesh>
      </group>
      {/* 2 Tall Front Parking Floodlight Masts placed cleanly on row centerlines (not blocking aisle!) */}
      {[
        [-8.5, 34.0],
        [5.5, 45.1],
      ].map(([fx, fz], fi) => (
        <group key={`pflood-${fi}`} position={[fx, 0, fz]}>
          <mesh position={[0, 3.6, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 7.2, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 7.2, 0]}>
            <boxGeometry args={[1.25, 0.1, 0.12]} />
            <meshStandardMaterial color="#334155" roughness={0.4} />
          </mesh>
          {[-0.45, 0.45].map((hx, hi) => (
            <mesh key={`pfh-${hi}`} position={[hx, 7.12, 0]}>
              <boxGeometry args={[0.32, 0.12, 0.28]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fef08a"
                emissiveIntensity={isDaylight ? 0.15 : 1.55}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* ==================== 3. ELEVATED DROP-OFF PODIUM (+1.80m), STAIRS #1 & #2, WHEELCHAIR RAMP & ALL 4 RAMPS ==================== */}
      <mesh position={[-1.8, DROP_OFF_Y / 2, (plinthZ + 27.5) / 2]} castShadow receiveShadow>
        <boxGeometry args={[48.8, DROP_OFF_Y, 27.5 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
      </mesh>
      {/* East Upper Connector Deck linking Top of Ramp 1 straight to Top of Ramp 4 (X: +22.6..+29.3, Z: +22.5..+27.5) */}
      <mesh position={[25.95, DROP_OFF_Y / 2, 25.0]} castShadow receiveShadow>
        <boxGeometry args={[6.7, DROP_OFF_Y, 5.0]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
      </mesh>
      <mesh position={[25.95, DROP_OFF_Y + 0.28, 27.36]} castShadow>
        <boxGeometry args={[6.7, 0.56, 0.28]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
      </mesh>

      <mesh position={[0, DROP_OFF_Y + (GROUND_Y - DROP_OFF_Y) / 2, 18.7]} castShadow receiveShadow>
        <boxGeometry args={[31.0, GROUND_Y - DROP_OFF_Y, 2.6]} />
        <meshStandardMaterial color={isDaylight ? "#dce2e8" : "#64748b"} roughness={0.38} />
      </mesh>

      <mesh geometry={dropOffLoopGeo} position={[0, DROP_OFF_Y + 0.013, 0]} receiveShadow>
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Asphalt Connector Pad on East Upper Deck directing cars from Ramp 1 straight into Ramp 4 */}
      <mesh position={[25.0, DROP_OFF_Y + 0.015, 24.8]} receiveShadow>
        <boxGeometry args={[8.4, 0.02, 4.4]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* Front Retaining Wall Top Coping & Planter Bed — SPLIT AROUND STAIRS #1 & RAMP 2 */}
      <mesh position={[-14.55, DROP_OFF_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[16.1, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[-14.55, DROP_OFF_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[15.8, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      <mesh position={[-14.55, DROP_OFF_Y + 0.29, 27.08]}>
        <boxGeometry args={[15.4, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>

      <mesh position={[10.55, DROP_OFF_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[24.1, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[10.55, DROP_OFF_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[23.8, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      <mesh position={[10.55, DROP_OFF_Y + 0.29, 27.08]}>
        <boxGeometry args={[23.3, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>
      <mesh position={[11.6, 0.031, 29.7]}>
        <boxGeometry args={[9.4, 0.008, 0.14]} />
        <meshStandardMaterial color="#eab308" roughness={0.62} />
      </mesh>

      {/* FRONT PEDESTRIAN STAIRS #1: Lower Parking (0.00m) -> Drop-Off Deck (+1.80m) */}
      <group position={[-4.0, 0, 27.5]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => {
          const h = ((step + 1) / 8) * DROP_OFF_Y;
          const depth = 2.3 - step * 0.28;
          return (
            <mesh key={`st1-${step}`} position={[0, h - 0.11, depth / 2]} castShadow receiveShadow>
              <boxGeometry args={[4.8, 0.22, depth]} />
              <meshStandardMaterial color={isDaylight ? "#d6dce3" : "#64748b"} roughness={0.62} />
            </mesh>
          );
        })}
        {[-2.36, 0, 2.36].map((rx, ri) => (
          <group key={`st1r-${ri}`} position={[rx, 0, 0]}>
            <mesh position={[0, DROP_OFF_Y * 0.5 + 0.88, 1.15]} rotation={[0.66, 0, 0]}>
              <boxGeometry args={[0.05, 0.05, 2.95]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
            </mesh>
            <mesh position={[0, DROP_OFF_Y + 0.44, 0.08]}>
              <cylinderGeometry args={[0.025, 0.025, 0.92, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0.46, 2.24]}>
              <cylinderGeometry args={[0.025, 0.025, 0.92, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
            </mesh>
          </group>
        ))}
      </group>

      {/* FRONT PEDESTRIAN STAIRS #2: Drop-Off (+1.80m) -> Main Ground Lobby (+2.40m) */}
      <group position={[0, DROP_OFF_Y, 20.0]}>
        {[0, 1, 2, 3].map((step) => {
          const stepH = (GROUND_Y - DROP_OFF_Y) / 4;
          const depth = 1.6 - step * 0.38;
          return (
            <mesh
              key={`st2-${step}`}
              position={[0, stepH * (step + 0.5), depth / 2]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[9.6, stepH, depth]} />
              <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#475569"} roughness={0.42} />
            </mesh>
          );
        })}
        {[-4.72, 4.72].map((rx, ri) => (
          <mesh key={`st2r-${ri}`} position={[rx, 0.88, 0.8]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 1.85]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* LEFT WHEELCHAIR ACCESSIBILITY RAMP (-X side from Front POV) */}
      <group position={[-10.5, DROP_OFF_Y, 20.95]}>
        <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[10.0, 0.16, 1.85]} />
          <meshStandardMaterial color={isDaylight ? "#d6dce3" : "#64748b"} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[9.9, 0.3, 1.75]} />
          <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
        </mesh>
        {[0.92, -0.92].map((rz, ri) => (
          <group key={`wcr-${ri}`} position={[0, 0, rz]}>
            {[0.58, 0.92].map((ry, yi) => (
              <mesh key={`wcbar-${yi}`} position={[0, 0.3 + ry, 0]} rotation={[0, 0, 0.06]}>
                <boxGeometry args={[10.0, 0.045, 0.045]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
              </mesh>
            ))}
            {[-4.8, -2.4, 0, 2.4, 4.8].map((px, pi) => {
              const localY = ((px + 5.0) / 10.0) * 0.6;
              return (
                <mesh key={`wcp-${pi}`} position={[px, localY + 0.48, 0]}>
                  <cylinderGeometry args={[0.024, 0.024, 0.96, 8]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.28} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* RAMP 1: Tanjakan Kecil Menuju Area Drop (Front-East collinear at X = 25.5, Z: 27.5..38.0) */}
      <group position={[25.5, 0, 27.5]}>
        <mesh geometry={ramp1Geo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={ramp1ParapetGeo} position={[-2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={ramp1ParapetGeo} position={[2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh
          geometry={arrowGeo}
          position={[0, DROP_OFF_Y * 0.5 + 0.04, RAMP_FRONT_EAST_LEN * 0.5]}
          rotation={[RAMP1_SLOPE, Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* RAMP 2: Turunan Arah Keluar BPJSTK (Front-West Descent, X: -26.0..-22.8, Z: 27.5 -> 37.0) */}
      <group position={[-24.4, 0, 27.5]}>
        <mesh geometry={ramp2Geo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={ramp2ParapetGeo} position={[-1.73, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={ramp2ParapetGeo} position={[1.73, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh
          geometry={arrowGeo}
          position={[0, DROP_OFF_Y * 0.5 + 0.04, RAMP_FRONT_WEST_LEN * 0.5]}
          rotation={[RAMP2_SLOPE, -Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* RAMP 3: Turunan Menuju Area Rokok Samping, EV Charger & Parkir Motor (Mid-West Descent, X: -23.7..-19.9, Z: 17.4 -> 8.4) */}
      <group position={[-21.8, 0, 17.4]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={ramp3Geo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={ramp3ParapetGeo} position={[-2.03, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={ramp3ParapetGeo} position={[2.03, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh
          geometry={arrowGeo}
          position={[0, DROP_OFF_Y * 0.5 + 0.04, RAMP_SIDE_WEST_LEN * 0.5]}
          rotation={[RAMP3_SLOPE, -Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* RAMP 4: Turunan Menuju Masjid & Parkiran Mobil Sisi Kanan (collinear at X = 25.5, Z: 13.0..22.5) */}
      <group position={[25.5, 0, 22.5]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={ramp4Geo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={ramp4ParapetGeo} position={[-2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={ramp4ParapetGeo} position={[2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh
          geometry={arrowGeo}
          position={[0, DROP_OFF_Y * 0.5 + 0.04, RAMP_SIDE_EAST_LEN * 0.5]}
          rotation={[RAMP4_SLOPE, -Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* Silver ACP Connecting Bridge spanning cleanly across East Corridor above Ramp 4 (image_995752.jpg) */}
      <group position={[23.35, 0, 16.6]}>
        <mesh position={[0, 5.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.7, 1.5, 3.6]} />
          <meshStandardMaterial color={acpBridgeColor} metalness={0.35} roughness={0.38} />
        </mesh>
        <mesh position={[0, 5.15, 1.82]}>
          <boxGeometry args={[11.7, 0.05, 0.04]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        {[-1.4, 1.4].map((cz, ci) => (
          <mesh key={`ebcol-${ci}`} position={[5.65, 2.2, cz]} castShadow>
            <boxGeometry args={[0.4, 4.4, 0.4]} />
            <meshStandardMaterial color={retainingWallColor} roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Directional Painted Arrows on Lower Driveway, Drop-Off Loop & East Car Corridor */}
      {[
        { pos: [17.6, 0.034, 47.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [23.2, 0.034, 47.0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [25.5, DROP_OFF_Y + 0.034, 24.8] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [23.35, 0.034, 4.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [3.0, DROP_OFF_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
        { pos: [-10.5, DROP_OFF_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
      ].map((ar, ai) => (
        <mesh key={`arr-${ai}`} geometry={arrowGeo} position={ar.pos} rotation={[0, ar.rotY, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* ==================== 4. MESS SUPIR, SATPAM & OB (REAR-EAST BEHIND 3 HIACE BAYS) ==================== */}
      <group position={[22.6, 0, -26.5]}>
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[12.8, 0.32, 11.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
        </mesh>
        <mesh position={[0, 3.25, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[12.0, 6.0, 9.6]} />
          <meshStandardMaterial color={isDaylight ? "#e7e5e0" : "#64748b"} roughness={0.74} />
        </mesh>
        <mesh position={[0, 3.1, -0.4]}>
          <boxGeometry args={[12.1, 0.24, 9.7]} />
          <meshStandardMaterial color="#15803d" roughness={0.5} />
        </mesh>
        <mesh position={[0, 6.95, -0.4]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[8.5, 1.9, 4]} />
          <meshStandardMaterial color={isDaylight ? "#8c4a2b" : "#4a2515"} roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.68, 4.95]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[11.2, 0.12, 1.65]} />
          <meshStandardMaterial color="#475569" roughness={0.62} />
        </mesh>
        <mesh position={[-4.5, 1.35, 4.42]}>
          <boxGeometry args={[1.15, 2.2, 0.08]} />
          <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.55} />
        </mesh>
        {[-1.6, 1.6, 4.6].map((wx, wi) =>
          [1.65, 4.55].map((wy, yi) => (
            <mesh key={`messw-${wi}-${yi}`} position={[wx, wy, 4.42]}>
              <boxGeometry args={[1.65, 1.15, 0.06]} />
              <meshStandardMaterial
                color="#334155"
                emissive={!isDaylight && (wi + yi) % 2 === 0 ? "#fde68a" : "#000000"}
                emissiveIntensity={!isDaylight ? 0.55 : 0}
                metalness={0.5}
                roughness={0.22}
              />
            </mesh>
          )),
        )}
        {messSignTex && (
          <mesh position={[0, 2.86, 5.8]}>
            <planeGeometry args={[2.5, 0.62]} />
            <meshBasicMaterial map={messSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 5. PERIMETER BOUNDARY WALLS & JL. KOMP. POLRI REAR LOOP ==================== */}
      {/* Rear Perimeter Wall (Z = -34.0, stops cleanly at straight East Wall X = +29.5) */}
      <mesh position={[-23.1, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[7.45, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[44.1, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* West Perimeter Wall facing Jl. Komp. Polri */}
      <mesh position={[-27.8, 1.1, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 71.0]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[-27.8, 1.1, 49.3]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 12.6]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* SINGLE STRAIGHT UNBROKEN EAST PERIMETER WALL (X = +29.5, Z = -34.0 .. +55.6 — MATCHING GREEN LINE!) */}
      <mesh position={[29.5, 1.1, 10.8]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 89.6]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>

      <mesh position={[2.0, -0.02, -38.6]} receiveShadow>
        <boxGeometry args={[80.0, 0.06, 8.8]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* ==================== 6. JL. GATOT SUBROTO SIDEWALK, JPO OVERPASS & MEDIAN HALTE TRANSJAKARTA ==================== */}
      <mesh position={[-18.6, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[66.8, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      <mesh position={[48.0, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[40.0, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      <mesh position={[-18.6, 0.085, 57.6]}>
        <boxGeometry args={[66.2, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>
      <mesh position={[48.0, 0.085, 57.6]}>
        <boxGeometry args={[39.4, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>

      <group position={[-17.5, 0.08, 57.9]}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[5.4, 0.08, 1.75]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        {[-2.3, 0, 2.3].map((px, pi) => (
          <mesh key={`hcol-${pi}`} position={[px, 1.38, -0.58]} castShadow>
            <boxGeometry args={[0.14, 2.68, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
          </mesh>
        ))}
        <mesh position={[0, 2.75, 0.08]} castShadow>
          <boxGeometry args={[5.6, 0.16, 2.05]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.75, 1.1]}>
          <boxGeometry args={[5.6, 0.14, 0.05]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh position={[-0.6, 0.48, -0.3]} castShadow>
          <boxGeometry args={[2.4, 0.08, 0.42]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b484" roughness={0.5} />
        </mesh>
      </group>

      {/* JPO Pedestrian Overpass at X = +33.0 */}
      <group position={[JPO_X, 0, 0]}>
        <mesh position={[0, JPO_DECK_Y, 77.0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.34, 39.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.42} roughness={0.44} />
        </mesh>
        <mesh position={[0, JPO_DECK_Y + 2.86, 77.0]} castShadow>
          <boxGeometry args={[3.5, 0.16, 39.6]} />
          <meshStandardMaterial color={isDaylight ? "#f1f5f9" : "#94a3b8"} roughness={0.38} />
        </mesh>
        {[-1.76, 1.76].map((fx, fi) => (
          <mesh key={`jpof-${fi}`} position={[fx, JPO_DECK_Y + 2.86, 77.0]}>
            <boxGeometry args={[0.05, 0.14, 39.6]} />
            <meshStandardMaterial color="#0284c7" roughness={0.35} />
          </mesh>
        ))}
        {[-1.45, 1.45].map((rx, ri) => (
          <group key={`jpor-${ri}`}>
            <mesh position={[rx, JPO_DECK_Y + 1.05, 77.0]}>
              <boxGeometry args={[0.07, 0.07, 38.8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[rx, JPO_DECK_Y + 2.72, 77.0]}>
              <boxGeometry args={[0.09, 0.12, 39.2]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}
        {[57.8, 73.5, 84.0, 96.2].map((pz, pi) => (
          <group key={`jpocol-${pi}`} position={[0, 0, pz]}>
            {[-1.35, 1.35].map((px, xi) => (
              <mesh key={`jpc-${xi}`} position={[px, JPO_DECK_Y / 2, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.24, JPO_DECK_Y, 12]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.36} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[6.8, JPO_DECK_Y * 0.5, 57.5]} rotation={[0, 0, -0.44]} castShadow>
          <boxGeometry args={[14.2, 0.28, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.52} />
        </mesh>
        <mesh position={[6.8, JPO_DECK_Y * 0.5, 96.2]} rotation={[0, 0, -0.44]} castShadow>
          <boxGeometry args={[14.2, 0.28, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.52} />
        </mesh>
        {/* JPO Glass Elevator Tower Shaft at North Sidewalk Access (matching Widya Chandra JPO lift) */}
        <group position={[-2.9, 0, 57.6]}>
          <mesh position={[0, 4.2, 0]} castShadow>
            <boxGeometry args={[2.2, 8.4, 2.2]} />
            <meshStandardMaterial
              color="#93c5fd"
              metalness={0.55}
              roughness={0.14}
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 8.5, 0]} castShadow>
            <boxGeometry args={[2.45, 0.35, 2.45]} />
            <meshStandardMaterial color="#0284c7" roughness={0.35} />
          </mesh>
          {[
            [-1.05, -1.05], [1.05, -1.05], [-1.05, 1.05], [1.05, 1.05],
          ].map(([cx, cz], ci) => (
            <mesh key={`jlc-${ci}`} position={[cx, 4.2, cz]}>
              <boxGeometry args={[0.14, 8.4, 0.14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.28} />
            </mesh>
          ))}
        </group>
        <mesh position={[-5.2, 3.55, 71.2]} rotation={[0, 0, 0.44]} castShadow>
          <boxGeometry args={[11.6, 0.26, 2.1]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </mesh>
      </group>

      {/* Long White-Roofed Median TransJakarta Halte BPJAMSOSTEK */}
      <group position={[11.0, 0, 71.2]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[38.0, 1.04, 2.7]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.62} />
        </mesh>
        <mesh position={[0, 3.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[39.2, 0.22, 3.2]} />
          <meshStandardMaterial color={isDaylight ? "#f8fafc" : "#cbd5e1"} roughness={0.34} />
        </mesh>
        <mesh position={[0, 3.88, -1.62]}>
          <boxGeometry args={[39.2, 0.18, 0.06]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        {[-17, -10.2, -3.4, 3.4, 10.2, 17].map((hx, hi) => (
          <mesh key={`mhcol-${hi}`} position={[hx, 2.45, 1.12]} castShadow>
            <boxGeometry args={[0.16, 2.85, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 2.25, 1.24]}>
          <boxGeometry args={[37.2, 2.35, 0.05]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.36}
            roughness={0.12}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 3.74, 0]}>
          <boxGeometry args={[34.0, 0.04, 0.45]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fef3c7"
            emissiveIntensity={isDaylight ? 0.18 : 1.05}
          />
        </mesh>
        {halteSignTex && (
          <mesh position={[-4.0, 3.35, -1.52]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[5.4, 0.72]} />
            <meshBasicMaterial map={halteSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 7. JL. GATOT SUBROTO & JL. TOL DALAM KOTA ==================== */}
      {/* Iconic Roadside Videotron LED Widya Chandra on Jl. Gatot Subroto */}
      <group position={[-30.5, 0, 58.9]} rotation={[0, 0.24, 0]}>
        <mesh position={[0, 3.6, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.34, 7.2, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 8.4, 0]} castShadow>
          <boxGeometry args={[8.4, 4.2, 0.48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.38} />
        </mesh>
        {videotronTex && (
          <mesh position={[0, 8.4, 0.26]}>
            <planeGeometry args={[8.0, 3.85]} />
            <meshStandardMaterial
              map={videotronTex}
              emissiveMap={videotronTex}
              emissive="#ffffff"
              emissiveIntensity={isDaylight ? 0.52 : 1.15}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
        )}
      </group>
      <mesh position={[0, -0.04, 66.0]} receiveShadow>
        <boxGeometry args={[240, 0.08, 14.0]} />
        <meshStandardMaterial map={roadTex || undefined} color={asphaltColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.01, 59.25]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.01, 72.75]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>

      <mesh position={[0, 0.44, 73.5]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.62]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.14, 73.5]}>
        <boxGeometry args={[240, 0.28, 0.94]} />
        <meshStandardMaterial color={concreteColor} roughness={0.82} />
      </mesh>

      <mesh position={[0, -0.04, 84.0]} receiveShadow>
        <boxGeometry args={[240, 0.08, 20.0]} />
        <meshStandardMaterial map={roadTex || undefined} color={asphaltColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.44, 84.0]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.66]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.01, 83.0]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.01, 85.0]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.44, 94.5]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.62]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.02, 96.8]} receiveShadow>
        <boxGeometry args={[240, 0.04, 4.0]} />
        <meshStandardMaterial color={isDaylight ? "#4d5d4e" : "#1e2923"} roughness={0.92} />
      </mesh>

      <group position={[-12, 0, 84.0]}>
        {[-10.4, 10.4].map((gz, gi) => (
          <mesh key={`gcol-${gi}`} position={[0, 3.3, gz]} castShadow>
            <cylinderGeometry args={[0.2, 0.24, 6.6, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 6.4, 0]} castShadow>
          <boxGeometry args={[0.35, 0.45, 21.4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.35} />
        </mesh>
        {tollGantryTex && (
          <mesh position={[-0.24, 6.3, -4.5]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[7.8, 1.6]} />
            <meshBasicMaterial map={tollGantryTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 8. WEST SIDE CORRIDOR: JL. KOMP. POLRI -> VENDOR STALL STRIP -> CANAL BEHIND ==================== */}
      <mesh position={[-32.25, -0.03, 8.0]} receiveShadow>
        <boxGeometry args={[8.5, 0.06, 102.0]} />
        <meshStandardMaterial map={polriPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      <mesh position={[-38.35, 0.02, 5.0]} receiveShadow>
        <boxGeometry args={[3.7, 0.08, 92.0]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#475569"} roughness={0.88} />
      </mesh>

      <mesh position={[-43.5, -0.92, -1.0]} receiveShadow>
        <boxGeometry args={[6.6, 0.08, 114]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </mesh>
      <mesh position={[-40.4, -0.35, -1.0]} receiveShadow>
        <boxGeometry args={[0.45, 1.1, 114]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <mesh position={[-46.6, -0.35, -1.0]} receiveShadow>
        <boxGeometry args={[0.45, 1.1, 114]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-43.5, -0.45, -1.0]}>
        <planeGeometry args={[5.8, 112]} />
        <meshStandardMaterial
          color={isDaylight ? "#1f4244" : "#0a1c20"}
          roughness={0.14}
          metalness={0.45}
        />
      </mesh>

      <group position={[-43.5, 0, 56.6]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.14, 4.8]} />
          <meshStandardMaterial color={concreteColor} roughness={0.78} />
        </mesh>
        {[-2.25, 2.25].map((rz, ri) => (
          <mesh key={`cbr-${ri}`} position={[0, 0.48, rz]} castShadow>
            <boxGeometry args={[8.4, 0.78, 0.22]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* ==================== 9. REAL-WORLD JAKARTA CBD NEIGHBOR SKYLINE (KARET SEMANGGI & KUNINGAN BARAT) ==================== */}
      {/* 9A. THE TOWER BY ALAM SUTERA (West-NW Landmark: Iconic 50-Floor Tapering Glass Tower) */}
      <group position={[-66, 0, -14]}>
        <mesh position={[0, 6.5, 0]} receiveShadow>
          <boxGeometry args={[20.5, 13.0, 25.5]} />
          <meshStandardMaterial color={isDaylight ? "#475569" : "#0f172a"} roughness={0.48} />
        </mesh>
        <mesh geometry={theTowerTaperGeo} position={[0, 12.5, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={theTowerTex || undefined}
            color={isDaylight ? "#dbeafe" : "#94a3b8"}
            metalness={0.8}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[0, 160.2, 0]}>
          <boxGeometry args={[13.2, 3.6, 16.4]} />
          <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#1e293b"} metalness={0.72} roughness={0.24} />
        </mesh>
        <mesh position={[0, 162.5, 0]}>
          <sphereGeometry args={[0.45, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={isDaylight ? 0.3 : 2.0} />
        </mesh>
      </group>

      {/* 9B. APARTEMEN TAMANSARI SEMANGGI (Twin Tall Residential Towers along Jl. Komp. Polri) */}
      {[
        { pos: [-54, 0, -68] as [number, number, number], w: 22, h: 86, d: 16 },
        { pos: [-26, 0, -76] as [number, number, number], w: 20, h: 74, d: 15 },
      ].map((apt, ai) => (
        <group key={`tamansari-${ai}`} position={apt.pos}>
          <mesh position={[0, apt.h / 2, 0]}>
            <boxGeometry args={[apt.w, apt.h, apt.d]} />
            <meshStandardMaterial
              map={eastRibbonTex || undefined}
              color={isDaylight ? "#f1f5f9" : "#64748b"}
              roughness={0.48}
            />
          </mesh>
          {[-apt.w * 0.32, 0, apt.w * 0.32].map((fx, fi) => (
            <mesh key={`tsf-${fi}`} position={[fx, apt.h / 2, apt.d / 2 + 0.16]}>
              <boxGeometry args={[1.1, apt.h, 0.36]} />
              <meshStandardMaterial color={isDaylight ? "#f8fafc" : "#475569"} roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[0, apt.h + 1.4, 0]}>
            <boxGeometry args={[apt.w - 3, 2.8, apt.d - 3]} />
            <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#334155"} roughness={0.58} />
          </mesh>
        </group>
      ))}

      {/* 9C. EAST NEIGHBOR COMPLEX: RIBBON-GLASS CYLINDRICAL DRUM TOWER + WISMA ARGO MANUNGGAL */}
      <group position={[48, 0, 2]}>
        <mesh position={[0, 5.5, 0]} receiveShadow>
          <boxGeometry args={[21.5, 11.0, 24.5]} />
          <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#475569"} roughness={0.54} />
        </mesh>
        {[2.4, 5.2, 8.0].map((ly, li) => (
          <mesh key={`eplv-${li}`} position={[-10.8, ly, 0]}>
            <boxGeometry args={[0.12, 1.25, 21.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
        ))}
        <mesh position={[1.2, 29.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[18.8, 36.0, 21.8]} />
          <meshStandardMaterial map={eastRibbonTex || undefined} color="#ffffff" metalness={0.68} roughness={0.2} />
        </mesh>
        <mesh position={[-8.2, 27.5, -9.8]} castShadow>
          <cylinderGeometry args={[4.4, 4.4, 38.5, 20]} />
          <meshStandardMaterial map={eastRibbonTex || undefined} color="#ffffff" metalness={0.74} roughness={0.16} />
        </mesh>
        <mesh position={[1.2, 48.0, 0]}>
          <boxGeometry args={[16.2, 2.2, 18.8]} />
          <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#334155"} roughness={0.48} />
        </mesh>
      </group>
      <group position={[96, 0, 14]}>
        <mesh position={[0, 34, 0]}>
          <boxGeometry args={[24, 68, 22]} />
          <meshStandardMaterial
            map={theTowerTex || undefined}
            color={isDaylight ? "#cbd5e1" : "#64748b"}
            metalness={0.62}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* 9D. REAR JL. KOMP. POLRI LOW-RISE COMPOUND & MAROON-ROOFED HALL */}
      {[
        { pos: [6, 0, -54] as [number, number, number], w: 18, h: 7.2, d: 13, roof: "#8c4a2b" },
        { pos: [34, 0, -56] as [number, number, number], w: 24, h: 8.4, d: 15, roof: "#5b2323" },
        { pos: [58, 0, -44] as [number, number, number], w: 16, h: 6.4, d: 14, roof: "#9a5b32" },
        { pos: [-12, 0, -54] as [number, number, number], w: 12, h: 6.0, d: 10, roof: "#9a5b32" },
        { pos: [62, 0, -72] as [number, number, number], w: 22, h: 9.0, d: 16, roof: "#5b2323" },
      ].map((hse, hi) => (
        <group key={`polri-hse-${hi}`} position={hse.pos}>
          <mesh position={[0, hse.h / 2, 0]}>
            <boxGeometry args={[hse.w, hse.h, hse.d]} />
            <meshStandardMaterial color={isDaylight ? "#e7e5e0" : "#475569"} roughness={0.78} />
          </mesh>
          <mesh position={[0, hse.h + 1.8, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[Math.max(hse.w, hse.d) * 0.72, 3.6, 4]} />
            <meshStandardMaterial color={isDaylight ? hse.roof : "#2b1616"} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* 9E. ACROSS TOL DALAM KOTA (KUNINGAN BARAT / WIDYA CHANDRA LANDMARKS) */}
      <group position={[-10, 0, 114]}>
        <mesh position={[0, 20, 0]}>
          <boxGeometry args={[34, 40, 18]} />
          <meshStandardMaterial
            map={eastRibbonTex || undefined}
            color={isDaylight ? "#f1f5f9" : "#94a3b8"}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[0, 41.2, 0]}>
          <boxGeometry args={[35.5, 2.4, 19.2]} />
          <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#475569"} roughness={0.5} />
        </mesh>
      </group>
      {[
        { pos: [-68, 52, 118] as [number, number, number], size: [24, 104, 22] as [number, number, number], tint: "#cbd5e1" },
        { pos: [36, 44, 116] as [number, number, number], size: [26, 88, 22] as [number, number, number], tint: "#94a3b8" },
        { pos: [82, 34, 116] as [number, number, number], size: [24, 68, 20] as [number, number, number], tint: "#cbd5e1" },
      ].map((b, bi) => (
        <mesh key={`dist-${bi}`} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial
            map={distantTowerTex || undefined}
            color={isDaylight ? b.tint : "#64748b"}
            metalness={0.52}
            roughness={0.34}
          />
        </mesh>
      ))}

      {/* ==================== 10. GPU-INSTANCED CAMPUS DETAILS ==================== */}
      <instancedMesh ref={stallLineRef} args={[undefined, undefined, stallLineCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={wheelStopRef} args={[undefined, undefined, wheelStopCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={curbBlockRef} args={[curbBevelGeo, undefined, curbBlockCount]} frustumCulled={false}>
        <meshStandardMaterial color="#ffffff" roughness={0.68} />
      </instancedMesh>
      <instancedMesh ref={bollardRef} args={[undefined, undefined, bollardCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.09, 0.1, 0.78, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={roadDashRef} args={[undefined, undefined, roadDashCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={buswayCurbRef} args={[undefined, undefined, buswayCurbCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} />
      </instancedMesh>

      <instancedMesh ref={streetLampRef} args={[undefined, undefined, streetLampCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.09, 0.14, 8.6, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.34} />
      </instancedMesh>
      <instancedMesh ref={streetLampArmRef} args={[undefined, undefined, streetLampCount * 2]} frustumCulled={false}>
        <boxGeometry args={[0.08, 0.08, 2.0]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.34} />
      </instancedMesh>
      <instancedMesh ref={streetLampHeadRef} args={[undefined, undefined, streetLampCount * 2]} frustumCulled={false}>
        <boxGeometry args={[0.26, 0.1, 0.62]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#fef08a"
          emissiveIntensity={isDaylight ? 0.12 : 1.45}
          roughness={0.28}
        />
      </instancedMesh>

      <instancedMesh ref={jpoPostRef} args={[undefined, undefined, jpoPostCount]} frustumCulled={false}>
        <boxGeometry args={[0.1, 2.75, 0.1]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.58} roughness={0.32} />
      </instancedMesh>

      <instancedMesh ref={coneBodyRef} args={[undefined, undefined, coneCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.05, 0.19, 0.64, 12]} />
        <meshStandardMaterial color="#f97316" roughness={0.48} />
      </instancedMesh>
      <instancedMesh ref={coneBandRef} args={[undefined, undefined, coneCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.095, 0.13, 0.15, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </instancedMesh>

      <instancedMesh ref={ventFrameRef} args={[undefined, undefined, ventCount]} frustumCulled={false}>
        <boxGeometry args={[0.64, 0.94, 0.08]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={ventLouverRef} args={[undefined, undefined, ventCount]} frustumCulled={false}>
        <boxGeometry args={[0.52, 0.82, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={wallPotRef} args={[undefined, undefined, WALL_POT_COORDS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.28, 0.22, 0.46, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={wallBushRef} args={[undefined, undefined, WALL_POT_COORDS.length]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color={isDaylight ? "#2d6634" : "#153219"} roughness={0.88} />
      </instancedMesh>

      <instancedMesh ref={zebraRef} args={[undefined, undefined, zebraCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={trashBinBodyRef} args={[undefined, undefined, trashBinCount]} castShadow frustumCulled={false}>
        <boxGeometry args={[0.36, 0.72, 0.36]} />
        <meshStandardMaterial color="#ffffff" roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={trashBinLidRef} args={[undefined, undefined, trashBinCount]} frustumCulled={false}>
        <boxGeometry args={[0.38, 0.08, 0.38]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </instancedMesh>

      {/* 2 Convex Traffic Safety Mirrors at Blind Ramp / Gate Corners */}
      {[
        { pos: [28.6, 0, 12.8] as [number, number, number], rotY: -Math.PI * 0.75 },
        { pos: [-27.2, 0, 43.2] as [number, number, number], rotY: Math.PI * 0.25 },
      ].map((m, mi) => (
        <group key={`cmirror-${mi}`} position={m.pos} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 2.7, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 2.55, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.06, 16]} />
            <meshStandardMaterial color="#f97316" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.55, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.08} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

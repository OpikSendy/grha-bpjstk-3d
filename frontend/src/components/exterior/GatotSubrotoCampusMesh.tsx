"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { DROP_OFF_Y, GROUND_Y, PODIUM_Y, TOWER_D, TOWER_W } from "@/data/buildingConfig";
import {
  getArchedShelterRoofGeometry,
  getBeveledPadGeometry,
  getSlopedParapetGeometry,
  getSlopedRampGeometry,
} from "@/lib/geometries";
import { createSignTexture, getLightOakTexture } from "@/lib/textures";

export interface GatotSubrotoCampusMeshProps {
  isDaylight: boolean;
}

const localTexCache = new Map<string, THREE.CanvasTexture>();
const localGeomCache = new Map<string, THREE.BufferGeometry>();

function getDropOffLoopGeometry(): THREE.BufferGeometry {
  const key = "drop_off_loop_podium_v3";
  const hit = localGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-18.8, -26.2);
  s.lineTo(17.5, -26.2);
  s.quadraticCurveTo(20.4, -26.2, 20.4, -24.1);
  s.quadraticCurveTo(20.4, -22.0, 17.5, -22.0);
  s.lineTo(-18.8, -22.0);
  s.quadraticCurveTo(-21.6, -22.0, -21.6, -24.1);
  s.quadraticCurveTo(-21.6, -26.2, -18.8, -26.2);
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

const PARKING_ROWS_Z = [31.9, 36.1, 43.0, 47.2];
const PARKING_COLS_X = Array.from({ length: 10 }, (_, i) => -21.0 + i * 2.55);
const RAMP_LEN = 11.0;
const RAMP_SLOPE_RAD = Math.atan2(PODIUM_Y - 0.04, RAMP_LEN);
const JPO_X = 33.0;
const JPO_DECK_Y = 6.0;
const MOTOR_DECK_Y = 0.72;

// 10 Semi-Basement Retaining Wall Vents (clear of Front Stairs #1 at X: -6.5..-1.5)
const RETAINING_VENT_XS = [-19.5, -16.0, -12.5, -9.0, 0.8, 3.6, 6.4, 9.2, 12.0, 14.8];

/**
 * Phase V3-2 Real-World Grha BPJS Ketenagakerjaan Exterior Siteplan:
 * - Front 2-Stage Stairs (#1 Parking->Drop-Off, #2 Drop-Off->Lobby) + Left Wheelchair Ramp
 * - East Operational & VIP Direksi/Deputi Parking Zone + Covered Carports (external Mosque removed)
 * - Rear-East Mess Supir/Satpam/OB + Semi-Outdoor Smoking Lounge near LG Access
 * - Re-ordered West Corridor (POV from Gatot Subroto):
 *   Campus/Pos Satpam (Right) -> Jl. Komp. Polri Conblock Street -> Vendor Tents (Left) -> River/Canal (Behind Tents)
 * - Raised Rear Motorcycle Parking Deck + Curved Dark-Roof Shelter + Trench Drain
 */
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
      createSignTexture("HALTE BPJAMSOSTEK", {
        width: 512,
        height: 112,
        bg: "#0c4a6e",
        fg: "#f8fafc",
        fontSize: 38,
        subText: "TRANSJAKARTA · KORIDOR 9 GATOT SUBROTO",
      }),
    [],
  );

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
      createSignTexture("PARKIR DINAS & DIREKSI", {
        width: 512,
        height: 128,
        bg: "#0f172a",
        fg: "#f8fafc",
        border: "#eab308",
        fontSize: 34,
        subText: "OPERASIONAL · VIP DEPUTI / DIREKSI",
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

  const smokingSignTex = useMemo(
    () =>
      createSignTexture("SMOKING AREA", {
        width: 384,
        height: 112,
        bg: "#334155",
        fg: "#f8fafc",
        border: "#f59e0b",
        fontSize: 34,
        subText: "AREA MEROKOK · AKSES LG",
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
        subText: "KHUSUS KARYAWAN & TAMU",
      }),
    [],
  );

  // Cached structural foundation, ramp & arched shelter geometries
  const dropOffLoopGeo = useMemo(() => getDropOffLoopGeometry(), []);
  const arrowGeo = useMemo(() => getDirectionalArrowGeometry(), []);
  const curbBevelGeo = useMemo(() => getBeveledPadGeometry(0.96, 0.16, 0.28, 0.03, 0.015), []);
  const eastRampGeo = useMemo(() => getSlopedRampGeometry(5.4, RAMP_LEN, PODIUM_Y), []);
  const westRampGeo = useMemo(() => getSlopedRampGeometry(2.8, RAMP_LEN, PODIUM_Y), []);
  const rampParapetGeo = useMemo(
    () => getSlopedParapetGeometry(0.28, RAMP_LEN, PODIUM_Y, 0.52),
    [],
  );
  const motorShelterGeo = useMemo(() => getArchedShelterRoofGeometry(7.2, 22.0, 0.62, 0.12), []);
  const vipCarportGeo = useMemo(() => getArchedShelterRoofGeometry(6.8, 20.5, 0.48, 0.1), []);

  // Instanced meshes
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

  const stallLineCount = 78; // 44 front + 4 backbones + 4 aisle + 8 rear + 5 motor + 3 retaining + 10 East VIP bays
  const wheelStopCount = 40;
  const curbBlockCount = 92;
  const bollardCount = 30;
  const roadDashCount = 156;
  const buswayCurbCount = 96;
  const streetLampCount = 16;
  const jpoPostCount = 36;
  const coneCount = 10;
  const ventCount = RETAINING_VENT_XS.length; // 10

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const white = new THREE.Color("#f8fafc");
    const dark = new THREE.Color("#1e293b");
    const amber = new THREE.Color("#eab308");

    // 1. White parking stall lines (front 40 + rear 6 + motor zone + retaining + East VIP/Dinas 10)
    if (stallLineRef.current) {
      let idx = 0;
      for (const rz of PARKING_ROWS_Z) {
        for (let c = 0; c <= PARKING_COLS_X.length; c++) {
          const lx = -21.0 - 1.275 + c * 2.55;
          dummy.position.set(lx, 0.032, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.11, 0.008, 4.1);
          dummy.updateMatrix();
          stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      const rowBackZ = [34.0, 34.05, 45.1, 45.15];
      for (let r = 0; r < 4; r++) {
        dummy.position.set(-9.52, 0.032, rowBackZ[r]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(25.6, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let s = 0; s < 4; s++) {
        dummy.position.set(-22.2 + s * 8.4, 0.032, 39.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.2, 0.008, 0.12);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let b = 0; b <= 6; b++) {
        dummy.position.set(-16.0 + b * 2.55, 0.032, -31.0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.11, 0.008, 4.4);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      dummy.position.set(-8.35, 0.032, -33.15);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(15.4, 0.008, 0.11);
      dummy.updateMatrix();
      stallLineRef.current.setMatrixAt(idx++, dummy.matrix);

      // Raised Rear Motorcycle Parking Deck stripes (Y = MOTOR_DECK_Y + 0.015)
      const motorBorders: Array<[number, number, number, number]> = [
        [-4.0, -26.5, 20.0, 0.11],
        [-4.0, -21.8, 20.0, 0.11],
        [-4.0, -24.15, 20.0, 0.09],
        [-14.0, -24.15, 0.11, 4.7],
        [6.0, -24.15, 0.11, 4.7],
      ];
      for (const [mx, mz, sx, sz] of motorBorders) {
        dummy.position.set(mx, MOTOR_DECK_Y + 0.015, mz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, 0.008, sz);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }

      // Retaining wall front bay dividers
      for (const wx of [7.5, 11.8, 15.8]) {
        dummy.position.set(wx, 0.032, 28.65);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.12, 0.008, 2.1);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }

      // East Operational & VIP Direksi/Deputi Parking Stall Lines (10 lines along X = +31.8, Z = -7..+17)
      for (let v = 0; v < 10; v++) {
        dummy.position.set(31.8, 0.032, -7.2 + v * 2.7);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(4.8, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      stallLineRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Precast concrete wheel stops (40 front bays)
    if (wheelStopRef.current) {
      let idx = 0;
      const stopZ = [33.6, 34.4, 44.7, 45.5];
      for (let r = 0; r < 4; r++) {
        for (const cx of PARKING_COLS_X) {
          dummy.position.set(cx, 0.065, stopZ[r]);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.55, 0.09, 0.18);
          dummy.updateMatrix();
          wheelStopRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      wheelStopRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Alternating black-white & yellow-black curb blocks (92 blocks total)
    if (curbBlockRef.current) {
      let idx = 0;
      for (let i = 0; i < 22; i++) {
        dummy.position.set(3.8, 0.09, 31.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      for (let i = 0; i < 10; i++) {
        dummy.position.set(15.8, 0.09, 44.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 1 ? white : dark);
        idx++;
      }
      // East operational lane curb border (14 blocks, keeping new west side gate opening clear)
      for (let i = 0; i < 14; i++) {
        dummy.position.set(24.4, 0.09, 28.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Jl. Komp. Polri west edge curb (X = -36.4, separating road from left-side vendor stalls)
      for (let i = 0; i < 28; i++) {
        dummy.position.set(-36.4, 0.09, -34.0 + i * 3.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(2.9, 1.0, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? amber : dark);
        idx++;
      }
      // Jl. Komp. Polri rear conblock connector yellow-black curb (Z = -34.5)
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

    // 4. Sidewalk & Elevated Podium Drop-Off safety bollards (30 total)
    if (bollardRef.current) {
      let idx = 0;
      const sidewalkXs = [
        -26, -23.5, -21, -18.5, -16, -13.5, -11, -8.5, -6, -3.5, -1, 1.5, 3.0,
        20.5, 23.0, 25.5, 28.0, 30.5,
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

    // 5. Dashed lane markings on Jl. Gatot Subroto, Tol Dalam Kota, and Jl. Komp. Polri (centered at X=-32.2)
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

    // 6. Dedicated TransJakarta busway separator curb (Z = 66.1)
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
        [-3.4, DROP_OFF_Y, 22.4],
        [3.4, DROP_OFF_Y, 22.4],
        [6.8, DROP_OFF_Y, 22.4],
        [8.2, 0, 28.4],
        [9.4, 0, 28.4],
        [15.4, 0, 28.4],
        [9.8, 0, 48.2],
        [9.8, 0, 49.4],
        [19.5, 0, 28.0],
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

    // 10. Semi-Basement Retaining Wall Ventilation Openings (10, split around Front Stairs #1)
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
  }, [buswayCurbCount]);

  const groundTint = isDaylight ? "#475569" : "#18212f";
  const pavingColor = isDaylight ? "#cbd5e1" : "#64748b";
  const asphaltColor = isDaylight ? "#64748b" : "#334155";
  const sidewalkColor = isDaylight ? "#e2e8f0" : "#64748b";
  const concreteColor = isDaylight ? "#cbd5e1" : "#64748b";
  const retainingWallColor = isDaylight ? "#d5dbe2" : "#64748b";
  const perimeterWallColor = isDaylight ? "#e2e6ea" : "#64748b";
  const acpBridgeColor = isDaylight ? "#c4cbd4" : "#64748b";

  return (
    <group>
      {/* ==================== 1. URBAN BASE TERRAIN (CARVED AROUND TOWER LG BASEMENT PIT & CANAL) ==================== */}
      {/* South of Tower Basement (X: -40.2..+150, Z: +17.5..+145) */}
      <mesh position={[54.9, -0.13, 81.25]} receiveShadow>
        <boxGeometry args={[190.2, 0.06, 127.5]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* North of Tower Basement (X: -40.2..+150, Z: -95..-17.5) */}
      <mesh position={[54.9, -0.13, -56.25]} receiveShadow>
        <boxGeometry args={[190.2, 0.06, 77.5]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* West Strip between Canal & Tower Basement (X: -40.2..-17.5, Z: -17.5..+17.5) */}
      <mesh position={[-28.85, -0.13, 0]} receiveShadow>
        <boxGeometry args={[22.7, 0.06, 35.0]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* East of Tower Basement (X: +17.5..+150, Z: -17.5..+17.5) */}
      <mesh position={[83.75, -0.13, 0]} receiveShadow>
        <boxGeometry args={[132.5, 0.06, 35.0]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* West of Canal (X: -150..-46.8 -> w=103.2, center=-98.4) */}
      <mesh position={[-98.4, -0.13, 25]} receiveShadow>
        <boxGeometry args={[103.2, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* North & South of Canal Slot (X: -46.8..-40.2 -> center=-43.5) */}
      <mesh position={[-43.5, -0.13, -78]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 40]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-43.5, -0.13, 100]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 90]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>

      {/* ==================== 2. LOWER CAMPUS PAVING PLAZA, EAST OPERATIONAL YARD & REAR DECK ==================== */}
      {/* Front Lower Parking Plaza (X: -28..+37, Z: +27.5..+56.0) */}
      <mesh position={[4.5, -0.01, (27.5 + 56.0) / 2]} receiveShadow>
        <boxGeometry args={[65.0, 0.06, 56.0 - 27.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.84} />
      </mesh>
      {/* West Lower Service Strip inside Perimeter Wall (X: -28.0..-22.5, Z: -20.0..+27.5) */}
      <mesh position={[-25.25, -0.01, 3.75]} receiveShadow>
        <boxGeometry args={[5.5, 0.06, 47.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      {/* Rear Lower Paving Yard (X: -28.0..+37.0, Z: -34.0..-20.0) */}
      <mesh position={[4.5, -0.01, -27.0]} receiveShadow>
        <boxGeometry args={[65.0, 0.06, 14.0]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>
      {/* East Operational & VIP Direksi/Deputi Parking Yard (X: +23.2..+37.0, Z: -20.0..+27.5) */}
      <mesh position={[30.1, -0.01, 3.75]} receiveShadow>
        <boxGeometry args={[13.8, 0.06, 47.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>

      {/* Raised Rear Motorcycle Parking Deck (Y = +0.72m, X: -15.5..+7.5, Z: -27.6..-20.2, image_9b2c4d.jpg) */}
      <group position={[-4.0, 0, -23.9]}>
        <mesh position={[0, MOTOR_DECK_Y / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[23.0, MOTOR_DECK_Y, 7.4]} />
          <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.84} />
        </mesh>
        {/* Linear Steel Trench Drain Grate running along Motor Parking Edge (image_9b2c4d.jpg) */}
        <mesh position={[0, MOTOR_DECK_Y + 0.012, -3.52]}>
          <boxGeometry args={[22.8, 0.02, 0.36]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.5} />
        </mesh>
        {/* Curved Dark-Brown/Charcoal Arched Motorcycle Shelter Canopy */}
        <mesh geometry={motorShelterGeo} position={[0, MOTOR_DECK_Y + 2.45, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <meshStandardMaterial color="#2c2420" roughness={0.62} metalness={0.28} />
        </mesh>
        {/* Shelter Tubular Steel Posts */}
        {[-9.8, -3.2, 3.2, 9.8].map((px, pi) =>
          [-3.1, 3.1].map((pz, zi) => (
            <mesh key={`mpost-${pi}-${zi}`} position={[px, MOTOR_DECK_Y + 1.24, pz]} castShadow>
              <cylinderGeometry args={[0.07, 0.08, 2.48, 8]} />
              <meshStandardMaterial color="#27272a" metalness={0.55} roughness={0.38} />
            </mesh>
          )),
        )}
        {/* "PARKIR MOTOR GRHA BPJSTK" Signboard */}
        {motorParkSignTex && (
          <group position={[-10.6, MOTOR_DECK_Y + 1.15, -3.35]}>
            <mesh position={[0, -0.58, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 1.16, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[1.65, 0.44, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.15, -0.024]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.6, 0.4]} />
              <meshBasicMaterial map={motorParkSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </group>
        )}
      </group>
      {/* Gentle Concrete Motor Ramp connecting Lower Rear Driveway (-28..-16) onto Raised Motor Deck */}
      <mesh position={[-17.2, MOTOR_DECK_Y * 0.48, -23.9]} rotation={[0, 0, 0.21]} receiveShadow>
        <boxGeometry args={[3.6, 0.14, 6.8]} />
        <meshStandardMaterial color={concreteColor} roughness={0.85} />
      </mesh>

      {/* Main Entry/Exit Gate Driveway Corridor */}
      <mesh position={[9.8, 0.016, 41.75]} receiveShadow>
        <boxGeometry args={[11.6, 0.024, 28.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      <mesh position={[19.0, 0.016, 41.25]} receiveShadow>
        <boxGeometry args={[6.8, 0.024, 5.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Direct Right-Side Operational/VIP Parking Entry Lane from Front Plaza (X: +22.5..+35.5, Z: 27..44) */}
      <mesh position={[28.5, 0.016, 26.0]} receiveShadow>
        <boxGeometry args={[7.4, 0.024, 34.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      <mesh position={[10.8, 0.012, 57.5]} receiveShadow>
        <boxGeometry args={[14.0, 0.026, 3.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* ==================== 3. ELEVATED DROP-OFF PODIUM (+1.80m), STAIRS #1 & #2, WHEELCHAIR RAMP & RAMPS ==================== */}
      {/* Front Drop-Off Podium Forecourt Mass (X: -22.5..+23.2, Z: +17.4..+27.5) */}
      <mesh position={[0.35, DROP_OFF_Y / 2, (plinthZ + 27.5) / 2]} castShadow receiveShadow>
        <boxGeometry args={[45.7, DROP_OFF_Y, 27.5 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
      </mesh>
      <mesh position={[-(22.5 + plinthX) / 2, DROP_OFF_Y / 2, (plinthZ - 20.0) / 2]} castShadow receiveShadow>
        <boxGeometry args={[22.5 - plinthX, DROP_OFF_Y, 20.0 + plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      <mesh position={[(23.2 - plinthX) / 2, DROP_OFF_Y / 2, -(20.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 + plinthX, DROP_OFF_Y, 20.0 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      <mesh position={[(23.2 + plinthX) / 2, DROP_OFF_Y / 2, (12.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 - plinthX, DROP_OFF_Y, plinthZ - 12.0]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>

      {/* Ground Lobby Threshold Apron (Y = GROUND_Y = +2.40m, Z: +17.4..+20.0, X: -15.5..+15.5) */}
      <mesh position={[0, DROP_OFF_Y + (GROUND_Y - DROP_OFF_Y) / 2, 18.7]} castShadow receiveShadow>
        <boxGeometry args={[31.0, GROUND_Y - DROP_OFF_Y, 2.6]} />
        <meshStandardMaterial color={isDaylight ? "#dce2e8" : "#64748b"} roughness={0.38} />
      </mesh>

      {/* Drop-Off Curved Asphalt Driveway Loop on Elevated Podium */}
      <mesh geometry={dropOffLoopGeo} position={[0, DROP_OFF_Y + 0.013, 0]} receiveShadow>
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* Front Retaining Wall Top Coping & Planter Bed — SPLIT AROUND FRONT STAIRS #1 (X: -6.5..-1.5) */}
      {/* West Retaining Planter Segment (X: -22.5 .. -6.5) */}
      <mesh position={[-14.5, DROP_OFF_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[16.0, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[-14.5, DROP_OFF_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[15.7, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      <mesh position={[-14.5, DROP_OFF_Y + 0.29, 27.08]}>
        <boxGeometry args={[15.3, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>
      {/* East Retaining Planter Segment (X: -1.5 .. +16.65) */}
      <mesh position={[7.575, DROP_OFF_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[18.15, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[7.575, DROP_OFF_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[17.85, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      <mesh position={[7.575, DROP_OFF_Y + 0.29, 27.08]}>
        <boxGeometry args={[17.4, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>
      <mesh position={[11.6, 0.031, 29.7]}>
        <boxGeometry args={[9.4, 0.008, 0.14]} />
        <meshStandardMaterial color="#eab308" roughness={0.62} />
      </mesh>

      {/* FRONT PEDESTRIAN STAIRS #1: Lower Parking (0.00m) -> Drop-Off Deck (+1.80m), X: -6.5..-1.5, Z: 27.5..29.8 */}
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
        {/* Stainless/Black Side Handrails */}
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

      {/* FRONT PEDESTRIAN STAIRS #2: Drop-Off (+1.80m) -> Main Ground Lobby (+2.40m), X: -4.8..+4.8, Z: 20.0..21.6 */}
      <group position={[0, DROP_OFF_Y, 20.0]}>
        {[0, 1, 2, 3].map((step) => {
          const stepH = (GROUND_Y - DROP_OFF_Y) / 4; // 0.15m per riser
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
        {/* Stainless Lobby Stair Handrails */}
        {[-4.72, 4.72].map((rx, ri) => (
          <mesh key={`st2r-${ri}`} position={[rx, 0.88, 0.8]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 1.85]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* LEFT WHEELCHAIR ACCESSIBILITY RAMP (-X side from Front POV, X: -15.5..-5.5, Z: 20.0..21.9) */}
      <group position={[-10.5, DROP_OFF_Y, 20.95]}>
        {/* Gently Sloped Concrete Ramp Deck rising +0.60m across 10.0m */}
        <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[10.0, 0.16, 1.85]} />
          <meshStandardMaterial color={isDaylight ? "#d6dce3" : "#64748b"} roughness={0.62} />
        </mesh>
        {/* Solid Concrete Ramp Support Apron */}
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[9.9, 0.3, 1.75]} />
          <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
        </mesh>
        {/* Tiered Horizontal Metal Safety Railings matching image_9aa9e8.jpg */}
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

      {/* East Concrete Ascending Vehicle Ramp */}
      <group position={[19.5, 0, 27.5]}>
        <mesh geometry={eastRampGeo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={rampParapetGeo} position={[-2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={rampParapetGeo} position={[2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh
          geometry={arrowGeo}
          position={[0, DROP_OFF_Y * 0.5 + 0.04, RAMP_LEN * 0.5]}
          rotation={[RAMP_SLOPE_RAD, Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* East Covered Service/VIP Bay & Silver ACP Connecting Bridge */}
      <group position={[21.1, DROP_OFF_Y, 15.8]}>
        <mesh position={[0, 3.95, 1.2]} castShadow receiveShadow>
          <boxGeometry args={[8.0, 1.5, 3.6]} />
          <meshStandardMaterial color={acpBridgeColor} metalness={0.35} roughness={0.38} />
        </mesh>
        <mesh position={[0, 3.95, 3.02]}>
          <boxGeometry args={[8.0, 0.05, 0.04]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        <mesh position={[0.4, 3.1, -1.8]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.24, 4.2]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
        {[-2.2, 2.2].map((cz, ci) => (
          <mesh key={`ebcol-${ci}`} position={[3.6, 1.6, cz]} castShadow>
            <boxGeometry args={[0.38, 3.2, 0.38]} />
            <meshStandardMaterial color={retainingWallColor} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[7.2, 0.03, 9.6]} />
          <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.85} />
        </mesh>
      </group>

      {/* West Concrete Descent Ramp */}
      <group position={[-24.0, 0, 27.5]}>
        <mesh geometry={westRampGeo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        <mesh geometry={rampParapetGeo} position={[-1.52, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={rampParapetGeo} position={[1.52, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
      </group>

      {/* Directional Painted Arrows on Lower Driveway, East VIP Lane & Drop-Off */}
      {[
        { pos: [7.0, 0.034, 46.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [12.6, 0.034, 46.0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [14.6, 0.034, 41.2] as [number, number, number], rotY: 0 },
        { pos: [26.8, 0.034, 34.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [3.0, DROP_OFF_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
        { pos: [-8.5, DROP_OFF_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
      ].map((ar, ai) => (
        <mesh key={`arr-${ai}`} geometry={arrowGeo} position={ar.pos} rotation={[0, ar.rotY, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* ==================== 4. EAST OPERATIONAL / VIP DIREKSI PARKING, MESS & SMOKING AREA (REPLACING EXTERNAL MOSQUE) ==================== */}
      {/* Covered Executive / Operational Carport along East Wall (X: +28.5..+35.5, Z: -7.5..+14.5) */}
      <group position={[31.8, 0, 3.5]}>
        <mesh geometry={vipCarportGeo} position={[0, 2.88, 0]} castShadow>
          <meshStandardMaterial color={isDaylight ? "#dce2e8" : "#475569"} metalness={0.42} roughness={0.38} />
        </mesh>
        {[-9.2, -3.1, 3.1, 9.2].map((pz, pi) => (
          <mesh key={`vipcol-${pi}`} position={[3.1, 1.45, pz]} castShadow>
            <boxGeometry args={[0.18, 2.9, 0.18]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        {/* VIP / Operational Parking Signpost at Entry */}
        <group position={[-4.5, 0, 17.5]}>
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
      </group>

      {/* Mess Supir, Satpam & OB Building (Back-Right Corner: X: +19.5..+34.5, Z: -32.8..-21.2) */}
      <group position={[27.0, 0, -27.0]}>
        {/* Raised Porch Plinth */}
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[14.8, 0.32, 11.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
        </mesh>
        {/* Main 2-Story Staff Quarters Mass */}
        <mesh position={[0, 3.25, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[13.6, 6.0, 9.6]} />
          <meshStandardMaterial color={isDaylight ? "#e7e5e0" : "#64748b"} roughness={0.74} />
        </mesh>
        {/* Subtle Green Corporate Trim Band */}
        <mesh position={[0, 3.1, -0.4]}>
          <boxGeometry args={[13.7, 0.24, 9.7]} />
          <meshStandardMaterial color="#15803d" roughness={0.5} />
        </mesh>
        {/* Terracotta Pitched Gable Roof */}
        <mesh position={[0, 6.95, -0.4]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[9.4, 1.9, 4]} />
          <meshStandardMaterial color={isDaylight ? "#8c4a2b" : "#4a2515"} roughness={0.78} />
        </mesh>
        {/* Ground Veranda Awning facing South (+Z toward Operational Parking) */}
        <mesh position={[0, 2.68, 4.95]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[12.8, 0.12, 1.65]} />
          <meshStandardMaterial color="#475569" roughness={0.62} />
        </mesh>
        {/* Mess Entrance Door & Windows */}
        <mesh position={[-4.2, 1.35, 4.42]}>
          <boxGeometry args={[1.15, 2.2, 0.08]} />
          <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.55} />
        </mesh>
        {[-1.5, 1.5, 4.5].map((wx, wi) =>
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

      {/* Semi-Outdoor Smoking Lounge Area near LG Rear-East Access (X: +12.0..+18.5, Z: -20.2..-14.8) */}
      <group position={[15.2, 0, -17.8]}>
        {/* Raised Deck Pad */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[6.2, 0.16, 4.6]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.72} />
        </mesh>
        {/* Light Polycarbonate/Steel Smoking Shelter Canopy */}
        <mesh position={[0, 2.65, 0]} castShadow>
          <boxGeometry args={[6.4, 0.12, 4.8]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
        </mesh>
        {[
          [-2.9, -2.1],
          [2.9, -2.1],
          [-2.9, 2.1],
          [2.9, 2.1],
        ].map(([px, pz], pi) => (
          <mesh key={`smcol-${pi}`} position={[px, 1.38, pz]}>
            <boxGeometry args={[0.12, 2.55, 0.12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* 3 Wooden/Steel Smoking Benches + 2 Standing Ashtrays */}
        {[-1.5, 1.5].map((bx, bi) => (
          <group key={`smbench-${bi}`} position={[bx, 0.16, -1.2]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[2.1, 0.07, 0.46]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.78, -0.2]}>
              <boxGeometry args={[2.1, 0.34, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
            </mesh>
            {[-0.85, 0.85].map((lx, li) => (
              <mesh key={`sbl-${li}`} position={[lx, 0.22, 0]}>
                <boxGeometry args={[0.07, 0.44, 0.42]} />
                <meshStandardMaterial color="#1e293b" roughness={0.48} />
              </mesh>
            ))}
          </group>
        ))}
        {[-2.2, 2.2].map((ax, ai) => (
          <mesh key={`ash-${ai}`} position={[ax, 0.56, 1.2]}>
            <cylinderGeometry args={[0.14, 0.16, 0.8, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
        {smokingSignTex && (
          <mesh position={[0, 2.55, 2.42]}>
            <planeGeometry args={[1.55, 0.45]} />
            <meshBasicMaterial map={smokingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 5. PERIMETER BOUNDARY WALLS & JL. KOMP. POLRI REAR LOOP ==================== */}
      {/* Rear Perimeter Wall (Z = -34.0, split cleanly around Rear Motor Stairs at X: -18.2..-14.6) */}
      <mesh position={[-23.1, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[11.2, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[51.6, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* West Perimeter Wall facing Jl. Komp. Polri (X = -27.8, Side Security Gate opening at Z: +37.0..+43.0) */}
      <mesh position={[-27.8, 1.1, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 71.0]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[-27.8, 1.1, 49.3]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 12.6]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* East Perimeter Wall along Eastern Boundary of VIP Parking & Mess (X = +37.0) */}
      <mesh position={[37.0, 1.1, 11.0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 90.0]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>

      {/* Jl. Komp. Polri Rear Conblock Connector (Z: -43.0..-34.2) */}
      <mesh position={[0.0, -0.02, -38.6]} receiveShadow>
        <boxGeometry args={[76.0, 0.06, 8.8]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* ==================== 6. JL. GATOT SUBROTO SIDEWALK, JPO OVERPASS & MEDIAN HALTE TRANSJAKARTA ==================== */}
      <mesh position={[-24.1, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[55.8, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      <mesh position={[42.9, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[50.2, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      <mesh position={[-24.1, 0.085, 57.6]}>
        <boxGeometry args={[55.2, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>
      <mesh position={[42.9, 0.085, 57.6]}>
        <boxGeometry args={[49.6, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>

      {/* Sidewalk Feeder Bus Stop Shelter */}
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

      {/* ==================== 8. RE-ORDERED WEST SIDE: JL. KOMP. POLRI -> VENDOR STALL STRIP -> CANAL BEHIND ==================== */}
      {/* Jl. Komp. Polri Conblock Street directly adjacent to Campus/Pos Satpam (X: -36.5..-28.0, Z: -43..+59) */}
      <mesh position={[-32.25, -0.03, 8.0]} receiveShadow>
        <boxGeometry args={[8.5, 0.06, 102.0]} />
        <meshStandardMaterial map={polriPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* Vendor Stall Strip Pavement on Left Edge of Jl. Komp. Polri (X: -40.2..-36.5, backing onto Canal) */}
      <mesh position={[-38.35, 0.02, 5.0]} receiveShadow>
        <boxGeometry args={[3.7, 0.08, 92.0]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#475569"} roughness={0.88} />
      </mesh>

      {/* Relocated Urban Canal / River BEHIND the Left Vendor Stalls (X: -46.8..-40.2, Z: -58..+56) */}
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

      {/* Concrete Culvert Bridge across Relocated Canal at Gatot Subroto Sidewalk Corner (X = -43.5, Z = 56.6) */}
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

      {/* ==================== 9. JAKARTA CBD NEIGHBOR SKYLINE MASSES (CLEAR OF EAST VIP PARKING & RELOCATED CANAL) ==================== */}
      {/* The Tower by Alam Sutera (West-NW Landmark, shifted west to X = -62 clear of relocated canal) */}
      <group position={[-62, 0, -18]}>
        <mesh position={[0, 6.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.5, 13.0, 23.5]} />
          <meshStandardMaterial color={isDaylight ? "#475569" : "#0f172a"} roughness={0.48} />
        </mesh>
        <mesh position={[0, 56.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[15.8, 112.0, 21.0]} />
          <meshStandardMaterial
            map={theTowerTex || undefined}
            color={isDaylight ? "#dbeafe" : "#94a3b8"}
            metalness={0.78}
            roughness={0.18}
          />
        </mesh>
        {[-7.95, 7.95].map((fx, fi) => (
          <mesh key={`ttfin-${fi}`} position={[fx, 58.0, 10.45]}>
            <boxGeometry args={[0.45, 114.0, 0.45]} />
            <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#475569"} metalness={0.6} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 115.2, -1.2]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[14.8, 7.2, 18.4]} />
          <meshStandardMaterial
            color={isDaylight ? "#94a3b8" : "#1e293b"}
            metalness={0.68}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* East Neighbor Ribbon-Glass Office Tower (shifted to X = +60 clear of VIP Parking & Mess) */}
      <group position={[60, 0, 2]}>
        <mesh position={[0, 5.5, 0]} castShadow receiveShadow>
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
          <meshStandardMaterial
            map={eastRibbonTex || undefined}
            color="#ffffff"
            metalness={0.68}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[-8.2, 27.5, -9.8]} castShadow>
          <cylinderGeometry args={[4.4, 4.4, 38.5, 20]} />
          <meshStandardMaterial
            map={eastRibbonTex || undefined}
            color="#ffffff"
            metalness={0.74}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[1.2, 48.0, 0]}>
          <boxGeometry args={[16.2, 2.2, 18.8]} />
          <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#334155"} roughness={0.48} />
        </mesh>
      </group>

      {/* Distant Across-Toll CBD Horizon Silhouettes */}
      {[
        { pos: [-66, 28, 112] as [number, number, number], size: [22, 56, 18] as [number, number, number] },
        { pos: [-26, 36, 110] as [number, number, number], size: [20, 72, 18] as [number, number, number] },
        { pos: [14, 24, 112] as [number, number, number], size: [26, 48, 20] as [number, number, number] },
        { pos: [52, 33, 114] as [number, number, number], size: [19, 66, 19] as [number, number, number] },
        { pos: [88, 21, 110] as [number, number, number], size: [22, 42, 18] as [number, number, number] },
      ].map((b, bi) => (
        <mesh key={`dist-${bi}`} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial
            map={distantTowerTex || undefined}
            color={isDaylight ? "#cbd5e1" : "#94a3b8"}
            roughness={0.6}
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
    </group>
  );
}

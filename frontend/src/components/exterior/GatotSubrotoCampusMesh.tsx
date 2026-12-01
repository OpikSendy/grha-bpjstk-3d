"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PODIUM_Y, TOWER_D, TOWER_W } from "@/data/buildingConfig";
import {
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
  const key = "drop_off_loop_podium_v2";
  const hit = localGeomCache.get(key);
  if (hit) return hit;

  // After rotateX(-PI/2): y2d maps to -Z -> Z in [22.0, 26.2], X in [-21.5, +20.0]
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

const PARKING_ROWS_Z = [32.0, 36.0, 43.2, 47.0];
const PARKING_COLS_X = Array.from({ length: 10 }, (_, i) => -21.0 + i * 2.55);
const RAMP_LEN = 11.0;
const RAMP_SLOPE_RAD = Math.atan2(PODIUM_Y - 0.04, RAMP_LEN);

/**
 * Grha BPJS Ketenagakerjaan (Jl. Jend. Gatot Subroto No. 79) Exterior Campus:
 * - Split-elevation Foundation: Lower Parking Plaza (Y=0) & Elevated Podium Deck (Y=+1.80m)
 * - Semi-Basement Concrete Retaining Wall with 12 Instanced Vents & Planter Bed
 * - East Concrete Ascending Ramp -> Drop-Off & Covered East Bay under ACP Connecting Bridge
 * - West Concrete Descent Ramp -> Lower Front Parking Aisle
 * - Rear Paving Service Yard, Motor Parking Bay, Perimeter Walls & Jl. Komp. Polri Conblock Loop
 * - Jl. Gatot Subroto + TransJakarta Busway, Jl. Tol Dalam Kota, Canal & CBD Skyline Masses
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

  const unileverTex = useMemo(
    () =>
      getSkyscraperGlassTexture(
        isDaylight ? "unilever_day" : "unilever_night",
        isDaylight ? "#cbd5e1" : "#334155",
        isDaylight ? "#475569" : "#1e293b",
        isDaylight ? "#64748b" : "#fef08a",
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

  // Cached structural foundation & ramp geometries
  const dropOffLoopGeo = useMemo(() => getDropOffLoopGeometry(), []);
  const arrowGeo = useMemo(() => getDirectionalArrowGeometry(), []);
  const curbBevelGeo = useMemo(() => getBeveledPadGeometry(0.96, 0.16, 0.28, 0.03, 0.015), []);
  const eastRampGeo = useMemo(() => getSlopedRampGeometry(5.4, RAMP_LEN, PODIUM_Y), []);
  const westRampGeo = useMemo(() => getSlopedRampGeometry(2.8, RAMP_LEN, PODIUM_Y), []);
  const rampParapetGeo = useMemo(
    () => getSlopedParapetGeometry(0.28, RAMP_LEN, PODIUM_Y, 0.52),
    [],
  );

  // Instanced meshes for high-density repetitive campus details
  const stallLineRef = useRef<THREE.InstancedMesh>(null);
  const wheelStopRef = useRef<THREE.InstancedMesh>(null);
  const curbBlockRef = useRef<THREE.InstancedMesh>(null);
  const bollardRef = useRef<THREE.InstancedMesh>(null);
  const roadDashRef = useRef<THREE.InstancedMesh>(null);
  const buswayCurbRef = useRef<THREE.InstancedMesh>(null);
  const streetLampRef = useRef<THREE.InstancedMesh>(null);
  const coneBodyRef = useRef<THREE.InstancedMesh>(null);
  const coneBandRef = useRef<THREE.InstancedMesh>(null);
  const ventFrameRef = useRef<THREE.InstancedMesh>(null);
  const ventLouverRef = useRef<THREE.InstancedMesh>(null);

  // Exact instance counts
  const stallLineCount = 68; // 44 front dividers + 4 backbones + 4 aisle + 8 rear bays + 5 motor zone + 3 retaining bay
  const wheelStopCount = 40;
  const curbBlockCount = 92; // 22 drvW + 10 drvE + 14 westPlaza + 28 polriW + 18 polriRear
  const bollardCount = 30;
  const roadDashCount = 156;
  const buswayCurbCount = 96;
  const streetLampCount = 16;
  const coneCount = 10;
  const ventCount = 12;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const white = new THREE.Color("#f8fafc");
    const dark = new THREE.Color("#1e293b");
    const amber = new THREE.Color("#eab308");

    // 1. White parking stall lines (front 40 bays + rear 6 bays + motor zone + retaining front)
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
      // Horizontal wheel-stop back lines for the 4 front rows
      const rowBackZ = [34.0, 34.05, 45.1, 45.15];
      for (let r = 0; r < 4; r++) {
        dummy.position.set(-9.52, 0.032, rowBackZ[r]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(25.6, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // Front aisle stop-bar stripes
      for (let s = 0; s < 4; s++) {
        dummy.position.set(-22.2 + s * 8.4, 0.032, 39.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.2, 0.008, 0.12);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // Rear car parking bays along rear boundary (6 bays, 7 dividers + 1 back line = 8)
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

      // Rear motorcycle parking zone box (X: -14..+6, Z: -26.5..-21.8 -> 5 lines)
      const motorBorders: Array<[number, number, number, number]> = [
        [-4.0, -26.5, 20.0, 0.11],
        [-4.0, -21.8, 20.0, 0.11],
        [-4.0, -24.15, 20.0, 0.09],
        [-14.0, -24.15, 0.11, 4.7],
        [6.0, -24.15, 0.11, 4.7],
      ];
      for (const [mx, mz, sx, sz] of motorBorders) {
        dummy.position.set(mx, 0.032, mz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, 0.008, sz);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }

      // Retaining wall front yellow-zone bay dividers (3 lines matching image_995752.jpg)
      for (const wx of [7.5, 11.8, 15.8]) {
        dummy.position.set(wx, 0.032, 28.65);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.12, 0.008, 2.1);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      stallLineRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Precast concrete wheel stops (40 front bays)
    if (wheelStopRef.current) {
      let idx = 0;
      const stopZ = [33.55, 34.45, 44.65, 45.55];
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
      // Driveway west curb border (Z: 31.5..53.5 -> 22 blocks)
      for (let i = 0; i < 22; i++) {
        dummy.position.set(6.2, 0.09, 31.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Driveway east curb border south of ramp apron (Z: 44.5..53.5 -> 10 blocks)
      for (let i = 0; i < 10; i++) {
        dummy.position.set(16.8, 0.09, 44.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 1 ? white : dark);
        idx++;
      }
      // West front plaza border south of west ramp (Z: 39.5..52.5 -> 14 blocks)
      for (let i = 0; i < 14; i++) {
        dummy.position.set(-26.2, 0.09, 39.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Jl. Komp. Polri west street yellow-black curb (X = -35.8, Z: -34..+47 -> 28 stretched blocks)
      for (let i = 0; i < 28; i++) {
        dummy.position.set(-35.8, 0.09, -34.0 + i * 3.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(2.9, 1.0, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? amber : dark);
        idx++;
      }
      // Jl. Komp. Polri rear conblock connector yellow-black curb (Z = -34.5, X: -26..+25 -> 18 blocks)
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
        -26, -23.5, -21, -18.5, -16, -9, -4, -1.5, 1, 3.5, 19.5, 22, 24.5, 27, 29.5, 32, 34.5, 37,
      ];
      for (const bx of sidewalkXs) {
        dummy.position.set(bx, 0.45, 58.65);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bollardRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // Elevated podium drop-off pedestrian bollards (Y = PODIUM_Y + 0.43, Z = 21.4)
      const dropXs = [-9.8, -8.0, -6.2, -4.4, -2.6, 2.6, 4.4, 6.2, 8.0, 9.8, -11.6, 11.6];
      for (const dx of dropXs) {
        dummy.position.set(dx, PODIUM_Y + 0.43, 21.4);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bollardRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      bollardRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Dashed lane markings on Jl. Gatot Subroto, Tol Dalam Kota, and Jl. Komp. Polri
    if (roadDashRef.current) {
      let idx = 0;
      const xStart = -108;
      const step = 9.0;
      const zLanes = [61.4, 63.8, 77.2, 80.3, 87.6, 90.7]; // 6 x 24 = 144 dashes
      for (const lz of zLanes) {
        for (let k = 0; k < 24; k++) {
          dummy.position.set(xStart + k * step, 0.01, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(3.8, 0.008, 0.16);
          dummy.updateMatrix();
          roadDashRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      // Jl. Komp. Polri vertical dashes (X = -41.0, Z = -46..+48 -> 12 dashes)
      for (let k = 0; k < 12; k++) {
        dummy.position.set(-41.0, 0.01, -46 + k * 8.2);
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

    // 7. Highway LED streetlight masts along Tol median (Z = 84.0) and Gatot Subroto median (Z = 73.5)
    if (streetLampRef.current) {
      let idx = 0;
      for (let k = 0; k < 8; k++) {
        const lx = -84 + k * 24;
        dummy.position.set(lx, 4.4, 73.5);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        streetLampRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(lx + 12, 4.4, 84.0);
        dummy.updateMatrix();
        streetLampRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      streetLampRef.current.instanceMatrix.needsUpdate = true;
    }

    // 8. Orange safety cones (podium drop-off + retaining wall front + gate nose)
    if (coneBodyRef.current && coneBandRef.current) {
      const coneCoords: Array<[number, number, number]> = [
        [-6.8, PODIUM_Y, 22.0],
        [-3.4, PODIUM_Y, 22.0],
        [0.0, PODIUM_Y, 22.0],
        [3.4, PODIUM_Y, 22.0],
        [6.8, PODIUM_Y, 22.0],
        [8.2, 0, 28.4],
        [9.4, 0, 28.4],
        [15.4, 0, 28.4],
        [11.5, 0, 49.6],
        [11.5, 0, 51.0],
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

    // 9. Semi-Basement Retaining Wall Rectangular Ventilation Openings (12 recessed louvers)
    if (ventFrameRef.current && ventLouverRef.current) {
      for (let i = 0; i < ventCount; i++) {
        const vx = -18.5 + i * 3.0;
        dummy.position.set(vx, 0.72, 27.54);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ventFrameRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(vx, 0.72, 27.57);
        dummy.updateMatrix();
        ventLouverRef.current.setMatrixAt(i, dummy.matrix);
      }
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
      {/* ==================== 1. URBAN BASE TERRAIN (SPLIT AROUND CANAL) ==================== */}
      {/* East of Canal (X: -28.0..+150) */}
      <mesh position={[61, -0.13, 25]} receiveShadow>
        <boxGeometry args={[178, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* West of Canal (X: -150..-34.6) */}
      <mesh position={[-92.3, -0.13, 25]} receiveShadow>
        <boxGeometry args={[115.4, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      {/* North & South of Canal slot (X: -34.6..-28.0) */}
      <mesh position={[-31.3, -0.13, -78]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 40]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-31.3, -0.13, 100]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 90]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>

      {/* ==================== 2. LOWER CAMPUS PAVING PLAZA & REAR SERVICE YARD (Y = 0.020) ==================== */}
      {/* Front Lower Parking Paving Plaza (X: -28..+28, Z: +27.5..+56.0, top = 0.020) */}
      <mesh position={[0, -0.01, (27.5 + 56.0) / 2]} receiveShadow>
        <boxGeometry args={[56.0, 0.06, 56.0 - 27.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.84} />
      </mesh>
      {/* West Lower Service Strip along Canal Bank (X: -28.0..-22.5, Z: -20.0..+27.5) */}
      <mesh position={[-25.25, -0.01, 3.75]} receiveShadow>
        <boxGeometry args={[5.5, 0.06, 47.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      {/* Rear Lower Paving Yard & Motorcycle Parking Area (X: -28.0..+28.0, Z: -34.0..-20.0) */}
      <mesh position={[0, -0.01, -27.0]} receiveShadow>
        <boxGeometry args={[56.0, 0.06, 14.0]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>
      {/* East Lower Perimeter Aprons outside Podium & SE Wing */}
      <mesh position={[25.6, -0.01, 19.75]} receiveShadow>
        <boxGeometry args={[4.8, 0.06, 15.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      <mesh position={[22.7, -0.01, -14.5]} receiveShadow>
        <boxGeometry args={[10.6, 0.06, 11.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* Main Entry/Exit Gate Driveway Corridor (X: +6.4..+16.6, Z: 27.5..56.0) */}
      <mesh position={[11.5, 0.016, 41.75]} receiveShadow>
        <boxGeometry args={[10.2, 0.024, 28.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Ramp Entry Apron connecting Main Driveway (+11.5) to East Ascending Ramp Base (+19.5, Z=38.5..44.0) */}
      <mesh position={[19.2, 0.016, 41.25]} receiveShadow>
        <boxGeometry args={[6.4, 0.024, 5.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Gate Sidewalk Apron Crossing (X: +5.7..+17.3, Z: 56..59) */}
      <mesh position={[11.5, 0.012, 57.5]} receiveShadow>
        <boxGeometry args={[11.6, 0.026, 3.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* ==================== 3. ELEVATED PODIUM DECK (Y = +1.80m), RETAINING WALL & RAMPS ==================== */}
      {/* Front Elevated Podium Forecourt Mass (X: -22.5..+23.2, Z: +17.4..+27.5, Y: 0..1.80) */}
      <mesh position={[0.35, PODIUM_Y / 2, (plinthZ + 27.5) / 2]} castShadow receiveShadow>
        <boxGeometry args={[45.7, PODIUM_Y, 27.5 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
      </mesh>
      {/* West Elevated Podium Side Apron (X: -22.5..-17.4, Z: -20.0..+17.4) */}
      <mesh position={[-(22.5 + plinthX) / 2, PODIUM_Y / 2, (plinthZ - 20.0) / 2]} castShadow receiveShadow>
        <boxGeometry args={[22.5 - plinthX, PODIUM_Y, 20.0 + plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      {/* Rear Elevated Podium Apron (X: -17.4..+23.2, Z: -20.0..-17.4) */}
      <mesh position={[(23.2 - plinthX) / 2, PODIUM_Y / 2, -(20.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 + plinthX, PODIUM_Y, 20.0 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      {/* East Elevated Covered Service/Parking Deck (X: +17.4..+23.2, Z: +12.0..+17.4) */}
      <mesh position={[(23.2 + plinthX) / 2, PODIUM_Y / 2, (12.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 - plinthX, PODIUM_Y, plinthZ - 12.0]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>

      {/* Elevated Tower Entrance Pedestrian Threshold Apron (top Y = PODIUM_Y + 0.06) */}
      <mesh position={[0, PODIUM_Y + 0.03, 19.4]} receiveShadow>
        <boxGeometry args={[21.4, 0.06, 4.0]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#64748b"} roughness={0.44} />
      </mesh>

      {/* Drop-Off Curved Asphalt Driveway Loop on Elevated Podium (top Y = PODIUM_Y + 0.029) */}
      <mesh geometry={dropOffLoopGeo} position={[0, PODIUM_Y + 0.013, 0]} receiveShadow>
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* Front Retaining Wall Top Coping & Planter Bed (X: -22.5..+16.65, Z = 27.25) */}
      <mesh position={[-2.92, PODIUM_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[39.15, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[-2.92, PODIUM_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[38.8, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      {/* Low Clipped Hedge/Soil Strip along Podium Retaining Planter (prepped for Phase 4 bonsai) */}
      <mesh position={[-2.92, PODIUM_Y + 0.29, 27.08]}>
        <boxGeometry args={[38.2, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>
      {/* Yellow Warning Line in front of Semi-Basement Retaining Wall (image_995752.jpg) */}
      <mesh position={[11.6, 0.031, 29.7]}>
        <boxGeometry args={[9.4, 0.008, 0.14]} />
        <meshStandardMaterial color="#eab308" roughness={0.62} />
      </mesh>

      {/* East Concrete Ascending Ramp (X: +16.8..+22.2, Z: +27.5..+38.5 -> rises from 0 to +1.80m) */}
      <group position={[19.5, 0, 27.5]}>
        <mesh geometry={eastRampGeo} castShadow receiveShadow>
          <meshStandardMaterial color={concreteColor} roughness={0.84} />
        </mesh>
        {/* Left & Right Sloped Concrete Parapet Cheek Walls */}
        <mesh geometry={rampParapetGeo} position={[-2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        <mesh geometry={rampParapetGeo} position={[2.84, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={retainingWallColor} roughness={0.72} />
        </mesh>
        {/* Sloped White Painted Up-Arrow on East Ramp Surface */}
        <mesh
          geometry={arrowGeo}
          position={[0, PODIUM_Y * 0.5 + 0.04, RAMP_LEN * 0.5]}
          rotation={[RAMP_SLOPE_RAD, Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* East Covered Service/Parking Bay & Silver ACP Connecting Bridge (image_995752.jpg) */}
      <group position={[21.1, PODIUM_Y, 15.8]}>
        {/* Horizontal Silver ACP Connecting Walkway Bridge (Y_local = 3.2..4.7 -> world 5.0..6.5) */}
        <mesh position={[0, 3.95, 1.2]} castShadow receiveShadow>
          <boxGeometry args={[8.0, 1.5, 3.6]} />
          <meshStandardMaterial color={acpBridgeColor} metalness={0.35} roughness={0.38} />
        </mesh>
        {/* Subtle horizontal ACP seam bands on bridge front */}
        <mesh position={[0, 3.95, 3.02]}>
          <boxGeometry args={[8.0, 0.05, 0.04]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        {/* Covered Parking Bay Roof Deck behind Bridge */}
        <mesh position={[0.4, 3.1, -1.8]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.24, 4.2]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
        {/* East Bay Support Columns */}
        {[-2.2, 2.2].map((cz, ci) => (
          <mesh key={`ebcol-${ci}`} position={[3.6, 1.6, cz]} castShadow>
            <boxGeometry args={[0.38, 3.2, 0.38]} />
            <meshStandardMaterial color={retainingWallColor} roughness={0.7} />
          </mesh>
        ))}
        {/* Shaded Covered Bay Floor */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[7.2, 0.03, 9.6]} />
          <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.85} />
        </mesh>
      </group>

      {/* West Concrete Descent Ramp (X: -25.4..-22.6, Z: +27.5..+38.5 -> returns drop-off to lower plaza) */}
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

      {/* Directional Painted Arrows on Lower Driveway & Elevated Podium Drop-Off */}
      {[
        { pos: [9.0, 0.034, 46.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [14.0, 0.034, 46.0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [15.2, 0.034, 41.2] as [number, number, number], rotY: 0 },
        { pos: [3.0, PODIUM_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
        { pos: [-8.5, PODIUM_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
      ].map((ar, ai) => (
        <mesh key={`arr-${ai}`} geometry={arrowGeo} position={ar.pos} rotation={[0, ar.rotY, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* ==================== 4. PERIMETER BOUNDARY WALLS & JL. KOMP. POLRI REAR LOOP ==================== */}
      {/* Rear Concrete Perimeter Wall (Z = -34.0, X: -28.0..+28.0) */}
      <mesh position={[0, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[56.0, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* West Perimeter Wall along Canal with 6m Rear Gate Opening at Z: -25.2..-19.2 */}
      <mesh position={[-27.8, 1.1, -29.6]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 8.8]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[-27.8, 1.1, 4.15]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 46.7]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      {/* East Perimeter Wall along Neighbor Boundary */}
      <mesh position={[28.0, 1.1, -4.0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 60.0]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>

      {/* Jl. Komp. Polri Rear Conblock Connector (Z: -43.0..-34.2, X: -46.0..+36.0) */}
      <mesh position={[-5.0, -0.02, -38.6]} receiveShadow>
        <boxGeometry args={[82.0, 0.06, 8.8]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* ==================== 5. JL. GATOT SUBROTO SIDEWALK & TRANSJAKARTA SHELTER ==================== */}
      {/* West Sidewalk Segment (X: -52..+5.7, Z: 56..59, Y = 0.080) */}
      <mesh position={[-23.15, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[57.7, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      {/* East Sidewalk Segment (X: +17.3..+68, Z: 56..59, Y = 0.080) */}
      <mesh position={[42.65, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[50.7, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      {/* Tactile Blind-Guide Yellow Strip on Sidewalk */}
      <mesh position={[-23.15, 0.085, 57.6]}>
        <boxGeometry args={[57.2, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>
      <mesh position={[42.65, 0.085, 57.6]}>
        <boxGeometry args={[50.2, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>

      {/* Compact TransJakarta Halte / Bus Shelter (X = -14, Z = +58) */}
      <group position={[-14.0, 0.08, 57.9]}>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.08, 1.85]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        {[-2.8, 0, 2.8].map((px, pi) => (
          <mesh key={`hcol-${pi}`} position={[px, 1.38, -0.62]} castShadow>
            <boxGeometry args={[0.14, 2.68, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
          </mesh>
        ))}
        <mesh position={[0, 2.75, 0.08]} castShadow>
          <boxGeometry args={[6.6, 0.16, 2.15]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.75, 1.16]}>
          <boxGeometry args={[6.6, 0.14, 0.05]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.38, -0.58]}>
          <boxGeometry args={[5.5, 1.9, 0.04]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.36}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-0.9, 0.48, -0.32]} castShadow>
          <boxGeometry args={[2.6, 0.08, 0.45]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b484" roughness={0.5} />
        </mesh>
        {halteSignTex && (
          <mesh position={[0, 2.42, 0.96]}>
            <planeGeometry args={[3.8, 0.56]} />
            <meshBasicMaterial map={halteSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 6. JL. GATOT SUBROTO & JL. TOL DALAM KOTA ==================== */}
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

      {/* Concrete Highway Median Barrier (Z = +73.5) */}
      <mesh position={[0, 0.44, 73.5]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.62]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.14, 73.5]}>
        <boxGeometry args={[240, 0.28, 0.94]} />
        <meshStandardMaterial color={concreteColor} roughness={0.82} />
      </mesh>

      {/* Jl. Tol Dalam Kota Asphalt (Z = +74..+94) */}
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

      {/* Overhead Highway Sign Gantry on Tol Dalam Kota */}
      <group position={[26, 0, 84.0]}>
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

      {/* ==================== 7. JL. KOMP. POLRI (CONBLOCK) & URBAN CANAL (-X SIDE) ==================== */}
      <mesh position={[-31.3, -0.92, -1.0]} receiveShadow>
        <boxGeometry args={[6.6, 0.08, 114]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </mesh>
      <mesh position={[-28.2, -0.35, -1.0]} receiveShadow>
        <boxGeometry args={[0.45, 1.1, 114]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <mesh position={[-34.4, -0.35, -1.0]} receiveShadow>
        <boxGeometry args={[0.45, 1.1, 114]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-31.3, -0.45, -1.0]}>
        <planeGeometry args={[5.8, 112]} />
        <meshStandardMaterial
          color={isDaylight ? "#1f4244" : "#0a1c20"}
          roughness={0.14}
          metalness={0.45}
        />
      </mesh>

      {/* Jl. Komp. Polri Conblock Local Street (X: -46.0..-36.0, Z: -56..+59) */}
      <mesh position={[-41.0, -0.04, 1.5]} receiveShadow>
        <boxGeometry args={[10.0, 0.08, 115]} />
        <meshStandardMaterial map={polriPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* Concrete Culvert Bridge across Canal at Gatot Subroto Corner */}
      <group position={[-31.3, 0, 56.6]}>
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
      {/* Rear Gate Culvert Bridge across Canal at Z = -22.2 (connects Jl. Komp. Polri to Rear Gate) */}
      <group position={[-31.3, 0, -22.2]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.14, 6.2]} />
          <meshStandardMaterial color={concreteColor} roughness={0.78} />
        </mesh>
        {[-3.0, 3.0].map((rz, ri) => (
          <mesh key={`sbr-${ri}`} position={[0, 0.45, rz]}>
            <boxGeometry args={[8.4, 0.72, 0.18]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* ==================== 8. JAKARTA CBD NEIGHBOR SKYLINE MASSES ==================== */}
      {/* The Tower by Alam Sutera (X = -54, Z = -28, h = 88m) */}
      <group position={[-54, 0, -28]}>
        <mesh position={[0, 6.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.5, 12.0, 21.0]} />
          <meshStandardMaterial color={isDaylight ? "#334155" : "#0f172a"} roughness={0.5} />
        </mesh>
        <mesh position={[0, 44.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.2, 88.0, 19.2]} />
          <meshStandardMaterial
            map={theTowerTex || undefined}
            color="#ffffff"
            metalness={0.72}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 89.8, 0]}>
          <boxGeometry args={[12.8, 3.6, 18.6]} />
          <meshStandardMaterial color={isDaylight ? "#475569" : "#1e293b"} metalness={0.6} roughness={0.3} />
        </mesh>
      </group>

      {/* Graha Unilever / Neighbor East Mid-Rise (X = +52, Z = +12, h = 34m) */}
      <group position={[52, 0, 12]}>
        <mesh position={[0, 9.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[21.0, 18.0, 24.0]} />
          <meshStandardMaterial
            map={unileverTex || undefined}
            color={isDaylight ? "#e2e8f0" : "#94a3b8"}
            roughness={0.38}
          />
        </mesh>
        <mesh position={[1.5, 26.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.0, 16.0, 20.0]} />
          <meshStandardMaterial
            map={unileverTex || undefined}
            color={isDaylight ? "#f1f5f9" : "#cbd5e1"}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[1.5, 34.8, 0]}>
          <boxGeometry args={[14.0, 1.6, 17.0]} />
          <meshStandardMaterial color="#64748b" roughness={0.6} />
        </mesh>
      </group>

      {/* Masjid Al Magfirah Dome Accent (X = +36, Z = +28) */}
      <group position={[36, 0, 28]}>
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <boxGeometry args={[13.2, 0.3, 13.2]} />
          <meshStandardMaterial color="#d6d3cd" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.8, 5.2, 11.8]} />
          <meshStandardMaterial color={isDaylight ? "#f4f1ea" : "#cbd5e1"} roughness={0.62} />
        </mesh>
        <mesh position={[0, 5.65, 0]}>
          <boxGeometry args={[12.2, 0.36, 12.2]} />
          <meshStandardMaterial color="#15803d" roughness={0.42} />
        </mesh>
        <mesh position={[0, 6.2, 0]} castShadow>
          <cylinderGeometry args={[4.2, 4.5, 0.9, 8]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
        </mesh>
        <mesh position={[0, 6.65, 0]} castShadow>
          <sphereGeometry args={[3.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#166534" metalness={0.35} roughness={0.28} />
        </mesh>
        <mesh position={[0, 11.0, 0]}>
          <cylinderGeometry args={[0.04, 0.1, 1.2, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.22} />
        </mesh>
        <group position={[5.2, 0, 5.2]}>
          <mesh position={[0, 6.5, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.72, 13.0, 12]} />
            <meshStandardMaterial color={isDaylight ? "#f4f1ea" : "#cbd5e1"} roughness={0.6} />
          </mesh>
          <mesh position={[0, 13.2, 0]}>
            <sphereGeometry args={[0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#166534" metalness={0.35} roughness={0.28} />
          </mesh>
        </group>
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

      {/* ==================== 9. GPU-INSTANCED CAMPUS DETAILS ==================== */}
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
        <cylinderGeometry args={[0.09, 0.14, 8.2, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.34} />
      </instancedMesh>

      <instancedMesh ref={coneBodyRef} args={[undefined, undefined, coneCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.05, 0.19, 0.64, 12]} />
        <meshStandardMaterial color="#f97316" roughness={0.48} />
      </instancedMesh>

      <instancedMesh ref={coneBandRef} args={[undefined, undefined, coneCount]} frustumCulled={false}>
        <cylinderGeometry args={[0.095, 0.13, 0.15, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </instancedMesh>

      {/* Semi-Basement Retaining Wall Ventilation Frames & Dark Louvers (2 Draw Calls) */}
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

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
      // Continuous horizontal ribbon window band
      g.fillStyle = glassHex;
      g.fillRect(0, y + rh * 0.24, 256, rh * 0.58);

      // Subtle vertical glazing seams & scattered lit bays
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

/**
 * Grha BPJS Ketenagakerjaan (Jl. Jend. Gatot Subroto No. 79) Exterior Campus:
 * - Split-elevation Foundation (Y=0 Lower Plaza + Y=+1.80m Elevated Podium + East/West Concrete Ramps)
 * - Semi-Basement Retaining Wall with 12 Instanced Vents & Planter Bed
 * - Rear Paving Service Yard, Motor Parking Zone, Perimeter Walls & Jl. Komp. Polri Conblock Loop
 * - Jl. Gatot Subroto + Tol Dalam Kota + Dual-Arm LED Streetlights
 * - JPO Pedestrian Overpass (X=+33) linked to Long White-Roofed Median TransJakarta Halte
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
  const streetLampArmRef = useRef<THREE.InstancedMesh>(null);
  const streetLampHeadRef = useRef<THREE.InstancedMesh>(null);
  const jpoPostRef = useRef<THREE.InstancedMesh>(null);
  const coneBodyRef = useRef<THREE.InstancedMesh>(null);
  const coneBandRef = useRef<THREE.InstancedMesh>(null);
  const ventFrameRef = useRef<THREE.InstancedMesh>(null);
  const ventLouverRef = useRef<THREE.InstancedMesh>(null);

  // Exact instance counts
  const stallLineCount = 68;
  const wheelStopCount = 40;
  const curbBlockCount = 92;
  const bollardCount = 30;
  const roadDashCount = 156;
  const buswayCurbCount = 96;
  const streetLampCount = 16;
  const jpoPostCount = 36; // 18 posts per side × 2 sides along 38m JPO bridge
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
      // Driveway west curb border (X = 3.8, Z: 31.5..53.5 -> 22 blocks)
      for (let i = 0; i < 22; i++) {
        dummy.position.set(3.8, 0.09, 31.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Driveway east curb border south of ramp apron (X = 15.8, Z: 44.5..53.5 -> 10 blocks)
      for (let i = 0; i < 10; i++) {
        dummy.position.set(15.8, 0.09, 44.5 + i * 1.0);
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
      // Jl. Komp. Polri west street yellow-black curb (28 stretched blocks)
      for (let i = 0; i < 28; i++) {
        dummy.position.set(-35.8, 0.09, -34.0 + i * 3.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(2.9, 1.0, 1.0);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? amber : dark);
        idx++;
      }
      // Jl. Komp. Polri rear conblock connector yellow-black curb (18 stretched blocks)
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

    // 7. Upgraded Dual-Arm Highway LED Streetlights (16 poles, 32 arms, 32 LED heads)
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
          // Angled cantilever arm reaching over carriageway
          dummy.position.set(lx, 8.65, lz + zDir * 0.95);
          dummy.rotation.set(zDir * -0.22, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          streetLampArmRef.current!.setMatrixAt(armIdx, dummy.matrix);

          // Sleek LED luminaire housing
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

    // 8. JPO Gatot Subroto Vertical Steel Truss Posts (18 per side × 2 sides = 36)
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

    // 9. Orange safety cones (podium drop-off + retaining wall front + inner driveway)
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
        [9.8, 0, 48.2],
        [9.8, 0, 49.4],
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

    // 10. Semi-Basement Retaining Wall Rectangular Ventilation Openings (12)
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
      <mesh position={[61, -0.13, 25]} receiveShadow>
        <boxGeometry args={[178, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-92.3, -0.13, 25]} receiveShadow>
        <boxGeometry args={[115.4, 0.06, 240]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-31.3, -0.13, -78]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 40]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>
      <mesh position={[-31.3, -0.13, 100]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 90]} />
        <meshStandardMaterial color={groundTint} roughness={0.94} />
      </mesh>

      {/* ==================== 2. LOWER CAMPUS PAVING PLAZA & REAR SERVICE YARD (Y = 0.020) ==================== */}
      <mesh position={[0, -0.01, (27.5 + 56.0) / 2]} receiveShadow>
        <boxGeometry args={[56.0, 0.06, 56.0 - 27.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.84} />
      </mesh>
      <mesh position={[-25.25, -0.01, 3.75]} receiveShadow>
        <boxGeometry args={[5.5, 0.06, 47.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.01, -27.0]} receiveShadow>
        <boxGeometry args={[56.0, 0.06, 14.0]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.85} />
      </mesh>
      <mesh position={[25.6, -0.01, 19.75]} receiveShadow>
        <boxGeometry args={[4.8, 0.06, 15.5]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      <mesh position={[22.7, -0.01, -14.5]} receiveShadow>
        <boxGeometry args={[10.6, 0.06, 11.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* Main Entry/Exit Gate Driveway Corridor aligned to Wide Sliding Gate (X: +4.0..+15.6) */}
      <mesh position={[9.8, 0.016, 41.75]} receiveShadow>
        <boxGeometry args={[11.6, 0.024, 28.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Ramp Entry Apron connecting Main Driveway to East Ascending Ramp Base */}
      <mesh position={[19.0, 0.016, 41.25]} receiveShadow>
        <boxGeometry args={[6.8, 0.024, 5.5]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Gate Sidewalk Apron Crossing (X: +3.8..+17.8, Z: 56..59) */}
      <mesh position={[10.8, 0.012, 57.5]} receiveShadow>
        <boxGeometry args={[14.0, 0.026, 3.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* ==================== 3. ELEVATED PODIUM DECK (Y = +1.80m), RETAINING WALL & RAMPS ==================== */}
      <mesh position={[0.35, PODIUM_Y / 2, (plinthZ + 27.5) / 2]} castShadow receiveShadow>
        <boxGeometry args={[45.7, PODIUM_Y, 27.5 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.78} />
      </mesh>
      <mesh position={[-(22.5 + plinthX) / 2, PODIUM_Y / 2, (plinthZ - 20.0) / 2]} castShadow receiveShadow>
        <boxGeometry args={[22.5 - plinthX, PODIUM_Y, 20.0 + plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      <mesh position={[(23.2 - plinthX) / 2, PODIUM_Y / 2, -(20.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 + plinthX, PODIUM_Y, 20.0 - plinthZ]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>
      <mesh position={[(23.2 + plinthX) / 2, PODIUM_Y / 2, (12.0 + plinthZ) / 2]} castShadow receiveShadow>
        <boxGeometry args={[23.2 - plinthX, PODIUM_Y, plinthZ - 12.0]} />
        <meshStandardMaterial color={retainingWallColor} roughness={0.8} />
      </mesh>

      <mesh position={[0, PODIUM_Y + 0.03, 19.4]} receiveShadow>
        <boxGeometry args={[21.4, 0.06, 4.0]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#64748b"} roughness={0.44} />
      </mesh>

      <mesh geometry={dropOffLoopGeo} position={[0, PODIUM_Y + 0.013, 0]} receiveShadow>
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* Front Retaining Wall Top Coping & Planter Bed */}
      <mesh position={[-2.92, PODIUM_Y + 0.06, 27.35]} castShadow receiveShadow>
        <boxGeometry args={[39.15, 0.14, 0.56]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#94a3b8"} roughness={0.68} />
      </mesh>
      <mesh position={[-2.92, PODIUM_Y + 0.16, 27.08]} receiveShadow>
        <boxGeometry args={[38.8, 0.2, 0.72]} />
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.76} />
      </mesh>
      <mesh position={[-2.92, PODIUM_Y + 0.29, 27.08]}>
        <boxGeometry args={[38.2, 0.14, 0.52]} />
        <meshStandardMaterial color={isDaylight ? "#2d5e32" : "#17321a"} roughness={0.9} />
      </mesh>
      <mesh position={[11.6, 0.031, 29.7]}>
        <boxGeometry args={[9.4, 0.008, 0.14]} />
        <meshStandardMaterial color="#eab308" roughness={0.62} />
      </mesh>

      {/* East Concrete Ascending Ramp */}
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
          position={[0, PODIUM_Y * 0.5 + 0.04, RAMP_LEN * 0.5]}
          rotation={[RAMP_SLOPE_RAD, Math.PI / 2, 0]}
        >
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      </group>

      {/* East Covered Service/Parking Bay & Silver ACP Connecting Bridge */}
      <group position={[21.1, PODIUM_Y, 15.8]}>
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

      {/* Directional Painted Arrows on Lower Driveway & Elevated Podium Drop-Off */}
      {[
        { pos: [7.0, 0.034, 46.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [12.6, 0.034, 46.0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [14.6, 0.034, 41.2] as [number, number, number], rotY: 0 },
        { pos: [3.0, PODIUM_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
        { pos: [-8.5, PODIUM_Y + 0.034, 24.1] as [number, number, number], rotY: Math.PI },
      ].map((ar, ai) => (
        <mesh key={`arr-${ai}`} geometry={arrowGeo} position={ar.pos} rotation={[0, ar.rotY, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* ==================== 4. PERIMETER BOUNDARY WALLS & JL. KOMP. POLRI REAR LOOP ==================== */}
      <mesh position={[0, 1.1, -34.0]} castShadow receiveShadow>
        <boxGeometry args={[56.0, 2.2, 0.28]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[-27.8, 1.1, -29.6]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 8.8]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[-27.8, 1.1, 4.15]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 46.7]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>
      <mesh position={[28.0, 1.1, -4.0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.2, 60.0]} />
        <meshStandardMaterial color={perimeterWallColor} roughness={0.84} />
      </mesh>

      <mesh position={[-5.0, -0.02, -38.6]} receiveShadow>
        <boxGeometry args={[82.0, 0.06, 8.8]} />
        <meshStandardMaterial map={rearPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* ==================== 5. JL. GATOT SUBROTO SIDEWALK, JPO OVERPASS & MEDIAN HALTE TRANSJAKARTA ==================== */}
      {/* West Sidewalk Segment (X: -52..+3.8) */}
      <mesh position={[-24.1, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[55.8, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      {/* East Sidewalk Segment (X: +17.8..+68) */}
      <mesh position={[42.9, 0.04, 57.5]} receiveShadow>
        <boxGeometry args={[50.2, 0.08, 3.0]} />
        <meshStandardMaterial color={sidewalkColor} roughness={0.76} />
      </mesh>
      {/* Tactile Blind-Guide Yellow Strip on Sidewalk */}
      <mesh position={[-24.1, 0.085, 57.6]}>
        <boxGeometry args={[55.2, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>
      <mesh position={[42.9, 0.085, 57.6]}>
        <boxGeometry args={[49.6, 0.01, 0.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.65} />
      </mesh>

      {/* Sidewalk Feeder Bus Stop Shelter (X = -17.5, Z = +57.9) */}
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

      {/* JPO (Jembatan Penyeberangan Orang) spanning Gatot Subroto & Tol Dalam Kota at X = +33.0 */}
      <group position={[JPO_X, 0, 0]}>
        {/* Main Elevated Steel Pedestrian Deck (Z: +57.5 .. +96.5, Y = 6.0m) */}
        <mesh position={[0, JPO_DECK_Y, 77.0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.34, 39.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.42} roughness={0.44} />
        </mesh>
        {/* Sleek White Curved-Profile Overhead Canopy Roof */}
        <mesh position={[0, JPO_DECK_Y + 2.86, 77.0]} castShadow>
          <boxGeometry args={[3.5, 0.16, 39.6]} />
          <meshStandardMaterial color={isDaylight ? "#f1f5f9" : "#94a3b8"} roughness={0.38} />
        </mesh>
        {/* Sky-Blue TransJakarta Accent Fascia Band along JPO Roof */}
        {[-1.76, 1.76].map((fx, fi) => (
          <mesh key={`jpof-${fi}`} position={[fx, JPO_DECK_Y + 2.86, 77.0]}>
            <boxGeometry args={[0.05, 0.14, 39.6]} />
            <meshStandardMaterial color="#0284c7" roughness={0.35} />
          </mesh>
        ))}
        {/* Horizontal Safety Handrails along Both Bridge Sides */}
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
        {/* Main Steel Portal Support Columns at Sidewalk (57.8), Median (73.5), Tol Center (84.0) & South Verge (96.2) */}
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
        {/* North Sidewalk Access Ramp/Staircase descending Westward (+X: +33..+46 along Z = 57.5) */}
        <mesh position={[6.8, JPO_DECK_Y * 0.5, 57.5]} rotation={[0, 0, -0.44]} castShadow>
          <boxGeometry args={[14.2, 0.28, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.52} />
        </mesh>
        {/* South Verge Access Ramp/Staircase */}
        <mesh position={[6.8, JPO_DECK_Y * 0.5, 96.2]} rotation={[0, 0, -0.44]} castShadow>
          <boxGeometry args={[14.2, 0.28, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.52} />
        </mesh>
        {/* Bridge-to-Halte Downward Access Ramp connecting JPO Deck to Median Halte Platform */}
        <mesh position={[-5.2, 3.55, 71.2]} rotation={[0, 0, 0.44]} castShadow>
          <boxGeometry args={[11.6, 0.26, 2.1]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </mesh>
      </group>

      {/* Long White-Roofed Median TransJakarta Halte BPJAMSOSTEK (X: -8 .. +30, Z = 71.2, matching satellite) */}
      <group position={[11.0, 0, 71.2]}>
        {/* Raised Boarding Platform (y = 0..1.05m) */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[38.0, 1.04, 2.7]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.62} />
        </mesh>
        {/* Sleek White Extended Halte Roof Canopy */}
        <mesh position={[0, 3.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[39.2, 0.22, 3.2]} />
          <meshStandardMaterial color={isDaylight ? "#f8fafc" : "#cbd5e1"} roughness={0.34} />
        </mesh>
        {/* Signature TransJakarta Sky-Blue Roof Fascia */}
        <mesh position={[0, 3.88, -1.62]}>
          <boxGeometry args={[39.2, 0.18, 0.06]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        {/* Structural Halte Steel Uprights */}
        {[-17, -10.2, -3.4, 3.4, 10.2, 17].map((hx, hi) => (
          <mesh key={`mhcol-${hi}`} position={[hx, 2.45, 1.12]} castShadow>
            <boxGeometry args={[0.16, 2.85, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        {/* Translucent Side Windbreak Glass along Halte South/Toll Side */}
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
        {/* Warm Interior Halte Strip Lighting (emissive only, 0 pointLights) */}
        <mesh position={[0, 3.74, 0]}>
          <boxGeometry args={[34.0, 0.04, 0.45]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fef3c7"
            emissiveIntensity={isDaylight ? 0.18 : 1.05}
          />
        </mesh>
        {/* Illuminated Halte BPJAMSOSTEK Signboard facing Campus */}
        {halteSignTex && (
          <mesh position={[-4.0, 3.35, -1.52]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[5.4, 0.72]} />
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

      {/* Overhead Highway Sign Gantry on Tol Dalam Kota (shifted west to X = -12 clear of JPO) */}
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

      <mesh position={[-41.0, -0.04, 1.5]} receiveShadow>
        <boxGeometry args={[10.0, 0.08, 115]} />
        <meshStandardMaterial map={polriPavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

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
      {/* The Tower by Alam Sutera (West-NW Landmark: ~118m sleek blue-silver glass with slanted crown) */}
      <group position={[-58, 0, -18]}>
        {/* Sculpted Granite Podium Base */}
        <mesh position={[0, 6.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.5, 13.0, 23.5]} />
          <meshStandardMaterial color={isDaylight ? "#475569" : "#0f172a"} roughness={0.48} />
        </mesh>
        {/* Main Tall Reflective Tower Shaft (112m) */}
        <mesh position={[0, 56.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[15.8, 112.0, 21.0]} />
          <meshStandardMaterial
            map={theTowerTex || undefined}
            color={isDaylight ? "#dbeafe" : "#94a3b8"}
            metalness={0.78}
            roughness={0.18}
          />
        </mesh>
        {/* Vertical Silver Architectural Corner Blades */}
        {[-7.95, 7.95].map((fx, fi) => (
          <mesh key={`ttfin-${fi}`} position={[fx, 58.0, 10.45]}>
            <boxGeometry args={[0.45, 114.0, 0.45]} />
            <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#475569"} metalness={0.6} roughness={0.28} />
          </mesh>
        ))}
        {/* Signature Slanted / Stepped Crown Penthouse */}
        <mesh position={[0, 115.2, -1.2]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[14.8, 7.2, 18.4]} />
          <meshStandardMaterial
            color={isDaylight ? "#94a3b8" : "#1e293b"}
            metalness={0.68}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* East Neighbor Ribbon-Glass Office Tower with Cylindrical Glass Corner Drum (image_996634.jpg) */}
      <group position={[52, 0, 2]}>
        {/* White-Grey Louvered Lower Parking Podium (Y: 0..11m) */}
        <mesh position={[0, 5.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[21.5, 11.0, 24.5]} />
          <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#475569"} roughness={0.54} />
        </mesh>
        {/* Dark Horizontal Parking Podium Louver Bands */}
        {[2.4, 5.2, 8.0].map((ly, li) => (
          <mesh key={`eplv-${li}`} position={[-10.8, ly, 0]}>
            <boxGeometry args={[0.12, 1.25, 21.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
        ))}
        {/* Main 11-Story Horizontal Ribbon-Glass Tower Body (Y: 11..47m) */}
        <mesh position={[1.2, 29.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[18.8, 36.0, 21.8]} />
          <meshStandardMaterial
            map={eastRibbonTex || undefined}
            color="#ffffff"
            metalness={0.68}
            roughness={0.2}
          />
        </mesh>
        {/* Signature Full-Height Cylindrical Curved Glass Corner Drum facing Grha BPJSTK */}
        <mesh position={[-8.2, 27.5, -9.8]} castShadow>
          <cylinderGeometry args={[4.4, 4.4, 38.5, 20]} />
          <meshStandardMaterial
            map={eastRibbonTex || undefined}
            color="#ffffff"
            metalness={0.74}
            roughness={0.16}
          />
        </mesh>
        {/* Stepped Rooftop Parapet & Mechanical Cap */}
        <mesh position={[1.2, 48.0, 0]}>
          <boxGeometry args={[16.2, 2.2, 18.8]} />
          <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#334155"} roughness={0.48} />
        </mesh>
      </group>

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

      {/* Dual-Arm Highway LED Streetlights (3 Draw Calls for 16 Masts + 32 Arms + 32 LEDs) */}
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

      {/* JPO Vertical Truss Posts (1 Draw Call) */}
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

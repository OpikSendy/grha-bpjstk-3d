"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TOWER_D, TOWER_W } from "@/data/buildingConfig";
import { getBeveledPadGeometry } from "@/lib/geometries";
import { createSignTexture, getLightOakTexture } from "@/lib/textures";

export interface GatotSubrotoCampusMeshProps {
  isDaylight: boolean;
}

const localTexCache = new Map<string, THREE.CanvasTexture>();
const localGeomCache = new Map<string, THREE.BufferGeometry>();

function getDropOffLoopGeometry(): THREE.BufferGeometry {
  const key = "drop_off_loop_v1";
  const hit = localGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-17.5, -27.2);
  s.lineTo(15.5, -27.2);
  s.quadraticCurveTo(18.5, -27.2, 18.5, -25.1);
  s.quadraticCurveTo(18.5, -23.0, 15.5, -23.0);
  s.lineTo(-17.5, -23.0);
  s.quadraticCurveTo(-20.5, -23.0, -20.5, -25.1);
  s.quadraticCurveTo(-20.5, -27.2, -17.5, -27.2);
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

function getPavingBlockTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "paving_conblock_v1";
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
  tex.repeat.set(22, 16);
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

/**
 * Grha BPJS Ketenagakerjaan (Jl. Jend. Gatot Subroto No. 79) Exterior Campus,
 * Front Parking Plaza, Jl. Gatot Subroto + TransJakarta Busway, Jl. Tol Dalam Kota,
 * Jl. Komp. Polri + Urban Canal, and Contextual Jakarta CBD Skyline Masses.
 */
export function GatotSubrotoCampusMesh({ isDaylight }: GatotSubrotoCampusMeshProps) {
  const halfW = TOWER_W / 2; // 17
  const halfD = TOWER_D / 2; // 17
  const plinthX = halfW + 0.4; // 17.4
  const plinthZ = halfD + 0.4; // 17.4

  const pavingTex = useMemo(() => getPavingBlockTexture(), []);
  const roadTex = useMemo(() => getAsphaltTexture(32, 4), []);
  const localRoadTex = useMemo(() => getAsphaltTexture(4, 16), []);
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

  // Cached drop-off loop & directional arrow geometries
  const dropOffLoopGeo = useMemo(() => getDropOffLoopGeometry(), []);
  const arrowGeo = useMemo(() => getDirectionalArrowGeometry(), []);

  const curbBevelGeo = useMemo(() => getBeveledPadGeometry(0.96, 0.16, 0.28, 0.03, 0.015), []);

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

  // Counts
  const stallLineCount = 4 * 11 + 8; // 44 vertical stall dividers + 8 row backbones
  const wheelStopCount = 40;
  const curbBlockCount = 74;
  const bollardCount = 30;
  const roadDashCount = 156;
  const buswayCurbCount = 96;
  const streetLampCount = 16;
  const coneCount = 10;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const white = new THREE.Color("#f8fafc");
    const dark = new THREE.Color("#1e293b");
    const amber = new THREE.Color("#eab308");

    // 1. White parking stall lines (Y = 0.032, 12mm above plaza 0.020)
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
      // Horizontal wheel-stop back lines for the 4 rows
      const rowBackZ = [34.0, 34.05, 45.1, 45.15];
      for (let r = 0; r < 4; r++) {
        dummy.position.set(-9.52, 0.032, rowBackZ[r]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(25.6, 0.008, 0.11);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // Extra aisle stop-bar stripes
      for (let s = 0; s < 4; s++) {
        dummy.position.set(-22.2 + s * 8.4, 0.032, 39.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(3.2, 0.008, 0.12);
        dummy.updateMatrix();
        stallLineRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      stallLineRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Precast concrete wheel stops (40 bays)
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

    // 3. Alternating black-and-white curb island blocks
    if (curbBlockRef.current) {
      let idx = 0;
      // Drop-off divider island (X: -15..+5, Z = 28.1) -> 20 blocks
      for (let i = 0; i < 20; i++) {
        dummy.position.set(-14.5 + i * 1.0, 0.09, 28.1);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      // Driveway east & west curb borders (Z: 31..53) -> 22 + 22 = 44 blocks
      for (let i = 0; i < 22; i++) {
        const cz = 31.5 + i * 1.0;
        dummy.position.set(6.2, 0.09, cz);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;

        dummy.position.set(16.8, 0.09, cz);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 1 ? white : dark);
        idx++;
      }
      // West plaza border along canal side (Z = 25..34) -> 10 blocks
      for (let i = 0; i < 10; i++) {
        dummy.position.set(-24.8, 0.09, 25.5 + i * 1.0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        curbBlockRef.current.setMatrixAt(idx, dummy.matrix);
        curbBlockRef.current.setColorAt(idx, i % 2 === 0 ? white : dark);
        idx++;
      }
      curbBlockRef.current.instanceMatrix.needsUpdate = true;
      if (curbBlockRef.current.instanceColor) curbBlockRef.current.instanceColor.needsUpdate = true;
    }

    // 4. Sidewalk safety bollards along Gatot Subroto edge (Z = 58.65) & drop-off front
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
      // Drop-off pedestrian curb bollards (Z = 21.4, flanking lobby entrance)
      const dropXs = [-9.8, -8.0, -6.2, -4.4, -2.6, 2.6, 4.4, 6.2, 8.0, 9.8, -11.6, 11.6];
      for (const dx of dropXs) {
        dummy.position.set(dx, 0.43, 21.4);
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

    // 8. Orange safety cones near drop-off bay & gate center nose
    if (coneBodyRef.current && coneBandRef.current) {
      const coneCoords: Array<[number, number]> = [
        [-6.8, 23.1],
        [-3.4, 23.1],
        [0.0, 23.1],
        [3.4, 23.1],
        [6.8, 23.1],
        [-15.2, 27.6],
        [5.2, 27.6],
        [11.5, 49.6],
        [11.5, 51.0],
        [6.3, 52.8],
      ];
      coneCoords.forEach(([cx, cz], i) => {
        dummy.position.set(cx, 0.34, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        coneBodyRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx, 0.42, cz);
        dummy.updateMatrix();
        coneBandRef.current!.setMatrixAt(i, dummy.matrix);
      });
      coneBodyRef.current.instanceMatrix.needsUpdate = true;
      coneBandRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [buswayCurbCount]);

  const groundTint = isDaylight ? "#475569" : "#18212f";
  const pavingColor = isDaylight ? "#cbd5e1" : "#64748b";
  const asphaltColor = isDaylight ? "#64748b" : "#334155";
  const sidewalkColor = isDaylight ? "#e2e8f0" : "#64748b";
  const concreteColor = isDaylight ? "#cbd5e1" : "#64748b";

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

      {/* ==================== 2. CAMPUS PAVING PLAZA (ZERO OVERLAP WITH TOWER & SE WING) ==================== */}
      {/* Front Parking Paving Plaza (X: -28..+28, Z: +17.4..+56.0, top = 0.020) */}
      <mesh position={[0, -0.01, (plinthZ + 56.0) / 2]} receiveShadow>
        <boxGeometry args={[56.0, 0.06, 56.0 - plinthZ]} />
        <meshStandardMaterial
          map={pavingTex || undefined}
          color={pavingColor}
          roughness={0.84}
        />
      </mesh>
      {/* West Campus Apron (X: -28..-17.4, Z: -24..+17.4) */}
      <mesh position={[-(28 + plinthX) / 2, -0.01, (plinthZ - 24) / 2]} receiveShadow>
        <boxGeometry args={[28 - plinthX, 0.06, 24 + plinthZ]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      {/* North Rear Apron (X: -17.4..+28, Z: -24..-17.4) */}
      <mesh position={[(28 - plinthX) / 2, -0.01, -(24 + plinthZ) / 2]} receiveShadow>
        <boxGeometry args={[28 + plinthX, 0.06, 24 - plinthZ]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      {/* East Apron North of SE Wing (X: +17.4..+28, Z: -17.4..-9.0) */}
      <mesh position={[(28 + plinthX) / 2, -0.01, -(plinthZ + 9.0) / 2]} receiveShadow>
        <boxGeometry args={[28 - plinthX, 0.06, plinthZ - 9.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>
      {/* East Apron South of SE Wing (X: +17.4..+28, Z: +12.0..+17.4) */}
      <mesh position={[(28 + plinthX) / 2, -0.01, (12.0 + plinthZ) / 2]} receiveShadow>
        <boxGeometry args={[28 - plinthX, 0.06, plinthZ - 12.0]} />
        <meshStandardMaterial map={pavingTex || undefined} color={pavingColor} roughness={0.86} />
      </mesh>

      {/* Tower Entrance Pedestrian Threshold Apron (Y = 0.060, clear of driveway) */}
      <mesh position={[0, 0.03, 19.5]} receiveShadow>
        <boxGeometry args={[21.0, 0.06, 4.2]} />
        <meshStandardMaterial color={isDaylight ? "#e2e8f0" : "#64748b"} roughness={0.45} />
      </mesh>

      {/* Drop-Off Curved Driveway Loop (Y = 0.029) & Entry/Exit Gate Corridor (Z = 27.2..56.0, top = 0.028) */}
      <mesh geometry={dropOffLoopGeo} position={[0, 0.013, 0]} receiveShadow>
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      <mesh position={[11.5, 0.016, 41.6]} receiveShadow>
        <boxGeometry args={[10.2, 0.024, 28.8]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>
      {/* Gate Sidewalk Apron Crossing (X: +5.7..+17.3, Z: 56..59, Y = 0.025) */}
      <mesh position={[11.5, 0.012, 57.5]} receiveShadow>
        <boxGeometry args={[11.6, 0.026, 3.0]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.82} />
      </mesh>

      {/* Directional Painted Arrows on Campus Driveways (Y = 0.034) */}
      {[
        { pos: [9.0, 0.034, 46.0] as [number, number, number], rotY: Math.PI / 2 }, // Entry -Z
        { pos: [9.0, 0.034, 34.0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [14.0, 0.034, 34.0] as [number, number, number], rotY: -Math.PI / 2 }, // Exit +Z
        { pos: [14.0, 0.034, 46.0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [2.0, 0.034, 25.1] as [number, number, number], rotY: Math.PI }, // Drop-off -X
        { pos: [-8.5, 0.034, 25.1] as [number, number, number], rotY: Math.PI },
      ].map((ar, ai) => (
        <mesh key={`arr-${ai}`} geometry={arrowGeo} position={ar.pos} rotation={[0, ar.rotY, 0]}>
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* ==================== 3. JL. GATOT SUBROTO SIDEWALK & TRANSJAKARTA SHELTER ==================== */}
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
      {/* Tactile Blind-Guide Yellow Strip on Sidewalk (Y = 0.090) */}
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
        {/* Raised shelter deck */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.08, 1.85]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        {/* Steel uprights */}
        {[-2.8, 0, 2.8].map((px, pi) => (
          <mesh key={`hcol-${pi}`} position={[px, 1.38, -0.62]} castShadow>
            <boxGeometry args={[0.14, 2.68, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
          </mesh>
        ))}
        {/* Sleek cantilevered canopy roof + sky-blue TransJakarta band */}
        <mesh position={[0, 2.75, 0.08]} castShadow>
          <boxGeometry args={[6.6, 0.16, 2.15]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.75, 1.16]}>
          <boxGeometry args={[6.6, 0.14, 0.05]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        {/* Glass windbreak screen */}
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
        {/* Timber passenger bench */}
        <mesh position={[-0.9, 0.48, -0.32]} castShadow>
          <boxGeometry args={[2.6, 0.08, 0.45]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b484" roughness={0.5} />
        </mesh>
        {/* Halte Signboard */}
        {halteSignTex && (
          <mesh position={[0, 2.42, 0.96]}>
            <planeGeometry args={[3.8, 0.56]} />
            <meshBasicMaterial map={halteSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* ==================== 4. JL. GATOT SUBROTO & JL. TOL DALAM KOTA ==================== */}
      {/* Jl. Jend. Gatot Subroto Asphalt (Z = +59..+73, top = 0.000) */}
      <mesh position={[0, -0.04, 66.0]} receiveShadow>
        <boxGeometry args={[240, 0.08, 14.0]} />
        <meshStandardMaterial map={roadTex || undefined} color={asphaltColor} roughness={0.85} />
      </mesh>
      {/* Solid outer road lines on Gatot Subroto (Y = 0.010) */}
      <mesh position={[0, 0.01, 59.25]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.01, 72.75]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>

      {/* Concrete Highway Median Barrier separating Gatot Subroto & Tol Dalam Kota (Z = +73.5) */}
      <mesh position={[0, 0.44, 73.5]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.62]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.14, 73.5]}>
        <boxGeometry args={[240, 0.28, 0.94]} />
        <meshStandardMaterial color={concreteColor} roughness={0.82} />
      </mesh>

      {/* Jl. Tol Dalam Kota Asphalt (Z = +74..+94, 3+3 lanes, top = 0.000) */}
      <mesh position={[0, -0.04, 84.0]} receiveShadow>
        <boxGeometry args={[240, 0.08, 20.0]} />
        <meshStandardMaterial map={roadTex || undefined} color={asphaltColor} roughness={0.86} />
      </mesh>
      {/* Center Toll Median Barrier (Z = +84.0) */}
      <mesh position={[0, 0.44, 84.0]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.66]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      {/* Toll Yellow Inner Shoulder Lines */}
      <mesh position={[0, 0.01, 83.0]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.01, 85.0]}>
        <boxGeometry args={[240, 0.008, 0.16]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      {/* South Outer Toll Barrier (Z = +94.5) & South Verge */}
      <mesh position={[0, 0.44, 94.5]} castShadow receiveShadow>
        <boxGeometry args={[240, 0.88, 0.62]} />
        <meshStandardMaterial color={concreteColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.02, 96.8]} receiveShadow>
        <boxGeometry args={[240, 0.04, 4.0]} />
        <meshStandardMaterial color={isDaylight ? "#4d5d4e" : "#1e2923"} roughness={0.92} />
      </mesh>

      {/* Overhead Highway Sign Gantry on Tol Dalam Kota (X = +26, spanning Z = 74..94) */}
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

      {/* ==================== 5. JL. KOMP. POLRI & URBAN CANAL (-X SIDE) ==================== */}
      {/* Urban Canal Bed & Embankment Walls (X: -34.6..-28.0, Z: -58..+56) */}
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
      {/* Dark Reflective Canal Water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-31.3, -0.45, -1.0]}>
        <planeGeometry args={[5.8, 112]} />
        <meshStandardMaterial
          color={isDaylight ? "#1f4244" : "#0a1c20"}
          roughness={0.14}
          metalness={0.45}
        />
      </mesh>

      {/* Jl. Komp. Polri Local Asphalt Street (X: -46.0..-36.0, Z: -56..+59, top = 0.000) */}
      <mesh position={[-41.0, -0.04, 1.5]} receiveShadow>
        <boxGeometry args={[10.0, 0.08, 115]} />
        <meshStandardMaterial map={localRoadTex || undefined} color={asphaltColor} roughness={0.86} />
      </mesh>

      {/* Concrete Culvert Bridge across Canal at Gatot Subroto Corner (Z = +54.2..+59.0) */}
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
      {/* Service Culvert Bridge at Z = +14.0 */}
      <group position={[-31.3, 0, 14.0]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.14, 3.8]} />
          <meshStandardMaterial color={concreteColor} roughness={0.78} />
        </mesh>
        {[-1.75, 1.75].map((rz, ri) => (
          <mesh key={`sbr-${ri}`} position={[0, 0.45, rz]}>
            <boxGeometry args={[8.4, 0.72, 0.18]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* ==================== 6. JAKARTA CBD NEIGHBOR SKYLINE MASSES ==================== */}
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
        {/* Crown architectural fin */}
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
        {/* Emerald-teal trim cornice */}
        <mesh position={[0, 5.65, 0]}>
          <boxGeometry args={[12.2, 0.36, 12.2]} />
          <meshStandardMaterial color="#15803d" roughness={0.42} />
        </mesh>
        {/* Octagonal roof drum & ribbed dome */}
        <mesh position={[0, 6.2, 0]} castShadow>
          <cylinderGeometry args={[4.2, 4.5, 0.9, 8]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.55} />
        </mesh>
        <mesh position={[0, 6.65, 0]} castShadow>
          <sphereGeometry args={[3.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#166534" metalness={0.35} roughness={0.28} />
        </mesh>
        {/* Golden crescent spire */}
        <mesh position={[0, 11.0, 0]}>
          <cylinderGeometry args={[0.04, 0.1, 1.2, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Slender Corner Minaret */}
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

      {/* Distant Across-Toll CBD Horizon Silhouettes (Z = +106..+120) */}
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

      {/* ==================== 7. GPU-INSTANCED CAMPUS DETAILS ==================== */}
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
    </group>
  );
}

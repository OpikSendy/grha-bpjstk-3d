"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export interface ExteriorInstancedAssetsProps {
  isDaylight: boolean;
  simulationActive: boolean;
}

const assetGeomCache = new Map<string, THREE.BufferGeometry>();

function getCarBodyGeometry(): THREE.BufferGeometry {
  const key = "sedan_body_v1";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  // Profile in (x = forward +Z after rotateY(-PI/2), y = height)
  const s = new THREE.Shape();
  s.moveTo(-1.9, 0.24);
  s.lineTo(1.9, 0.24);
  s.lineTo(1.94, 0.48);
  s.lineTo(1.76, 0.64);
  s.lineTo(0.92, 0.84);
  s.lineTo(-1.42, 0.86);
  s.lineTo(-1.88, 0.78);
  s.lineTo(-1.94, 0.46);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.62,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.81);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getCarCabinGeometry(): THREE.BufferGeometry {
  const key = "sedan_cabin_v1";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.24, 0.83);
  s.lineTo(0.86, 0.83);
  s.lineTo(0.36, 1.36);
  s.lineTo(-0.78, 1.36);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.32,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.66);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getCarWheelGeometry(): THREE.BufferGeometry {
  const key = "car_wheel_v1";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const g = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14);
  g.rotateZ(Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getBusBodyPartGeometry(
  key: string,
  len: number,
  height: number,
  width: number,
  yBottom: number,
  chamfer = 0.08,
): THREE.BufferGeometry {
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const hl = len / 2;
  const s = new THREE.Shape();
  s.moveTo(-hl + chamfer, yBottom);
  s.lineTo(hl - chamfer, yBottom);
  s.lineTo(hl, yBottom + chamfer);
  s.lineTo(hl, yBottom + height - chamfer);
  s.lineTo(hl - chamfer * 1.6, yBottom + height);
  s.lineTo(-hl + chamfer, yBottom + height);
  s.lineTo(-hl, yBottom + height - chamfer);
  s.lineTo(-hl, yBottom + chamfer);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.translate(0, 0, -width / 2);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getGroundShadowGeometry(w: number, d: number): THREE.BufferGeometry {
  const key = `shadow_${w}_${d}`;
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

// ==================== STATIC LAYOUT CONSTANTS ====================
const PARKED_COUNT = 40;
const PARKING_ROWS_Z = [32.0, 36.0, 43.2, 47.0];
const PARKING_ROW_ROT = [Math.PI, 0, Math.PI, 0];
const PARKING_COLS_X = Array.from({ length: 10 }, (_, i) => -21.0 + i * 2.55);

const CAR_PALETTE = [
  "#f1f5f9", // Pearl White
  "#94a3b8", // Metallic Silver
  "#334155", // Gunmetal Grey
  "#1e293b", // Obsidian
  "#1e3a8a", // Deep Navy
  "#7f1d1d", // Burgundy
  "#cbd5b8", // Warm Champagne
  "#14532d", // Forest Green
  "#3b5978", // Steel Blue
];

// 36 verified non-overlapping tropical shade trees
const TREE_COORDS: Array<[number, number, number]> = [
  // Jl. Gatot Subroto sidewalk (12)
  [-47.5, 57.3, 1.08],
  [-38.5, 57.3, 0.96],
  [-24.5, 57.3, 1.05],
  [-19.5, 57.3, 0.95],
  [21.5, 57.3, 1.02],
  [27.5, 57.3, 1.12],
  [34.0, 57.3, 0.98],
  [41.5, 57.3, 1.06],
  [49.0, 57.3, 0.94],
  [56.5, 57.3, 1.04],
  [-25.5, 51.5, 1.0],
  [24.5, 51.5, 1.05],
  // Jl. Komp. Polri & canal banks (14)
  [-26.5, 44.0, 1.1],
  [-26.5, 34.0, 0.98],
  [-26.5, 24.0, 1.08],
  [-26.5, 12.0, 1.02],
  [-26.5, 2.0, 1.14],
  [-26.5, -8.0, 0.96],
  [-26.5, -18.0, 1.06],
  [-35.3, 44.0, 1.04],
  [-35.3, 32.0, 0.95],
  [-35.3, 20.0, 1.1],
  [-35.3, 4.0, 1.0],
  [-35.3, -8.0, 1.08],
  [-35.3, -20.0, 0.96],
  [-35.3, -32.0, 1.05],
  // Northwest & Campus perimeter dense grove (10)
  [-23.5, -22.0, 1.2],
  [-19.5, -23.0, 1.12],
  [-24.5, -17.0, 1.15],
  [-20.5, -18.5, 1.05],
  [-23.0, -12.0, 1.18],
  [-22.5, -4.0, 1.08],
  [24.5, -22.0, 1.06],
  [20.0, -22.5, 0.98],
  [25.0, -14.5, 1.1],
  [25.5, 18.5, 1.0],
];
const TREE_COUNT = TREE_COORDS.length; // 36

interface TrafficSpec {
  initX: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  colorIdx: number;
}

const TRAFFIC_CAR_SPECS: TrafficSpec[] = [
  // Jl. Gatot Subroto arterial lane (Z = +63, westbound -X)
  { initX: -85, z: 63.0, dir: -1, speed: 13.5, colorIdx: 0 },
  { initX: -38, z: 63.0, dir: -1, speed: 13.5, colorIdx: 2 },
  { initX: 12, z: 63.0, dir: -1, speed: 13.5, colorIdx: 4 },
  { initX: 56, z: 63.0, dir: -1, speed: 13.5, colorIdx: 1 },
  { initX: 98, z: 63.0, dir: -1, speed: 13.5, colorIdx: 6 },
  // Tol Dalam Kota westbound (Z = +79, -X)
  { initX: -94, z: 79.0, dir: -1, speed: 20.5, colorIdx: 3 },
  { initX: -48, z: 79.0, dir: -1, speed: 20.5, colorIdx: 0 },
  { initX: -2, z: 79.0, dir: -1, speed: 20.5, colorIdx: 5 },
  { initX: 44, z: 79.0, dir: -1, speed: 20.5, colorIdx: 1 },
  { initX: 90, z: 79.0, dir: -1, speed: 20.5, colorIdx: 8 },
  // Tol Dalam Kota eastbound (Z = +88, +X)
  { initX: -82, z: 88.0, dir: 1, speed: 22.0, colorIdx: 1 },
  { initX: -26, z: 88.0, dir: 1, speed: 22.0, colorIdx: 0 },
  { initX: 30, z: 88.0, dir: 1, speed: 22.0, colorIdx: 2 },
  { initX: 84, z: 88.0, dir: 1, speed: 22.0, colorIdx: 4 },
];
const TRAFFIC_CAR_COUNT = TRAFFIC_CAR_SPECS.length; // 14

const BUS_SPECS: Array<{ initX: number; z: number; dir: 1 | -1; speed: number }> = [
  { initX: -36, z: 68.0, dir: -1, speed: 11.0 },
  { initX: 72, z: 68.0, dir: -1, speed: 11.0 },
];
const BUS_COUNT = BUS_SPECS.length; // 2
const TRAFFIC_WRAP_HALF = 112;

const WHEEL_OFFSETS: Array<[number, number]> = [
  [-0.8, 1.18],
  [0.8, 1.18],
  [-0.8, -1.18],
  [0.8, -1.18],
];

const BUS_WHEEL_OFFSETS: Array<[number, number]> = [
  [-1.16, 3.6],
  [1.16, 3.6],
  [-1.16, -2.5],
  [1.16, -2.5],
  [-1.16, -3.9],
  [1.16, -3.9],
];

// Pre-allocated scratch helpers for zero-allocation useFrame
const _dummy = new THREE.Object3D();

function writeCarInstanceAt(
  i: number,
  x: number,
  yBase: number,
  z: number,
  rotY: number,
  bodyMesh: THREE.InstancedMesh | null,
  cabinMesh: THREE.InstancedMesh | null,
  wheelMesh: THREE.InstancedMesh | null,
  headMesh: THREE.InstancedMesh | null,
  tailMesh: THREE.InstancedMesh | null,
  shadowMesh: THREE.InstancedMesh | null,
): void {
  const sinY = Math.sin(rotY);
  const cosY = Math.cos(rotY);

  if (bodyMesh) {
    _dummy.position.set(x, yBase, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    bodyMesh.setMatrixAt(i, _dummy.matrix);
  }
  if (cabinMesh) {
    _dummy.position.set(x, yBase, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    cabinMesh.setMatrixAt(i, _dummy.matrix);
  }
  if (shadowMesh) {
    _dummy.position.set(x, yBase + 0.009, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    shadowMesh.setMatrixAt(i, _dummy.matrix);
  }
  if (wheelMesh) {
    for (let w = 0; w < 4; w++) {
      const lx = WHEEL_OFFSETS[w][0];
      const lz = WHEEL_OFFSETS[w][1];
      const wx = x + lx * cosY + lz * sinY;
      const wz = z - lx * sinY + lz * cosY;
      _dummy.position.set(wx, yBase + 0.28, wz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      wheelMesh.setMatrixAt(i * 4 + w, _dummy.matrix);
    }
  }
  if (headMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -0.56 : 0.56;
      const lz = 1.98;
      const hx = x + lx * cosY + lz * sinY;
      const hz = z - lx * sinY + lz * cosY;
      _dummy.position.set(hx, yBase + 0.52, hz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      headMesh.setMatrixAt(i * 2 + side, _dummy.matrix);
    }
  }
  if (tailMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -0.58 : 0.58;
      const lz = -1.98;
      const tx = x + lx * cosY + lz * sinY;
      const tz = z - lx * sinY + lz * cosY;
      _dummy.position.set(tx, yBase + 0.62, tz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      tailMesh.setMatrixAt(i * 2 + side, _dummy.matrix);
    }
  }
}

function writeBusInstanceAt(
  i: number,
  x: number,
  z: number,
  rotY: number,
  lowerMesh: THREE.InstancedMesh | null,
  upperMesh: THREE.InstancedMesh | null,
  glassMesh: THREE.InstancedMesh | null,
  wheelMesh: THREE.InstancedMesh | null,
  headMesh: THREE.InstancedMesh | null,
  tailMesh: THREE.InstancedMesh | null,
  shadowMesh: THREE.InstancedMesh | null,
): void {
  const sinY = Math.sin(rotY);
  const cosY = Math.cos(rotY);

  _dummy.position.set(x, 0, z);
  _dummy.rotation.set(0, rotY, 0);
  _dummy.scale.set(1, 1, 1);
  _dummy.updateMatrix();

  if (lowerMesh) lowerMesh.setMatrixAt(i, _dummy.matrix);
  if (upperMesh) upperMesh.setMatrixAt(i, _dummy.matrix);
  if (glassMesh) glassMesh.setMatrixAt(i, _dummy.matrix);

  if (shadowMesh) {
    _dummy.position.set(x, 0.012, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    shadowMesh.setMatrixAt(i, _dummy.matrix);
  }
  if (wheelMesh) {
    for (let w = 0; w < 6; w++) {
      const lx = BUS_WHEEL_OFFSETS[w][0];
      const lz = BUS_WHEEL_OFFSETS[w][1];
      const wx = x + lx * cosY + lz * sinY;
      const wz = z - lx * sinY + lz * cosY;
      _dummy.position.set(wx, 0.42, wz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1.3, 1.45, 1.45);
      _dummy.updateMatrix();
      wheelMesh.setMatrixAt(i * 6 + w, _dummy.matrix);
    }
  }
  if (headMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -0.88 : 0.88;
      const lz = 5.6;
      const hx = x + lx * cosY + lz * sinY;
      const hz = z - lx * sinY + lz * cosY;
      _dummy.position.set(hx, 0.78, hz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      headMesh.setMatrixAt(i * 2 + side, _dummy.matrix);
    }
  }
  if (tailMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -0.92 : 0.92;
      const lz = -5.6;
      const tx = x + lx * cosY + lz * sinY;
      const tz = z - lx * sinY + lz * cosY;
      _dummy.position.set(tx, 0.92, tz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      tailMesh.setMatrixAt(i * 2 + side, _dummy.matrix);
    }
  }
}

/**
 * GPU-Instanced 40 Parked Cars, 36 Tropical Shade Trees, and Live Jl. Gatot Subroto /
 * Tol Dalam Kota Traffic Simulation (14 streamlined cars + 2 TransJakarta buses).
 */
export function ExteriorInstancedAssets({
  isDaylight,
  simulationActive,
}: ExteriorInstancedAssetsProps) {
  const carBodyGeo = useMemo(() => getCarBodyGeometry(), []);
  const carCabinGeo = useMemo(() => getCarCabinGeometry(), []);
  const carWheelGeo = useMemo(() => getCarWheelGeometry(), []);
  const carShadowGeo = useMemo(() => getGroundShadowGeometry(2.15, 4.15), []);

  const busLowerGeo = useMemo(
    () => getBusBodyPartGeometry("tj_bus_lower_v1", 11.1, 0.98, 2.46, 0.36, 0.08),
    [],
  );
  const busUpperGeo = useMemo(
    () => getBusBodyPartGeometry("tj_bus_upper_v1", 11.0, 1.56, 2.42, 1.34, 0.08),
    [],
  );
  const busGlassGeo = useMemo(
    () => getBusBodyPartGeometry("tj_bus_glass_v1", 10.6, 1.02, 2.48, 1.44, 0.04),
    [],
  );
  const busShadowGeo = useMemo(() => getGroundShadowGeometry(2.9, 11.8), []);

  // 40 Parked Cars (6 InstancedMeshes)
  const parkedBodyRef = useRef<THREE.InstancedMesh>(null);
  const parkedCabinRef = useRef<THREE.InstancedMesh>(null);
  const parkedWheelRef = useRef<THREE.InstancedMesh>(null);
  const parkedHeadlightRef = useRef<THREE.InstancedMesh>(null);
  const parkedTaillightRef = useRef<THREE.InstancedMesh>(null);
  const parkedShadowRef = useRef<THREE.InstancedMesh>(null);

  // 36 Tropical Shade Trees (3 InstancedMeshes)
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeLowerRef = useRef<THREE.InstancedMesh>(null);
  const treeUpperRef = useRef<THREE.InstancedMesh>(null);

  // 14 Traffic Cars (6 InstancedMeshes)
  const trafficBodyRef = useRef<THREE.InstancedMesh>(null);
  const trafficCabinRef = useRef<THREE.InstancedMesh>(null);
  const trafficWheelRef = useRef<THREE.InstancedMesh>(null);
  const trafficHeadlightRef = useRef<THREE.InstancedMesh>(null);
  const trafficTaillightRef = useRef<THREE.InstancedMesh>(null);
  const trafficShadowRef = useRef<THREE.InstancedMesh>(null);

  // 2 TransJakarta Buses (7 InstancedMeshes)
  const busLowerRef = useRef<THREE.InstancedMesh>(null);
  const busUpperRef = useRef<THREE.InstancedMesh>(null);
  const busGlassRef = useRef<THREE.InstancedMesh>(null);
  const busWheelRef = useRef<THREE.InstancedMesh>(null);
  const busHeadlightRef = useRef<THREE.InstancedMesh>(null);
  const busTaillightRef = useRef<THREE.InstancedMesh>(null);
  const busShadowRef = useRef<THREE.InstancedMesh>(null);

  // Mutable float arrays for zero-allocation traffic updates
  const carPositionsRef = useRef<Float32Array>(
    Float32Array.from(TRAFFIC_CAR_SPECS, (s) => s.initX),
  );
  const busPositionsRef = useRef<Float32Array>(
    Float32Array.from(BUS_SPECS, (s) => s.initX),
  );

  // Static layout initialization (40 parked cars + 36 trees + initial traffic positions)
  useLayoutEffect(() => {
    const colTemp = new THREE.Color();

    // 1. 40 Parked Cars
    let pIdx = 0;
    for (let r = 0; r < PARKING_ROWS_Z.length; r++) {
      for (let c = 0; c < PARKING_COLS_X.length; c++) {
        const hash = (r * 13 + c * 29) % 17;
        const jx = ((hash % 5) - 2) * 0.025;
        const jz = (((hash >> 2) % 3) - 1) * 0.03;
        const jRot = ((hash % 7) - 3) * 0.008;

        const cx = PARKING_COLS_X[c] + jx;
        const cz = PARKING_ROWS_Z[r] + jz;
        const rotY = PARKING_ROW_ROT[r] + jRot;

        writeCarInstanceAt(
          pIdx,
          cx,
          0.02,
          cz,
          rotY,
          parkedBodyRef.current,
          parkedCabinRef.current,
          parkedWheelRef.current,
          parkedHeadlightRef.current,
          parkedTaillightRef.current,
          parkedShadowRef.current,
        );

        if (parkedBodyRef.current) {
          colTemp.set(CAR_PALETTE[(r * 7 + c * 3) % CAR_PALETTE.length]);
          parkedBodyRef.current.setColorAt(pIdx, colTemp);
        }
        pIdx++;
      }
    }
    if (parkedBodyRef.current) {
      parkedBodyRef.current.instanceMatrix.needsUpdate = true;
      if (parkedBodyRef.current.instanceColor) {
        parkedBodyRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (parkedCabinRef.current) parkedCabinRef.current.instanceMatrix.needsUpdate = true;
    if (parkedWheelRef.current) parkedWheelRef.current.instanceMatrix.needsUpdate = true;
    if (parkedHeadlightRef.current) parkedHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (parkedTaillightRef.current) parkedTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (parkedShadowRef.current) parkedShadowRef.current.instanceMatrix.needsUpdate = true;

    // 2. 36 Tropical Shade Trees
    const lowerGreensDay = ["#2d5e32", "#356b3a", "#26502b", "#3f7a43"];
    const upperGreensDay = ["#3d7a42", "#478a4b", "#326937", "#529855"];
    const lowerGreensNight = ["#17321a", "#1b3a1f", "#132915", "#204224"];
    const upperGreensNight = ["#1f4123", "#254c29", "#19361c", "#2a572f"];

    TREE_COORDS.forEach(([tx, tz, sc], idx) => {
      const yaw = ((idx * 73) % 360) * (Math.PI / 180);
      if (treeTrunkRef.current) {
        _dummy.position.set(tx, 1.4 * sc, tz);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        treeTrunkRef.current.setMatrixAt(idx, _dummy.matrix);
      }
      if (treeLowerRef.current) {
        _dummy.position.set(tx, 3.65 * sc, tz);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.set(1.18 * sc, 0.78 * sc, 1.12 * sc);
        _dummy.updateMatrix();
        treeLowerRef.current.setMatrixAt(idx, _dummy.matrix);
        colTemp.set(
          (isDaylight ? lowerGreensDay : lowerGreensNight)[idx % 4],
        );
        treeLowerRef.current.setColorAt(idx, colTemp);
      }
      if (treeUpperRef.current) {
        _dummy.position.set(tx + Math.sin(yaw) * 0.25, 4.75 * sc, tz + Math.cos(yaw) * 0.25);
        _dummy.rotation.set(0, yaw + 0.7, 0);
        _dummy.scale.set(1.02 * sc, 0.85 * sc, 0.96 * sc);
        _dummy.updateMatrix();
        treeUpperRef.current.setMatrixAt(idx, _dummy.matrix);
        colTemp.set(
          (isDaylight ? upperGreensDay : upperGreensNight)[idx % 4],
        );
        treeUpperRef.current.setColorAt(idx, colTemp);
      }
    });
    if (treeTrunkRef.current) treeTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (treeLowerRef.current) {
      treeLowerRef.current.instanceMatrix.needsUpdate = true;
      if (treeLowerRef.current.instanceColor) {
        treeLowerRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (treeUpperRef.current) {
      treeUpperRef.current.instanceMatrix.needsUpdate = true;
      if (treeUpperRef.current.instanceColor) {
        treeUpperRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 3. Initial Traffic Cars & TransJakarta Buses
    const carX = carPositionsRef.current;
    for (let i = 0; i < TRAFFIC_CAR_COUNT; i++) {
      const spec = TRAFFIC_CAR_SPECS[i];
      writeCarInstanceAt(
        i,
        carX[i],
        0.0,
        spec.z,
        spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        trafficBodyRef.current,
        trafficCabinRef.current,
        trafficWheelRef.current,
        trafficHeadlightRef.current,
        trafficTaillightRef.current,
        trafficShadowRef.current,
      );
      if (trafficBodyRef.current) {
        colTemp.set(CAR_PALETTE[spec.colorIdx % CAR_PALETTE.length]);
        trafficBodyRef.current.setColorAt(i, colTemp);
      }
    }
    if (trafficBodyRef.current) {
      trafficBodyRef.current.instanceMatrix.needsUpdate = true;
      if (trafficBodyRef.current.instanceColor) {
        trafficBodyRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (trafficCabinRef.current) trafficCabinRef.current.instanceMatrix.needsUpdate = true;
    if (trafficWheelRef.current) trafficWheelRef.current.instanceMatrix.needsUpdate = true;
    if (trafficHeadlightRef.current) trafficHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (trafficTaillightRef.current) trafficTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (trafficShadowRef.current) trafficShadowRef.current.instanceMatrix.needsUpdate = true;

    const busX = busPositionsRef.current;
    for (let b = 0; b < BUS_COUNT; b++) {
      const bSpec = BUS_SPECS[b];
      writeBusInstanceAt(
        b,
        busX[b],
        bSpec.z,
        bSpec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        busLowerRef.current,
        busUpperRef.current,
        busGlassRef.current,
        busWheelRef.current,
        busHeadlightRef.current,
        busTaillightRef.current,
        busShadowRef.current,
      );
    }
    if (busLowerRef.current) busLowerRef.current.instanceMatrix.needsUpdate = true;
    if (busUpperRef.current) busUpperRef.current.instanceMatrix.needsUpdate = true;
    if (busGlassRef.current) busGlassRef.current.instanceMatrix.needsUpdate = true;
    if (busWheelRef.current) busWheelRef.current.instanceMatrix.needsUpdate = true;
    if (busHeadlightRef.current) busHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (busTaillightRef.current) busTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (busShadowRef.current) busShadowRef.current.instanceMatrix.needsUpdate = true;
  }, [isDaylight]);

  // Single zero-allocation useFrame driving 14 traffic vehicles + 2 TransJakarta buses
  useFrame((_, rawDelta) => {
    if (!simulationActive) return;
    const dt = Math.min(rawDelta, 0.05);

    const carX = carPositionsRef.current;
    for (let i = 0; i < TRAFFIC_CAR_COUNT; i++) {
      const spec = TRAFFIC_CAR_SPECS[i];
      let nextX = carX[i] + spec.dir * spec.speed * dt;
      if (nextX > TRAFFIC_WRAP_HALF) nextX = -TRAFFIC_WRAP_HALF;
      else if (nextX < -TRAFFIC_WRAP_HALF) nextX = TRAFFIC_WRAP_HALF;
      carX[i] = nextX;

      writeCarInstanceAt(
        i,
        nextX,
        0.0,
        spec.z,
        spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        trafficBodyRef.current,
        trafficCabinRef.current,
        trafficWheelRef.current,
        trafficHeadlightRef.current,
        trafficTaillightRef.current,
        trafficShadowRef.current,
      );
    }
    if (trafficBodyRef.current) trafficBodyRef.current.instanceMatrix.needsUpdate = true;
    if (trafficCabinRef.current) trafficCabinRef.current.instanceMatrix.needsUpdate = true;
    if (trafficWheelRef.current) trafficWheelRef.current.instanceMatrix.needsUpdate = true;
    if (trafficHeadlightRef.current) trafficHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (trafficTaillightRef.current) trafficTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (trafficShadowRef.current) trafficShadowRef.current.instanceMatrix.needsUpdate = true;

    const busX = busPositionsRef.current;
    for (let b = 0; b < BUS_COUNT; b++) {
      const bSpec = BUS_SPECS[b];
      let nextX = busX[b] + bSpec.dir * bSpec.speed * dt;
      if (nextX > TRAFFIC_WRAP_HALF) nextX = -TRAFFIC_WRAP_HALF;
      else if (nextX < -TRAFFIC_WRAP_HALF) nextX = TRAFFIC_WRAP_HALF;
      busX[b] = nextX;

      writeBusInstanceAt(
        b,
        nextX,
        bSpec.z,
        bSpec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        busLowerRef.current,
        busUpperRef.current,
        busGlassRef.current,
        busWheelRef.current,
        busHeadlightRef.current,
        busTaillightRef.current,
        busShadowRef.current,
      );
    }
    if (busLowerRef.current) busLowerRef.current.instanceMatrix.needsUpdate = true;
    if (busUpperRef.current) busUpperRef.current.instanceMatrix.needsUpdate = true;
    if (busGlassRef.current) busGlassRef.current.instanceMatrix.needsUpdate = true;
    if (busWheelRef.current) busWheelRef.current.instanceMatrix.needsUpdate = true;
    if (busHeadlightRef.current) busHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (busTaillightRef.current) busTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (busShadowRef.current) busShadowRef.current.instanceMatrix.needsUpdate = true;
  });

  const parkedHeadEmissive = isDaylight ? 0.05 : 0.25;
  const trafficHeadEmissive = isDaylight ? 0.2 : 1.1;
  const trafficTailEmissive = isDaylight ? 0.25 : 0.95;

  return (
    <group>
      {/* ==================== 1. GPU-INSTANCED 40 PARKED CARS (6 InstancedMeshes) ==================== */}
      <instancedMesh
        ref={parkedBodyRef}
        args={[carBodyGeo, undefined, PARKED_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.42} roughness={0.28} />
      </instancedMesh>
      <instancedMesh
        ref={parkedCabinRef}
        args={[carCabinGeo, undefined, PARKED_COUNT]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.14} />
      </instancedMesh>
      <instancedMesh
        ref={parkedWheelRef}
        args={[carWheelGeo, undefined, PARKED_COUNT * 4]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={parkedHeadlightRef}
        args={[undefined, undefined, PARKED_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.3, 0.11, 0.06]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={parkedHeadEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={parkedTaillightRef}
        args={[undefined, undefined, PARKED_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.32, 0.11, 0.06]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.15} />
      </instancedMesh>
      <instancedMesh
        ref={parkedShadowRef}
        args={[carShadowGeo, undefined, PARKED_COUNT]}
        frustumCulled={false}
      >
        <meshBasicMaterial color="#090d16" transparent opacity={0.34} depthWrite={false} />
      </instancedMesh>

      {/* ==================== 2. GPU-INSTANCED 36 TROPICAL SHADE TREES (3 InstancedMeshes) ==================== */}
      <instancedMesh
        ref={treeTrunkRef}
        args={[undefined, undefined, TREE_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.16, 0.25, 2.8, 8]} />
        <meshStandardMaterial color={isDaylight ? "#5c4033" : "#3a2820"} roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={treeLowerRef}
        args={[undefined, undefined, TREE_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1.88, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.86} />
      </instancedMesh>
      <instancedMesh
        ref={treeUpperRef}
        args={[undefined, undefined, TREE_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1.42, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.84} />
      </instancedMesh>

      {/* ==================== 3. JL. GATOT SUBROTO & TOL DALAM KOTA TRAFFIC (14 CARS + 2 BUSES) ==================== */}
      <instancedMesh
        ref={trafficBodyRef}
        args={[carBodyGeo, undefined, TRAFFIC_CAR_COUNT]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.44} roughness={0.26} />
      </instancedMesh>
      <instancedMesh
        ref={trafficCabinRef}
        args={[carCabinGeo, undefined, TRAFFIC_CAR_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.14} />
      </instancedMesh>
      <instancedMesh
        ref={trafficWheelRef}
        args={[carWheelGeo, undefined, TRAFFIC_CAR_COUNT * 4]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={trafficHeadlightRef}
        args={[undefined, undefined, TRAFFIC_CAR_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.3, 0.12, 0.07]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={trafficHeadEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={trafficTaillightRef}
        args={[undefined, undefined, TRAFFIC_CAR_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.32, 0.12, 0.07]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={trafficTailEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={trafficShadowRef}
        args={[carShadowGeo, undefined, TRAFFIC_CAR_COUNT]}
        frustumCulled={false}
      >
        <meshBasicMaterial color="#090d16" transparent opacity={0.34} depthWrite={false} />
      </instancedMesh>

      {/* 2 Blue-White TransJakarta Buses */}
      <instancedMesh
        ref={busLowerRef}
        args={[busLowerGeo, undefined, BUS_COUNT]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#1d4ed8" metalness={0.32} roughness={0.34} />
      </instancedMesh>
      <instancedMesh
        ref={busUpperRef}
        args={[busUpperGeo, undefined, BUS_COUNT]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#f8fafc" metalness={0.22} roughness={0.36} />
      </instancedMesh>
      <instancedMesh
        ref={busGlassRef}
        args={[busGlassGeo, undefined, BUS_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.14} />
      </instancedMesh>
      <instancedMesh
        ref={busWheelRef}
        args={[carWheelGeo, undefined, BUS_COUNT * 6]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#18181b" roughness={0.86} />
      </instancedMesh>
      <instancedMesh
        ref={busHeadlightRef}
        args={[undefined, undefined, BUS_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.36, 0.16, 0.08]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={trafficHeadEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={busTaillightRef}
        args={[undefined, undefined, BUS_COUNT * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.36, 0.16, 0.08]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={trafficTailEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={busShadowRef}
        args={[busShadowGeo, undefined, BUS_COUNT]}
        frustumCulled={false}
      >
        <meshBasicMaterial color="#090d16" transparent opacity={0.38} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}

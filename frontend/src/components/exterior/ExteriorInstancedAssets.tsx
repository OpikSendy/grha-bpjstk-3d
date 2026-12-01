"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PODIUM_Y } from "@/data/buildingConfig";

export interface ExteriorInstancedAssetsProps {
  isDaylight: boolean;
  simulationActive: boolean;
}

type VehicleType = 0 | 1 | 2; // 0 = Sedan, 1 = MPV (Innova-style), 2 = SUV (Fortuner-style)

interface VehicleMetrics {
  wheelX: number;
  wheelZ: number;
  wheelY: number;
  wheelScale: number;
  headY: number;
  tailY: number;
  lightZ: number;
  lightX: number;
}

const VEHICLE_METRICS: Record<VehicleType, VehicleMetrics> = {
  0: {
    wheelX: 0.78,
    wheelZ: 1.12,
    wheelY: 0.27,
    wheelScale: 0.96,
    headY: 0.52,
    tailY: 0.62,
    lightZ: 1.84,
    lightX: 0.54,
  },
  1: {
    wheelX: 0.83,
    wheelZ: 1.2,
    wheelY: 0.29,
    wheelScale: 1.04,
    headY: 0.6,
    tailY: 0.74,
    lightZ: 1.9,
    lightX: 0.58,
  },
  2: {
    wheelX: 0.87,
    wheelZ: 1.22,
    wheelY: 0.33,
    wheelScale: 1.16,
    headY: 0.72,
    tailY: 0.84,
    lightZ: 1.92,
    lightX: 0.62,
  },
};

const assetGeomCache = new Map<string, THREE.BufferGeometry>();

// ==================== CACHED EXTRUDED VEHICLE & ASSET GEOMETRIES ====================
function getSedanBodyGeometry(): THREE.BufferGeometry {
  const key = "sedan_body_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.76, 0.24);
  s.lineTo(1.76, 0.24);
  s.lineTo(1.8, 0.48);
  s.lineTo(1.64, 0.64);
  s.lineTo(0.86, 0.83);
  s.lineTo(-1.34, 0.85);
  s.lineTo(-1.74, 0.76);
  s.lineTo(-1.8, 0.46);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.78);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getSedanCabinGeometry(): THREE.BufferGeometry {
  const key = "sedan_cabin_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.18, 0.82);
  s.lineTo(0.8, 0.82);
  s.lineTo(0.32, 1.34);
  s.lineTo(-0.76, 1.34);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.64);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getMpvBodyGeometry(): THREE.BufferGeometry {
  const key = "mpv_body_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.82, 0.28);
  s.lineTo(1.82, 0.28);
  s.lineTo(1.86, 0.56);
  s.lineTo(1.68, 0.76);
  s.lineTo(0.96, 0.9);
  s.lineTo(-1.82, 0.92);
  s.lineTo(-1.86, 0.52);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.83);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getMpvCabinGeometry(): THREE.BufferGeometry {
  const key = "mpv_cabin_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.74, 0.89);
  s.lineTo(0.92, 0.89);
  s.lineTo(0.36, 1.62);
  s.lineTo(-1.54, 1.62);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.72);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getSuvBodyGeometry(): THREE.BufferGeometry {
  const key = "suv_body_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.84, 0.36);
  s.lineTo(1.84, 0.36);
  s.lineTo(1.88, 0.66);
  s.lineTo(1.76, 0.94);
  s.lineTo(0.86, 1.0);
  s.lineTo(-1.84, 1.0);
  s.lineTo(-1.88, 0.62);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.74,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.87);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getSuvCabinGeometry(): THREE.BufferGeometry {
  const key = "suv_cabin_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-1.68, 0.98);
  s.lineTo(0.82, 0.98);
  s.lineTo(0.36, 1.76);
  s.lineTo(-1.42, 1.76);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.75);
  g.rotateY(-Math.PI / 2);
  assetGeomCache.set(key, g);
  return g;
}

function getMotorBodyGeometry(): THREE.BufferGeometry {
  const key = "scooter_body_v4";
  const hit = assetGeomCache.get(key);
  if (hit) return hit;

  // Indonesian commuter scooter silhouette (front at +x -> +Z after rotateY)
  const s = new THREE.Shape();
  s.moveTo(-0.82, 0.34);
  s.lineTo(0.76, 0.34);
  s.lineTo(0.84, 0.88);
  s.lineTo(0.54, 1.02);
  s.lineTo(0.32, 0.62);
  s.lineTo(-0.18, 0.64);
  s.lineTo(-0.78, 0.78);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  g.translate(0, 0, -0.22);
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
const PARKING_ROWS_Z = [31.9, 36.1, 43.0, 47.2];
const PARKING_ROW_ROT = [Math.PI, 0, Math.PI, 0];
const PARKING_COLS_X = Array.from({ length: 10 }, (_, i) => -21.0 + i * 2.55);

const CAR_PALETTE = [
  "#f1f5f9", // Pearl White
  "#94a3b8", // Metallic Silver
  "#334155", // Gunmetal Grey
  "#1e293b", // Obsidian Black
  "#1e3a8a", // Deep Navy
  "#7f1d1d", // Burgundy
  "#cbd5b8", // Warm Champagne
  "#14532d", // Forest Green
  "#3b5978", // Steel Blue
];

const MOTOR_PALETTE = [
  "#18181b", // Matte Black
  "#f8fafc", // Pearl White
  "#991b1b", // Crimson Red
  "#1e3a8a", // Navy Blue
  "#475569", // Matte Grey
  "#065f46", // Matte Green
];

interface ParkedVehicleSpec {
  x: number;
  z: number;
  rotY: number;
  vType: VehicleType;
  typeIdx: number;
  colorHex: string;
}

function buildParkedVehicles(): {
  all: ParkedVehicleSpec[];
  counts: [number, number, number];
} {
  const all: ParkedVehicleSpec[] = [];
  const counts: [number, number, number] = [0, 0, 0];

  // 40 Front Parking Plaza Vehicles (deterministic Sedan / MPV / SUV mix)
  for (let r = 0; r < PARKING_ROWS_Z.length; r++) {
    for (let c = 0; c < PARKING_COLS_X.length; c++) {
      const hash = (r * 13 + c * 29) % 17;
      const jx = ((hash % 5) - 2) * 0.022;
      const jz = (((hash >> 2) % 3) - 1) * 0.025;
      const jRot = ((hash % 7) - 3) * 0.008;

      const mod = (r * 5 + c * 7) % 10;
      const vType: VehicleType = mod < 4 ? 0 : mod < 8 ? 1 : 2;
      const typeIdx = counts[vType]++;

      all.push({
        x: PARKING_COLS_X[c] + jx,
        z: PARKING_ROWS_Z[r] + jz,
        rotY: PARKING_ROW_ROT[r] + jRot,
        vType,
        typeIdx,
        colorHex: CAR_PALETTE[(r * 7 + c * 3) % CAR_PALETTE.length],
      });
    }
  }

  // 6 Rear Paving Service Yard Parked Vehicles (Z = -31.0, matching Phase 1 rear stalls)
  for (let b = 0; b < 6; b++) {
    const vType: VehicleType = b % 3 === 0 ? 1 : b % 3 === 1 ? 2 : 0;
    const typeIdx = counts[vType]++;
    all.push({
      x: -14.725 + b * 2.55,
      z: -31.0,
      rotY: 0,
      vType,
      typeIdx,
      colorHex: CAR_PALETTE[(b * 4 + 1) % CAR_PALETTE.length],
    });
  }

  // 10 East Operational & VIP Direksi/Deputi Vehicles (X = +31.6, Z: -6.0..+15.6 + 2 under ACP bridge)
  for (let v = 0; v < 8; v++) {
    const vType: VehicleType = v % 2 === 0 ? 2 : 1; // Executive black SUVs & operational MPVs
    const typeIdx = counts[vType]++;
    all.push({
      x: 31.6,
      z: -5.85 + v * 2.7,
      rotY: -Math.PI / 2,
      vType,
      typeIdx,
      colorHex: v < 4 ? "#1e293b" : v === 5 ? "#14532d" : "#f1f5f9",
    });
  }
  // 2 Operational Vehicles parked in covered East Bay beneath ACP Connecting Bridge (image_9aa9e8.jpg)
  for (let e = 0; e < 2; e++) {
    const vType: VehicleType = e === 0 ? 1 : 2;
    const typeIdx = counts[vType]++;
    all.push({
      x: 19.6 + e * 2.45,
      z: 14.5,
      rotY: 0,
      vType,
      typeIdx,
      colorHex: e === 0 ? "#14532d" : "#1e293b",
    });
  }

  return { all, counts };
}

// 35 Rear Parked Motorcycles in Rear Motor Zone (X: -14..+6, Z: -26.5..-21.8)
interface MotorSpec {
  x: number;
  z: number;
  rotY: number;
  colorHex: string;
}

const MOTOR_SPECS: MotorSpec[] = (() => {
  const list: MotorSpec[] = [];
  // North Row: 18 bikes
  for (let i = 0; i < 18; i++) {
    list.push({
      x: -13.1 + i * 1.07,
      z: -25.35,
      rotY: ((i % 3) - 1) * 0.06,
      colorHex: MOTOR_PALETTE[i % MOTOR_PALETTE.length],
    });
  }
  // South Row: 17 bikes
  for (let i = 0; i < 17; i++) {
    list.push({
      x: -12.75 + i * 1.1,
      z: -22.95,
      rotY: Math.PI + ((i % 3) - 1) * 0.06,
      colorHex: MOTOR_PALETTE[(i * 2 + 1) % MOTOR_PALETTE.length],
    });
  }
  return list;
})();
const MOTOR_COUNT = MOTOR_SPECS.length; // 35

// 42 Organic Tropical Shade Trees (cleared of relocated canal, left/rear stalls, VIP parking & Mess)
const TREE_COORDS: Array<[number, number, number]> = [
  // Jl. Gatot Subroto sidewalk (12)
  [-51.5, 57.3, 1.12],
  [-38.5, 57.3, 0.98],
  [-24.5, 57.3, 1.08],
  [-19.5, 57.3, 0.96],
  [21.8, 57.3, 1.06],
  [27.5, 57.3, 1.14],
  [36.5, 57.3, 1.0],
  [43.0, 57.3, 1.08],
  [50.0, 57.3, 0.96],
  [57.0, 57.3, 1.04],
  [-25.5, 51.5, 1.02],
  [24.5, 51.5, 1.08],
  // West Perimeter & West Bank of Relocated Canal (X = -26.5 & X = -48.5) (16)
  [-26.5, 50.2, 1.08],
  [-26.5, 29.2, 1.02],
  [-26.5, 24.0, 1.12],
  [-26.5, 12.0, 1.08],
  [-26.5, 2.0, 1.16],
  [-26.5, -8.0, 1.02],
  [-26.5, -13.0, 1.08],
  [-48.5, 44.0, 1.1],
  [-48.5, 34.0, 1.04],
  [-48.5, 22.0, 1.16],
  [-48.5, 10.0, 1.08],
  [-48.5, -2.0, 1.14],
  [-48.5, -14.0, 1.06],
  [-48.5, -26.0, 1.12],
  [-48.5, -36.0, 1.14],
  [-39.2, 46.0, 1.04],
  // Rear Jl. Komp. Polri & Campus Perimeter Grove (14 — clear of VIP Parking & Mess)
  [-24.5, -35.6, 1.14],
  [-10.5, -35.6, 1.1],
  [2.5, -35.6, 1.14],
  [14.5, -35.6, 1.06],
  [28.5, -35.6, 1.12],
  [-24.2, -16.8, 1.14],
  [-23.2, -10.5, 1.1],
  [-23.0, -3.0, 1.08],
  [11.5, -25.0, 1.04],
  [39.2, -24.0, 1.12],
  [39.2, -10.0, 1.08],
  [39.2, 8.0, 1.1],
  [39.2, 24.0, 1.06],
  [39.2, 42.0, 1.08],
];
const TREE_COUNT = TREE_COORDS.length; // 42

// 6 Sculpted Multi-Tier Cloud-Pruned Bonsais (cleared of Front Stairs #1 at X: -6.5..-1.5)
const BONSAI_SPECS: Array<[number, number, number]> = [
  [-16.2, 27.08, 0.96],
  [-11.6, 27.08, 1.06],
  [-7.8, 27.08, 0.94],
  [4.8, 27.08, 1.04],
  [11.0, 27.08, 1.18],
  [14.8, 27.08, 1.12],
];
const BONSAI_COUNT = BONSAI_SPECS.length; // 6

// 8 Blue Tarp Street Vendor Stalls:
// 5 along LEFT edge of Jl. Komp. Polri (X = -38.4, backing onto canal at X: -46.8..-40.2)
// 3 along Rear Jl. Komp. Polri turning loop (Z = -41.4)
const STALL_COORDS: Array<[number, number, number]> = [
  [-38.4, -16.0, 0],
  [-38.4, -7.5, 0],
  [-38.4, 1.5, 0],
  [-38.4, 10.5, 0],
  [-38.4, 19.5, 0],
  [-29.0, -41.4, Math.PI / 2],
  [-24.2, -41.4, Math.PI / 2],
  [-19.4, -41.4, Math.PI / 2],
];
const STALL_COUNT = STALL_COORDS.length; // 5

interface TrafficSpec {
  initX: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  colorIdx: number;
  vType: VehicleType;
  typeIdx: number;
}

const RAW_TRAFFIC_SPECS: Array<{
  initX: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  colorIdx: number;
  vType: VehicleType;
}> = [
  // Jl. Gatot Subroto arterial lane (Z = +63, westbound -X)
  { initX: -85, z: 63.0, dir: -1, speed: 13.5, colorIdx: 0, vType: 1 },
  { initX: -38, z: 63.0, dir: -1, speed: 13.5, colorIdx: 2, vType: 0 },
  { initX: 12, z: 63.0, dir: -1, speed: 13.5, colorIdx: 4, vType: 2 },
  { initX: 56, z: 63.0, dir: -1, speed: 13.5, colorIdx: 1, vType: 1 },
  { initX: 98, z: 63.0, dir: -1, speed: 13.5, colorIdx: 6, vType: 0 },
  // Tol Dalam Kota westbound (Z = +79, -X)
  { initX: -94, z: 79.0, dir: -1, speed: 20.5, colorIdx: 3, vType: 2 },
  { initX: -48, z: 79.0, dir: -1, speed: 20.5, colorIdx: 0, vType: 1 },
  { initX: -2, z: 79.0, dir: -1, speed: 20.5, colorIdx: 5, vType: 0 },
  { initX: 44, z: 79.0, dir: -1, speed: 20.5, colorIdx: 1, vType: 1 },
  { initX: 90, z: 79.0, dir: -1, speed: 20.5, colorIdx: 8, vType: 0 },
  // Tol Dalam Kota eastbound (Z = +88, +X)
  { initX: -82, z: 88.0, dir: 1, speed: 22.0, colorIdx: 1, vType: 0 },
  { initX: -26, z: 88.0, dir: 1, speed: 22.0, colorIdx: 0, vType: 2 },
  { initX: 30, z: 88.0, dir: 1, speed: 22.0, colorIdx: 2, vType: 1 },
  { initX: 84, z: 88.0, dir: 1, speed: 22.0, colorIdx: 4, vType: 0 },
];

const TRAFFIC_TYPE_COUNTS: [number, number, number] = [0, 0, 0];
const TRAFFIC_CAR_SPECS: TrafficSpec[] = RAW_TRAFFIC_SPECS.map((s) => ({
  ...s,
  typeIdx: TRAFFIC_TYPE_COUNTS[s.vType]++,
}));
const TRAFFIC_CAR_COUNT = TRAFFIC_CAR_SPECS.length; // 14

const BUS_SPECS: Array<{ initX: number; z: number; dir: 1 | -1; speed: number }> = [
  { initX: -36, z: 68.0, dir: -1, speed: 11.0 },
  { initX: 72, z: 68.0, dir: -1, speed: 11.0 },
];
const BUS_COUNT = BUS_SPECS.length; // 2
const TRAFFIC_WRAP_HALF = 112;

const BUS_WHEEL_OFFSETS: Array<[number, number]> = [
  [-1.16, 3.6],
  [1.16, 3.6],
  [-1.16, -2.5],
  [1.16, -2.5],
  [-1.16, -3.9],
  [1.16, -3.9],
];

// Pre-allocated scratch helper for zero-allocation useFrame
const _dummy = new THREE.Object3D();

function writeVehicleInstanceAt(
  globalIdx: number,
  typeLocalIdx: number,
  vType: VehicleType,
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
  const m = VEHICLE_METRICS[vType];
  const sinY = Math.sin(rotY);
  const cosY = Math.cos(rotY);

  if (bodyMesh) {
    _dummy.position.set(x, yBase, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    bodyMesh.setMatrixAt(typeLocalIdx, _dummy.matrix);
  }
  if (cabinMesh) {
    _dummy.position.set(x, yBase, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    cabinMesh.setMatrixAt(typeLocalIdx, _dummy.matrix);
  }
  if (shadowMesh) {
    _dummy.position.set(x, yBase + 0.009, z);
    _dummy.rotation.set(0, rotY, 0);
    _dummy.scale.set(vType === 2 ? 1.08 : 1.0, 1, 1);
    _dummy.updateMatrix();
    shadowMesh.setMatrixAt(globalIdx, _dummy.matrix);
  }
  if (wheelMesh) {
    const wheelOffsets: Array<[number, number]> = [
      [-m.wheelX, m.wheelZ],
      [m.wheelX, m.wheelZ],
      [-m.wheelX, -m.wheelZ],
      [m.wheelX, -m.wheelZ],
    ];
    for (let w = 0; w < 4; w++) {
      const lx = wheelOffsets[w][0];
      const lz = wheelOffsets[w][1];
      const wx = x + lx * cosY + lz * sinY;
      const wz = z - lx * sinY + lz * cosY;
      _dummy.position.set(wx, yBase + m.wheelY, wz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(m.wheelScale, m.wheelScale, m.wheelScale);
      _dummy.updateMatrix();
      wheelMesh.setMatrixAt(globalIdx * 4 + w, _dummy.matrix);
    }
  }
  if (headMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -m.lightX : m.lightX;
      const lz = m.lightZ;
      const hx = x + lx * cosY + lz * sinY;
      const hz = z - lx * sinY + lz * cosY;
      _dummy.position.set(hx, yBase + m.headY, hz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      headMesh.setMatrixAt(globalIdx * 2 + side, _dummy.matrix);
    }
  }
  if (tailMesh) {
    for (let side = 0; side < 2; side++) {
      const lx = side === 0 ? -m.lightX : m.lightX;
      const lz = -m.lightZ;
      const tx = x + lx * cosY + lz * sinY;
      const tz = z - lx * sinY + lz * cosY;
      _dummy.position.set(tx, yBase + m.tailY, tz);
      _dummy.rotation.set(0, rotY, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      tailMesh.setMatrixAt(globalIdx * 2 + side, _dummy.matrix);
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
 * Phase 4 GPU-Instanced Exterior Assets:
 * - 46 Parked Cars (40 Front + 6 Rear) across 3 silhouettes: Sedan, MPV (Innova-style), SUV (Fortuner-style)
 * - 35 Parked Motorcycles in Rear Motor Bay
 * - 42 Organic Multi-Cluster Tropical Shade Trees + 6 Sculpted Podium Bonsais
 * - 5 Canal-Side Blue Tarp Stalls (Gerobak Tenda Biru along Jl. Komp. Polri)
 * - Live Jl. Gatot Subroto & Tol Dalam Kota Traffic (14 mixed Sedan/MPV/SUV + 2 TransJakarta buses)
 */
export function ExteriorInstancedAssets({
  isDaylight,
  simulationActive,
}: ExteriorInstancedAssetsProps) {
  const parkedData = useMemo(() => buildParkedVehicles(), []);
  const parkedTotal = parkedData.all.length; // 46

  // Cached vehicle geometries
  const sedanBodyGeo = useMemo(() => getSedanBodyGeometry(), []);
  const sedanCabinGeo = useMemo(() => getSedanCabinGeometry(), []);
  const mpvBodyGeo = useMemo(() => getMpvBodyGeometry(), []);
  const mpvCabinGeo = useMemo(() => getMpvCabinGeometry(), []);
  const suvBodyGeo = useMemo(() => getSuvBodyGeometry(), []);
  const suvCabinGeo = useMemo(() => getSuvCabinGeometry(), []);
  const motorBodyGeo = useMemo(() => getMotorBodyGeometry(), []);
  const carWheelGeo = useMemo(() => getCarWheelGeometry(), []);
  const carShadowGeo = useMemo(() => getGroundShadowGeometry(2.05, 3.95), []);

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

  // 46 Parked Cars: 3 Body/Cabin pairs + shared Wheels/Lights/Shadows
  const parkedSedanBodyRef = useRef<THREE.InstancedMesh>(null);
  const parkedSedanCabinRef = useRef<THREE.InstancedMesh>(null);
  const parkedMpvBodyRef = useRef<THREE.InstancedMesh>(null);
  const parkedMpvCabinRef = useRef<THREE.InstancedMesh>(null);
  const parkedSuvBodyRef = useRef<THREE.InstancedMesh>(null);
  const parkedSuvCabinRef = useRef<THREE.InstancedMesh>(null);
  const parkedWheelRef = useRef<THREE.InstancedMesh>(null);
  const parkedHeadlightRef = useRef<THREE.InstancedMesh>(null);
  const parkedTaillightRef = useRef<THREE.InstancedMesh>(null);
  const parkedShadowRef = useRef<THREE.InstancedMesh>(null);

  // 35 Rear Parked Motorcycles
  const motorBodyRef = useRef<THREE.InstancedMesh>(null);
  const motorWheelRef = useRef<THREE.InstancedMesh>(null);
  const motorBarRef = useRef<THREE.InstancedMesh>(null);

  // 42 Organic Multi-Cluster Tropical Shade Trees
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeBranchRef = useRef<THREE.InstancedMesh>(null);
  const treeLowerRef = useRef<THREE.InstancedMesh>(null);
  const treeUpperRef = useRef<THREE.InstancedMesh>(null);

  // 6 Sculpted Podium Bonsais
  const bonsaiTrunkRef = useRef<THREE.InstancedMesh>(null);
  const bonsaiPadRef = useRef<THREE.InstancedMesh>(null);

  // 5 Canal-Side Blue Tarp Stalls
  const stallPoleRef = useRef<THREE.InstancedMesh>(null);
  const stallTarpRef = useRef<THREE.InstancedMesh>(null);
  const stallCartRef = useRef<THREE.InstancedMesh>(null);

  // 14 Traffic Cars: 3 Body/Cabin pairs + shared Wheels/Lights/Shadows
  const trafficSedanBodyRef = useRef<THREE.InstancedMesh>(null);
  const trafficSedanCabinRef = useRef<THREE.InstancedMesh>(null);
  const trafficMpvBodyRef = useRef<THREE.InstancedMesh>(null);
  const trafficMpvCabinRef = useRef<THREE.InstancedMesh>(null);
  const trafficSuvBodyRef = useRef<THREE.InstancedMesh>(null);
  const trafficSuvCabinRef = useRef<THREE.InstancedMesh>(null);
  const trafficWheelRef = useRef<THREE.InstancedMesh>(null);
  const trafficHeadlightRef = useRef<THREE.InstancedMesh>(null);
  const trafficTaillightRef = useRef<THREE.InstancedMesh>(null);
  const trafficShadowRef = useRef<THREE.InstancedMesh>(null);

  // 2 TransJakarta Buses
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

  // Static layout initialization
  useLayoutEffect(() => {
    const colTemp = new THREE.Color();

    const parkedBodyByType = [
      parkedSedanBodyRef.current,
      parkedMpvBodyRef.current,
      parkedSuvBodyRef.current,
    ];
    const parkedCabinByType = [
      parkedSedanCabinRef.current,
      parkedMpvCabinRef.current,
      parkedSuvCabinRef.current,
    ];

    // 1. Parked Cars (Sedan / MPV / SUV)
    parkedData.all.forEach((car, globalIdx) => {
      const bMesh = parkedBodyByType[car.vType];
      const cMesh = parkedCabinByType[car.vType];
      const yBase =
        car.z > 12.0 && car.z < 18.0 && car.x > 18.0 && car.x < 23.0
          ? PODIUM_Y + 0.02
          : 0.02;
      writeVehicleInstanceAt(
        globalIdx,
        car.typeIdx,
        car.vType,
        car.x,
        yBase,
        car.z,
        car.rotY,
        bMesh,
        cMesh,
        parkedWheelRef.current,
        parkedHeadlightRef.current,
        parkedTaillightRef.current,
        parkedShadowRef.current,
      );
      if (bMesh) {
        colTemp.set(car.colorHex);
        bMesh.setColorAt(car.typeIdx, colTemp);
      }
    });
    for (const m of [...parkedBodyByType, ...parkedCabinByType]) {
      if (m) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
    if (parkedWheelRef.current) parkedWheelRef.current.instanceMatrix.needsUpdate = true;
    if (parkedHeadlightRef.current) parkedHeadlightRef.current.instanceMatrix.needsUpdate = true;
    if (parkedTaillightRef.current) parkedTaillightRef.current.instanceMatrix.needsUpdate = true;
    if (parkedShadowRef.current) parkedShadowRef.current.instanceMatrix.needsUpdate = true;

    // 2. 35 Rear Parked Motorcycles (on Raised Motor Deck Y = 0.72m)
    if (motorBodyRef.current && motorWheelRef.current && motorBarRef.current) {
      const motorBaseY = 0.72;
      MOTOR_SPECS.forEach((bike, i) => {
        const sinY = Math.sin(bike.rotY);
        const cosY = Math.cos(bike.rotY);

        _dummy.position.set(bike.x, motorBaseY + 0.02, bike.z);
        _dummy.rotation.set(0, bike.rotY, 0.06); // Slight kickstand lean
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        motorBodyRef.current!.setMatrixAt(i, _dummy.matrix);
        colTemp.set(bike.colorHex);
        motorBodyRef.current!.setColorAt(i, colTemp);

        // Front & Rear tires
        for (let w = 0; w < 2; w++) {
          const lz = w === 0 ? 0.56 : -0.56;
          _dummy.position.set(bike.x + lz * sinY, motorBaseY + 0.24, bike.z + lz * cosY);
          _dummy.rotation.set(0, bike.rotY, 0);
          _dummy.scale.set(0.42, 0.78, 0.78);
          _dummy.updateMatrix();
          motorWheelRef.current!.setMatrixAt(i * 2 + w, _dummy.matrix);
        }

        // Handlebar + windshield crosspiece
        const hz = 0.52;
        _dummy.position.set(bike.x + hz * sinY, motorBaseY + 0.96, bike.z + hz * cosY);
        _dummy.rotation.set(0, bike.rotY, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        motorBarRef.current!.setMatrixAt(i, _dummy.matrix);
      });
      motorBodyRef.current.instanceMatrix.needsUpdate = true;
      if (motorBodyRef.current.instanceColor) motorBodyRef.current.instanceColor.needsUpdate = true;
      motorWheelRef.current.instanceMatrix.needsUpdate = true;
      motorBarRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. 42 Organic Multi-Cluster Tropical Shade Trees (Trunk + 2 Branches + 4 Asymmetric Foliage Crowns)
    const lowerGreensDay = ["#24542a", "#2b6131", "#1e4924", "#336d37"];
    const upperGreensDay = ["#3a7d3e", "#468d48", "#306e35", "#549b52"];
    const lowerGreensNight = ["#122915", "#153118", "#0f2212", "#19381d"];
    const upperGreensNight = ["#1c3d1f", "#224725", "#17331a", "#28522b"];

    TREE_COORDS.forEach(([tx, tz, sc], idx) => {
      const yaw = ((idx * 73) % 360) * (Math.PI / 180);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      if (treeTrunkRef.current) {
        _dummy.position.set(tx, 1.55 * sc, tz);
        _dummy.rotation.set(0.03 * Math.sin(idx), yaw, 0.03 * Math.cos(idx));
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        treeTrunkRef.current.setMatrixAt(idx, _dummy.matrix);
      }

      // 2 Angled Primary Fork Branches
      if (treeBranchRef.current) {
        for (let b = 0; b < 2; b++) {
          const sign = b === 0 ? 1 : -1;
          const bx = tx + sign * 0.42 * sc * cosY;
          const bz = tz - sign * 0.42 * sc * sinY;
          _dummy.position.set(bx, 3.15 * sc, bz);
          _dummy.rotation.set(0, yaw, -sign * 0.52);
          _dummy.scale.set(sc, sc, sc);
          _dummy.updateMatrix();
          treeBranchRef.current.setMatrixAt(idx * 2 + b, _dummy.matrix);
        }
      }

      // 2 Lower Spread Shaded Foliage Clusters
      if (treeLowerRef.current) {
        const lowerOffsets: Array<[number, number, number, number]> = [
          [0.82, 3.85, 0.45, 1.15],
          [-0.78, 3.7, -0.52, 1.08],
        ];
        lowerOffsets.forEach(([ox, oy, oz, cScale], cIdx) => {
          const wx = tx + (ox * cosY + oz * sinY) * sc;
          const wz = tz + (-ox * sinY + oz * cosY) * sc;
          _dummy.position.set(wx, oy * sc, wz);
          _dummy.rotation.set(0.2 * cIdx, yaw + cIdx * 1.4, 0.15);
          _dummy.scale.set(1.22 * sc * cScale, 0.68 * sc * cScale, 1.14 * sc * cScale);
          _dummy.updateMatrix();
          const mIdx = idx * 2 + cIdx;
          treeLowerRef.current!.setMatrixAt(mIdx, _dummy.matrix);
          colTemp.set((isDaylight ? lowerGreensDay : lowerGreensNight)[(idx + cIdx) % 4]);
          treeLowerRef.current!.setColorAt(mIdx, colTemp);
        });
      }

      // 2 Upper Sunlit Foliage Crown Clusters
      if (treeUpperRef.current) {
        const upperOffsets: Array<[number, number, number, number]> = [
          [0.35, 4.95, -0.3, 1.08],
          [-0.55, 4.65, 0.55, 0.96],
        ];
        upperOffsets.forEach(([ox, oy, oz, cScale], cIdx) => {
          const wx = tx + (ox * cosY + oz * sinY) * sc;
          const wz = tz + (-ox * sinY + oz * cosY) * sc;
          _dummy.position.set(wx, oy * sc, wz);
          _dummy.rotation.set(0.12, yaw + 0.9 + cIdx * 1.7, -0.1);
          _dummy.scale.set(1.12 * sc * cScale, 0.72 * sc * cScale, 1.05 * sc * cScale);
          _dummy.updateMatrix();
          const mIdx = idx * 2 + cIdx;
          treeUpperRef.current!.setMatrixAt(mIdx, _dummy.matrix);
          colTemp.set((isDaylight ? upperGreensDay : upperGreensNight)[(idx + cIdx) % 4]);
          treeUpperRef.current!.setColorAt(mIdx, colTemp);
        });
      }
    });
    if (treeTrunkRef.current) treeTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (treeBranchRef.current) treeBranchRef.current.instanceMatrix.needsUpdate = true;
    if (treeLowerRef.current) {
      treeLowerRef.current.instanceMatrix.needsUpdate = true;
      if (treeLowerRef.current.instanceColor) treeLowerRef.current.instanceColor.needsUpdate = true;
    }
    if (treeUpperRef.current) {
      treeUpperRef.current.instanceMatrix.needsUpdate = true;
      if (treeUpperRef.current.instanceColor) treeUpperRef.current.instanceColor.needsUpdate = true;
    }

    // 4. 6 Sculpted Multi-Tier Cloud-Pruned Bonsais along Elevated Podium Retaining Planter
    const bonsaiColors = isDaylight
      ? ["#265c2e", "#2f6e37", "#367d3f", "#225229"]
      : ["#132f18", "#18391d", "#1d4423", "#102714"];
    if (bonsaiTrunkRef.current && bonsaiPadRef.current) {
      const baseY = PODIUM_Y + 0.3;
      BONSAI_SPECS.forEach(([bx, bz, sc], i) => {
        const yaw = i * 1.05;
        // 3 sculpted trunk/limb segments per bonsai
        const trunkSegs: Array<[number, number, number, number, number]> = [
          [0, 0.42, 0, 0.12, 0.08],
          [-0.28, 0.72, 0.08, 0.05, 0.58],
          [0.32, 0.92, -0.06, -0.06, -0.52],
        ];
        trunkSegs.forEach(([ox, oy, oz, rx, rz], tIdx) => {
          _dummy.position.set(bx + ox * sc, baseY + oy * sc, bz + oz * sc);
          _dummy.rotation.set(rx, yaw, rz);
          _dummy.scale.set(sc * (tIdx === 0 ? 1.0 : 0.65), sc * (tIdx === 0 ? 1.0 : 0.72), sc * (tIdx === 0 ? 1.0 : 0.65));
          _dummy.updateMatrix();
          bonsaiTrunkRef.current!.setMatrixAt(i * 3 + tIdx, _dummy.matrix);
        });

        // 5 flattened cloud-pruned foliage pads per bonsai
        const pads: Array<[number, number, number, number]> = [
          [-0.65, 0.78, 0.16, 0.68],
          [0.68, 0.96, -0.14, 0.64],
          [-0.24, 1.24, -0.22, 0.56],
          [0.28, 1.38, 0.2, 0.52],
          [0.0, 1.66, 0.0, 0.62],
        ];
        pads.forEach(([px, py, pz, pRad], pIdx) => {
          _dummy.position.set(bx + px * sc, baseY + py * sc, bz + pz * sc);
          _dummy.rotation.set(0, yaw + pIdx * 0.8, 0);
          _dummy.scale.set(pRad * sc * 1.25, pRad * sc * 0.46, pRad * sc * 1.1);
          _dummy.updateMatrix();
          const padIdx = i * 5 + pIdx;
          bonsaiPadRef.current!.setMatrixAt(padIdx, _dummy.matrix);
          colTemp.set(bonsaiColors[(i + pIdx) % bonsaiColors.length]);
          bonsaiPadRef.current!.setColorAt(padIdx, colTemp);
        });
      });
      bonsaiTrunkRef.current.instanceMatrix.needsUpdate = true;
      bonsaiPadRef.current.instanceMatrix.needsUpdate = true;
      if (bonsaiPadRef.current.instanceColor) bonsaiPadRef.current.instanceColor.needsUpdate = true;
    }

    // 5. 5 Canal-Side Blue Tarp Stalls (Gerobak Tenda Biru on Jl. Komp. Polri east edge)
    const tarpPalette = isDaylight
      ? ["#1d4ed8", "#2563eb", "#1e40af", "#0369a1", "#1d4ed8"]
      : ["#0f296e", "#12347a", "#0d225c", "#0a3652", "#0f296e"];
    const cartPalette = ["#16a34a", "#eab308", "#0284c7", "#d97706", "#15803d"];
    if (stallPoleRef.current && stallTarpRef.current && stallCartRef.current) {
      STALL_COORDS.forEach(([sx, sz, rotY], i) => {
        const sinY = Math.sin(rotY);
        const cosY = Math.cos(rotY);
        const poleOffsets: Array<[number, number]> = [
          [-1.05, -1.75],
          [1.05, -1.75],
          [-1.05, 1.75],
          [1.05, 1.75],
        ];
        poleOffsets.forEach(([ox, oz], pIdx) => {
          const wx = sx + ox * cosY + oz * sinY;
          const wz = sz - ox * sinY + oz * cosY;
          _dummy.position.set(wx, 1.18, wz);
          _dummy.rotation.set(0, rotY, 0);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          stallPoleRef.current!.setMatrixAt(i * 4 + pIdx, _dummy.matrix);
        });

        _dummy.position.set(sx, 2.38, sz);
        _dummy.rotation.set(0, rotY, -0.18);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        stallTarpRef.current!.setMatrixAt(i, _dummy.matrix);
        colTemp.set(tarpPalette[i % tarpPalette.length]);
        stallTarpRef.current!.setColorAt(i, colTemp);

        _dummy.position.set(sx + 0.12 * cosY, 0.78, sz - 0.12 * sinY);
        _dummy.rotation.set(0, rotY, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        stallCartRef.current!.setMatrixAt(i, _dummy.matrix);
        colTemp.set(cartPalette[i % cartPalette.length]);
        stallCartRef.current!.setColorAt(i, colTemp);
      });
      stallPoleRef.current.instanceMatrix.needsUpdate = true;
      stallTarpRef.current.instanceMatrix.needsUpdate = true;
      if (stallTarpRef.current.instanceColor) stallTarpRef.current.instanceColor.needsUpdate = true;
      stallCartRef.current.instanceMatrix.needsUpdate = true;
      if (stallCartRef.current.instanceColor) stallCartRef.current.instanceColor.needsUpdate = true;
    }

    // 6. Initial Traffic Cars (14 mixed Sedan / MPV / SUV) & 2 TransJakarta Buses
    const trafficBodyByType = [
      trafficSedanBodyRef.current,
      trafficMpvBodyRef.current,
      trafficSuvBodyRef.current,
    ];
    const trafficCabinByType = [
      trafficSedanCabinRef.current,
      trafficMpvCabinRef.current,
      trafficSuvCabinRef.current,
    ];

    const carX = carPositionsRef.current;
    for (let i = 0; i < TRAFFIC_CAR_COUNT; i++) {
      const spec = TRAFFIC_CAR_SPECS[i];
      const bMesh = trafficBodyByType[spec.vType];
      const cMesh = trafficCabinByType[spec.vType];
      writeVehicleInstanceAt(
        i,
        spec.typeIdx,
        spec.vType,
        carX[i],
        0.0,
        spec.z,
        spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        bMesh,
        cMesh,
        trafficWheelRef.current,
        trafficHeadlightRef.current,
        trafficTaillightRef.current,
        trafficShadowRef.current,
      );
      if (bMesh) {
        colTemp.set(CAR_PALETTE[spec.colorIdx % CAR_PALETTE.length]);
        bMesh.setColorAt(spec.typeIdx, colTemp);
      }
    }
    for (const m of [...trafficBodyByType, ...trafficCabinByType]) {
      if (m) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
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
  }, [isDaylight, parkedData]);

  // Single zero-allocation useFrame driving 14 mixed traffic vehicles + 2 TransJakarta buses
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

      const bMesh =
        spec.vType === 0
          ? trafficSedanBodyRef.current
          : spec.vType === 1
            ? trafficMpvBodyRef.current
            : trafficSuvBodyRef.current;
      const cMesh =
        spec.vType === 0
          ? trafficSedanCabinRef.current
          : spec.vType === 1
            ? trafficMpvCabinRef.current
            : trafficSuvCabinRef.current;

      writeVehicleInstanceAt(
        i,
        spec.typeIdx,
        spec.vType,
        nextX,
        0.0,
        spec.z,
        spec.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        bMesh,
        cMesh,
        trafficWheelRef.current,
        trafficHeadlightRef.current,
        trafficTaillightRef.current,
        trafficShadowRef.current,
      );
    }
    if (trafficSedanBodyRef.current) trafficSedanBodyRef.current.instanceMatrix.needsUpdate = true;
    if (trafficSedanCabinRef.current) trafficSedanCabinRef.current.instanceMatrix.needsUpdate = true;
    if (trafficMpvBodyRef.current) trafficMpvBodyRef.current.instanceMatrix.needsUpdate = true;
    if (trafficMpvCabinRef.current) trafficMpvCabinRef.current.instanceMatrix.needsUpdate = true;
    if (trafficSuvBodyRef.current) trafficSuvBodyRef.current.instanceMatrix.needsUpdate = true;
    if (trafficSuvCabinRef.current) trafficSuvCabinRef.current.instanceMatrix.needsUpdate = true;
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
      {/* ==================== 1. GPU-INSTANCED 46 PARKED CARS (SEDAN / MPV / SUV) ==================== */}
      <instancedMesh
        ref={parkedSedanBodyRef}
        args={[sedanBodyGeo, undefined, parkedData.counts[0]]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.42} roughness={0.28} />
      </instancedMesh>
      <instancedMesh
        ref={parkedSedanCabinRef}
        args={[sedanCabinGeo, undefined, parkedData.counts[0]]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.14} />
      </instancedMesh>

      <instancedMesh
        ref={parkedMpvBodyRef}
        args={[mpvBodyGeo, undefined, parkedData.counts[1]]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.4} roughness={0.3} />
      </instancedMesh>
      <instancedMesh
        ref={parkedMpvCabinRef}
        args={[mpvCabinGeo, undefined, parkedData.counts[1]]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.76} roughness={0.14} />
      </instancedMesh>

      <instancedMesh
        ref={parkedSuvBodyRef}
        args={[suvBodyGeo, undefined, parkedData.counts[2]]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.44} roughness={0.28} />
      </instancedMesh>
      <instancedMesh
        ref={parkedSuvCabinRef}
        args={[suvCabinGeo, undefined, parkedData.counts[2]]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.14} />
      </instancedMesh>

      <instancedMesh
        ref={parkedWheelRef}
        args={[carWheelGeo, undefined, parkedTotal * 4]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={parkedHeadlightRef}
        args={[undefined, undefined, parkedTotal * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.28, 0.11, 0.06]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={parkedHeadEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={parkedTaillightRef}
        args={[undefined, undefined, parkedTotal * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.3, 0.11, 0.06]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={0.15} />
      </instancedMesh>
      <instancedMesh
        ref={parkedShadowRef}
        args={[carShadowGeo, undefined, parkedTotal]}
        frustumCulled={false}
      >
        <meshBasicMaterial color="#090d16" transparent opacity={0.34} depthWrite={false} />
      </instancedMesh>

      {/* ==================== 2. GPU-INSTANCED 35 REAR PARKED MOTORCYCLES (3 DRAW CALLS) ==================== */}
      <instancedMesh
        ref={motorBodyRef}
        args={[motorBodyGeo, undefined, MOTOR_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.35} roughness={0.36} />
      </instancedMesh>
      <instancedMesh
        ref={motorWheelRef}
        args={[carWheelGeo, undefined, MOTOR_COUNT * 2]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#18181b" roughness={0.88} />
      </instancedMesh>
      <instancedMesh
        ref={motorBarRef}
        args={[undefined, undefined, MOTOR_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.62, 0.05, 0.08]} />
        <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.4} />
      </instancedMesh>

      {/* ==================== 3. 42 ORGANIC MULTI-CLUSTER TROPICAL SHADE TREES (4 DRAW CALLS) ==================== */}
      <instancedMesh
        ref={treeTrunkRef}
        args={[undefined, undefined, TREE_COUNT]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.17, 0.28, 3.1, 8]} />
        <meshStandardMaterial color={isDaylight ? "#5c4033" : "#3a2820"} roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={treeBranchRef}
        args={[undefined, undefined, TREE_COUNT * 2]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.08, 0.14, 1.45, 6]} />
        <meshStandardMaterial color={isDaylight ? "#5c4033" : "#3a2820"} roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={treeLowerRef}
        args={[undefined, undefined, TREE_COUNT * 2]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} />
      </instancedMesh>
      <instancedMesh
        ref={treeUpperRef}
        args={[undefined, undefined, TREE_COUNT * 2]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1.22, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>

      {/* ==================== 4. 6 SCULPTED CLOUD-PRUNED PODIUM BONSAIS (2 DRAW CALLS) ==================== */}
      <instancedMesh
        ref={bonsaiTrunkRef}
        args={[undefined, undefined, BONSAI_COUNT * 3]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.06, 0.13, 0.92, 7]} />
        <meshStandardMaterial color={isDaylight ? "#4a3328" : "#2b1d17"} roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={bonsaiPadRef}
        args={[undefined, undefined, BONSAI_COUNT * 5]}
        castShadow
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1.0, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.86} />
      </instancedMesh>

      {/* ==================== 5. 5 CANAL-SIDE BLUE TARP STALLS (GEROBAK TENDA BIRU, 3 DRAW CALLS) ==================== */}
      <instancedMesh
        ref={stallPoleRef}
        args={[undefined, undefined, STALL_COUNT * 4]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.035, 0.04, 2.36, 6]} />
        <meshStandardMaterial color="#78716c" roughness={0.84} />
      </instancedMesh>
      <instancedMesh
        ref={stallTarpRef}
        args={[undefined, undefined, STALL_COUNT]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry args={[2.45, 0.06, 3.85]} />
        <meshStandardMaterial color="#ffffff" roughness={0.62} />
      </instancedMesh>
      <instancedMesh
        ref={stallCartRef}
        args={[undefined, undefined, STALL_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.92, 1.48, 1.85]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} />
      </instancedMesh>

      {/* ==================== 6. JL. GATOT SUBROTO & TOL TRAFFIC (14 MIXED CARS + 2 BUSES) ==================== */}
      <instancedMesh
        ref={trafficSedanBodyRef}
        args={[sedanBodyGeo, undefined, TRAFFIC_TYPE_COUNTS[0]]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.44} roughness={0.26} />
      </instancedMesh>
      <instancedMesh
        ref={trafficSedanCabinRef}
        args={[sedanCabinGeo, undefined, TRAFFIC_TYPE_COUNTS[0]]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.14} />
      </instancedMesh>

      <instancedMesh
        ref={trafficMpvBodyRef}
        args={[mpvBodyGeo, undefined, TRAFFIC_TYPE_COUNTS[1]]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.42} roughness={0.28} />
      </instancedMesh>
      <instancedMesh
        ref={trafficMpvCabinRef}
        args={[mpvCabinGeo, undefined, TRAFFIC_TYPE_COUNTS[1]]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#0f172a" metalness={0.76} roughness={0.14} />
      </instancedMesh>

      <instancedMesh
        ref={trafficSuvBodyRef}
        args={[suvBodyGeo, undefined, TRAFFIC_TYPE_COUNTS[2]]}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" metalness={0.44} roughness={0.26} />
      </instancedMesh>
      <instancedMesh
        ref={trafficSuvCabinRef}
        args={[suvCabinGeo, undefined, TRAFFIC_TYPE_COUNTS[2]]}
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

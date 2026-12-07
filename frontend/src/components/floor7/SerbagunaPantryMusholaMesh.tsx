"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CEILING_H, FLOOR7_Y, ZoneId } from "@/data/buildingConfig";
import type { RoomBooking } from "@/data/roomBookings";
import { getBeveledPadGeometry, getCachedTubeGeometry } from "@/lib/geometries";
import {
  createNocDashboardTexture,
  createSignTexture,
  getCalacattaMarbleTexture,
  getLightOakTexture,
  getWalnutTexture,
} from "@/lib/textures";

export interface SerbagunaPantryMusholaMeshProps {
  bookings: RoomBooking[];
  isCutaway: boolean;
  onSelectZone?: (zone: ZoneId) => void;
}

let cachedEmeraldCarpetTex: THREE.CanvasTexture | null = null;
function getMusholaEmeraldCarpetTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (cachedEmeraldCarpetTex) return cachedEmeraldCarpetTex;

  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    // Rich warm emerald prayer rug base
    g.fillStyle = "#0e6b4f";
    g.fillRect(0, 0, 512, 512);

    // Subtle woven plush micro-speckle
    for (let y = 0; y < 512; y += 4) {
      g.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.035)" : "rgba(6, 78, 59, 0.14)";
      g.fillRect(0, y, 512, 2);
    }

    // Qibla saf prayer lines angled cleanly at -25 deg (295 deg WNW azimuth)
    g.save();
    g.translate(256, 256);
    g.rotate((-25 * Math.PI) / 180);
    for (let x = -520; x <= 520; x += 96) {
      // Subtle darker row band
      g.fillStyle = "rgba(6, 78, 59, 0.22)";
      g.fillRect(x, -520, 6, 1040);
      // Warm champagne-gold saf guideline
      g.fillStyle = "rgba(253, 230, 138, 0.58)";
      g.fillRect(x + 6, -520, 4, 1040);
      // Subtle arch tick cues along saf row
      g.fillStyle = "rgba(167, 243, 208, 0.28)";
      for (let y = -480; y <= 480; y += 64) {
        g.fillRect(x - 10, y, 8, 2);
      }
    }
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 1.0);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedEmeraldCarpetTex = tex;
  return tex;
}

let cachedWetTileTex: THREE.CanvasTexture | null = null;
function getWudhuWetTileTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (cachedWetTileTex) return cachedWetTileTex;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#cbd5e1";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(71, 85, 105, 0.35)";
    g.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cachedWetTileTex = tex;
  return tex;
}

/**
 * Non-boxy porcelain toilet fixture (pedestal, oval bowl rim, cistern tank, chrome button).
 */
function CeramicToiletBowl({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Tapered ceramic pedestal base */}
      <mesh position={[0, 0.16, 0.04]} castShadow>
        <cylinderGeometry args={[0.15, 0.11, 0.32, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.18} />
      </mesh>
      {/* Oval ceramic bowl body */}
      <mesh position={[0, 0.35, 0.07]} scale={[0.92, 0.45, 1.18]} castShadow>
        <sphereGeometry args={[0.21, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.14} />
      </mesh>
      {/* Seat rim */}
      <mesh position={[0, 0.41, 0.07]} rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1.18, 1]}>
        <torusGeometry args={[0.165, 0.024, 8, 20]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.2} />
      </mesh>
      {/* Rear porcelain cistern tank */}
      <mesh position={[0, 0.56, -0.17]} castShadow>
        <boxGeometry args={[0.36, 0.34, 0.16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.15} />
      </mesh>
      {/* Chrome dual flush button */}
      <mesh position={[0, 0.735, -0.17]}>
        <cylinderGeometry args={[0.022, 0.022, 0.015, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Vanity counter with recessed ceramic basin, chrome gooseneck faucet, and wall mirror.
 */
function VanityCounter({
  position,
  rotY = 0,
  width = 1.2,
  basins = 1,
  marbleTex,
  oakTex,
  faucetGeom,
}: {
  position: [number, number, number];
  rotY?: number;
  width?: number;
  basins?: number;
  marbleTex: THREE.CanvasTexture | null;
  oakTex: THREE.CanvasTexture | null;
  faucetGeom: THREE.BufferGeometry;
}) {
  const basinOffsets = basins === 2 ? [-width * 0.25, width * 0.25] : [0];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Under-counter oak cabinet */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.04, 0.78, 0.46]} />
        <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.5} />
      </mesh>
      {/* Marble countertop */}
      <mesh position={[0, 0.81, 0.01]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.045, 0.52]} />
        <meshStandardMaterial map={marbleTex || undefined} color="#f8fafc" roughness={0.18} />
      </mesh>
      {/* Basins & Faucets */}
      {basinOffsets.map((bx, idx) => (
        <group key={`bs-${idx}`} position={[bx, 0.835, 0.04]}>
          <mesh scale={[1.15, 0.4, 0.88]}>
            <cylinderGeometry args={[0.17, 0.13, 0.14, 18]} />
            <meshStandardMaterial color="#ffffff" roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.025, 0]} scale={[1.05, 1, 0.78]}>
            <cylinderGeometry args={[0.145, 0.145, 0.012, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.25} />
          </mesh>
          <mesh geometry={faucetGeom} position={[0, 0, -0.18]}>
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Frameless Wall Mirror */}
      <mesh position={[0, 1.48, -0.23]}>
        <boxGeometry args={[width - 0.12, 0.92, 0.024]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.12} />
      </mesh>
    </group>
  );
}

/**
 * Lantai 7 Pantry Coffee Corner: bean-to-cup espresso machine, electric kettle,
 * oak mug tree, and instanced ceramic mugs & tea/coffee canisters on the north counter.
 */
function PantryCoffeeCorner({ oakTex }: { oakTex: THREE.CanvasTexture | null }) {
  const mugsRef = useRef<THREE.InstancedMesh>(null);
  const canistersRef = useRef<THREE.InstancedMesh>(null);
  const canisterLidsRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (mugsRef.current) {
      const mugSlots: Array<{ pos: [number, number, number]; rot: [number, number, number]; hex: string }> = [
        // 4 mugs hanging on the oak mug tree (center X=13.55, Z=2.95)
        { pos: [13.47, 1.07, 2.95], rot: [0, 0, -0.35], hex: "#f8fafc" },
        { pos: [13.63, 1.12, 2.95], rot: [0, 0, 0.35], hex: "#0f766e" },
        { pos: [13.55, 1.19, 3.02], rot: [0.35, 0, 0], hex: "#e2e8f0" },
        { pos: [13.55, 1.24, 2.88], rot: [-0.35, 0, 0], hex: "#1e3a8a" },
        // 2 mugs resting neatly beside the espresso machine
        { pos: [12.92, 0.945, 3.06], rot: [0, 0.4, 0], hex: "#f8fafc" },
        { pos: [13.04, 0.945, 3.04], rot: [0, -0.5, 0], hex: "#0f766e" },
      ];
      mugSlots.forEach((m, i) => {
        dummy.position.set(...m.pos);
        dummy.rotation.set(...m.rot);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mugsRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(m.hex);
        mugsRef.current!.setColorAt(i, color);
      });
      mugsRef.current.instanceMatrix.needsUpdate = true;
      if (mugsRef.current.instanceColor) mugsRef.current.instanceColor.needsUpdate = true;
    }

    if (canistersRef.current && canisterLidsRef.current) {
      const canisterX = [14.08, 14.22, 14.36];
      const canisterColors = ["#3f2e21", "#14532d", "#f1f5f9"]; // coffee, green tea, sugar
      canisterX.forEach((cx, i) => {
        dummy.position.set(cx, 0.985, 2.91);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        canistersRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(canisterColors[i]);
        canistersRef.current!.setColorAt(i, color);

        dummy.position.set(cx, 1.072, 2.91);
        dummy.updateMatrix();
        canisterLidsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      canistersRef.current.instanceMatrix.needsUpdate = true;
      if (canistersRef.current.instanceColor) canistersRef.current.instanceColor.needsUpdate = true;
      canisterLidsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group>
      {/* Espresso / Bean-to-Cup Office Coffee Machine (X=+12.52, Z=+2.96) */}
      <group position={[12.52, 0.9, 2.96]}>
        <mesh position={[0, 0.19, -0.02]} castShadow>
          <boxGeometry args={[0.32, 0.38, 0.34]} />
          <meshStandardMaterial color="#1f2937" roughness={0.32} metalness={0.55} />
        </mesh>
        {/* Brushed Stainless Front Fascia */}
        <mesh position={[0, 0.21, 0.155]}>
          <boxGeometry args={[0.28, 0.3, 0.014]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.82} />
        </mesh>
        {/* Top Bean Hopper */}
        <mesh position={[0, 0.42, -0.05]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.09, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.2} metalness={0.2} transparent opacity={0.82} />
        </mesh>
        {/* Drip Tray Base */}
        <mesh position={[0, 0.025, 0.18]}>
          <boxGeometry args={[0.26, 0.04, 0.11]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
        </mesh>
        {/* Warm Amber Power LED */}
        <mesh position={[0.09, 0.31, 0.165]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Oak Wood Mug Tree Stand (X=+13.55, Z=+2.95) */}
      <group position={[13.55, 0.9, 2.95]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.09, 0.028, 16]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.016, 0.018, 0.34, 12]} />
          <meshStandardMaterial map={oakTex || undefined} color="#caa16d" roughness={0.48} />
        </mesh>
      </group>

      {/* Instanced Ceramic Mugs (6 total) */}
      <instancedMesh ref={mugsRef} args={[undefined, undefined, 6]} castShadow>
        <cylinderGeometry args={[0.04, 0.036, 0.09, 14]} />
        <meshStandardMaterial roughness={0.24} metalness={0.05} />
      </instancedMesh>

      {/* Instanced Tea / Coffee / Sugar Canisters (3 total) + Oak Lids */}
      <instancedMesh ref={canistersRef} args={[undefined, undefined, 3]} castShadow>
        <cylinderGeometry args={[0.052, 0.052, 0.16, 14]} />
        <meshStandardMaterial roughness={0.35} metalness={0.1} />
      </instancedMesh>
      <instancedMesh ref={canisterLidsRef} args={[undefined, undefined, 3]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.024, 14]} />
        <meshStandardMaterial map={oakTex || undefined} color="#c89d66" roughness={0.45} />
      </instancedMesh>

      {/* Stainless Electric Kettle on Heating Base (X=+14.72, Z=+2.97) */}
      <group position={[14.72, 0.9, 2.97]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.095, 0.1, 0.024, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.135, 0]} castShadow>
          <cylinderGeometry args={[0.072, 0.088, 0.22, 16]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.86} />
        </mesh>
        <mesh position={[0.095, 0.14, 0]}>
          <boxGeometry args={[0.035, 0.15, 0.025]} />
          <meshStandardMaterial color="#111827" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Lantai 7 East & Core Facilities: Ruang Serbaguna, Pantry, Mushola & Wudhu, Locker Room, and 5 Toilets.
 */
export function SerbagunaPantryMusholaMesh({
  bookings,
  isCutaway,
  onSelectZone,
}: SerbagunaPantryMusholaMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const marbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const emeraldCarpetTex = useMemo(() => getMusholaEmeraldCarpetTexture(), []);
  const wetTileTex = useMemo(() => getWudhuWetTileTexture(), []);

  const serbagunaLedTex = useMemo(
    () => createNocDashboardTexture("ALL-HANDS RPT IT · GRHA BPJSTK", "#10b981"),
    [],
  );
  const pantryTvTex = useMemo(
    () => createNocDashboardTexture("INFO KARYAWAN & MENU KANTIN", "#38bdf8"),
    [],
  );

  // Active Serbaguna booking status plaque texture
  const serbagunaBookings = useMemo(
    () => bookings.filter((b) => b.roomId === "L7_SERBAGUNA"),
    [bookings],
  );
  const serbagunaSignTex = useMemo(() => {
    const active = serbagunaBookings[0];
    if (active) {
      return createSignTexture("RUANG SERBAGUNA · TERPAKAI", {
        width: 512,
        height: 192,
        bg: "#064e3b",
        fg: "#ecfdf5",
        border: "#10b981",
        fontSize: 30,
        subText: `${active.startTime}-${active.endTime} · ${active.pic} (${active.team})`,
      });
    }
    return createSignTexture("RUANG SERBAGUNA · TERSEDIA", {
      width: 512,
      height: 192,
      bg: "#0f172a",
      fg: "#f8fafc",
      border: "#38bdf8",
      fontSize: 30,
      subText: "KAPASITAS 36 KURSI · SIAP DIGUNAKAN",
    });
  }, [serbagunaBookings]);

  const toiletSignTex = useMemo(
    () =>
      createSignTexture("TOILET", {
        width: 256,
        height: 96,
        bg: "#1e293b",
        fg: "#f8fafc",
        border: "#64748b",
        fontSize: 34,
        subText: "PRIA · WANITA",
      }),
    [],
  );

  // Shared geometries
  const pantryCounterTopGeom = useMemo(
    () => getBeveledPadGeometry(0.68, 0.045, 3.45, 0.025, 0.01),
    [],
  );
  const pantryNorthTopGeom = useMemo(
    () => getBeveledPadGeometry(4.2, 0.045, 0.68, 0.025, 0.01),
    [],
  );
  const faucetGeom = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_chrome_gooseneck_faucet",
        [
          [0, 0.0, 0],
          [0, 0.18, 0.01],
          [0, 0.25, 0.075],
          [0, 0.19, 0.125],
        ],
        0.011,
        14,
      ),
    [],
  );
  const wudhuSpoutGeom = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_wudhu_faucet_spout",
        [
          [0, 0, 0],
          [0, 0.02, -0.07],
          [0, -0.03, -0.14],
        ],
        0.012,
        10,
      ),
    [],
  );

  // ==================== INSTANCED REPEATING GEOMETRY REFS ====================
  // 1. Serbaguna Acoustic East Slats (54)
  const acousticSlatsRef = useRef<THREE.InstancedMesh>(null);
  // 2. Serbaguna 24 Auditorium Chairs (frame, seat, backrest)
  const chairFrameRef = useRef<THREE.InstancedMesh>(null);
  const chairSeatRef = useRef<THREE.InstancedMesh>(null);
  const chairBackRef = useRef<THREE.InstancedMesh>(null);
  // 3. Pantry 6 High Bar Stools (leg base + oak seat)
  const stoolLegRef = useRef<THREE.InstancedMesh>(null);
  const stoolSeatRef = useRef<THREE.InstancedMesh>(null);
  // 4. Mushola Wudhu Partition Vertical Louvers (22)
  const wudhuLouversRef = useRef<THREE.InstancedMesh>(null);
  // 5. Locker Room 18 Lockers (carcass, oak door, chrome handle)
  const lockerBodyRef = useRef<THREE.InstancedMesh>(null);
  const lockerDoorRef = useRef<THREE.InstancedMesh>(null);
  const lockerHandleRef = useRef<THREE.InstancedMesh>(null);

  const acousticSlatCount = 54;
  const chairCols = useMemo(() => [10.1, 11.2, 12.3, 13.4], []);
  const chairRows = useMemo(() => [-6.6, -5.1, -3.6, -1.9, -0.4, 1.1], []);
  const chairCount = chairCols.length * chairRows.length; // 24

  const stoolCoords = useMemo<Array<[number, number]>>(
    () => [
      [10.75, 4.95],
      [12.05, 4.95],
      [11.4, 6.02],
      [13.15, 5.1],
      [14.45, 5.1],
      [13.8, 6.18],
    ],
    [],
  );

  const wudhuLouverCount = 22;
  const lockerCount = 18;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    // 1. Serbaguna Acoustic East Wall Slats
    if (acousticSlatsRef.current) {
      for (let i = 0; i < acousticSlatCount; i++) {
        const sz = -7.9 + i * 0.19;
        dummy.position.set(16.49, 1.54, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.038, 2.96, 0.058);
        dummy.updateMatrix();
        acousticSlatsRef.current.setMatrixAt(i, dummy.matrix);
      }
      acousticSlatsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Serbaguna 24 Modular Auditorium Chairs facing +X (rotY = +PI/2)
    if (chairFrameRef.current && chairSeatRef.current && chairBackRef.current) {
      let idx = 0;
      for (const cx of chairCols) {
        for (const cz of chairRows) {
          // Base frame
          dummy.position.set(cx, 0.22, cz);
          dummy.rotation.set(0, Math.PI / 2, 0);
          dummy.scale.set(0.46, 0.42, 0.44);
          dummy.updateMatrix();
          chairFrameRef.current.setMatrixAt(idx, dummy.matrix);

          // Seat pad
          dummy.position.set(cx + 0.02, 0.45, cz);
          dummy.rotation.set(0, Math.PI / 2, 0);
          dummy.scale.set(0.48, 0.065, 0.46);
          dummy.updateMatrix();
          chairSeatRef.current.setMatrixAt(idx, dummy.matrix);

          // Slightly reclined backrest on -X side of chair
          dummy.position.set(cx - 0.19, 0.68, cz);
          dummy.rotation.set(0, Math.PI / 2, -0.08);
          dummy.scale.set(0.46, 0.42, 0.055);
          dummy.updateMatrix();
          chairBackRef.current.setMatrixAt(idx, dummy.matrix);
          idx++;
        }
      }
      chairFrameRef.current.instanceMatrix.needsUpdate = true;
      chairSeatRef.current.instanceMatrix.needsUpdate = true;
      chairBackRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Pantry 6 Bar Stools
    if (stoolLegRef.current && stoolSeatRef.current) {
      stoolCoords.forEach(([sx, sz], i) => {
        dummy.position.set(sx, 0.33, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        stoolLegRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(sx, 0.68, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        stoolSeatRef.current!.setMatrixAt(i, dummy.matrix);
      });
      stoolLegRef.current.instanceMatrix.needsUpdate = true;
      stoolSeatRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Mushola Wet Wudhu Louvers along Z = +11.8 (X: 12.15 .. 16.45)
    if (wudhuLouversRef.current) {
      for (let i = 0; i < wudhuLouverCount; i++) {
        const lx = 12.18 + i * 0.2;
        dummy.position.set(lx, 0.96, 11.8);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.05, 1.84, 0.07);
        dummy.updateMatrix();
        wudhuLouversRef.current.setMatrixAt(i, dummy.matrix);
      }
      wudhuLouversRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Locker Room 18 Lockers (9 West along X=+13.32 facing +X, 9 East along X=+16.28 facing -X)
    if (lockerBodyRef.current && lockerDoorRef.current && lockerHandleRef.current) {
      let idx = 0;
      for (const bank of [
        { x: 13.32, dir: 1 },
        { x: 16.28, dir: -1 },
      ]) {
        for (let row = 0; row < 9; row++) {
          const lz = -13.6 + row * 0.58;
          // Carcass
          dummy.position.set(bank.x, 0.98, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.5, 1.92, 0.54);
          dummy.updateMatrix();
          lockerBodyRef.current.setMatrixAt(idx, dummy.matrix);

          // Light-oak door facing aisle
          dummy.position.set(bank.x + bank.dir * 0.26, 0.98, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.028, 1.86, 0.51);
          dummy.updateMatrix();
          lockerDoorRef.current.setMatrixAt(idx, dummy.matrix);

          // Chrome handle
          dummy.position.set(bank.x + bank.dir * 0.285, 1.05, lz + bank.dir * 0.18);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.02, 0.14, 0.018);
          dummy.updateMatrix();
          lockerHandleRef.current.setMatrixAt(idx, dummy.matrix);

          idx++;
        }
      }
      lockerBodyRef.current.instanceMatrix.needsUpdate = true;
      lockerDoorRef.current.instanceMatrix.needsUpdate = true;
      lockerHandleRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [chairCols, chairRows, stoolCoords]);

  const wudhuFaucetXs = [12.6, 13.7, 14.8, 15.9];

  return (
    <group position={[0, FLOOR7_Y, 0]}>
      {/* ==================== 1. RUANG SERBAGUNA (X: +8.8..+16.8, Z: -8.2..+2.5) ==================== */}
      <group>
        {/* East Perimeter Acoustic Wall Felt Backing & 54 Light-Oak Acoustic Slats */}
        <mesh position={[16.54, 1.54, -2.85]} receiveShadow>
          <boxGeometry args={[0.04, 3.04, 10.35]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        <instancedMesh
          ref={acousticSlatsRef}
          args={[undefined, undefined, acousticSlatCount]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
        </instancedMesh>

        {/* Low Oak Presentation Stage (x=+14.8..+16.45, z=-2.8) */}
        <group position={[15.62, 0, -2.8]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.24, 5.2]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.46} />
          </mesh>
          <mesh position={[-0.82, 0.12, 0]}>
            <boxGeometry args={[0.04, 0.24, 5.22]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} />
          </mesh>
        </group>
        {/* Stage Access Step */}
        <mesh position={[14.62, 0.06, -2.8]} castShadow receiveShadow>
          <boxGeometry args={[0.35, 0.12, 1.8]} />
          <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.48} />
        </mesh>

        {/* Minimalist Presentation Lectern Podium on Stage */}
        <group position={[15.1, 0.24, -4.55]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.45, 0.04, 0.52]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0.04, 0.56, 0]} castShadow>
            <boxGeometry args={[0.14, 1.04, 0.44]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.46} />
          </mesh>
          <mesh position={[-0.02, 1.08, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.44, 0.03, 0.52]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#784f30" roughness={0.42} />
          </mesh>
        </group>

        {/* Large Wall LED Screen (x=+16.38, y=1.78, z=-2.8) */}
        <group position={[16.38, 1.78, -2.8]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[3.64, 1.98, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          {serbagunaLedTex && (
            <mesh position={[0, 0, 0.044]}>
              <planeGeometry args={[3.48, 1.82]} />
              <meshStandardMaterial
                map={serbagunaLedTex}
                emissiveMap={serbagunaLedTex}
                emissive="#ffffff"
                emissiveIntensity={0.42}
                roughness={0.22}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>

        {/* 24 GPU-Instanced Modular Auditorium Chairs */}
        <instancedMesh ref={chairFrameRef} args={[undefined, undefined, chairCount]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.38} />
        </instancedMesh>
        <instancedMesh
          ref={chairSeatRef}
          args={[undefined, undefined, chairCount]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.82} />
        </instancedMesh>
        <instancedMesh ref={chairBackRef} args={[undefined, undefined, chairCount]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.82} />
        </instancedMesh>

        {/* Booking Status Plaque Outside Serbaguna Door (x=+8.70, z=-1.6) */}
        <group
          position={[8.7, 1.48, -1.6]}
          rotation={[0, -Math.PI / 2, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone?.("L7_SERBAGUNA");
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.76, 0.3, 0.032]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.3} />
          </mesh>
          {serbagunaSignTex && (
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.72, 0.27]} />
              <meshBasicMaterial map={serbagunaSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* Linear Architectural Ceiling Luminaires (hidden in cutaway) */}
        {!isCutaway &&
          [-5.2, -2.8, -0.4].map((lz, i) => (
            <mesh key={`slight-${i}`} position={[12.8, CEILING_H - 0.08, lz]}>
              <boxGeometry args={[5.4, 0.04, 0.14]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fef3c7"
                emissiveIntensity={0.85}
              />
            </mesh>
          ))}
      </group>

      {/* ==================== 2. PANTRY (X: +8.8..+16.8, Z: +2.5..+7.5) ==================== */}
      <group>
        {/* East Lower Light-Oak Cabinets + White Countertop */}
        <mesh position={[16.22, 0.43, 4.42]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.84, 3.38]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.48} />
        </mesh>
        <mesh geometry={pantryCounterTopGeom} position={[16.2, 0.875, 4.42]} castShadow receiveShadow>
          <meshStandardMaterial map={marbleTex || undefined} color="#ffffff" roughness={0.18} />
        </mesh>

        {/* North Lower Light-Oak Cabinets + White Countertop */}
        <mesh position={[13.78, 0.43, 2.96]} castShadow receiveShadow>
          <boxGeometry args={[4.12, 0.84, 0.62]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.48} />
        </mesh>
        <mesh geometry={pantryNorthTopGeom} position={[13.78, 0.875, 2.98]} castShadow receiveShadow>
          <meshStandardMaterial map={marbleTex || undefined} color="#ffffff" roughness={0.18} />
        </mesh>

        {/* Upper Wall-Mounted Light-Oak Pantry Cabinets along North Wall */}
        <mesh position={[13.9, 2.02, 2.82]} castShadow>
          <boxGeometry args={[3.8, 0.72, 0.36]} />
          <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
        </mesh>

        {/* Stainless Sink & Chrome Faucet on East Counter */}
        <group position={[16.16, 0.9, 4.25]}>
          <mesh>
            <boxGeometry args={[0.42, 0.025, 0.56]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <boxGeometry args={[0.34, 0.015, 0.46]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh geometry={faucetGeom} position={[0.16, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
          </mesh>
        </group>

        {/* Black Microwave on Countertop */}
        <group position={[16.18, 1.07, 5.45]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.32, 0.54]} />
            <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[-0.195, 0, -0.05]}>
            <boxGeometry args={[0.012, 0.24, 0.34]} />
            <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.45} />
          </mesh>
          <mesh position={[-0.196, 0.06, 0.18]}>
            <planeGeometry args={[0.08, 0.04]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.65} />
          </mesh>
        </group>

        {/* North Countertop Coffee Corner (Espresso Machine, Mug Tree, Mugs, Canisters & Kettle) */}
        <PantryCoffeeCorner oakTex={oakTex} />

        {/* Cold/Hot Gallon Water Dispenser (x=+11.1, z=+3.05) */}
        <group position={[11.1, 0, 3.05]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <boxGeometry args={[0.36, 0.94, 0.38]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.65, 0.195]}>
            <boxGeometry args={[0.26, 0.22, 0.02]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          {/* Red Hot / Blue Cold Taps */}
          <mesh position={[-0.06, 0.72, 0.215]}>
            <boxGeometry args={[0.025, 0.04, 0.03]} />
            <meshStandardMaterial color="#dc2626" roughness={0.35} />
          </mesh>
          <mesh position={[0.06, 0.72, 0.215]}>
            <boxGeometry args={[0.025, 0.04, 0.03]} />
            <meshStandardMaterial color="#2563eb" roughness={0.35} />
          </mesh>
          {/* 19L Blue Water Gallon on Top */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.42, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              transparent
              opacity={0.65}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* Double-Door Stainless Steel Fridge (x=+16.10, z=+6.75) */}
        <group position={[16.1, 0, 6.75]}>
          <mesh position={[0, 0.94, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.74, 1.86, 0.92]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.25} />
          </mesh>
          {/* Center vertical door gap */}
          <mesh position={[-0.375, 0.94, 0]}>
            <boxGeometry args={[0.01, 1.82, 0.014]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
          {/* Vertical tubular handles */}
          {[-0.08, 0.08].map((hz, i) => (
            <mesh key={`fhand-${i}`} position={[-0.4, 1.15, hz]}>
              <cylinderGeometry args={[0.012, 0.012, 0.75, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}
        </group>

        {/* 2 Round Oak Café Tables */}
        {[
          [11.4, 5.42],
          [13.8, 5.58],
        ].map(([tx, tz], i) => (
          <group key={`ptbl-${i}`} position={[tx, 0, tz]}>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.25, 0.27, 0.03, 18]} />
              <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.036, 0.042, 0.94, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.46, 0.45, 0.04, 24]} />
              <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.42} />
            </mesh>
          </group>
        ))}

        {/* 6 GPU-Instanced High Bar Stools */}
        <instancedMesh ref={stoolLegRef} args={[undefined, undefined, stoolCoords.length]} castShadow>
          <cylinderGeometry args={[0.024, 0.16, 0.66, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.38} />
        </instancedMesh>
        <instancedMesh
          ref={stoolSeatRef}
          args={[undefined, undefined, stoolCoords.length]}
          castShadow
        >
          <cylinderGeometry args={[0.175, 0.165, 0.045, 16]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.45} />
        </instancedMesh>

        {/* Wall-Mounted TV on South Pantry Wall (z=+7.36) */}
        <group position={[13.6, 1.68, 7.36]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.38, 0.78, 0.05]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          {pantryTvTex && (
            <mesh position={[0, 0, 0.028]}>
              <planeGeometry args={[1.3, 0.7]} />
              <meshStandardMaterial
                map={pantryTvTex}
                emissiveMap={pantryTvTex}
                emissive="#ffffff"
                emissiveIntensity={0.38}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* ==================== 3. MUSHOLA & WET WUDHU (X: +10.5..+16.8, Z: +7.5..+13.8) ==================== */}
      <group>
        {/* Warm Emerald Prayer Carpet with 295° Qibla Saf Lines (top y=+0.029, 17mm above base carpet) */}
        <mesh position={[13.6, 0.025, 9.7]} receiveShadow>
          <boxGeometry args={[5.8, 0.008, 4.0]} />
          <meshStandardMaterial
            map={emeraldCarpetTex || undefined}
            color="#ffffff"
            roughness={0.92}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Light-Oak Slat Mihrab Focal Niche (x=+11.4, z=+10.4, worshippers face West-NW ~295°) */}
        <group position={[11.4, 0, 10.4]} rotation={[0, -0.4363, 0]}>
          {/* Back oak shell facing WNW */}
          <mesh position={[-0.14, 1.32, 0]} castShadow>
            <boxGeometry args={[0.08, 2.64, 1.44]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#784f30" roughness={0.5} />
          </mesh>
          {/* Left & Right Framing Oak Pillars */}
          {[-0.66, 0.66].map((mz, i) => (
            <mesh key={`mih-${i}`} position={[0, 1.32, mz]} castShadow>
              <boxGeometry args={[0.28, 2.64, 0.12]} />
              <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.44} />
            </mesh>
          ))}
          {/* Top Arch Header & Warm Indirect Niche Glow */}
          <mesh position={[0, 2.48, 0]} castShadow>
            <boxGeometry args={[0.28, 0.34, 1.44]} />
            <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.44} />
          </mesh>
          <mesh position={[-0.08, 1.25, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.18, 2.15]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={0.35}
              roughness={0.7}
            />
          </mesh>
          {/* Decorative vertical light-oak mihrab slats */}
          {[-0.45, -0.27, -0.09, 0.09, 0.27, 0.45].map((sz, i) => (
            <mesh key={`msl-${i}`} position={[-0.03, 1.25, sz]}>
              <boxGeometry args={[0.04, 2.15, 0.045]} />
              <meshStandardMaterial map={oakTex || undefined} color="#e2c396" roughness={0.42} />
            </mesh>
          ))}
        </group>

        {/* Quran & Mukena Storage Rack along North Wall (x=+14.9, z=+7.88) */}
        <group position={[14.9, 0, 7.88]}>
          <mesh position={[0, 0.68, 0]} castShadow>
            <boxGeometry args={[1.35, 1.34, 0.34]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.5} />
          </mesh>
          {/* Stacked Mushaf Qurans & Folded Mukena */}
          {[-0.4, -0.15, 0.1, 0.38].map((bx, i) => (
            <mesh key={`qr-${i}`} position={[bx, 1.12, 0.02]}>
              <boxGeometry args={[0.18, 0.22, 0.24]} />
              <meshStandardMaterial color={i < 2 ? "#065f46" : "#f8fafc"} roughness={0.75} />
            </mesh>
          ))}
        </group>

        {/* Separated Wet Wudhu Area (Z: +11.8..+13.6) */}
        {/* Non-slip Tiled Wet Floor (top y=+0.025, 13mm above base carpet) */}
        <mesh position={[13.65, 0.021, 12.7]} receiveShadow>
          <boxGeometry args={[5.8, 0.008, 1.8]} />
          <meshStandardMaterial
            map={wetTileTex || undefined}
            color="#ffffff"
            roughness={0.32}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Wooden Partition Screen (Z=+11.8, X:+12.1..+16.5) */}
        <mesh position={[14.3, 0.04, 11.8]}>
          <boxGeometry args={[4.45, 0.06, 0.08]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b88c58" roughness={0.55} />
        </mesh>
        <mesh position={[14.3, 1.88, 11.8]}>
          <boxGeometry args={[4.45, 0.06, 0.08]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b88c58" roughness={0.55} />
        </mesh>
        <instancedMesh
          ref={wudhuLouversRef}
          args={[undefined, undefined, wudhuLouverCount]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.5} />
        </instancedMesh>

        {/* Wudhu Ceramic Backsplash & 4 Chrome Faucets (Z=+13.52) */}
        <mesh position={[14.25, 0.55, 13.58]} receiveShadow>
          <boxGeometry args={[4.4, 1.05, 0.14]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
        </mesh>
        {wudhuFaucetXs.map((fx, i) => (
          <group key={`wf-${i}`} position={[fx, 0, 13.5]}>
            {/* Stepping stool block */}
            <mesh position={[0, 0.07, -0.58]} receiveShadow>
              <boxGeometry args={[0.42, 0.12, 0.28]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.48} />
            </mesh>
            {/* Chrome Faucet Spout & Valve */}
            <mesh geometry={wudhuSpoutGeom} position={[0, 0.78, 0]}>
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.84, -0.02]}>
              <cylinderGeometry args={[0.024, 0.024, 0.03, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Linear Stainless Drain Grate */}
        <mesh position={[14.25, 0.027, 13.2]}>
          <boxGeometry args={[4.1, 0.008, 0.16]} />
          <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.35} />
        </mesh>
      </group>

      {/* ==================== 4. LOCKER ROOM (X: +12.8..+16.8, Z: -14.2..-8.2) ==================== */}
      <group>
        {/* 18 GPU-Instanced Employee Lockers (Matte Charcoal + Light-Oak Doors) */}
        <instancedMesh ref={lockerBodyRef} args={[undefined, undefined, lockerCount]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#334155" roughness={0.62} />
        </instancedMesh>
        <instancedMesh ref={lockerDoorRef} args={[undefined, undefined, lockerCount]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
        </instancedMesh>
        <instancedMesh ref={lockerHandleRef} args={[undefined, undefined, lockerCount]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
        </instancedMesh>

        {/* Central Oak Changing Bench */}
        <group position={[14.8, 0, -11.2]}>
          {[-0.72, 0.72].map((bz, i) => (
            <mesh key={`bleg-${i}`} position={[0, 0.21, bz]} castShadow>
              <boxGeometry args={[0.38, 0.42, 0.045]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.44, 0.045, 1.85]} />
            <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.44} />
          </mesh>
        </group>
      </group>

      {/* ==================== 5. 5 TOILETS (2 CORE TOILETS + NW, NE, SE CORNER TOILETS) ==================== */}
      <group>
        {/* 2 Core Toilets (Z: -6.2..-2.5, X: -5.2..+5.2) */}
        {/* Central Gender Divider Wall */}
        <mesh position={[0, CEILING_H / 2, -4.35]} castShadow receiveShadow>
          <boxGeometry args={[0.14, CEILING_H, 3.65]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
        </mesh>

        {/* Core Toilet West (Pria): 2 Cubicles + Double Vanity */}
        {[-3.85, -2.55].map((cx, i) => (
          <group key={`ctw-${i}`}>
            <CeramicToiletBowl position={[cx, 0, -5.65]} rotY={0} />
            <mesh position={[cx + 0.62, 1.1, -5.25]} castShadow>
              <boxGeometry args={[0.04, 2.05, 1.55]} />
              <meshStandardMaterial color="#475569" roughness={0.55} />
            </mesh>
            <mesh position={[cx, 1.1, -4.48]} castShadow>
              <boxGeometry args={[1.18, 2.05, 0.04]} />
              <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.48} />
            </mesh>
          </group>
        ))}
        <VanityCounter
          position={[-2.5, 0, -2.78]}
          rotY={Math.PI}
          width={2.1}
          basins={2}
          marbleTex={marbleTex}
          oakTex={oakTex}
          faucetGeom={faucetGeom}
        />

        {/* Core Toilet East (Wanita): 2 Cubicles + Double Vanity */}
        {[2.55, 3.85].map((cx, i) => (
          <group key={`cte-${i}`}>
            <CeramicToiletBowl position={[cx, 0, -5.65]} rotY={0} />
            <mesh position={[cx - 0.62, 1.1, -5.25]} castShadow>
              <boxGeometry args={[0.04, 2.05, 1.55]} />
              <meshStandardMaterial color="#475569" roughness={0.55} />
            </mesh>
            <mesh position={[cx, 1.1, -4.48]} castShadow>
              <boxGeometry args={[1.18, 2.05, 0.04]} />
              <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.48} />
            </mesh>
          </group>
        ))}
        <VanityCounter
          position={[2.5, 0, -2.78]}
          rotY={Math.PI}
          width={2.1}
          basins={2}
          marbleTex={marbleTex}
          oakTex={oakTex}
          faucetGeom={faucetGeom}
        />

        {/* Core Toilet Outer Corridor Restroom Signage */}
        {toiletSignTex && (
          <mesh position={[-5.33, 1.56, -4.35]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.42, 0.16]} />
            <meshBasicMaterial map={toiletSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* NW Corner Toilet (X: -16.8..-14.2, Z: -16.8..-14.0) */}
        <group>
          <mesh position={[-14.2, CEILING_H / 2, -16.0]} castShadow>
            <boxGeometry args={[0.12, CEILING_H, 1.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
          </mesh>
          <mesh position={[-14.2, 1.1, -14.7]} castShadow>
            <boxGeometry args={[0.045, 2.15, 0.95]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.46} />
          </mesh>
          <CeramicToiletBowl position={[-16.05, 0, -15.9]} rotY={Math.PI / 2} />
          <VanityCounter
            position={[-15.35, 0, -14.34]}
            rotY={Math.PI}
            width={1.15}
            basins={1}
            marbleTex={marbleTex}
            oakTex={oakTex}
            faucetGeom={faucetGeom}
          />
        </group>

        {/* NE Corner Toilet (X: +14.2..+16.8, Z: -16.8..-14.2) */}
        <group>
          <mesh position={[14.2, CEILING_H / 2, -16.05]} castShadow>
            <boxGeometry args={[0.12, CEILING_H, 1.35]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
          </mesh>
          <mesh position={[14.2, 1.1, -14.78]} castShadow>
            <boxGeometry args={[0.045, 2.15, 0.95]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.46} />
          </mesh>
          <CeramicToiletBowl position={[16.05, 0, -15.9]} rotY={-Math.PI / 2} />
          <VanityCounter
            position={[15.35, 0, -14.54]}
            rotY={Math.PI}
            width={1.15}
            basins={1}
            marbleTex={marbleTex}
            oakTex={oakTex}
            faucetGeom={faucetGeom}
          />
        </group>

        {/* SE Corner Toilet (X: +14.0..+16.8, Z: +14.0..+16.8) */}
        <group>
          <mesh position={[14.0, CEILING_H / 2, 15.95]} castShadow>
            <boxGeometry args={[0.12, CEILING_H, 1.45]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
          </mesh>
          <mesh position={[14.0, 1.1, 14.55]} castShadow>
            <boxGeometry args={[0.045, 2.15, 0.95]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.46} />
          </mesh>
          <CeramicToiletBowl position={[16.0, 0, 15.95]} rotY={-Math.PI / 2} />
          <VanityCounter
            position={[15.25, 0, 14.16]}
            rotY={0}
            width={1.2}
            basins={1}
            marbleTex={marbleTex}
            oakTex={oakTex}
            faucetGeom={faucetGeom}
          />
        </group>
      </group>
    </group>
  );
}

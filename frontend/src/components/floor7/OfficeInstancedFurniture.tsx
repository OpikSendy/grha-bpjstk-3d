"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CEILING_H } from "@/data/buildingConfig";
import { DeskSeat } from "@/data/floor7Directory";
import { getBeveledPadGeometry, getCachedTubeGeometry } from "@/lib/geometries";
import { getLightOakTexture } from "@/lib/textures";

export interface InstancedWorkstationsProps {
  desks: DeskSeat[];
}

export interface InstancedCeilingMepProps {
  isCutaway: boolean;
  isDaylight: boolean;
}

const DIVIDER_BLUE = new THREE.Color("#1d4ed8");
const DIVIDER_SLATE = new THREE.Color("#475569");
const SCREEN_ACTIVE = new THREE.Color("#1d4ed8");
const SCREEN_MEETING = new THREE.Color("#0284c7");
const SCREEN_IDLE = new THREE.Color("#0f172a");
const BIN_SLATE = new THREE.Color("#64748b");
const BIN_PLUM = new THREE.Color("#6b6882");
const TUMBLER_PALETTE = [
  new THREE.Color("#0f766e"),
  new THREE.Color("#1e3a8a"),
  new THREE.Color("#334155"),
  new THREE.Color("#b45309"),
  new THREE.Color("#cbd5e1"),
];
const NOTEBOOK_PALETTE = [
  new THREE.Color("#1e293b"),
  new THREE.Color("#1e40af"),
  new THREE.Color("#065f46"),
  new THREE.Color("#7c2d12"),
];

/**
 * GPU-Instanced Lantai 7 Workstations (32 IT seats across PSI 1–4):
 * Light-oak desk tops, white square steel sled legs, dual-tone acoustic dividers,
 * dual angled Dell monitors, ergonomic 5-star mesh chairs, and under-desk bins.
 */
export function InstancedWorkstations({ desks }: InstancedWorkstationsProps) {
  const count = Math.max(1, desks.length);
  const actualCount = desks.length;

  const oakTex = useMemo(() => getLightOakTexture(), []);

  const seatGeo = useMemo(
    () => getBeveledPadGeometry(0.46, 0.065, 0.44, 0.06, 0.018),
    [],
  );
  const backGeo = useMemo(
    () => getBeveledPadGeometry(0.43, 0.045, 0.5, 0.08, 0.014),
    [],
  );
  const spineGeo = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_chair_spine_v1",
        [
          [0, 0.42, 0.05],
          [0, 0.45, 0.2],
          [0, 0.72, 0.235],
        ],
        0.017,
        12,
      ),
    [],
  );

  const deskTopRef = useRef<THREE.InstancedMesh>(null);
  const cableTrayRef = useRef<THREE.InstancedMesh>(null);
  const steelLegRef = useRef<THREE.InstancedMesh>(null);
  const legRailRef = useRef<THREE.InstancedMesh>(null);
  const dividerRef = useRef<THREE.InstancedMesh>(null);
  const dividerTrimRef = useRef<THREE.InstancedMesh>(null);
  const monBaseRef = useRef<THREE.InstancedMesh>(null);
  const monNeckRef = useRef<THREE.InstancedMesh>(null);
  const monBezelRef = useRef<THREE.InstancedMesh>(null);
  const monScreenRef = useRef<THREE.InstancedMesh>(null);
  const keyboardRef = useRef<THREE.InstancedMesh>(null);
  const mouseRef = useRef<THREE.InstancedMesh>(null);
  const deskMatRef = useRef<THREE.InstancedMesh>(null);
  const tumblerRef = useRef<THREE.InstancedMesh>(null);
  const notebookRef = useRef<THREE.InstancedMesh>(null);

  const chairSeatRef = useRef<THREE.InstancedMesh>(null);
  const chairBackRef = useRef<THREE.InstancedMesh>(null);
  const chairSpineRef = useRef<THREE.InstancedMesh>(null);
  const chairArmPadRef = useRef<THREE.InstancedMesh>(null);
  const chairArmPostRef = useRef<THREE.InstancedMesh>(null);
  const chairStemRef = useRef<THREE.InstancedMesh>(null);
  const chairStarArmRef = useRef<THREE.InstancedMesh>(null);
  const chairCasterRef = useRef<THREE.InstancedMesh>(null);

  const wasteBinRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (actualCount === 0) return;

    const deskObj = new THREE.Object3D();
    const partObj = new THREE.Object3D();
    const deskBaseMat = new THREE.Matrix4();
    const chairBaseMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    const setPart = (
      mesh: THREE.InstancedMesh | null,
      idx: number,
      base: THREE.Matrix4,
      px: number,
      py: number,
      pz: number,
      rx = 0,
      ry = 0,
      rz = 0,
      sx = 1,
      sy = 1,
      sz = 1,
    ) => {
      if (!mesh) return;
      partObj.position.set(px, py, pz);
      partObj.rotation.set(rx, ry, rz);
      partObj.scale.set(sx, sy, sz);
      partObj.updateMatrix();
      finalMat.multiplyMatrices(base, partObj.matrix);
      mesh.setMatrixAt(idx, finalMat);
    };

    desks.forEach((seat, i) => {
      deskObj.position.set(seat.localPos[0], seat.localPos[1], seat.localPos[2]);
      deskObj.rotation.set(0, seat.rotY, 0);
      deskObj.scale.set(1, 1, 1);
      deskObj.updateMatrix();
      deskBaseMat.copy(deskObj.matrix);

      // Desk top (1.42m x 0.032m x 0.72m at y=0.74) & under-desk cable tray
      setPart(deskTopRef.current, i, deskBaseMat, 0, 0.74, 0);
      setPart(cableTrayRef.current, i, deskBaseMat, 0, 0.675, -0.22);

      // 4 white square steel legs + 2 floor sled rails resting cleanly on carpet (y=0.012)
      let legIdx = i * 4;
      for (const sx of [-0.66, 0.66]) {
        for (const sz of [-0.31, 0.31]) {
          setPart(steelLegRef.current, legIdx++, deskBaseMat, sx, 0.368, sz);
        }
      }
      setPart(legRailRef.current, i * 2, deskBaseMat, -0.66, 0.026, 0);
      setPart(legRailRef.current, i * 2 + 1, deskBaseMat, 0.66, 0.026, 0);

      // Back acoustic divider (z = -0.36) + silver top trim
      setPart(dividerRef.current, i, deskBaseMat, 0, 0.96, -0.36);
      setPart(dividerTrimRef.current, i, deskBaseMat, 0, 1.178, -0.36);
      if (dividerRef.current) {
        const useBlue = Math.floor(i / 2) % 2 === 0;
        dividerRef.current.setColorAt(i, useBlue ? DIVIDER_BLUE : DIVIDER_SLATE);
      }

      // Dual angled Dell monitors facing +Z toward employee at (0, 0, +0.44)
      for (let m = 0; m < 2; m++) {
        const mIdx = i * 2 + m;
        const side = m === 0 ? -1 : 1;
        const mx = side * 0.31;
        const yaw = -side * 0.14;
        setPart(monBaseRef.current, mIdx, deskBaseMat, mx, 0.762, -0.22, 0, yaw, 0);
        setPart(monNeckRef.current, mIdx, deskBaseMat, mx, 0.87, -0.245, 0, yaw, 0);
        setPart(monBezelRef.current, mIdx, deskBaseMat, mx, 0.99, -0.205, 0, yaw, 0);

        const screenOffsetX = Math.sin(yaw) * 0.012;
        const screenOffsetZ = Math.cos(yaw) * 0.012;
        setPart(
          monScreenRef.current,
          mIdx,
          deskBaseMat,
          mx + screenOffsetX,
          0.99,
          -0.205 + screenOffsetZ,
          0,
          yaw,
          0,
        );
        if (monScreenRef.current) {
          const col =
            seat.status === "WFH"
              ? SCREEN_IDLE
              : seat.status === "MEETING"
                ? SCREEN_MEETING
                : SCREEN_ACTIVE;
          monScreenRef.current.setColorAt(mIdx, col);
        }
      }

      // Felt Desk Mat + Keyboard & Mouse + Insulated Tumbler + Notebook
      setPart(deskMatRef.current, i, deskBaseMat, 0.04, 0.752, 0.085);
      setPart(keyboardRef.current, i, deskBaseMat, -0.04, 0.762, 0.08);
      setPart(mouseRef.current, i, deskBaseMat, 0.24, 0.766, 0.09);

      const tOffX = 0.44 + ((i % 3) - 1) * 0.03;
      const tOffZ = -0.04 + ((i % 2) * 0.06);
      setPart(tumblerRef.current, i, deskBaseMat, tOffX, 0.835, tOffZ);
      if (tumblerRef.current) {
        tumblerRef.current.setColorAt(i, TUMBLER_PALETTE[i % TUMBLER_PALETTE.length]);
      }

      const nbYaw = (((i * 5) % 7) - 3) * 0.06;
      setPart(notebookRef.current, i, deskBaseMat, -0.44, 0.758, 0.06, 0, nbYaw, 0);
      if (notebookRef.current) {
        notebookRef.current.setColorAt(i, NOTEBOOK_PALETTE[i % NOTEBOOK_PALETTE.length]);
      }

      // Under-desk waste bin (right side under desk)
      setPart(wasteBinRef.current, i, deskBaseMat, 0.48, 0.165, -0.1);
      if (wasteBinRef.current) {
        wasteBinRef.current.setColorAt(i, i % 2 === 0 ? BIN_SLATE : BIN_PLUM);
      }

      // Ergonomic black mesh 5-star chair centered at (0, 0, +0.44)
      const jitterYaw = (((i * 7) % 5) - 2) * 0.045;
      const pullOutZ = seat.status === "WFH" ? 0.48 : 0.44;
      partObj.position.set(0, 0, pullOutZ);
      partObj.rotation.set(0, jitterYaw, 0);
      partObj.scale.set(1, 1, 1);
      partObj.updateMatrix();
      chairBaseMat.multiplyMatrices(deskBaseMat, partObj.matrix);

      setPart(chairSeatRef.current, i, chairBaseMat, 0, 0.455, 0);
      setPart(
        chairBackRef.current,
        i,
        chairBaseMat,
        0,
        0.755,
        0.225,
        Math.PI / 2 - 0.14,
        0,
        0,
      );
      setPart(chairSpineRef.current, i, chairBaseMat, 0, 0, 0);
      setPart(chairStemRef.current, i, chairBaseMat, 0, 0.265, 0);

      // Left & right armrests
      setPart(chairArmPadRef.current, i * 2, chairBaseMat, -0.245, 0.625, 0.01);
      setPart(chairArmPadRef.current, i * 2 + 1, chairBaseMat, 0.245, 0.625, 0.01);
      setPart(chairArmPostRef.current, i * 2, chairBaseMat, -0.245, 0.535, 0.04);
      setPart(chairArmPostRef.current, i * 2 + 1, chairBaseMat, 0.245, 0.535, 0.04);

      // 5-star caster base
      for (let k = 0; k < 5; k++) {
        const starIdx = i * 5 + k;
        const ang = (k * Math.PI * 2) / 5;
        const sinA = Math.sin(ang);
        const cosA = Math.cos(ang);
        setPart(
          chairStarArmRef.current,
          starIdx,
          chairBaseMat,
          sinA * 0.13,
          0.072,
          cosA * 0.13,
          -0.14,
          ang,
          0,
        );
        setPart(
          chairCasterRef.current,
          starIdx,
          chairBaseMat,
          sinA * 0.25,
          0.036,
          cosA * 0.25,
          0,
          ang,
          Math.PI / 2,
        );
      }
    });

    const allMeshes = [
      deskTopRef.current,
      cableTrayRef.current,
      steelLegRef.current,
      legRailRef.current,
      dividerRef.current,
      dividerTrimRef.current,
      monBaseRef.current,
      monNeckRef.current,
      monBezelRef.current,
      monScreenRef.current,
      keyboardRef.current,
      mouseRef.current,
      deskMatRef.current,
      tumblerRef.current,
      notebookRef.current,
      chairSeatRef.current,
      chairBackRef.current,
      chairSpineRef.current,
      chairArmPadRef.current,
      chairArmPostRef.current,
      chairStemRef.current,
      chairStarArmRef.current,
      chairCasterRef.current,
      wasteBinRef.current,
    ];
    for (const m of allMeshes) {
      if (m) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
  }, [desks, actualCount]);

  if (actualCount === 0) return null;

  return (
    <group>
      {/* Light-oak Desk Tops */}
      <instancedMesh
        ref={deskTopRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.42, 0.032, 0.72]} />
        <meshStandardMaterial map={oakTex || undefined} color="#ebd0a6" roughness={0.46} />
      </instancedMesh>

      {/* Under-desk Cable Trays */}
      <instancedMesh
        ref={cableTrayRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1.16, 0.045, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.45} />
      </instancedMesh>

      {/* White Square Steel Legs (4 per desk) & Bottom Sled Rails (2 per desk) */}
      <instancedMesh
        ref={steelLegRef}
        args={[undefined, undefined, count * 4]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[0.042, 0.712, 0.042]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.26} roughness={0.38} />
      </instancedMesh>
      <instancedMesh
        ref={legRailRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.038, 0.028, 0.64]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.26} roughness={0.38} />
      </instancedMesh>

      {/* Acoustic Fabric Dividers (#1d4ed8 royal blue & #475569 slate grey) */}
      <instancedMesh
        ref={dividerRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[1.38, 0.42, 0.032]} />
        <meshStandardMaterial color="#ffffff" roughness={0.86} />
      </instancedMesh>
      <instancedMesh
        ref={dividerTrimRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1.39, 0.018, 0.036]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.35} />
      </instancedMesh>

      {/* Dual Dell Monitors (2 per desk) */}
      <instancedMesh
        ref={monBaseRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.17, 0.012, 0.13]} />
        <meshStandardMaterial color="#1e293b" metalness={0.48} roughness={0.38} />
      </instancedMesh>
      <instancedMesh
        ref={monNeckRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.034, 0.22, 0.026]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.4} />
      </instancedMesh>
      <instancedMesh
        ref={monBezelRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[0.54, 0.31, 0.02]} />
        <meshStandardMaterial color="#1e293b" roughness={0.36} />
      </instancedMesh>
      <instancedMesh
        ref={monScreenRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.514, 0.286, 0.006]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#1e40af"
          emissiveIntensity={0.38}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Felt Desk Mats, Keyboards, Tumblers & Notebooks */}
      <instancedMesh
        ref={deskMatRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.68, 0.008, 0.28]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={tumblerRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.036, 0.032, 0.16, 12]} />
        <meshStandardMaterial color="#ffffff" metalness={0.45} roughness={0.32} />
      </instancedMesh>
      <instancedMesh
        ref={notebookRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.18, 0.014, 0.24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.68} />
      </instancedMesh>
      <instancedMesh
        ref={keyboardRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.38, 0.012, 0.13]} />
        <meshStandardMaterial color="#1e293b" roughness={0.62} />
      </instancedMesh>
      <instancedMesh
        ref={mouseRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.058, 0.018, 0.098]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </instancedMesh>

      {/* Ergonomic Black Mesh 5-Star Office Chairs */}
      <instancedMesh
        ref={chairSeatRef}
        args={[seatGeo, undefined, count]}
        dispose={null}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial color="#18181b" roughness={0.78} />
      </instancedMesh>
      <instancedMesh
        ref={chairBackRef}
        args={[backGeo, undefined, count]}
        dispose={null}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial color="#27272a" roughness={0.74} />
      </instancedMesh>
      <instancedMesh
        ref={chairSpineRef}
        args={[spineGeo, undefined, count]}
        dispose={null}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#1f2937" metalness={0.42} roughness={0.45} />
      </instancedMesh>
      <instancedMesh
        ref={chairArmPadRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.045, 0.024, 0.24]} />
        <meshStandardMaterial color="#18181b" roughness={0.65} />
      </instancedMesh>
      <instancedMesh
        ref={chairArmPostRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.028, 0.17, 0.028]} />
        <meshStandardMaterial color="#27272a" metalness={0.35} roughness={0.45} />
      </instancedMesh>
      <instancedMesh
        ref={chairStemRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.026, 0.026, 0.33, 12]} />
        <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.32} />
      </instancedMesh>
      <instancedMesh
        ref={chairStarArmRef}
        args={[undefined, undefined, count * 5]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.032, 0.026, 0.27]} />
        <meshStandardMaterial color="#27272a" metalness={0.4} roughness={0.38} />
      </instancedMesh>
      <instancedMesh
        ref={chairCasterRef}
        args={[undefined, undefined, count * 5]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.023, 0.023, 0.026, 10]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </instancedMesh>

      {/* Under-Desk Waste Bins */}
      <instancedMesh
        ref={wasteBinRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.125, 0.092, 0.3, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.65} />
      </instancedMesh>
    </group>
  );
}

/**
 * GPU-Instanced Lantai 7 Ceiling MEP:
 * White suspended linear LED pendants on twin vertical rods, recessed round LED downlights,
 * 4-way ceiling AC supply diffusers, and fire sprinklers (hidden when isCutaway === true).
 */
export function InstancedCeilingMep({ isCutaway, isDaylight }: InstancedCeilingMepProps) {
  const layout = useMemo(() => {
    // 1. Suspended Linear Rectangular LED Pendants (housing 3.6m x 0.16m x 0.14m hanging to y=2.48)
    const pendants: Array<{ x: number; z: number; rotY: number }> = [
      // PSI 2 (2 rows)
      { x: -8.18, z: -11.55, rotY: 0 },
      { x: -8.18, z: -13.65, rotY: 0 },
      // PSI 1 (2 rows)
      { x: -0.08, z: -10.05, rotY: 0 },
      { x: -0.08, z: -11.55, rotY: 0 },
      // PSI 3 (2 rows)
      { x: -0.08, z: -13.85, rotY: 0 },
      { x: -0.08, z: -15.35, rotY: 0 },
      // PSI 4 (2 rows)
      { x: 7.98, z: -11.55, rotY: 0 },
      { x: 7.98, z: -13.65, rotY: 0 },
      // Asdep / PMK / Deputi Corridor (6 runs along Z)
      { x: -11.45, z: -10.8, rotY: Math.PI / 2 },
      { x: -11.45, z: -5.6, rotY: Math.PI / 2 },
      { x: -11.45, z: -0.5, rotY: Math.PI / 2 },
      { x: -11.45, z: 4.5, rotY: Math.PI / 2 },
      { x: -11.45, z: 9.6, rotY: Math.PI / 2 },
      { x: -11.45, z: 14.2, rotY: Math.PI / 2 },
    ];

    // 2. Recessed Round LED Downlights (y = 3.18)
    const downlights: Array<[number, number]> = [
      // IT aisles & perimeter
      [-10.2, -8.8],
      [-6.2, -8.8],
      [-4.1, -10.2],
      [-4.1, -12.6],
      [-4.1, -15.0],
      [3.9, -10.2],
      [3.9, -12.6],
      [3.9, -15.0],
      [6.2, -8.8],
      [10.2, -8.8],
      [11.6, -12.6],
      [-8.2, -7.2],
      [-4.2, -7.2],
      [0.0, -7.2],
      [4.2, -7.2],
      [7.8, -7.2],
      // Executive rooms (2 per suite)
      [-14.6, -11.8],
      [-14.6, -9.8],
      [-14.6, -6.6],
      [-14.6, -4.6],
      [-14.6, -1.5],
      [-14.6, 0.5],
      [-14.6, 3.5],
      [-14.6, 5.5],
      [-14.6, 8.3],
      [-14.6, 10.3],
      [-14.2, 12.6],
      [-13.0, 15.2],
      // Lobby, Security, Lift Hall, Meeting & Deep Room
      [-3.5, 3.2],
      [-1.2, 3.2],
      [1.2, 3.2],
      [3.5, 3.2],
      [-2.2, 6.8],
      [0.0, 6.8],
      [2.2, 6.8],
      [-4.4, 10.5],
      [-2.0, 10.5],
      [-4.4, 14.0],
      [-2.0, 14.0],
      [0.8, 10.5],
      [2.8, 10.5],
      [0.8, 14.8],
      [2.8, 14.8],
      [5.8, 10.5],
      [7.8, 10.5],
      [5.8, 14.8],
      [7.8, 14.8],
      // East Wing (Serbaguna, Pantry, Mushola, Locker)
      [7.0, -3.5],
      [7.0, 1.0],
      [7.0, 5.0],
      [11.5, -5.5],
      [14.5, -5.5],
      [11.5, 0.0],
      [14.5, 0.0],
      [11.5, 5.0],
      [14.5, 5.0],
      [12.5, 10.6],
      [15.0, 10.6],
      [14.8, -11.2],
    ];

    // 3. 4-Way Ceiling AC Supply Diffusers (0.58m x 0.58m at y=3.185)
    const diffusers: Array<[number, number]> = [
      [-8.2, -9.4],
      [-8.2, -15.4],
      [0.0, -8.4],
      [0.0, -12.6],
      [8.0, -9.4],
      [8.0, -15.4],
      [-11.4, -7.8],
      [-11.4, 2.0],
      [-11.4, 11.8],
      [-14.6, -10.85],
      [-14.6, -0.55],
      [-14.6, 9.3],
      [-3.2, 12.2],
      [0.0, 3.4],
      [1.8, 12.6],
      [6.8, 12.6],
      [12.6, -3.2],
      [12.6, 5.0],
      [13.6, 10.6],
      [14.8, -11.2],
    ];

    // 4. Ceiling Fire Sprinklers (regular 4m code grid outside central shaft)
    const sprinklers: Array<[number, number]> = [];
    const xs = [-14.4, -10.2, -6.2, -2.2, 2.2, 6.2, 10.2, 14.4];
    const zs = [-14.4, -10.2, -6.6, -2.2, 2.2, 6.6, 10.2, 14.4];
    for (const sx of xs) {
      for (const sz of zs) {
        const insideCoreShaft = sx > -5.0 && sx < 5.0 && sz > -6.0 && sz < 1.3;
        if (!insideCoreShaft) {
          sprinklers.push([sx, sz]);
        }
      }
    }

    return { pendants, downlights, diffusers, sprinklers };
  }, []);

  const pendantBodyRef = useRef<THREE.InstancedMesh>(null);
  const pendantLensRef = useRef<THREE.InstancedMesh>(null);
  const pendantRodRef = useRef<THREE.InstancedMesh>(null);
  const downlightRimRef = useRef<THREE.InstancedMesh>(null);
  const downlightLensRef = useRef<THREE.InstancedMesh>(null);
  const diffuserFrameRef = useRef<THREE.InstancedMesh>(null);
  const diffuserCoreRef = useRef<THREE.InstancedMesh>(null);
  const sprinklerRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (isCutaway) return;
    const dummy = new THREE.Object3D();

    // Linear LED Pendants (housing bottom y=2.48, height=0.14 -> center y=2.55; rods 2.62..3.20 -> h=0.58 at y=2.91)
    layout.pendants.forEach((p, idx) => {
      dummy.position.set(p.x, 2.55, p.z);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pendantBodyRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x, 2.478, p.z);
      dummy.updateMatrix();
      pendantLensRef.current?.setMatrixAt(idx, dummy.matrix);

      const cosY = Math.cos(p.rotY);
      const sinY = Math.sin(p.rotY);
      for (let r = 0; r < 2; r++) {
        const off = r === 0 ? -1.25 : 1.25;
        dummy.position.set(p.x + cosY * off, (2.62 + CEILING_H) / 2, p.z - sinY * off);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        pendantRodRef.current?.setMatrixAt(idx * 2 + r, dummy.matrix);
      }
    });

    // Recessed Downlights (y = 3.185)
    layout.downlights.forEach(([dx, dz], idx) => {
      dummy.position.set(dx, 3.185, dz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      downlightRimRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(dx, 3.176, dz);
      dummy.updateMatrix();
      downlightLensRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    // 4-way AC Diffusers (y = 3.185)
    layout.diffusers.forEach(([ax, az], idx) => {
      dummy.position.set(ax, 3.185, az);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      diffuserFrameRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(ax, 3.175, az);
      dummy.updateMatrix();
      diffuserCoreRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    // Fire Sprinklers (y = 3.175)
    layout.sprinklers.forEach(([fx, fz], idx) => {
      dummy.position.set(fx, 3.175, fz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sprinklerRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    const refs = [
      pendantBodyRef.current,
      pendantLensRef.current,
      pendantRodRef.current,
      downlightRimRef.current,
      downlightLensRef.current,
      diffuserFrameRef.current,
      diffuserCoreRef.current,
      sprinklerRef.current,
    ];
    for (const m of refs) {
      if (m) m.instanceMatrix.needsUpdate = true;
    }
  }, [isCutaway, layout]);

  if (isCutaway) return null;

  const ledEmissive = isDaylight ? 0.82 : 1.45;

  return (
    <group>
      {/* White Suspended Linear LED Pendants */}
      <instancedMesh
        ref={pendantBodyRef}
        args={[undefined, undefined, layout.pendants.length]}
        frustumCulled={false}
        castShadow
      >
        <boxGeometry args={[3.6, 0.14, 0.16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.38} />
      </instancedMesh>
      <instancedMesh
        ref={pendantLensRef}
        args={[undefined, undefined, layout.pendants.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[3.52, 0.012, 0.12]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#fef3c7"
          emissiveIntensity={ledEmissive}
        />
      </instancedMesh>
      <instancedMesh
        ref={pendantRodRef}
        args={[undefined, undefined, layout.pendants.length * 2]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.008, 0.008, CEILING_H - 2.62, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.28} />
      </instancedMesh>

      {/* Recessed Round LED Downlights */}
      <instancedMesh
        ref={downlightRimRef}
        args={[undefined, undefined, layout.downlights.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.115, 0.115, 0.022, 16]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </instancedMesh>
      <instancedMesh
        ref={downlightLensRef}
        args={[undefined, undefined, layout.downlights.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.088, 0.088, 0.014, 16]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#fde68a"
          emissiveIntensity={ledEmissive * 0.95}
        />
      </instancedMesh>

      {/* 4-Way White Ceiling AC Supply Diffusers */}
      <instancedMesh
        ref={diffuserFrameRef}
        args={[undefined, undefined, layout.diffusers.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.58, 0.026, 0.58]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.42} />
      </instancedMesh>
      <instancedMesh
        ref={diffuserCoreRef}
        args={[undefined, undefined, layout.diffusers.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.38, 0.018, 0.38]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </instancedMesh>

      {/* Tiny Ceiling Fire Sprinklers */}
      <instancedMesh
        ref={sprinklerRef}
        args={[undefined, undefined, layout.sprinklers.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.018, 0.012, 0.046, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
      </instancedMesh>
    </group>
  );
}

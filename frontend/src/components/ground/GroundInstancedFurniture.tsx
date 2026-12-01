"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GROUND_CEILING_H } from "@/data/buildingConfig";
import { getBeveledPadGeometry } from "@/lib/geometries";
import { getLightOakTexture } from "@/lib/textures";

export interface GroundInstancedFurnitureProps {
  isDaylight: boolean;
}

// 4 Royal-Blue & Light-Oak Waiting Benches inside Ruang Pelayanan Cabang (matching image_9b1de1 & 9b1e05)
const PELAYANAN_BENCHES: Array<{ x: number; z: number; rotY: number }> = [
  { x: 10.6, z: -0.6, rotY: 0 },
  { x: 10.6, z: 3.0, rotY: 0 },
  { x: 10.6, z: 6.6, rotY: 0 },
  { x: 8.2, z: 10.6, rotY: Math.PI / 2 },
];

// Counter & Customer Chairs across Pelayanan Cabang (4 booths × 2) + Bank Mandiri (3 counters × 2 + 6 waiting) = 20 chairs
const GROUND_CHAIRS: Array<{ x: number; z: number; rotY: number }> = [
  // Pelayanan Cabang Staff (facing -X) & Visitors (facing +X) at Booths 1..4
  { x: 15.05, z: -1.2, rotY: -Math.PI / 2 },
  { x: 13.35, z: -1.2, rotY: Math.PI / 2 },
  { x: 15.05, z: 2.0, rotY: -Math.PI / 2 },
  { x: 13.35, z: 2.0, rotY: Math.PI / 2 },
  { x: 15.05, z: 5.2, rotY: -Math.PI / 2 },
  { x: 13.35, z: 5.2, rotY: Math.PI / 2 },
  { x: 15.05, z: 8.4, rotY: -Math.PI / 2 },
  { x: 13.35, z: 8.4, rotY: Math.PI / 2 },
  // Bank Mandiri KCP Tellers/CS (facing +X) & Customers (facing -X)
  { x: -15.35, z: -11.4, rotY: Math.PI / 2 },
  { x: -13.55, z: -11.4, rotY: -Math.PI / 2 },
  { x: -15.35, z: -8.4, rotY: Math.PI / 2 },
  { x: -13.55, z: -8.4, rotY: -Math.PI / 2 },
  { x: -15.35, z: -5.4, rotY: Math.PI / 2 },
  { x: -13.55, z: -5.4, rotY: -Math.PI / 2 },
  // Bank Mandiri KCP Waiting Row (facing -X toward counters)
  { x: -10.2, z: -11.8, rotY: -Math.PI / 2 },
  { x: -10.2, z: -10.7, rotY: -Math.PI / 2 },
  { x: -10.2, z: -9.6, rotY: -Math.PI / 2 },
  { x: -10.2, z: -7.6, rotY: -Math.PI / 2 },
  { x: -10.2, z: -6.5, rotY: -Math.PI / 2 },
  { x: -10.2, z: -5.4, rotY: -Math.PI / 2 },
];

// 36 Recessed Round LED Downlights across Ground Lobby, Pelayanan Cabang & Bank Mandiri
const GROUND_DOWNLIGHTS: Array<[number, number]> = [
  // Main Foyer & Lift Hall (12)
  [-3.6, 3.2], [-1.2, 3.2], [1.2, 3.2], [3.6, 3.2],
  [-3.6, 7.6], [0.0, 7.6], [3.6, 7.6],
  [-3.6, 12.2], [0.0, 12.2], [3.6, 12.2],
  [-1.8, 15.2], [1.8, 15.2],
  // Left Waiting Lounge & Reception (8)
  [-13.2, 12.8], [-8.8, 12.8], [-13.2, 9.2], [-8.8, 9.2],
  [-13.2, 5.2], [-9.2, 5.2], [-13.2, 2.4], [-9.2, 2.4],
  // Ruang Pelayanan Cabang (10)
  [8.4, -1.6], [13.2, -1.6], [8.4, 2.0], [13.2, 2.0],
  [8.4, 5.6], [13.2, 5.6], [8.4, 9.2], [13.2, 9.2],
  [8.4, 12.6], [13.2, 12.6],
  // Bank Mandiri KCP & ATM Alcove (6)
  [-14.2, -11.4], [-9.8, -11.4], [-14.2, -7.2],
  [-9.8, -7.2], [-14.2, -3.2], [-7.8, -0.6],
];

const LIFT_SLAT_COUNT = 32; // 16 vertical light-oak slats on each side of the 4-Lift marble wall

export function GroundInstancedFurniture({ isDaylight }: GroundInstancedFurnitureProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const benchPadGeo = useMemo(() => getBeveledPadGeometry(0.68, 0.14, 2.38, 0.05, 0.018), []);
  const chairSeatGeo = useMemo(() => getBeveledPadGeometry(0.46, 0.065, 0.45, 0.06, 0.016), []);
  const chairBackGeo = useMemo(() => getBeveledPadGeometry(0.44, 0.05, 0.44, 0.08, 0.014), []);

  const liftSlatsRef = useRef<THREE.InstancedMesh>(null);
  const benchCushionRef = useRef<THREE.InstancedMesh>(null);
  const benchPlinthRef = useRef<THREE.InstancedMesh>(null);
  const benchLegRef = useRef<THREE.InstancedMesh>(null);
  const chairSeatRef = useRef<THREE.InstancedMesh>(null);
  const chairBackRef = useRef<THREE.InstancedMesh>(null);
  const chairLegRef = useRef<THREE.InstancedMesh>(null);
  const downlightRimRef = useRef<THREE.InstancedMesh>(null);
  const downlightLensRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const partObj = new THREE.Object3D();
    const baseMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    // 1. 32 Vertical Light-Oak Wood Slats flanking Ground Lobby 4-Lift Marble Wall (image_9b2c6a.jpg)
    if (liftSlatsRef.current) {
      let idx = 0;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 16; i++) {
          const zOff = 1.62 + i * 0.11;
          dummy.position.set(side * 5.26, GROUND_CEILING_H / 2, zOff);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.055, GROUND_CEILING_H - 0.08, 0.045);
          dummy.updateMatrix();
          liftSlatsRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      liftSlatsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. 4 Pelayanan Cabang Royal-Blue Upholstered Benches on Oak Plinths + Splayed Legs
    if (benchCushionRef.current && benchPlinthRef.current && benchLegRef.current) {
      let legIdx = 0;
      PELAYANAN_BENCHES.forEach((b, i) => {
        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        baseMat.copy(dummy.matrix);

        // Blue cushion pad
        partObj.position.set(0, 0.44, 0);
        partObj.rotation.set(0, 0, 0);
        partObj.scale.set(1, 1, 1);
        partObj.updateMatrix();
        finalMat.multiplyMatrices(baseMat, partObj.matrix);
        benchCushionRef.current!.setMatrixAt(i, finalMat);

        // Light-oak timber base plinth
        partObj.position.set(0, 0.32, 0);
        partObj.scale.set(0.66, 0.1, 2.36);
        partObj.updateMatrix();
        finalMat.multiplyMatrices(baseMat, partObj.matrix);
        benchPlinthRef.current!.setMatrixAt(i, finalMat);

        // 4 splayed wooden legs per bench
        for (const lx of [-0.25, 0.25]) {
          for (const lz of [-0.95, 0.95]) {
            partObj.position.set(lx, 0.15, lz);
            partObj.rotation.set(0, 0, lx > 0 ? -0.1 : 0.1);
            partObj.scale.set(1, 1, 1);
            partObj.updateMatrix();
            finalMat.multiplyMatrices(baseMat, partObj.matrix);
            benchLegRef.current!.setMatrixAt(legIdx++, finalMat);
          }
        }
      });
      benchCushionRef.current.instanceMatrix.needsUpdate = true;
      benchPlinthRef.current.instanceMatrix.needsUpdate = true;
      benchLegRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. 20 Modern Grey Fabric Service & Waiting Chairs
    if (chairSeatRef.current && chairBackRef.current && chairLegRef.current) {
      let legIdx = 0;
      GROUND_CHAIRS.forEach((c, i) => {
        dummy.position.set(c.x, 0, c.z);
        dummy.rotation.set(0, c.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        baseMat.copy(dummy.matrix);

        partObj.position.set(0, 0.45, 0);
        partObj.rotation.set(0, 0, 0);
        partObj.scale.set(1, 1, 1);
        partObj.updateMatrix();
        finalMat.multiplyMatrices(baseMat, partObj.matrix);
        chairSeatRef.current!.setMatrixAt(i, finalMat);

        partObj.position.set(0, 0.72, -0.2);
        partObj.rotation.set(Math.PI / 2 + 0.12, 0, 0);
        partObj.updateMatrix();
        finalMat.multiplyMatrices(baseMat, partObj.matrix);
        chairBackRef.current!.setMatrixAt(i, finalMat);

        for (const lx of [-0.18, 0.18]) {
          for (const lz of [-0.18, 0.18]) {
            partObj.position.set(lx, 0.22, lz);
            partObj.rotation.set(0, 0, 0);
            partObj.updateMatrix();
            finalMat.multiplyMatrices(baseMat, partObj.matrix);
            chairLegRef.current!.setMatrixAt(legIdx++, finalMat);
          }
        }
      });
      chairSeatRef.current.instanceMatrix.needsUpdate = true;
      chairBackRef.current.instanceMatrix.needsUpdate = true;
      chairLegRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. 36 Recessed Round LED Downlights on Ground Ceiling
    if (downlightRimRef.current && downlightLensRef.current) {
      GROUND_DOWNLIGHTS.forEach(([dx, dz], i) => {
        const yCeil = dx > 6.0 ? 4.38 : GROUND_CEILING_H - 0.04;
        dummy.position.set(dx, yCeil, dz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        downlightRimRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(dx, yCeil - 0.012, dz);
        dummy.updateMatrix();
        downlightLensRef.current!.setMatrixAt(i, dummy.matrix);
      });
      downlightRimRef.current.instanceMatrix.needsUpdate = true;
      downlightLensRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const ledIntensity = isDaylight ? 0.95 : 1.55;

  return (
    <group>
      {/* Lift Hall Flanking Vertical Light-Oak Wood Slats */}
      <instancedMesh ref={liftSlatsRef} args={[undefined, undefined, LIFT_SLAT_COUNT]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.44} />
      </instancedMesh>

      {/* Pelayanan Cabang Royal-Blue Waiting Benches */}
      <instancedMesh ref={benchCushionRef} args={[benchPadGeo, undefined, PELAYANAN_BENCHES.length]} dispose={null} frustumCulled={false} castShadow>
        <meshStandardMaterial color="#1d4ed8" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={benchPlinthRef} args={[undefined, undefined, PELAYANAN_BENCHES.length]} frustumCulled={false} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.46} />
      </instancedMesh>
      <instancedMesh ref={benchLegRef} args={[undefined, undefined, PELAYANAN_BENCHES.length * 4]} frustumCulled={false}>
        <cylinderGeometry args={[0.024, 0.018, 0.3, 8]} />
        <meshStandardMaterial color="#784f30" roughness={0.58} />
      </instancedMesh>

      {/* 20 Service Counter & Bank Mandiri Chairs */}
      <instancedMesh ref={chairSeatRef} args={[chairSeatGeo, undefined, GROUND_CHAIRS.length]} dispose={null} frustumCulled={false}>
        <meshStandardMaterial color="#64748b" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={chairBackRef} args={[chairBackGeo, undefined, GROUND_CHAIRS.length]} dispose={null} frustumCulled={false}>
        <meshStandardMaterial color="#64748b" roughness={0.76} />
      </instancedMesh>
      <instancedMesh ref={chairLegRef} args={[undefined, undefined, GROUND_CHAIRS.length * 4]} frustumCulled={false}>
        <cylinderGeometry args={[0.018, 0.014, 0.43, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.4} />
      </instancedMesh>

      {/* 36 Ground Lobby Recessed Round LED Downlights */}
      <instancedMesh ref={downlightRimRef} args={[undefined, undefined, GROUND_DOWNLIGHTS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.14, 0.14, 0.025, 14]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={downlightLensRef} args={[undefined, undefined, GROUND_DOWNLIGHTS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.11, 0.11, 0.016, 14]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={ledIntensity} />
      </instancedMesh>
    </group>
  );
}

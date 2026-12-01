"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getCachedTubeGeometry } from "@/lib/geometries";
import { getLightOakTexture } from "@/lib/textures";

export interface LgInstancedFurnitureProps {
  isDaylight: boolean;
}

const LG_CEIL_Y = 2.94;

// 14 Wudhu Faucets: 6 Women's Wudhu (Front-Left X=-16.18, facing +X) + 8 Men's Wudhu (Rear Z=-12.88, facing +Z)
const WUDHU_FAUCETS: Array<{ x: number; z: number; rotY: number }> = [
  // Women's Wudhu (Front-Left: Z = +9.2 .. +14.2)
  { x: -16.18, z: 9.3, rotY: Math.PI / 2 },
  { x: -16.18, z: 10.25, rotY: Math.PI / 2 },
  { x: -16.18, z: 11.2, rotY: Math.PI / 2 },
  { x: -16.18, z: 12.15, rotY: Math.PI / 2 },
  { x: -16.18, z: 13.1, rotY: Math.PI / 2 },
  { x: -16.18, z: 14.05, rotY: Math.PI / 2 },
  // Men's Wudhu (Rear: X = -4.2 .. +4.2)
  { x: -4.2, z: -12.88, rotY: 0 },
  { x: -3.0, z: -12.88, rotY: 0 },
  { x: -1.8, z: -12.88, rotY: 0 },
  { x: -0.6, z: -12.88, rotY: 0 },
  { x: 0.6, z: -12.88, rotY: 0 },
  { x: 1.8, z: -12.88, rotY: 0 },
  { x: 3.0, z: -12.88, rotY: 0 },
  { x: 4.2, z: -12.88, rotY: 0 },
];

// 5 Smoking Area Benches (East Smoking Lounge X: +12.5..+16.4, Z: +4.5..+14.8)
const SMOKING_BENCHES: Array<{ x: number; z: number; rotY: number }> = [
  { x: 15.65, z: 6.2, rotY: -Math.PI / 2 },
  { x: 15.65, z: 9.0, rotY: -Math.PI / 2 },
  { x: 15.65, z: 11.8, rotY: -Math.PI / 2 },
  { x: 13.55, z: 13.8, rotY: Math.PI },
  { x: 13.55, z: 7.6, rotY: Math.PI / 2 },
];

const ASHTRAY_COORDS: Array<[number, number]> = [
  [15.35, 7.6],
  [15.35, 10.4],
  [15.35, 13.2],
  [13.4, 5.4],
];

// 34 Recessed Round LED Downlights across Mosque, Lift Serambi, Corridors, Wudhu/Toilets & Smoking Lounge
const LG_DOWNLIGHTS: Array<{ x: number; z: number; y: number }> = [
  // Mosque Wave Ceiling Bright Downlights (12)
  { x: -5.4, z: 8.2, y: LG_CEIL_Y - 0.16 },
  { x: -1.8, z: 8.2, y: LG_CEIL_Y - 0.22 },
  { x: 1.8, z: 8.2, y: LG_CEIL_Y - 0.18 },
  { x: 5.4, z: 8.2, y: LG_CEIL_Y - 0.08 },
  { x: -5.4, z: 11.2, y: LG_CEIL_Y - 0.16 },
  { x: -0.6, z: 11.2, y: LG_CEIL_Y - 0.22 },
  { x: 3.2, z: 11.2, y: LG_CEIL_Y - 0.16 },
  { x: 6.2, z: 11.2, y: LG_CEIL_Y - 0.08 },
  { x: -5.4, z: 14.0, y: LG_CEIL_Y - 0.14 },
  { x: -1.8, z: 14.0, y: LG_CEIL_Y - 0.18 },
  { x: 1.8, z: 14.0, y: LG_CEIL_Y - 0.16 },
  { x: 5.4, z: 14.0, y: LG_CEIL_Y - 0.08 },
  // 4-Lift Serambi (4)
  { x: -3.2, z: 3.8, y: LG_CEIL_Y - 0.03 },
  { x: -1.0, z: 3.8, y: LG_CEIL_Y - 0.03 },
  { x: 1.0, z: 3.8, y: LG_CEIL_Y - 0.03 },
  { x: 3.2, z: 3.8, y: LG_CEIL_Y - 0.03 },
  // Left & Right Access Corridors (8)
  { x: -10.5, z: -4.0, y: LG_CEIL_Y - 0.03 },
  { x: -10.5, z: 2.0, y: LG_CEIL_Y - 0.03 },
  { x: -10.5, z: 8.0, y: LG_CEIL_Y - 0.03 },
  { x: -10.5, z: 13.0, y: LG_CEIL_Y - 0.03 },
  { x: 10.5, z: -4.0, y: LG_CEIL_Y - 0.03 },
  { x: 10.5, z: 2.0, y: LG_CEIL_Y - 0.03 },
  { x: 10.5, z: 8.0, y: LG_CEIL_Y - 0.03 },
  { x: 10.5, z: 13.0, y: LG_CEIL_Y - 0.03 },
  // Women's Wudhu & Toilet + Men's Wudhu & Toilet (6)
  { x: -14.4, z: 11.6, y: LG_CEIL_Y - 0.03 },
  { x: -14.4, z: 5.8, y: LG_CEIL_Y - 0.03 },
  { x: -2.2, z: -10.6, y: LG_CEIL_Y - 0.03 },
  { x: 2.2, z: -10.6, y: LG_CEIL_Y - 0.03 },
  { x: -9.0, z: -10.6, y: LG_CEIL_Y - 0.03 },
  { x: -7.2, z: -10.6, y: LG_CEIL_Y - 0.03 },
  // Smoking Lounge & East Operational Access Corridor (4)
  { x: 14.5, z: 7.5, y: LG_CEIL_Y - 0.03 },
  { x: 14.5, z: 12.2, y: LG_CEIL_Y - 0.03 },
  { x: 14.5, z: -2.5, y: LG_CEIL_Y - 0.03 },
  { x: 14.5, z: -10.0, y: LG_CEIL_Y - 0.03 },
];

export function LgInstancedFurniture({ isDaylight }: LgInstancedFurnitureProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const wudhuSpoutGeo = useMemo(
    () =>
      getCachedTubeGeometry(
        "lg_wudhu_chrome_spout_v3",
        [
          [0, 0, 0],
          [0, 0.02, 0.08],
          [0, -0.04, 0.15],
        ],
        0.013,
        10,
      ),
    [],
  );

  const faucetSpoutRef = useRef<THREE.InstancedMesh>(null);
  const faucetValveRef = useRef<THREE.InstancedMesh>(null);
  const wudhuStepRef = useRef<THREE.InstancedMesh>(null);
  const benchSeatRef = useRef<THREE.InstancedMesh>(null);
  const benchBackRef = useRef<THREE.InstancedMesh>(null);
  const benchLegRef = useRef<THREE.InstancedMesh>(null);
  const ashtrayRef = useRef<THREE.InstancedMesh>(null);
  const downlightRimRef = useRef<THREE.InstancedMesh>(null);
  const downlightLensRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const part = new THREE.Object3D();
    const baseMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    // 1. 14 Chrome Wudhu Faucets, Valves & Ceramic Stepping Blocks
    if (faucetSpoutRef.current && faucetValveRef.current && wudhuStepRef.current) {
      WUDHU_FAUCETS.forEach((f, i) => {
        const sinY = Math.sin(f.rotY);
        const cosY = Math.cos(f.rotY);

        dummy.position.set(f.x, 0.78, f.z);
        dummy.rotation.set(0, f.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        faucetSpoutRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(f.x + sinY * 0.03, 0.85, f.z + cosY * 0.03);
        dummy.updateMatrix();
        faucetValveRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(f.x + sinY * 0.56, 0.08, f.z + cosY * 0.56);
        dummy.updateMatrix();
        wudhuStepRef.current!.setMatrixAt(i, dummy.matrix);
      });
      faucetSpoutRef.current.instanceMatrix.needsUpdate = true;
      faucetValveRef.current.instanceMatrix.needsUpdate = true;
      wudhuStepRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. 5 Smoking Area Benches + 4 Standing Ashtrays
    if (benchSeatRef.current && benchBackRef.current && benchLegRef.current) {
      let legIdx = 0;
      SMOKING_BENCHES.forEach((b, i) => {
        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        baseMat.copy(dummy.matrix);

        part.position.set(0, 0.44, 0);
        part.rotation.set(0, 0, 0);
        part.scale.set(1.85, 0.065, 0.48);
        part.updateMatrix();
        finalMat.multiplyMatrices(baseMat, part.matrix);
        benchSeatRef.current!.setMatrixAt(i, finalMat);

        part.position.set(0, 0.76, -0.21);
        part.scale.set(1.85, 0.32, 0.055);
        part.updateMatrix();
        finalMat.multiplyMatrices(baseMat, part.matrix);
        benchBackRef.current!.setMatrixAt(i, finalMat);

        for (const lx of [-0.78, 0.78]) {
          part.position.set(lx, 0.22, 0);
          part.scale.set(0.07, 0.44, 0.44);
          part.updateMatrix();
          finalMat.multiplyMatrices(baseMat, part.matrix);
          benchLegRef.current!.setMatrixAt(legIdx++, finalMat);
        }
      });
      benchSeatRef.current.instanceMatrix.needsUpdate = true;
      benchBackRef.current.instanceMatrix.needsUpdate = true;
      benchLegRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ashtrayRef.current) {
      ASHTRAY_COORDS.forEach(([ax, az], i) => {
        dummy.position.set(ax, 0.42, az);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ashtrayRef.current!.setMatrixAt(i, dummy.matrix);
      });
      ashtrayRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. 34 LG Recessed Round LED Downlights
    if (downlightRimRef.current && downlightLensRef.current) {
      LG_DOWNLIGHTS.forEach((d, i) => {
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        downlightRimRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(d.x, d.y - 0.014, d.z);
        dummy.updateMatrix();
        downlightLensRef.current!.setMatrixAt(i, dummy.matrix);
      });
      downlightRimRef.current.instanceMatrix.needsUpdate = true;
      downlightLensRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const ledEmissive = isDaylight ? 1.15 : 1.65;

  return (
    <group>
      {/* 14 Wudhu Faucets, Valves & Stepping Stools */}
      <instancedMesh ref={faucetSpoutRef} args={[wudhuSpoutGeo, undefined, WUDHU_FAUCETS.length]} dispose={null} frustumCulled={false}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
      </instancedMesh>
      <instancedMesh ref={faucetValveRef} args={[undefined, undefined, WUDHU_FAUCETS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.024, 0.024, 0.032, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </instancedMesh>
      <instancedMesh ref={wudhuStepRef} args={[undefined, undefined, WUDHU_FAUCETS.length]} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.14, 0.3]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.48} />
      </instancedMesh>

      {/* 5 Smoking Area Benches & 4 Standing Ashtrays */}
      <instancedMesh ref={benchSeatRef} args={[undefined, undefined, SMOKING_BENCHES.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={benchBackRef} args={[undefined, undefined, SMOKING_BENCHES.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={benchLegRef} args={[undefined, undefined, SMOKING_BENCHES.length * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.42} />
      </instancedMesh>
      <instancedMesh ref={ashtrayRef} args={[undefined, undefined, ASHTRAY_COORDS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.13, 0.16, 0.82, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.32} />
      </instancedMesh>

      {/* 34 LG Ceiling LED Downlights */}
      <instancedMesh ref={downlightRimRef} args={[undefined, undefined, LG_DOWNLIGHTS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.15, 0.15, 0.026, 14]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={downlightLensRef} args={[undefined, undefined, LG_DOWNLIGHTS.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.118, 0.118, 0.016, 14]} />
        <meshStandardMaterial color="#ffffff" emissive="#f8fafc" emissiveIntensity={ledEmissive} />
      </instancedMesh>
    </group>
  );
}

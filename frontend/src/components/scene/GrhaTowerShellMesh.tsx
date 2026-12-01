"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FLOOR7_Y, FLOOR_H, PODIUM_Y, TOTAL_FLOORS, TOWER_D, TOWER_W, ViewFloorMode } from "@/data/buildingConfig";
import { createSignTexture, getCalacattaMarbleTexture, getLightOakTexture } from "@/lib/textures";

interface GrhaTowerShellMeshProps {
  isDaylight: boolean;
  viewMode: ViewFloorMode;
  isCutaway: boolean;
}

/**
 * Grha BPJS Ketenagakerjaan (Jl. Jend. Gatot Subroto No. 79) — 12-Floor Tower Shell:
 * - Reflective aqua-teal curtain wall + 4 silver ACP corner piers + GPU-instanced mullions/spandrels
 * - Curved teal V-Truss crown with 3D "BPJS Ketenagakerjaan" sign + 2 cylindrical rooftop tanks
 * - Southeast skylight space-frame podium wing + ground drop-off silver canopy
 * - Automatically opens Floors >= 8 during Lantai 7 Cutaway mode
 */
export function GrhaTowerShellMesh({
  isDaylight,
  viewMode,
  isCutaway,
}: GrhaTowerShellMeshProps) {
  const halfW = TOWER_W / 2; // 17
  const halfD = TOWER_D / 2; // 17
  const glassSpan = 26.4; // between corner piers (-13.2 .. +13.2)
  const pierSize = 3.8; // corner piers at +-15.1
  const lowerTopY = FLOOR7_Y; // Floors 1..6 (0 .. 26.6m)
  const floor7TopY = FLOOR7_Y + FLOOR_H; // 30.4m
  const upperHeight = (TOTAL_FLOORS - 7) * FLOOR_H + 0.6; // ~19.6m (Floors 8..12 up to 50.0m)
  const upperTopY = floor7TopY + upperHeight;
  const hideUpperFloors = viewMode === "FLOOR_7_RPT" && isCutaway;

  const crownLogoTex = useMemo(
    () =>
      createSignTexture("BPJS Ketenagakerjaan", {
        width: 1024,
        height: 192,
        bg: "#165c53",
        fg: "#ffffff",
        fontSize: 64,
        subText: "GRHA BPJAMSOSTEK · KANTOR PUSAT",
      }),
    [],
  );

  const groundMarbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const oakTex = useMemo(() => getLightOakTexture(), []);

  // GPU-instanced vertical mullions & horizontal spandrel bands across 4 facades
  const mullionRef = useRef<THREE.InstancedMesh>(null);
  const spandrelRef = useRef<THREE.InstancedMesh>(null);

  const mullionXOffsets = useMemo(() => [-13.2, -9.4, -5.6, -1.9, 1.9, 5.6, 9.4, 13.2], []);
  const floorLevels = useMemo(() => {
    const arr: number[] = [];
    for (let f = 1; f <= 12; f++) {
      arr.push(f * FLOOR_H);
    }
    return arr;
  }, []);

  const totalMullions = mullionXOffsets.length * 4;
  const totalSpandrels = floorLevels.length * 4;

  useLayoutEffect(() => {
    const mMesh = mullionRef.current;
    const sMesh = spandrelRef.current;
    const dummy = new THREE.Object3D();

    const maxH = hideUpperFloors ? FLOOR7_Y + 1.05 : upperTopY;
    const centerY = maxH / 2;

    if (mMesh) {
      let idx = 0;
      for (const offset of mullionXOffsets) {
        // South (+Z) & North (-Z)
        for (const zSign of [1, -1]) {
          dummy.position.set(offset, centerY, zSign * (halfD - 0.1));
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.16, maxH, 0.22);
          dummy.updateMatrix();
          mMesh.setMatrixAt(idx++, dummy.matrix);
        }
        // East (+X) & West (-X)
        for (const xSign of [1, -1]) {
          dummy.position.set(xSign * (halfW - 0.1), centerY, offset);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.22, maxH, 0.16);
          dummy.updateMatrix();
          mMesh.setMatrixAt(idx++, dummy.matrix);
        }
      }
      mMesh.instanceMatrix.needsUpdate = true;
    }

    if (sMesh) {
      let idx = 0;
      for (const fy of floorLevels) {
        const visibleFloor = !hideUpperFloors || fy <= FLOOR7_Y + 0.15;
        const scaleY = visibleFloor ? 0.56 : 0.0001;
        const posY = visibleFloor ? fy - 0.1 : -50;
        for (const zSign of [1, -1]) {
          dummy.position.set(0, posY, zSign * (halfD - 0.08));
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(glassSpan, scaleY, 0.2);
          dummy.updateMatrix();
          sMesh.setMatrixAt(idx++, dummy.matrix);
        }
        for (const xSign of [1, -1]) {
          dummy.position.set(xSign * (halfW - 0.08), posY, 0);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.2, scaleY, glassSpan);
          dummy.updateMatrix();
          sMesh.setMatrixAt(idx++, dummy.matrix);
        }
      }
      sMesh.instanceMatrix.needsUpdate = true;
    }
  }, [mullionXOffsets, floorLevels, hideUpperFloors, upperTopY, halfD, halfW, glassSpan]);

  const pierColor = isDaylight ? "#c2c9d1" : "#64748b";
  const silverFrame = isDaylight ? "#dce2e8" : "#94a3b8";
  const tealGlass = isDaylight ? "#2c7c85" : "#18464d";
  const interiorWarmGlow = isDaylight ? "#cbd5e1" : "#fef3c7";

  return (
    <group>
      {/* ==================== 1. BASE PODIUM & GROUND LOBBY ==================== */}
      {/* Semi-Basement Foundation Plinth (Y: 0 .. PODIUM_Y) */}
      <mesh position={[0, PODIUM_Y / 2, 0]} receiveShadow>
        <boxGeometry args={[TOWER_W + 0.8, PODIUM_Y, TOWER_D + 0.8]} />
        <meshStandardMaterial color="#b4bcc6" roughness={0.78} />
      </mesh>
      {/* Ground Lobby Calacatta Interior Floor & Warm Backdrop on Elevated Podium */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PODIUM_Y + 0.02, 0]} receiveShadow>
        <planeGeometry args={[TOWER_W - 0.6, TOWER_D - 0.6]} />
        <meshStandardMaterial map={groundMarbleTex || undefined} color="#f8fafc" roughness={0.18} />
      </mesh>
      <mesh position={[0, PODIUM_Y + 2.1, 6.0]} receiveShadow>
        <boxGeometry args={[14.0, 4.2, 0.35]} />
        <meshStandardMaterial map={groundMarbleTex || undefined} color="#f1f5f9" roughness={0.22} />
      </mesh>
      <mesh position={[0, PODIUM_Y + 0.55, 8.5]} castShadow>
        <boxGeometry args={[3.8, 1.05, 0.85]} />
        <meshStandardMaterial map={oakTex || undefined} color="#d6b484" roughness={0.48} />
      </mesh>

      {/* Ground Drop-Off Canopy on Elevated Podium (South / Gatot Subroto Side: Z = +17 .. +23.2) */}
      <group position={[0, PODIUM_Y, halfD]}>
        <mesh position={[0, 4.55, 3.1]} castShadow receiveShadow>
          <boxGeometry args={[14.4, 0.42, 6.2]} />
          <meshStandardMaterial color={pierColor} metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[0, 4.32, 3.1]}>
          <boxGeometry args={[13.6, 0.05, 5.5]} />
          <meshStandardMaterial color="#e2e8f0" emissive="#fef3c7" emissiveIntensity={isDaylight ? 0.25 : 0.75} />
        </mesh>
        {[-5.6, 5.6].map((px, i) => (
          <mesh key={`cancol-${i}`} position={[px, 2.2, 5.6]} castShadow>
            <cylinderGeometry args={[0.24, 0.26, 4.4, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.62} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* ==================== 2. 4 CORNER STRUCTURAL PIERS (LOWER + UPPER) ==================== */}
      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sz], idx) => {
        const pierH = hideUpperFloors ? FLOOR7_Y + 1.05 : upperTopY;
        return (
          <mesh
            key={`pier-${idx}`}
            position={[sx * (halfW - pierSize / 2), pierH / 2, sz * (halfD - pierSize / 2)]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[pierSize, pierH, pierSize]} />
            <meshStandardMaterial color={pierColor} roughness={0.42} metalness={0.24} />
          </mesh>
        );
      })}

      {/* ==================== 3. GLAZED CURTAIN WALLS BELOW FLOOR 7 (0 .. 26.6m) ==================== */}
      {/* Inner recessed floor bands glow slightly at night */}
      <mesh position={[0, lowerTopY / 2, 0]}>
        <boxGeometry args={[TOWER_W - 1.2, lowerTopY - 0.6, TOWER_D - 1.2]} />
        <meshStandardMaterial color={interiorWarmGlow} roughness={0.75} />
      </mesh>
      {/* Reflective Aqua-Teal Curtain Wall Planes below L7 */}
      {[
        { pos: [0, lowerTopY / 2, halfD - 0.16] as [number, number, number], size: [glassSpan, lowerTopY, 0.12] as [number, number, number] },
        { pos: [0, lowerTopY / 2, -(halfD - 0.16)] as [number, number, number], size: [glassSpan, lowerTopY, 0.12] as [number, number, number] },
        { pos: [halfW - 0.16, lowerTopY / 2, 0] as [number, number, number], size: [0.12, lowerTopY, glassSpan] as [number, number, number] },
        { pos: [-(halfW - 0.16), lowerTopY / 2, 0] as [number, number, number], size: [0.12, lowerTopY, glassSpan] as [number, number, number] },
      ].map((g, gi) => (
        <mesh key={`lowgl-${gi}`} position={g.pos}>
          <boxGeometry args={g.size} />
          <meshStandardMaterial
            color={tealGlass}
            metalness={0.76}
            roughness={0.14}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}

      {/* ==================== 4. FLOOR 7 PERIMETER PARAPET & CLEAR WINDOW GLAZING ==================== */}
      {/* Clear windows during Interior view; low glass curb parapet during Cutaway */}
      {[
        { pos: [0, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), halfD - 0.16] as [number, number, number], size: [glassSpan, isCutaway ? 1.04 : FLOOR_H, 0.08] as [number, number, number] },
        { pos: [0, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), -(halfD - 0.16)] as [number, number, number], size: [glassSpan, isCutaway ? 1.04 : FLOOR_H, 0.08] as [number, number, number] },
        { pos: [halfW - 0.16, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), 0] as [number, number, number], size: [0.08, isCutaway ? 1.04 : FLOOR_H, glassSpan] as [number, number, number] },
        { pos: [-(halfW - 0.16), FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), 0] as [number, number, number], size: [0.08, isCutaway ? 1.04 : FLOOR_H, glassSpan] as [number, number, number] },
      ].map((fg, fi) => (
        <mesh key={`f7gl-${fi}`} position={fg.pos}>
          <boxGeometry args={fg.size} />
          <meshStandardMaterial
            color="#9bd8df"
            transparent
            opacity={viewMode === "FLOOR_7_RPT" ? 0.18 : 0.72}
            roughness={0.08}
            metalness={0.48}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* ==================== 5. FLOORS 8..12 + V-TRUSS CROWN + ROOFTOP TANKS ==================== */}
      {!hideUpperFloors && (
        <group>
          {/* Upper Tower Core */}
          <mesh position={[0, floor7TopY + upperHeight / 2, 0]} castShadow>
            <boxGeometry args={[TOWER_W - 1.2, upperHeight - 0.4, TOWER_D - 1.2]} />
            <meshStandardMaterial color={interiorWarmGlow} roughness={0.7} />
          </mesh>
          {/* Upper Reflective Aqua-Teal Glass */}
          {[
            { pos: [0, floor7TopY + upperHeight / 2, halfD - 0.16] as [number, number, number], size: [glassSpan, upperHeight, 0.12] as [number, number, number] },
            { pos: [0, floor7TopY + upperHeight / 2, -(halfD - 0.16)] as [number, number, number], size: [glassSpan, upperHeight, 0.12] as [number, number, number] },
            { pos: [halfW - 0.16, floor7TopY + upperHeight / 2, 0] as [number, number, number], size: [0.12, upperHeight, glassSpan] as [number, number, number] },
            { pos: [-(halfW - 0.16), floor7TopY + upperHeight / 2, 0] as [number, number, number], size: [0.12, upperHeight, glassSpan] as [number, number, number] },
          ].map((ug, ui) => (
            <mesh key={`upgl-${ui}`} position={ug.pos}>
              <boxGeometry args={ug.size} />
              <meshStandardMaterial
                color={tealGlass}
                metalness={0.78}
                roughness={0.14}
                transparent
                opacity={0.8}
              />
            </mesh>
          ))}

          {/* Top Parapet & Rooftop Deck */}
          <mesh position={[0, upperTopY + 0.45, 0]} receiveShadow castShadow>
            <boxGeometry args={[TOWER_W, 0.9, TOWER_D]} />
            <meshStandardMaterial color={pierColor} roughness={0.55} />
          </mesh>

          {/* Iconic Curved Teal Crown + Silver V-Truss + BPJS Ketenagakerjaan Logo (South & North) */}
          {[1, -1].map((zSign, ci) => (
            <group key={`crown-${ci}`} position={[0, upperTopY + 2.8, zSign * (halfD - 0.4)]}>
              <mesh castShadow>
                <boxGeometry args={[24.0, 4.4, 0.42]} />
                <meshStandardMaterial color="#1d6f67" roughness={0.28} metalness={0.35} />
              </mesh>
              {/* Curved Top Arch Trim */}
              <mesh position={[0, 2.2, 0]} scale={[1, 0.34, 1]}>
                <cylinderGeometry args={[12.0, 12.0, 0.46, 24, 1, false, 0, Math.PI]} />
                <meshStandardMaterial color="#19615a" roughness={0.32} />
              </mesh>
              {/* 4 V-Truss White/Silver Diagonal Struts matching step_12_shot_1.png */}
              {[-8.4, -2.8, 2.8, 8.4].map((vx, vi) => (
                <group key={`vtr-${vi}`} position={[vx, 0.9, zSign * 0.28]}>
                  <mesh position={[-1.0, 0, 0]} rotation={[0, 0, -0.45]}>
                    <boxGeometry args={[0.26, 3.0, 0.2]} />
                    <meshStandardMaterial color="#f1f5f9" metalness={0.45} roughness={0.28} />
                  </mesh>
                  <mesh position={[1.0, 0, 0]} rotation={[0, 0, 0.45]}>
                    <boxGeometry args={[0.26, 3.0, 0.2]} />
                    <meshStandardMaterial color="#f1f5f9" metalness={0.45} roughness={0.28} />
                  </mesh>
                </group>
              ))}
              {crownLogoTex && (
                <mesh
                  position={[0, -0.7, zSign * 0.24]}
                  rotation={[0, zSign > 0 ? 0 : Math.PI, 0]}
                >
                  <planeGeometry args={[15.5, 2.7]} />
                  <meshBasicMaterial map={crownLogoTex} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}
            </group>
          ))}

          {/* 2 Cylindrical Rooftop Structures + MEP Chiller Deck (matching step_31_shot_1.png) */}
          <group position={[0, upperTopY + 0.92, 0]}>
            {[
              [-9.8, -9.8],
              [9.8, -9.8],
            ].map(([tx, tz], ti) => (
              <group key={`rtank-${ti}`} position={[tx, 0, tz]}>
                <mesh position={[0, 0.9, 0]} castShadow>
                  <cylinderGeometry args={[3.2, 3.2, 1.8, 20]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
                </mesh>
                <mesh position={[0, 1.84, 0]}>
                  <cylinderGeometry args={[2.5, 2.5, 0.14, 18]} />
                  <meshStandardMaterial color="#64748b" roughness={0.5} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 1.1, 2.2]} castShadow>
              <boxGeometry args={[10.5, 2.2, 7.6]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} />
            </mesh>
          </group>
        </group>
      )}

      {/* ==================== 6. GPU-INSTANCED FACADE MULLIONS & SPANDRELS ==================== */}
      <instancedMesh
        ref={mullionRef}
        args={[undefined, undefined, totalMullions]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={silverFrame} metalness={0.62} roughness={0.28} />
      </instancedMesh>
      <instancedMesh
        ref={spandrelRef}
        args={[undefined, undefined, totalSpandrels]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={silverFrame} metalness={0.54} roughness={0.32} />
      </instancedMesh>

      {/* ==================== 7. SOUTHEAST SKYLIGHT PODIUM WING (step_31_shot_1.png) ==================== */}
      <group position={[halfW + 5.2, 0, 1.5]}>
        <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 7.2, 21.0]} />
          <meshStandardMaterial color={pierColor} roughness={0.58} />
        </mesh>
        {/* Bright Skylight Space-Frame Roof Pattern */}
        <mesh position={[0, 7.24, 0]} receiveShadow>
          <boxGeometry args={[9.6, 0.14, 19.6]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.24} metalness={0.35} />
        </mesh>
        {[-6.5, -3.2, 0, 3.2, 6.5].map((sz, si) => (
          <mesh key={`skg-${si}`} position={[0, 7.34, sz]}>
            <boxGeometry args={[9.7, 0.08, 0.16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

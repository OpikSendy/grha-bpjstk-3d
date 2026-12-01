"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  CHAMFER_SIZE,
  DROP_OFF_Y,
  FLOOR7_Y,
  FLOOR_H,
  GROUND_Y,
  PODIUM_TOP_Y,
  PODIUM_Y,
  TOTAL_FLOORS,
  TOWER_D,
  TOWER_OUTER_W,
  TOWER_W,
  ViewFloorMode,
} from "@/data/buildingConfig";
import {
  getBullnoseCanopyGeometry,
  getChamferedCornerShellGeometry,
  getChamferedOctagonGeometry,
  getChamferedRingGeometry,
  getRecessedCrownFrameGeometry,
} from "@/lib/geometries";
import { BpjsLogo3D } from "@/components/shared/BpjsLogo3D";
import {
  getAcpSilverCladdingTexture,
  getCurtainWallGlassTexture,
  getCurtainWallNightEmissiveTexture,
} from "@/lib/textures";

interface GrhaTowerShellMeshProps {
  isDaylight: boolean;
  viewMode: ViewFloorMode;
  isCutaway: boolean;
}

const CORNER_ROTATIONS = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

/**
 * Grha BPJS Ketenagakerjaan (Jl. Jend. Gatot Subroto No. 79) — Phase 2 Reconstructed Tower Shell:
 * - Chamfered 45° octagonal ACP silver corner pier shells (hollow 0.34m cladding, safe for L7 toilets)
 * - Articulated 2-floor Podium (Y: 1.80..11.40) with dark-granite recessed lobby, 3-tier pier louvers & cornice belt
 * - 4-Bay reflective aqua-teal curtain wall (L3..L6 + clear L7 + L8..L12) + 80 GPU-instanced projecting side fins
 * - Integrated recessed-arch V-Truss crown & clean silver ACP BPJS logo band on BOTH South (+Z) & North (-Z)
 * - Authentic rooftop MEP penthouse + 2 rear ring tanks + 1 east ring tank inside chamfered parapet
 * - Southeast glazed skylight space-frame podium wing + flat rear annex roof
 */
export function GrhaTowerShellMesh({
  isDaylight,
  viewMode,
  isCutaway,
}: GrhaTowerShellMeshProps) {
  const outerHalf = TOWER_OUTER_W / 2; // 17.50m
  const pierSpan = 4.9; // corner pier extends from ±17.50 inward to ±12.60
  const glassSpan = (outerHalf - pierSpan) * 2; // 25.20m (-12.60 .. +12.60)
  const glassPlaneOffset = outerHalf - 0.3; // ±17.20m (recessed 30cm behind ACP outer face, clear of L7 ±17.0)

  // Vertical elevation contract (Floor 7 locked at FLOOR7_Y = 26.60m)
  const podiumShellH = PODIUM_TOP_Y - PODIUM_Y; // 9.60m (1.80 .. 11.40)
  const lowerShaftBaseY = PODIUM_TOP_Y; // 11.40m (Floor 3 start)
  const lowerShaftH = FLOOR7_Y - lowerShaftBaseY; // 15.20m (Floors 3..6 = 4 × 3.80m)
  const floor7TopY = FLOOR7_Y + FLOOR_H; // 30.40m
  const upperShaftH = (TOTAL_FLOORS - 7) * FLOOR_H; // 19.00m (Floors 8..12 = 5 × 3.80m)
  const upperTopY = floor7TopY + upperShaftH; // 49.40m
  const logoBandH = 1.95; // 49.40 .. 51.35
  const crownArchBaseY = upperTopY + logoBandH; // 51.35m
  const crownArchH = 4.25; // 51.35 .. 55.60
  const towerPeakY = crownArchBaseY + crownArchH; // 55.60m

  const lowerPierTopY = FLOOR7_Y + 1.05; // 27.65m (cutaway rim height)
  const lowerPierH = lowerPierTopY - PODIUM_Y; // 25.85m
  const upperPierH = towerPeakY - lowerPierTopY; // 27.95m
  const hideUpperFloors = viewMode === "FLOOR_7_RPT" && isCutaway;

  // Cached procedural PBR textures
  const acpWorldTex = useMemo(() => getAcpSilverCladdingTexture(0.25, 0.25), []);
  const acpBoxTex = useMemo(() => getAcpSilverCladdingTexture(6, 2), []);
  const lowerGlassTex = useMemo(() => getCurtainWallGlassTexture(isDaylight, 4), [isDaylight]);
  const upperGlassTex = useMemo(() => getCurtainWallGlassTexture(isDaylight, 5), [isDaylight]);
  const lowerEmissiveTex = useMemo(() => getCurtainWallNightEmissiveTexture(4), []);
  const upperEmissiveTex = useMemo(() => getCurtainWallNightEmissiveTexture(5), []);

  // Cached extruded architectural geometries (zero rebuild on state toggles)
  const foundationPlinthGeo = useMemo(
    () =>
      getChamferedRingGeometry(
        TOWER_OUTER_W + 0.6,
        TOWER_OUTER_W + 0.6,
        CHAMFER_SIZE + 0.2,
        0.45,
        PODIUM_Y,
      ),
    [],
  );
  const bullnoseCanopyGeo = useMemo(
    () => getBullnoseCanopyGeometry(16.2, 6.2, 0.64),
    [],
  );
  const podiumCorniceGeo = useMemo(
    () => getChamferedRingGeometry(TOWER_OUTER_W + 0.56, TOWER_OUTER_W + 0.56, CHAMFER_SIZE + 0.16, 0.85, 1.2),
    [],
  );
  const lowerCornerPierGeo = useMemo(
    () => getChamferedCornerShellGeometry(outerHalf, pierSpan, CHAMFER_SIZE, 0.34, lowerPierH),
    [outerHalf, pierSpan, lowerPierH],
  );
  const upperCornerPierGeo = useMemo(
    () => getChamferedCornerShellGeometry(outerHalf, pierSpan, CHAMFER_SIZE, 0.34, upperPierH),
    [outerHalf, pierSpan, upperPierH],
  );
  const crownFrameGeo = useMemo(
    () => getRecessedCrownFrameGeometry(glassSpan, crownArchH, 2.0, 2.35, 1.25, 0.72, 0.46),
    [glassSpan, crownArchH],
  );
  const roofDeckGeo = useMemo(
    () => getChamferedOctagonGeometry(TOWER_OUTER_W - 0.6, TOWER_OUTER_W - 0.6, CHAMFER_SIZE - 0.1, 0.35),
    [],
  );
  const roofParapetRingGeo = useMemo(
    () => getChamferedRingGeometry(TOWER_OUTER_W, TOWER_OUTER_W, CHAMFER_SIZE, 0.42, 1.15),
    [],
  );

  // GPU-instanced structural facade elements
  const mullionRef = useRef<THREE.InstancedMesh>(null);
  const spandrelRef = useRef<THREE.InstancedMesh>(null);
  const sideFinRef = useRef<THREE.InstancedMesh>(null);
  const podiumSlotRef = useRef<THREE.InstancedMesh>(null);
  const vTrussRef = useRef<THREE.InstancedMesh>(null);
  const skylightGridRef = useRef<THREE.InstancedMesh>(null);

  // 4 wide central bays (-10.6..-5.3..0..+5.3..+10.6) + 2 narrow side fin strips (-12.6..-10.6 & +10.6..+12.6)
  const mullionOffsets = useMemo(() => [-12.56, -10.6, -5.3, 0.0, 5.3, 10.6, 12.56], []);
  const shaftFloorYs = useMemo(() => {
    // Floors 3..12 (10 floor levels starting at PODIUM_TOP_Y = 11.40)
    return Array.from({ length: 10 }, (_, idx) => lowerShaftBaseY + idx * FLOOR_H);
  }, [lowerShaftBaseY]);

  const totalMullions = mullionOffsets.length * 4; // 28
  const totalSpandrels = shaftFloorYs.length * 4; // 40
  const totalSideFins = shaftFloorYs.length * 2 * 4; // 80
  const totalPodiumSlots = 24; // 4 corners × 2 outer faces × 3 vertical tiers
  const totalVTrussStruts = 16; // 2 faces (South & North) × 4 V-bays × 2 diagonal struts
  const totalSkylightRibs = 28; // 7 transverse + 5 longitudinal + 16 diagonal space-frame ribs

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    // 1. Vertical 4-Bay Mullions (Y: PODIUM_TOP_Y .. upperTopY, trimmed during Cutaway)
    if (mullionRef.current) {
      const mTop = hideUpperFloors ? lowerPierTopY : upperTopY;
      const mH = Math.max(0.2, mTop - lowerShaftBaseY);
      const mMidY = lowerShaftBaseY + mH / 2;
      let idx = 0;

      for (const offset of mullionOffsets) {
        const isMainBay = Math.abs(offset) < 12.0;
        const w = isMainBay ? 0.2 : 0.14;
        const d = isMainBay ? 0.28 : 0.22;

        for (const zSign of [1, -1]) {
          dummy.position.set(offset, mMidY, zSign * (glassPlaneOffset + 0.06));
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(w, mH, d);
          dummy.updateMatrix();
          mullionRef.current.setMatrixAt(idx++, dummy.matrix);
        }
        for (const xSign of [1, -1]) {
          dummy.position.set(xSign * (glassPlaneOffset + 0.06), mMidY, offset);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(d, mH, w);
          dummy.updateMatrix();
          mullionRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      mullionRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Horizontal Floor Spandrel Bands across 4 Facades
    if (spandrelRef.current) {
      let idx = 0;
      for (const fy of shaftFloorYs) {
        const showBand = !hideUpperFloors || fy <= FLOOR7_Y + 0.1;
        const sy = showBand ? 0.42 : 0.0001;
        const py = showBand ? fy : -60;

        for (const zSign of [1, -1]) {
          dummy.position.set(0, py, zSign * (glassPlaneOffset + 0.04));
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(glassSpan, sy, 0.22);
          dummy.updateMatrix();
          spandrelRef.current.setMatrixAt(idx++, dummy.matrix);
        }
        for (const xSign of [1, -1]) {
          dummy.position.set(xSign * (glassPlaneOffset + 0.04), py, 0);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.22, sy, glassSpan);
          dummy.updateMatrix();
          spandrelRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      spandrelRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. 80 Projecting Horizontal ACP Shadow-Box Side Fins (narrow strips ±11.6m on all 4 facades)
    if (sideFinRef.current) {
      let idx = 0;
      for (const fy of shaftFloorYs) {
        const showFin = !hideUpperFloors || fy <= FLOOR7_Y + 0.1;
        const finY = showFin ? fy + 0.04 : -60;
        const sx = showFin ? 1.96 : 0.0001;
        const sy = showFin ? 0.26 : 0.0001;
        const sz = showFin ? 0.56 : 0.0001;

        for (const side of [-11.6, 11.6]) {
          for (const zSign of [1, -1]) {
            dummy.position.set(side, finY, zSign * (outerHalf - 0.14));
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(sx, sy, sz);
            dummy.updateMatrix();
            sideFinRef.current.setMatrixAt(idx++, dummy.matrix);
          }
          for (const xSign of [1, -1]) {
            dummy.position.set(xSign * (outerHalf - 0.14), finY, side);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(sz, sy, sx);
            dummy.updateMatrix();
            sideFinRef.current.setMatrixAt(idx++, dummy.matrix);
          }
        }
      }
      sideFinRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. 24 Dark Horizontal Podium Louver/Window Slots on Lower Corner Piers (3 tiers × 2 faces × 4 corners)
    if (podiumSlotRef.current) {
      let idx = 0;
      const tierYs = [PODIUM_Y + 1.5, PODIUM_Y + 3.9, PODIUM_Y + 6.3];
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          for (const ty of tierYs) {
            // South/North outer face of corner pier (X center = sx * 13.85)
            dummy.position.set(sx * 13.85, ty, sz * (outerHalf + 0.01));
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1.9, 1.05, 0.08);
            dummy.updateMatrix();
            podiumSlotRef.current.setMatrixAt(idx++, dummy.matrix);

            // East/West outer face of corner pier (Z center = sz * 13.85)
            dummy.position.set(sx * (outerHalf + 0.01), ty, sz * 13.85);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(0.08, 1.05, 1.9);
            dummy.updateMatrix();
            podiumSlotRef.current.setMatrixAt(idx++, dummy.matrix);
          }
        }
      }
      podiumSlotRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. 16 Silver V-Truss Diagonal Steel Struts inside South & North Recessed Crown Arches
    if (vTrussRef.current) {
      let idx = 0;
      const vCenters = [-7.95, -2.65, 2.65, 7.95]; // 4 bays across [-10.6, +10.6]
      const strutLen = 3.65;
      for (const zSign of [1, -1]) {
        for (const vx of vCenters) {
          const zPos = zSign * (glassPlaneOffset + 0.08);
          const yMid = crownArchBaseY + 1.55;
          // Left diagonal of V
          dummy.position.set(vx - 1.12, yMid, zPos);
          dummy.rotation.set(0, 0, -0.58);
          dummy.scale.set(0.18, strutLen, 0.16);
          dummy.updateMatrix();
          vTrussRef.current.setMatrixAt(idx++, dummy.matrix);

          // Right diagonal of V
          dummy.position.set(vx + 1.12, yMid, zPos);
          dummy.rotation.set(0, 0, 0.58);
          dummy.scale.set(0.18, strutLen, 0.16);
          dummy.updateMatrix();
          vTrussRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      vTrussRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. Southeast Skylight Space-Frame Roof Grid spanning cleanly over East Car Lot (X: +17.7..+29.0)
    if (skylightGridRef.current) {
      let idx = 0;
      const skyY = 8.46;
      const xMin = 17.7;
      const xMax = 29.0;
      const xMid = (xMin + xMax) / 2; // 23.35
      const xSpan = xMax - xMin; // 11.3
      const zMin = -1.8;
      const zMax = 11.2;
      const zMid = (zMin + zMax) / 2; // 4.7
      const zSpan = zMax - zMin; // 13.0

      // 7 transverse beams (along X)
      for (let i = 0; i < 7; i++) {
        const gz = zMin + (i / 6) * zSpan;
        dummy.position.set(xMid, skyY, gz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(xSpan, 0.12, 0.12);
        dummy.updateMatrix();
        skylightGridRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // 5 longitudinal beams (along Z)
      for (let j = 0; j < 5; j++) {
        const gx = xMin + (j / 4) * xSpan;
        dummy.position.set(gx, skyY, zMid);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.12, 0.12, zSpan);
        dummy.updateMatrix();
        skylightGridRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      // 16 diagonal space-frame truss braces (2 per bay along Z × 2 columns)
      const diagLen = Math.hypot(xSpan / 2, zSpan / 4);
      const diagAngle = Math.atan2(xSpan / 2, zSpan / 4);
      for (let r = 0; r < 4; r++) {
        const cellZ = zMin + (r + 0.5) * (zSpan / 4);
        for (let c = 0; c < 2; c++) {
          const cellX = xMin + (c + 0.5) * (xSpan / 2);
          dummy.position.set(cellX, skyY - 0.08, cellZ);
          dummy.rotation.set(0, diagAngle, 0);
          dummy.scale.set(0.08, 0.08, diagLen);
          dummy.updateMatrix();
          skylightGridRef.current.setMatrixAt(idx++, dummy.matrix);

          dummy.rotation.set(0, -diagAngle, 0);
          dummy.updateMatrix();
          skylightGridRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      skylightGridRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [
    mullionOffsets,
    shaftFloorYs,
    hideUpperFloors,
    lowerPierTopY,
    upperTopY,
    lowerShaftBaseY,
    glassPlaneOffset,
    glassSpan,
    outerHalf,
    crownArchBaseY,
  ]);

  const acpTint = isDaylight ? "#dce2e8" : "#7c8b9c";
  const silverFrame = isDaylight ? "#d4dce4" : "#8a99aa";
  const darkGranite = isDaylight ? "#222933" : "#111827";
  const lobbyGlassColor = isDaylight ? "#1f4f56" : "#0e292e";
  const crownGlassColor = isDaylight ? "#2a7c84" : "#133a40";
  const glassEnvIntensity = isDaylight ? 1.65 : 0.9;
  const acpEnvIntensity = isDaylight ? 1.12 : 0.72;

  return (
    <group>
      {/* ==================== 1. ELEVATED FOUNDATION PLINTH & 2-FLOOR PODIUM (Y: 0 .. 11.40) ==================== */}
      {/* Chamfered Semi-Basement Structural Plinth (Y: 0 .. PODIUM_Y) */}
      <mesh geometry={foundationPlinthGeo} position={[0, 0, 0]} receiveShadow>
        <meshStandardMaterial color={isDaylight ? "#b4bcc6" : "#475569"} roughness={0.78} />
      </mesh>

      {/* Authentic Curved-Front Bullnose Drop-Off Canopy + V-Angled Twin Tubular Columns (image_9aa9e8.jpg) */}
      <group position={[0, DROP_OFF_Y, outerHalf]}>
        <mesh geometry={bullnoseCanopyGeo} position={[0, 4.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={acpBoxTex || undefined}
            color={acpTint}
            metalness={0.48}
            roughness={0.3}
          />
        </mesh>
        {/* Warm Recessed Canopy Soffit */}
        <mesh position={[0, 4.26, 2.9]}>
          <boxGeometry args={[14.6, 0.05, 5.1]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#fef3c7"
            emissiveIntensity={isDaylight ? 0.25 : 0.88}
          />
        </mesh>
        {/* 2 Pairs of Signature V-Angled Silver Steel Columns resting on Dark Granite Plinths */}
        {[-6.1, 6.1].map((px, i) => (
          <group key={`vcol-${i}`} position={[px, 0, 4.95]}>
            <mesh position={[0, 0.32, 0]} castShadow>
              <boxGeometry args={[0.96, 0.64, 0.84]} />
              <meshStandardMaterial color={darkGranite} roughness={0.36} />
            </mesh>
            {/* Left-leaning strut of V */}
            <mesh position={[-0.42, 2.42, 0]} rotation={[0, 0, 0.21]} castShadow>
              <cylinderGeometry args={[0.15, 0.17, 4.15, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.24} />
            </mesh>
            {/* Right-leaning strut of V */}
            <mesh position={[0.42, 2.42, 0]} rotation={[0, 0, -0.21]} castShadow>
              <cylinderGeometry args={[0.15, 0.17, 4.15, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.24} />
            </mesh>
          </group>
        ))}
        {/* Dark Granite Base Planter Walls flanking Main Entrance Stairs #2 */}
        {[-9.8, 9.8].map((bx, bi) => (
          <mesh key={`entb-${bi}`} position={[bx, 0.36, 1.35]} castShadow receiveShadow>
            <boxGeometry args={[9.4, 0.72, 2.5]} />
            <meshStandardMaterial color={darkGranite} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* Dark Louvered LG Service Doors along Rear (-Z) & West (-X) Base (image_9b2c4d.jpg) */}
      {[-8.5, -2.5, 4.5].map((lx, li) => (
        <mesh key={`lgdoor-n-${li}`} position={[lx, 1.05, -(outerHalf + 0.02)]}>
          <boxGeometry args={[2.2, 2.0, 0.08]} />
          <meshStandardMaterial color="#182026" metalness={0.45} roughness={0.48} />
        </mesh>
      ))}

      {/* Double-Height Dark-Granite & Recessed Tinted Glazing Podium Facades (South & North, Y: 1.80..10.20) */}
      {[1, -1].map((zSign, idx) => (
        <group key={`podface-${idx}`} position={[0, PODIUM_Y, zSign * (outerHalf - 0.55)]}>
          {/* Lower Dark-Granite Lobby Framing Piers */}
          <mesh position={[-11.2, 2.5, 0]} castShadow>
            <boxGeometry args={[2.8, 5.0, 0.72]} />
            <meshStandardMaterial color={darkGranite} roughness={0.34} metalness={0.18} />
          </mesh>
          <mesh position={[11.2, 2.5, 0]} castShadow>
            <boxGeometry args={[2.8, 5.0, 0.72]} />
            <meshStandardMaterial color={darkGranite} roughness={0.34} metalness={0.18} />
          </mesh>
          {/* Grand Recessed Lobby Glass Curtain (L1: 0..5.0m above podium) */}
          <mesh position={[0, 2.5, -zSign * 0.16]}>
            <boxGeometry args={[19.8, 4.9, 0.14]} />
            <meshStandardMaterial
              color={lobbyGlassColor}
              metalness={0.78}
              roughness={0.12}
              transparent
              opacity={zSign > 0 ? 0.28 : 0.76}
              depthWrite={zSign < 0}
            />
          </mesh>
          {/* Horizontal L1/L2 Silver Podium Transom + Mezzanine Glass Band (5.0..8.4m above podium) */}
          <mesh position={[0, 5.15, 0.08 * zSign]}>
            <boxGeometry args={[glassSpan, 0.52, 0.45]} />
            <meshStandardMaterial map={acpBoxTex || undefined} color={acpTint} roughness={0.38} metalness={0.28} />
          </mesh>
          {/* Mezzanine L2 Reflective Aqua-Teal Glazing Band matching image_9aa9e8.jpg */}
          <mesh position={[0, 6.9, -zSign * 0.12]}>
            <boxGeometry args={[glassSpan, 3.0, 0.14]} />
            <meshStandardMaterial
              color={isDaylight ? "#2c848c" : "#123840"}
              metalness={0.78}
              roughness={0.12}
              envMapIntensity={glassEnvIntensity}
              transparent
              opacity={0.84}
            />
          </mesh>
          {/* Main Entrance Automatic Sliding Glass Door Portal & Warm Transom (South Front) */}
          {zSign > 0 && (
            <group position={[0, 0.6, 0.08]}>
              <mesh position={[0, 2.55, 0]}>
                <boxGeometry args={[5.4, 0.24, 0.22]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
              </mesh>
              {[-2.62, -1.2, 1.2, 2.62].map((dx, di) => (
                <mesh key={`edj-${di}`} position={[dx, 1.25, 0]}>
                  <boxGeometry args={[0.1, 2.5, 0.16]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
                </mesh>
              ))}
              <mesh position={[0, 2.42, 0.06]}>
                <boxGeometry args={[4.8, 0.04, 0.08]} />
                <meshStandardMaterial
                  color="#fffbeb"
                  emissive="#fde68a"
                  emissiveIntensity={isDaylight ? 0.25 : 1.1}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* East & West Podium Enclosures (Y: PODIUM_Y .. PODIUM_TOP_Y) */}
      {[1, -1].map((xSign, idx) => (
        <mesh
          key={`podside-${idx}`}
          position={[xSign * (outerHalf - 0.52), PODIUM_Y + podiumShellH / 2 - 0.5, 0]}
          receiveShadow
        >
          <boxGeometry args={[0.32, podiumShellH - 1.0, glassSpan]} />
          <meshStandardMaterial
            map={acpBoxTex || undefined}
            color={acpTint}
            roughness={0.42}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* Thick Projecting Chamfered Silver ACP Cornice Belt separating Podium & Tower Shaft (Y: 10.20..11.40) */}
      <mesh geometry={podiumCorniceGeo} position={[0, PODIUM_TOP_Y - 1.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={acpWorldTex || undefined}
          color={acpTint}
          roughness={0.36}
          metalness={0.3}
        />
      </mesh>
      {/* Warm Architectural Night Linear Wash under Podium Cornice (South & North, 0 pointLights) */}
      {!isDaylight &&
        [1, -1].map((zSign, idx) => (
          <mesh
            key={`podwash-${idx}`}
            position={[0, PODIUM_TOP_Y - 1.24, zSign * (outerHalf + 0.06)]}
          >
            <boxGeometry args={[glassSpan + 1.2, 0.06, 0.12]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={1.15}
            />
          </mesh>
        ))}

      {/* Ground Drop-Off Canopy on Elevated Podium (South / Gatot Subroto Side: Z = +17.5 .. +23.7) */}
      <group position={[0, PODIUM_Y, outerHalf]}>
        <mesh position={[0, 4.45, 3.1]} castShadow receiveShadow>
          <boxGeometry args={[15.2, 0.44, 6.2]} />
          <meshStandardMaterial
            map={acpBoxTex || undefined}
            color={acpTint}
            metalness={0.48}
            roughness={0.32}
          />
        </mesh>
        {/* Warm Recessed Canopy Soffit */}
        <mesh position={[0, 4.21, 3.1]}>
          <boxGeometry args={[14.2, 0.05, 5.5]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#fef3c7"
            emissiveIntensity={isDaylight ? 0.25 : 0.85}
          />
        </mesh>
        {/* Dark-Granite / Metallic Drop-Off Columns */}
        {[-6.0, 6.0].map((px, i) => (
          <group key={`cancol-${i}`} position={[px, 0, 5.5]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[0.72, 0.56, 0.72]} />
              <meshStandardMaterial color={darkGranite} roughness={0.36} />
            </mesh>
            <mesh position={[0, 2.32, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.26, 3.9, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.62} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 2. 4 CHAMFERED 45° ACP CORNER PIER SHELLS ==================== */}
      {/* Lower Corner Pier Shells (PODIUM_Y .. FLOOR7_Y + 1.05, always visible) */}
      {CORNER_ROTATIONS.map((rotY, idx) => (
        <mesh
          key={`lpier-${idx}`}
          geometry={lowerCornerPierGeo}
          position={[0, PODIUM_Y, 0]}
          rotation={[0, rotY, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={acpWorldTex || undefined}
            color={acpTint}
            roughness={0.38}
            metalness={0.26}
          />
        </mesh>
      ))}

      {/* Upper Corner Pier Shells (FLOOR7_Y + 1.05 .. towerPeakY, hidden during Cutaway) */}
      {!hideUpperFloors &&
        CORNER_ROTATIONS.map((rotY, idx) => (
          <mesh
            key={`upier-${idx}`}
            geometry={upperCornerPierGeo}
            position={[0, lowerPierTopY, 0]}
            rotation={[0, rotY, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={acpWorldTex || undefined}
              color={acpTint}
              roughness={0.38}
              metalness={0.26}
            />
          </mesh>
        ))}

      {/* ==================== 3. LOWER TOWER SHAFT GLAZING (FLOORS 3..6: Y = 11.40 .. 26.60) ==================== */}
      {[
        { pos: [0, lowerShaftBaseY + lowerShaftH / 2, glassPlaneOffset] as [number, number, number], size: [glassSpan, lowerShaftH, 0.14] as [number, number, number] },
        { pos: [0, lowerShaftBaseY + lowerShaftH / 2, -glassPlaneOffset] as [number, number, number], size: [glassSpan, lowerShaftH, 0.14] as [number, number, number] },
        { pos: [glassPlaneOffset, lowerShaftBaseY + lowerShaftH / 2, 0] as [number, number, number], size: [0.14, lowerShaftH, glassSpan] as [number, number, number] },
        { pos: [-glassPlaneOffset, lowerShaftBaseY + lowerShaftH / 2, 0] as [number, number, number], size: [0.14, lowerShaftH, glassSpan] as [number, number, number] },
      ].map((g, gi) => (
        <mesh key={`lowgl-${gi}`} position={g.pos}>
          <boxGeometry args={g.size} />
          <meshStandardMaterial
            map={lowerGlassTex || undefined}
            emissiveMap={!isDaylight && lowerEmissiveTex ? lowerEmissiveTex : undefined}
            emissive={!isDaylight ? "#fde68a" : "#000000"}
            emissiveIntensity={!isDaylight ? 0.95 : 0}
            metalness={isDaylight ? 0.76 : 0.64}
            roughness={0.11}
            envMapIntensity={glassEnvIntensity}
          />
        </mesh>
      ))}

      {/* ==================== 4. FLOOR 7 PERIMETER CLEAR WINDOW GLAZING (Y = 26.60 .. 30.40) ==================== */}
      {[
        { pos: [0, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), glassPlaneOffset] as [number, number, number], size: [glassSpan, isCutaway ? 1.04 : FLOOR_H, 0.08] as [number, number, number] },
        { pos: [0, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), -glassPlaneOffset] as [number, number, number], size: [glassSpan, isCutaway ? 1.04 : FLOOR_H, 0.08] as [number, number, number] },
        { pos: [glassPlaneOffset, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), 0] as [number, number, number], size: [0.08, isCutaway ? 1.04 : FLOOR_H, glassSpan] as [number, number, number] },
        { pos: [-glassPlaneOffset, FLOOR7_Y + (isCutaway ? 0.52 : FLOOR_H / 2), 0] as [number, number, number], size: [0.08, isCutaway ? 1.04 : FLOOR_H, glassSpan] as [number, number, number] },
      ].map((fg, fi) => (
        <mesh key={`f7gl-${fi}`} position={fg.pos}>
          <boxGeometry args={fg.size} />
          <meshStandardMaterial
            color="#a5dfe6"
            transparent
            opacity={viewMode === "FLOOR_7_RPT" ? 0.14 : 0.24}
            roughness={0.08}
            metalness={0.48}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* ==================== 5. FLOORS 8..12 + RECESSED ARCH V-TRUSS CROWN + ROOFTOP ==================== */}
      {!hideUpperFloors && (
        <group>
          {/* Upper Reflective Aqua-Teal Curtain Wall (Floors 8..12: Y = 30.40 .. 49.40) */}
          {[
            { pos: [0, floor7TopY + upperShaftH / 2, glassPlaneOffset] as [number, number, number], size: [glassSpan, upperShaftH, 0.14] as [number, number, number] },
            { pos: [0, floor7TopY + upperShaftH / 2, -glassPlaneOffset] as [number, number, number], size: [glassSpan, upperShaftH, 0.14] as [number, number, number] },
            { pos: [glassPlaneOffset, floor7TopY + upperShaftH / 2, 0] as [number, number, number], size: [0.14, upperShaftH, glassSpan] as [number, number, number] },
            { pos: [-glassPlaneOffset, floor7TopY + upperShaftH / 2, 0] as [number, number, number], size: [0.14, upperShaftH, glassSpan] as [number, number, number] },
          ].map((ug, ui) => (
            <mesh key={`upgl-${ui}`} position={ug.pos}>
              <boxGeometry args={ug.size} />
              <meshStandardMaterial
                map={upperGlassTex || undefined}
                emissiveMap={!isDaylight && upperEmissiveTex ? upperEmissiveTex : undefined}
                emissive={!isDaylight ? "#fde68a" : "#000000"}
                emissiveIntensity={!isDaylight ? 0.95 : 0}
                metalness={isDaylight ? 0.78 : 0.64}
                roughness={0.11}
                envMapIntensity={glassEnvIntensity}
              />
            </mesh>
          ))}

          {/* South (+Z) & North (-Z) Clean Silver Logo Spandrel + Recessed Arch Crown Fascia */}
          {[1, -1].map((zSign, ci) => (
            <group key={`crown-${ci}`}>
              {/* Clean Silver ACP Logo Spandrel Band (Y: 49.40 .. 51.35) */}
              <mesh position={[0, upperTopY + logoBandH / 2, zSign * (outerHalf - 0.18)]} castShadow>
                <boxGeometry args={[glassSpan, logoBandH, 0.36]} />
                <meshStandardMaterial
                  map={acpBoxTex || undefined}
                  color={acpTint}
                  roughness={0.36}
                  metalness={0.28}
                />
              </mesh>
              {/* True 3D Official BPJS Ketenagakerjaan Crown Logo (South & North) */}
              <BpjsLogo3D
                position={[0, upperTopY + logoBandH / 2, zSign * (outerHalf + 0.02)]}
                rotation={[0, zSign > 0 ? 0 : Math.PI, 0]}
                scale={1.58}
                depth={1.4}
                backlit={!isDaylight}
                isDaylight={isDaylight}
              />

              {/* Recessed Aqua-Teal Crown Glass behind V-Truss (Y: 51.35 .. 55.20) */}
              <mesh position={[0, crownArchBaseY + 1.9, zSign * (glassPlaneOffset - 0.08)]}>
                <boxGeometry args={[glassSpan - 3.6, 3.85, 0.12]} />
                <meshStandardMaterial
                  color={crownGlassColor}
                  metalness={0.8}
                  roughness={0.11}
                  envMapIntensity={glassEnvIntensity * 1.1}
                />
              </mesh>

              {/* Architectural Night Uplight Strip inside Recessed Crown Sill (0 pointLights) */}
              <mesh position={[0, crownArchBaseY + 0.08, zSign * (glassPlaneOffset + 0.04)]}>
                <boxGeometry args={[glassSpan - 4.4, 0.08, 0.16]} />
                <meshStandardMaterial
                  color="#e2e8f0"
                  emissive={isDaylight ? "#ffffff" : "#34d399"}
                  emissiveIntensity={isDaylight ? 0.04 : 1.25}
                />
              </mesh>

              {/* Arched Silver ACP Crown Fascia Frame (Y: 51.35 .. 55.60+) */}
              <mesh
                geometry={crownFrameGeo}
                position={[0, crownArchBaseY, zSign * (outerHalf - 0.23)]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  map={acpWorldTex || undefined}
                  color={acpTint}
                  roughness={0.36}
                  metalness={0.28}
                />
              </mesh>
            </group>
          ))}

          {/* East (+X) & West (-X) Matching Silver ACP Crown Parapet Walls (Y: 49.40 .. 55.60) */}
          {[1, -1].map((xSign, wi) => (
            <mesh
              key={`ewcrown-${wi}`}
              position={[xSign * (outerHalf - 0.18), upperTopY + (towerPeakY - upperTopY) / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.36, towerPeakY - upperTopY, glassSpan]} />
              <meshStandardMaterial
                map={acpBoxTex || undefined}
                color={acpTint}
                roughness={0.38}
                metalness={0.26}
              />
            </mesh>
          ))}

          {/* Chamfered Rooftop Concrete Slab & Inner Parapet Coping */}
          <mesh geometry={roofDeckGeo} position={[0, upperTopY + 0.1, 0]} receiveShadow>
            <meshStandardMaterial color={isDaylight ? "#b8bec6" : "#475569"} roughness={0.84} />
          </mesh>
          <mesh geometry={roofParapetRingGeo} position={[0, upperTopY + 0.45, 0]}>
            <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.68} />
          </mesh>

          {/* Rooftop MEP Penthouse + Gridded Skylight + 3 Ring Tanks (matching image_99536b & image_995f0c) */}
          <group position={[0, upperTopY + 0.45, 0]}>
            {/* Central MEP / Elevator Machine Room Penthouse */}
            <mesh position={[0, 1.35, 0.4]} castShadow receiveShadow>
              <boxGeometry args={[9.6, 2.7, 7.8]} />
              <meshStandardMaterial color={isDaylight ? "#b4bcc6" : "#475569"} roughness={0.72} />
            </mesh>
            {/* Rooftop Lightning Arrestor & Telecom Mast (NW corner matching image_9acba8.jpg) */}
            <group position={[-13.8, 0, 12.6]}>
              <mesh position={[0, 3.2, 0]}>
                <cylinderGeometry args={[0.04, 0.11, 6.4, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0, 6.45, 0]}>
                <sphereGeometry args={[0.14, 10, 8]} />
                <meshStandardMaterial
                  color="#ef4444"
                  emissive="#ef4444"
                  emissiveIntensity={isDaylight ? 0.35 : 2.2}
                />
              </mesh>
            </group>
            {/* Central Penthouse Skylight/Louver Box */}
            <mesh position={[0, 2.86, -1.1]} castShadow>
              <boxGeometry args={[4.4, 0.36, 3.6]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.45} roughness={0.38} />
            </mesh>
            {/* HVAC Chiller Units beside Penthouse */}
            {[-6.8, 6.8].map((cx, ci) => (
              <mesh key={`chiller-${ci}`} position={[cx, 0.9, 3.6]} castShadow>
                <boxGeometry args={[2.8, 1.8, 4.4]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.65} />
              </mesh>
            ))}

            {/* 2 Large Cylindrical Rooftop Ring Tanks at Rear Corners (-Z) */}
            {[
              [-10.4, -10.4],
              [10.4, -10.4],
            ].map(([tx, tz], ti) => (
              <group key={`rtank-${ti}`} position={[tx, 0, tz]}>
                <mesh position={[0, 1.05, 0]} castShadow>
                  <cylinderGeometry args={[3.15, 3.25, 2.1, 22]} />
                  <meshStandardMaterial color={isDaylight ? "#d8dee6" : "#64748b"} roughness={0.58} />
                </mesh>
                {/* Recessed dark inner ring matching satellite ring silhouette */}
                <mesh position={[0, 2.12, 0]}>
                  <cylinderGeometry args={[1.65, 1.65, 0.14, 18]} />
                  <meshStandardMaterial color="#334155" roughness={0.72} />
                </mesh>
              </group>
            ))}

            {/* 3rd Smaller Rooftop Ring Structure on East Side (+X, matching image_995f0c) */}
            <group position={[10.2, 0, -1.6]}>
              <mesh position={[0, 0.85, 0]} castShadow>
                <cylinderGeometry args={[1.55, 1.6, 1.7, 18]} />
                <meshStandardMaterial color={isDaylight ? "#d8dee6" : "#64748b"} roughness={0.58} />
              </mesh>
              <mesh position={[0, 1.72, 0]}>
                <cylinderGeometry args={[0.78, 0.78, 0.12, 14]} />
                <meshStandardMaterial color="#334155" roughness={0.72} />
              </mesh>
            </group>
          </group>
        </group>
      )}

      {/* ==================== 6. GPU-INSTANCED MULLIONS, SPANDRELS, 80 SIDE FINS, PODIUM SLOTS & V-TRUSS ==================== */}
      <instancedMesh ref={mullionRef} args={[undefined, undefined, totalMullions]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={silverFrame} metalness={0.62} roughness={0.26} />
      </instancedMesh>

      <instancedMesh ref={spandrelRef} args={[undefined, undefined, totalSpandrels]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={silverFrame} metalness={0.52} roughness={0.32} />
      </instancedMesh>

      <instancedMesh ref={sideFinRef} args={[undefined, undefined, totalSideFins]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={acpTint} metalness={0.44} roughness={0.32} />
      </instancedMesh>

      <instancedMesh ref={podiumSlotRef} args={[undefined, undefined, totalPodiumSlots]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#18242b" metalness={0.74} roughness={0.18} envMapIntensity={1.2} />
      </instancedMesh>

      <instancedMesh
        ref={vTrussRef}
        args={[undefined, undefined, totalVTrussStruts]}
        visible={!hideUpperFloors}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#eef2f6" metalness={0.55} roughness={0.26} />
      </instancedMesh>

      {/* ==================== 7. ELEVATED OPEN-UNDERNEATH SE SKYLIGHT WING (COVERS EAST CAR LOT: X +17.5..+29.2) ==================== */}
      <group>
        {/* Slim East Perimeter Structural Columns supporting Elevated Skylight & Rear Annex (Y: 0..8.4m, clear of cars!) */}
        {[-14.2, -8.2, -1.8, 4.75, 11.3].map((pz, pi) => (
          <mesh key={`skcol-${pi}`} position={[29.15, 4.2, pz]} castShadow>
            <boxGeometry args={[0.42, 8.4, 0.42]} />
            <meshStandardMaterial color={acpTint} roughness={0.42} metalness={0.28} />
          </mesh>
        ))}

        {/* Elevated Underside Structural Soffit Beam along East Edge (Y = 3.85m -> 3.65m clear headroom for SUV/HiAce) */}
        <mesh position={[23.35, 3.85, 11.3]} castShadow>
          <boxGeometry args={[11.7, 0.42, 0.4]} />
          <meshStandardMaterial color={acpTint} roughness={0.42} metalness={0.28} />
        </mesh>
        <mesh position={[29.15, 3.85, -1.5]} castShadow>
          <boxGeometry args={[0.4, 0.42, 26.0]} />
          <meshStandardMaterial color={acpTint} roughness={0.42} metalness={0.28} />
        </mesh>

        {/* Upper Glazed Skylight Hall Facades (Y: 4.05 .. 8.20m — open underneath for East Car Parking!) */}
        <mesh position={[29.18, 6.12, 4.75]}>
          <boxGeometry args={[0.12, 4.15, 13.1]} />
          <meshStandardMaterial
            color={isDaylight ? "#3b8a91" : "#153d44"}
            metalness={0.7}
            roughness={0.14}
            transparent
            opacity={0.74}
          />
        </mesh>
        <mesh position={[23.35, 6.12, 11.35]}>
          <boxGeometry args={[11.6, 4.15, 0.12]} />
          <meshStandardMaterial
            color={isDaylight ? "#3b8a91" : "#153d44"}
            metalness={0.7}
            roughness={0.14}
            transparent
            opacity={0.74}
          />
        </mesh>

        {/* Upper Perimeter Fascia Ring around Skylight Roof */}
        <mesh position={[23.35, 8.25, 11.35]} castShadow>
          <boxGeometry args={[11.8, 0.52, 0.34]} />
          <meshStandardMaterial color={acpTint} roughness={0.38} metalness={0.28} />
        </mesh>
        <mesh position={[29.2, 8.25, 4.75]} castShadow>
          <boxGeometry args={[0.34, 0.52, 13.5]} />
          <meshStandardMaterial color={acpTint} roughness={0.38} metalness={0.28} />
        </mesh>

        {/* Bright Translucent Skylight Glass Deck (Y = 8.38) */}
        <mesh position={[23.35, 8.38, 4.75]} receiveShadow>
          <boxGeometry args={[11.4, 0.08, 13.1]} />
          <meshStandardMaterial
            color={isDaylight ? "#d8eef6" : "#335869"}
            roughness={0.2}
            metalness={0.38}
            transparent
            opacity={0.82}
          />
        </mesh>
        <instancedMesh
          ref={skylightGridRef}
          args={[undefined, undefined, totalSkylightRibs]}
          frustumCulled={false}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.58} roughness={0.28} />
        </instancedMesh>

        {/* Elevated Rear Flat-Roof Annex Deck covering Rear East Cars & 3 HiAce (Y: 3.90 .. 8.20m, open below!) */}
        <mesh position={[23.35, 6.05, -8.25]} castShadow receiveShadow>
          <boxGeometry args={[11.7, 4.3, 12.5]} />
          <meshStandardMaterial
            map={acpBoxTex || undefined}
            color={acpTint}
            roughness={0.5}
            metalness={0.22}
          />
        </mesh>
        <mesh position={[23.35, 8.35, -8.25]} receiveShadow>
          <boxGeometry args={[11.85, 0.32, 12.65]} />
          <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} roughness={0.62} />
        </mesh>
      </group>
    </group>
  );
}

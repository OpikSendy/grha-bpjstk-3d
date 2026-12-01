"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { CEILING_H, FLOOR7_Y, TOWER_D, TOWER_W } from "@/data/buildingConfig";
import {
  createSignTexture,
  getCalacattaMarbleTexture,
  getCorporateCarpetTexture,
  getHexagonalFrostedGlassTexture,
  getLightOakTexture,
} from "@/lib/textures";

interface Floor7ShellMeshProps {
  isDaylight: boolean;
  isCutaway: boolean;
}

/**
 * Reusable Light-Oak Framed Glass Partition with Hexagonal Frosted Privacy Film
 * (Authentic match to Lantai 7 Asdep/Meeting/Deep Room/Lobby glass walls in MOV & HEIC).
 */
function OakHexGlassPartition({
  position,
  length,
  rotY = 0,
  height = CEILING_H,
  hasDoorGap = false,
  oakTex,
  hexTex,
}: {
  position: [number, number, number];
  length: number;
  rotY?: number;
  height?: number;
  hasDoorGap?: boolean;
  oakTex: THREE.CanvasTexture | null;
  hexTex: THREE.CanvasTexture | null;
}) {
  const doorW = 1.05;
  const sideLen = hasDoorGap ? Math.max(0.4, (length - doorW) / 2) : length;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Bottom & Top Oak Sill Rails */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[length, 0.1, 0.09]} />
        <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
      </mesh>
      <mesh position={[0, height - 0.05, 0]}>
        <boxGeometry args={[length, 0.1, 0.09]} />
        <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
      </mesh>

      {hasDoorGap ? (
        <>
          {/* Left & Right Hexagonal Frosted Glass Segments */}
          {[-1, 1].map((s, idx) => (
            <group key={`gs-${idx}`} position={[s * (doorW / 2 + sideLen / 2), height / 2, 0]}>
              <mesh>
                <boxGeometry args={[sideLen, height - 0.16, 0.025]} />
                <meshStandardMaterial
                  map={hexTex || undefined}
                  color="#eef6ff"
                  transparent
                  opacity={0.78}
                  roughness={0.18}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[-s * (sideLen / 2 - 0.03), 0, 0]}>
                <boxGeometry args={[0.06, height - 0.1, 0.085]} />
                <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.46} />
              </mesh>
            </group>
          ))}
          {/* Slightly Ajar / Closed Light-Oak Door Leaf with Maglock Top Bracket (IMG_0435 style) */}
          <group position={[-doorW / 2, 0, 0]}>
            <mesh position={[doorW / 2, 1.15, 0.01]} castShadow>
              <boxGeometry args={[doorW - 0.06, 2.28, 0.045]} />
              <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.44} />
            </mesh>
            {/* Maglock silver housing */}
            <mesh position={[doorW - 0.16, 2.22, 0.045]}>
              <boxGeometry args={[0.24, 0.06, 0.04]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
            </mesh>
            {/* Transom glass above door */}
            <mesh position={[doorW / 2, 2.72, 0]}>
              <boxGeometry args={[doorW - 0.04, 0.84, 0.025]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </mesh>
          </group>
        </>
      ) : (
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[length, height - 0.16, 0.025]} />
          <meshStandardMaterial
            map={hexTex || undefined}
            color="#eef6ff"
            transparent
            opacity={0.78}
            roughness={0.18}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * Lantai 7 (RPT Tim IT) Structural Core, Flooring, Light-Oak Hexagonal Glass Partitions & Roller Blinds.
 */
export function Floor7ShellMesh({ isDaylight, isCutaway }: Floor7ShellMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const hexTex = useMemo(() => getHexagonalFrostedGlassTexture(), []);
  const marbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const carpetTex = useMemo(() => getCorporateCarpetTexture(), []);
  const cctvStickerTex = useMemo(
    () =>
      createSignTexture("PERHATIAN: AREA INI DIAWASI CCTV 24 JAM", {
        width: 512,
        height: 192,
        bg: "#facc15",
        fg: "#991b1b",
        border: "#dc2626",
        fontSize: 28,
        subText: "GRHA BPJSTK · KEAMANAN RPT",
      }),
    [],
  );

  const wallColor = isDaylight ? "#ede9e4" : "#cbd5e1";

  // Executive Left Wing partitions (Z boundaries matching FLOORPLAN_L7_RPT.md)
  const execWallsZ = [-13.5, -8.2, -3.1, 2.0, 7.0, 11.6];

  return (
    <group position={[0, FLOOR7_Y, 0]}>
      {/* ==================== 1. FLOOR SLABS (10mm ANTI Z-FIGHTING DELTAS) ==================== */}
      {/* Structural concrete slab */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[TOWER_W - 0.3, 0.18, TOWER_D - 0.3]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>

      {/* Main Open-Plan & Corridor Carpet (grey with royal-blue streaks, y=+0.012) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[TOWER_W - 0.5, TOWER_D - 0.5]} />
        <meshStandardMaterial map={carpetTex || undefined} color="#ffffff" roughness={0.88} />
      </mesh>

      {/* Lobby + Security + 4-Lift Hall Glossy Calacatta Marble (y=+0.018) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.018, 9.2]} receiveShadow>
        <planeGeometry args={[10.4, 15.2]} />
        <meshStandardMaterial
          map={marbleTex || undefined}
          color="#ffffff"
          roughness={0.16}
          metalness={0.05}
        />
      </mesh>

      {/* Pantry, Mushola Wudhu & Corner Toilets Light Ceramic Tile (y=+0.016) */}
      {[
        { pos: [12.8, 0.016, 5.0] as [number, number, number], size: [7.8, 4.9] as [number, number] }, // Pantry
        { pos: [13.6, 0.016, 15.4] as [number, number, number], size: [5.4, 2.7] as [number, number] }, // Toilet SE
        { pos: [-15.5, 0.016, -15.4] as [number, number, number], size: [2.5, 2.7] as [number, number] }, // Toilet NW
        { pos: [15.5, 0.016, -15.5] as [number, number, number], size: [2.5, 2.5] as [number, number] }, // Toilet NE
        { pos: [0, 0.016, -4.3] as [number, number, number], size: [10.0, 3.6] as [number, number] }, // Core Toilets
      ].map((tile, i) => (
        <mesh key={`tile-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={tile.pos} receiveShadow>
          <planeGeometry args={tile.size} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.32} />
        </mesh>
      ))}

      {/* ==================== 2. CENTRAL CORE: 4 LIFT, 2 TANGGA & CORE TOILETS ==================== */}
      {/* North Core Back Wall (-6.2) + Side Core Walls (-5.2, +5.2) */}
      <mesh position={[0, CEILING_H / 2, -6.2]} castShadow receiveShadow>
        <boxGeometry args={[10.4, CEILING_H, 0.22]} />
        <meshStandardMaterial color={wallColor} roughness={0.72} />
      </mesh>
      {[-5.2, 5.2].map((cx, ci) => (
        <mesh key={`cside-${ci}`} position={[cx, CEILING_H / 2, -0.6]} castShadow receiveShadow>
          <boxGeometry args={[0.22, CEILING_H, 11.2]} />
          <meshStandardMaterial color={wallColor} roughness={0.72} />
        </mesh>
      ))}
      {/* Mid Divider between Core Toilets and Stairs/Lift Shafts (Z = -2.5) */}
      <mesh position={[0, CEILING_H / 2, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[10.2, CEILING_H, 0.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.72} />
      </mesh>
      {/* Lift Bank Backing Wall (Z = +1.4) */}
      <mesh position={[0, CEILING_H / 2, 1.4]} castShadow receiveShadow>
        <boxGeometry args={[10.2, CEILING_H, 0.22]} />
        <meshStandardMaterial map={marbleTex || undefined} color="#f8fafc" roughness={0.22} />
      </mesh>
      {/* Left/Right Fire Stair Partitions */}
      {[-2.5, 2.5].map((sx, si) => (
        <mesh key={`cst-${si}`} position={[sx, CEILING_H / 2, -0.55]} castShadow receiveShadow>
          <boxGeometry args={[0.18, CEILING_H, 3.8]} />
          <meshStandardMaterial color={wallColor} roughness={0.72} />
        </mesh>
      ))}

      {/* ==================== 3. WEST EXECUTIVE WING: ASDEP 4..1, PMK, DEPUTI ==================== */}
      {/* Front Glass Corridor Wall along X = -12.4 */}
      {[
        { zc: -10.85, len: 5.2 }, // Asdep 4
        { zc: -5.65, len: 5.0 }, // Asdep 3
        { zc: -0.55, len: 5.0 }, // Asdep 2
        { zc: 4.5, len: 4.9 }, // Asdep 1
        { zc: 9.3, len: 4.5 }, // PMK
        { zc: 14.2, len: 5.0 }, // Deputi
      ].map((seg, si) => (
        <OakHexGlassPartition
          key={`exeg-${si}`}
          position={[-12.4, 0, seg.zc]}
          length={seg.len}
          rotY={Math.PI / 2}
          hasDoorGap
          oakTex={oakTex}
          hexTex={hexTex}
        />
      ))}
      {/* Solid cross walls separating Asdep 4, 3, 2, 1, PMK, Deputi */}
      {execWallsZ.map((wz, wi) => (
        <mesh key={`exew-${wi}`} position={[-14.6, CEILING_H / 2, wz]} castShadow receiveShadow>
          <boxGeometry args={[4.4, CEILING_H, 0.14]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} />
        </mesh>
      ))}

      {/* ==================== 4. SOUTH WING: MEETING ROOM & DEEP ROOM ==================== */}
      {/* Meeting Room North Wall (Z = +8.5, X: -0.8..+4.4) & Deep Room North Wall (X: +4.4..+9.2) */}
      <OakHexGlassPartition
        position={[1.8, 0, 8.5]}
        length={5.2}
        hasDoorGap
        oakTex={oakTex}
        hexTex={hexTex}
      />
      <OakHexGlassPartition
        position={[6.8, 0, 8.5]}
        length={4.8}
        hasDoorGap
        oakTex={oakTex}
        hexTex={hexTex}
      />
      {/* Dividers between Lobby (-0.8), Meeting (+4.4), and Deep Room (+9.2) */}
      <OakHexGlassPartition
        position={[-0.8, 0, 12.6]}
        length={8.2}
        rotY={Math.PI / 2}
        oakTex={oakTex}
        hexTex={hexTex}
      />
      <OakHexGlassPartition
        position={[4.4, 0, 12.6]}
        length={8.2}
        rotY={Math.PI / 2}
        oakTex={oakTex}
        hexTex={hexTex}
      />
      <mesh position={[9.2, CEILING_H / 2, 12.6]} castShadow receiveShadow>
        <boxGeometry args={[0.14, CEILING_H, 8.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.75} />
      </mesh>

      {/* ==================== 5. EAST WING: LOCKER, SERBAGUNA, PANTRY, MUSHOLA ==================== */}
      {/* North/South Wall separating Locker Room (Z = -8.2, X: +8.8..+16.8) */}
      <mesh position={[12.8, CEILING_H / 2, -8.2]} castShadow receiveShadow>
        <boxGeometry args={[8.0, CEILING_H, 0.16]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* Locker Room West Wall (X = +12.8, Z: -14.2..-8.2) */}
      <mesh position={[12.8, CEILING_H / 2, -11.2]} castShadow receiveShadow>
        <boxGeometry args={[0.16, CEILING_H, 5.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* Serbaguna Front Corridor Partition (X = +8.8, Z: -8.2..+2.5) with wide double doorway */}
      <OakHexGlassPartition
        position={[8.8, 0, -5.6]}
        length={5.0}
        rotY={Math.PI / 2}
        hasDoorGap
        oakTex={oakTex}
        hexTex={hexTex}
      />
      <OakHexGlassPartition
        position={[8.8, 0, -0.2]}
        length={5.4}
        rotY={Math.PI / 2}
        hasDoorGap
        oakTex={oakTex}
        hexTex={hexTex}
      />
      {/* Serbaguna / Pantry Wall (Z = +2.5, X: +8.8..+16.8) */}
      <mesh position={[12.8, CEILING_H / 2, 2.5]} castShadow receiveShadow>
        <boxGeometry args={[8.0, CEILING_H, 0.16]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* Pantry West Partial Wall with wide entry */}
      <mesh position={[8.8, CEILING_H / 2, 6.1]} castShadow receiveShadow>
        <boxGeometry args={[0.16, CEILING_H, 2.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* Pantry / Mushola Wall (Z = +7.5) */}
      <mesh position={[13.6, CEILING_H / 2, 7.5]} castShadow receiveShadow>
        <boxGeometry args={[6.2, CEILING_H, 0.16]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* Mushola West Partition with Doorway */}
      <OakHexGlassPartition
        position={[10.5, 0, 10.6]}
        length={6.2}
        rotY={Math.PI / 2}
        hasDoorGap
        oakTex={oakTex}
        hexTex={hexTex}
      />
      {/* Mushola / Toilet SE Wall (Z = +13.8) */}
      <mesh position={[13.6, CEILING_H / 2, 13.8]} castShadow receiveShadow>
        <boxGeometry args={[6.2, CEILING_H, 0.16]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>

      {/* ==================== 6. 3 CORNER TOILET ENCLOSURES ==================== */}
      {/* NW Corner Toilet (above Asdep 4) */}
      <mesh position={[-15.5, CEILING_H / 2, -14.0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, CEILING_H, 0.14]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>
      {/* NE Corner Toilet (above Locker Room) */}
      <mesh position={[15.5, CEILING_H / 2, -14.2]} castShadow receiveShadow>
        <boxGeometry args={[2.6, CEILING_H, 0.14]} />
        <meshStandardMaterial color={wallColor} roughness={0.74} />
      </mesh>

      {/* ==================== 7. PERIMETER ROLLER BLINDS & CCTV STICKER ==================== */}
      {/* Half-drawn white roller blinds along North & West & East perimeter glass (IMG_0410 / MOV) */}
      {[-9.5, -3.5, 2.5, 8.5].map((bx, i) => (
        <mesh key={`nblind-${i}`} position={[bx, 2.48, -16.65]}>
          <boxGeometry args={[4.8, 1.38, 0.04]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
      ))}
      {[-9.5, -3.5, 2.5, 8.5].map((bz, i) => (
        <mesh key={`wblind-${i}`} position={[-16.65, 2.48, bz]}>
          <boxGeometry args={[0.04, 1.38, 4.6]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
      ))}
      {/* Yellow/Red "PERHATIAN AREA INI DIAWASI CCTV 24 JAM" Window Sticker matching IMG_0410 */}
      {cctvStickerTex && (
        <mesh position={[2.2, 1.55, -16.68]}>
          <planeGeometry args={[0.52, 0.22]} />
          <meshBasicMaterial map={cctvStickerTex} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}

      {/* ==================== 8. CEILING SLAB (HIDDEN DURING CUTAWAY) ==================== */}
      {!isCutaway && (
        <mesh position={[0, CEILING_H + 0.05, 0]} receiveShadow>
          <boxGeometry args={[TOWER_W - 0.5, 0.1, TOWER_D - 0.5]} />
          <meshStandardMaterial color="#f1eee9" roughness={0.88} />
        </mesh>
      )}
    </group>
  );
}

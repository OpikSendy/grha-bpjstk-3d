"use client";

import React, { useMemo } from "react";
import { getBpjsEmblemGeometries } from "@/lib/geometries";
import { getBpjsOfficialWordmarkTexture } from "@/lib/textures";

export interface BpjsLogo3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Logo height in meters (full width ≈ scale * 4.25; emblem-only width ≈ scale * 1.15). */
  scale?: number;
  /** Z-extrusion depth multiplier (default = 1). */
  depth?: number;
  /** Renders only the 3-curve extruded emblem (used on vertical Pylon Sign header). */
  emblemOnly?: boolean;
  /** Enables subtle corporate emissive glow (for backlit lobby walls & night crown). */
  backlit?: boolean;
  isDaylight?: boolean;
  /** Use "light" on dark surfaces so green/cyan typography stays high-contrast. */
  variant?: "color" | "light";
}

/**
 * Official 3D BPJS Ketenagakerjaan Logo:
 * - True 3D beveled ExtrudeGeometry emblem (#39b54a leaf, #d4e119 lime swoosh, #00a8e1 cyan crescent)
 * - Stacked 3D relief typography sourced directly from `/assets/bpjs-logo.png`
 */
export function BpjsLogo3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  depth = 1,
  emblemOnly = false,
  backlit = false,
  isDaylight = true,
  variant = "color",
}: BpjsLogo3DProps) {
  const { leafGeo, swooshGeo, crescentGeo } = useMemo(
    () => getBpjsEmblemGeometries(),
    [],
  );

  const frontTex = useMemo(
    () => (emblemOnly ? null : getBpjsOfficialWordmarkTexture(variant)),
    [emblemOnly, variant],
  );
  const depthTex = useMemo(
    () => (emblemOnly ? null : getBpjsOfficialWordmarkTexture("depth")),
    [emblemOnly],
  );

  const emblemEmissive = backlit ? (isDaylight ? 0.24 : 0.62) : isDaylight ? 0.04 : 0.16;
  const textEmissive = backlit ? (isDaylight ? 0.22 : 0.68) : isDaylight ? 0.04 : 0.18;

  // Full logo total width ≈ 4.24 units (emblem centered at x=-1.48, wordmark centered at x=+0.66)
  const emblemX = emblemOnly ? 0 : -1.48;
  const textZStep = 0.022 * depth;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* 1. True 3D Beveled Emblem (3 Draw Calls) */}
      <group position={[emblemX, 0, 0]} scale={[1, 1, depth]}>
        {/* Left Green Leaf (#39b54a) */}
        <mesh geometry={leafGeo} dispose={null} castShadow>
          <meshStandardMaterial
            color="#39b54a"
            emissive="#39b54a"
            emissiveIntensity={emblemEmissive}
            roughness={0.28}
            metalness={0.18}
          />
        </mesh>

        {/* Center Lime-Yellow Swoosh (#d4e119) */}
        <mesh geometry={swooshGeo} dispose={null} castShadow>
          <meshStandardMaterial
            color="#d4e119"
            emissive="#d4e119"
            emissiveIntensity={emblemEmissive}
            roughness={0.26}
            metalness={0.22}
          />
        </mesh>

        {/* Right Cyan-Blue Crescent (#00a8e1) */}
        <mesh geometry={crescentGeo} dispose={null} castShadow>
          <meshStandardMaterial
            color="#00a8e1"
            emissive="#00a8e1"
            emissiveIntensity={emblemEmissive}
            roughness={0.28}
            metalness={0.18}
          />
        </mesh>
      </group>

      {/* 2. Official Typography 3D Relief Stack (3 Draw Calls, sourced from /assets/bpjs-logo.png) */}
      {!emblemOnly && frontTex && (
        <group position={[0.66, -0.02, 0]}>
          {depthTex && (
            <>
              <mesh position={[0, 0, textZStep]}>
                <planeGeometry args={[2.92, 0.92]} />
                <meshStandardMaterial
                  map={depthTex}
                  alphaTest={0.38}
                  roughness={0.48}
                  metalness={0.22}
                />
              </mesh>
              <mesh position={[0, 0, textZStep * 2]}>
                <planeGeometry args={[2.92, 0.92]} />
                <meshStandardMaterial
                  map={depthTex}
                  alphaTest={0.38}
                  roughness={0.45}
                  metalness={0.22}
                />
              </mesh>
            </>
          )}
          <mesh position={[0, 0, textZStep * 3]}>
            <planeGeometry args={[2.92, 0.92]} />
            <meshStandardMaterial
              map={frontTex}
              emissiveMap={frontTex}
              emissive="#ffffff"
              emissiveIntensity={textEmissive}
              alphaTest={0.38}
              roughness={0.26}
              metalness={0.14}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

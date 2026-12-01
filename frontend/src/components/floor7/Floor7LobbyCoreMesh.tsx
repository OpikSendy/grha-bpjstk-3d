"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CEILING_H, FLOOR7_Y } from "@/data/buildingConfig";
import { getBeveledPadGeometry, getCachedTubeGeometry } from "@/lib/geometries";
import {
  createSignTexture,
  getCalacattaMarbleTexture,
  getHexagonalFrostedGlassTexture,
  getLightOakTexture,
  getWalnutTexture,
} from "@/lib/textures";

export interface Floor7LobbyCoreMeshProps {
  isDaylight: boolean;
  isCutaway: boolean;
}

const PETAL_ANGLES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (i / 10) * Math.PI * 2);
const CAGE_RING_TILTS: Array<[number, number, number]> = [
  [0.32, 0.0, 0.2],
  [-0.32, 0.5, -0.25],
  [0.18, 1.1, 0.35],
  [Math.PI / 2, 0.25, 0],
  [Math.PI / 2, -0.35, 0.2],
];

function SunflowerStem({
  position,
  scale = 1,
  stemKey,
}: {
  position: [number, number, number];
  scale?: number;
  stemKey: string;
}) {
  const stemGeom = useMemo(
    () =>
      getCachedTubeGeometry(
        stemKey,
        [
          [0, 0, 0],
          [0.02, 0.16, 0.015],
          [-0.015, 0.32, 0.02],
          [0.01, 0.48, 0.01],
        ],
        0.011,
        12,
      ),
    [stemKey],
  );

  return (
    <group position={position} scale={scale}>
      <mesh geometry={stemGeom} castShadow>
        <meshStandardMaterial color="#3f6212" roughness={0.78} />
      </mesh>
      {/* Leaves */}
      <mesh position={[0.045, 0.18, 0.02]} rotation={[0.4, 0.3, -0.6]}>
        <boxGeometry args={[0.09, 0.008, 0.045]} />
        <meshStandardMaterial color="#4d7c0f" roughness={0.75} />
      </mesh>
      <mesh position={[-0.045, 0.28, -0.01]} rotation={[-0.3, -0.2, 0.6]}>
        <boxGeometry args={[0.085, 0.008, 0.042]} />
        <meshStandardMaterial color="#4d7c0f" roughness={0.75} />
      </mesh>
      {/* Flower Head */}
      <group position={[0.01, 0.49, 0.01]} rotation={[0.35, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.042, 0.042, 0.024, 14]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>
        {PETAL_ANGLES.map((ang, idx) => (
          <mesh
            key={`pt-${idx}`}
            position={[Math.cos(ang) * 0.062, 0, Math.sin(ang) * 0.062]}
            rotation={[0, -ang, 0.14]}
          >
            <boxGeometry args={[0.056, 0.007, 0.022]} />
            <meshStandardMaterial color="#facc15" roughness={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Lantai 7 Lobby, Security Reception Desk (IMG_0403), Lounge Alcove, and 4-Lift Core + Fire Exits.
 */
export function Floor7LobbyCoreMesh({
  isDaylight,
  isCutaway,
}: Floor7LobbyCoreMeshProps) {
  const marbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const hexTex = useMemo(() => getHexagonalFrostedGlassTexture(), []);

  const bpjsLogoTex = useMemo(
    () =>
      createSignTexture("BPJS Ketenagakerjaan", {
        width: 768,
        height: 192,
        bg: "#f8fafc",
        fg: "#0f766e",
        border: "#10b981",
        fontSize: 48,
        subText: "GRHA BPJAMSOSTEK · LANTAI 7 RPT",
      }),
    [],
  );

  const floor07Tex = useMemo(
    () =>
      createSignTexture("07", {
        width: 128,
        height: 96,
        bg: "#0f172a",
        fg: "#34d399",
        border: "#334155",
        fontSize: 52,
      }),
    [],
  );

  const exitSignTex = useMemo(
    () =>
      createSignTexture("EXIT", {
        width: 256,
        height: 96,
        bg: "#15803d",
        fg: "#ffffff",
        border: "#bbf7d0",
        fontSize: 40,
        subText: "TANGGA DARURAT",
      }),
    [],
  );

  // Beveled geometry caches
  const securityTopGeom = useMemo(() => getBeveledPadGeometry(2.16, 0.06, 0.84, 0.04, 0.015), []);
  const sofaSeatGeom = useMemo(() => getBeveledPadGeometry(1.0, 0.22, 2.35, 0.06, 0.02), []);
  const chairSeatGeom = useMemo(() => getBeveledPadGeometry(0.76, 0.2, 0.78, 0.06, 0.02), []);

  // Door U-handles & stair handrail cached tubes
  const doorHandleGeom = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_lobby_door_uhandle",
        [
          [0, 0.72, 0.0],
          [0, 0.72, 0.065],
          [0, 1.38, 0.065],
          [0, 1.38, 0.0],
        ],
        0.014,
        16,
      ),
    [],
  );

  const stairRailGeom = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_core_stair_rail",
        [
          [0, 0.92, -1.65],
          [0, 1.48, -0.55],
          [0, 2.02, 0.65],
        ],
        0.018,
        16,
      ),
    [],
  );

  // Instanced fluted slats on Security Desk (front + sides) and Lounge West Wood-Slat Accent Wall
  const deskFlutesRef = useRef<THREE.InstancedMesh>(null);
  const loungeSlatsRef = useRef<THREE.InstancedMesh>(null);

  const deskFluteCount = 26; // 20 front + 3 left + 3 right
  const loungeSlatCount = 44;

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const dfMesh = deskFlutesRef.current;
    if (dfMesh) {
      let idx = 0;
      // 20 front vertical oak flutes along +Z face
      for (let i = 0; i < 20; i++) {
        const fx = -0.95 + i * 0.1;
        dummy.position.set(fx, 0.52, 0.375);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.042, 0.92, 0.028);
        dummy.updateMatrix();
        dfMesh.setMatrixAt(idx++, dummy.matrix);
      }
      // 3 flutes on each side (±X)
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const fz = -0.22 + j * 0.22;
          dummy.position.set(side * 1.035, 0.52, fz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.028, 0.92, 0.042);
          dummy.updateMatrix();
          dfMesh.setMatrixAt(idx++, dummy.matrix);
        }
      }
      dfMesh.instanceMatrix.needsUpdate = true;
    }

    const lsMesh = loungeSlatsRef.current;
    if (lsMesh) {
      for (let i = 0; i < loungeSlatCount; i++) {
        const sz = 9.05 + i * 0.145;
        dummy.position.set(-5.99, 1.48, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.048, 2.9, 0.055);
        dummy.updateMatrix();
        lsMesh.setMatrixAt(i, dummy.matrix);
      }
      lsMesh.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const liftXPositions = [-3.0, -1.0, 1.0, 3.0];
  const callPanelXPositions = [-2.0, 0.0, 2.0];
  const rattanPendantZs = [10.4, 12.2, 14.0];

  return (
    <group position={[0, FLOOR7_Y, 0]}>
      {/* ==================== 1. SECURITY RECEPTION DESK (x=-2.2, z=+7.6) ==================== */}
      <group position={[-2.2, 0, 7.6]}>
        {/* Main Light-Oak Carcass */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.04, 0.96, 0.72]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.48} />
        </mesh>
        {/* Brushed Stainless Kickplate */}
        <mesh position={[0, 0.04, 0.01]}>
          <boxGeometry args={[2.0, 0.08, 0.7]} />
          <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* GPU-Instanced Vertical Fluted Oak Slats */}
        <instancedMesh
          ref={deskFlutesRef}
          args={[undefined, undefined, deskFluteCount]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#e2c396" roughness={0.44} />
        </instancedMesh>
        {/* Beveled White Calacatta Marble Countertop */}
        <mesh geometry={securityTopGeom} position={[0, 1.03, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={marbleTex || undefined}
            color="#f8fafc"
            roughness={0.18}
            metalness={0.04}
          />
        </mesh>
        {/* Desktop Security Monitor + Stand */}
        <group position={[-0.42, 1.06, -0.05]} rotation={[0, 0.15, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.18, 0.015, 0.14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.12, -0.03]}>
            <boxGeometry args={[0.04, 0.2, 0.03]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <boxGeometry args={[0.48, 0.28, 0.022]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.23, -0.013]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.44, 0.24]} />
            <meshStandardMaterial
              color="#0284c7"
              emissive="#0ea5e9"
              emissiveIntensity={0.45}
              roughness={0.2}
            />
          </mesh>
        </group>
        {/* Desk Phone & Visitor Log Stand */}
        <mesh position={[0.25, 1.09, -0.08]}>
          <boxGeometry args={[0.2, 0.06, 0.16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        {/* Countertop Sunflower Vase (IMG_0403) */}
        <group position={[0.74, 1.06, 0.06]}>
          <mesh position={[0, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.072, 0.2, 16]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.28} />
          </mesh>
          <SunflowerStem position={[0, 0.18, 0]} scale={0.55} stemKey="desk_sf_1" />
          <SunflowerStem position={[0.02, 0.18, -0.015]} scale={0.48} stemKey="desk_sf_2" />
        </group>

        {/* Black Mesh Security Chair Behind Desk */}
        <group position={[0, 0, -0.78]}>
          {/* 5-star base */}
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.04, 5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.032, 0.038, 0.36, 10]} />
            <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Cushion seat */}
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.48, 0.07, 0.46]} />
            <meshStandardMaterial color="#1e293b" roughness={0.82} />
          </mesh>
          {/* Curved breathable mesh backrest */}
          <mesh position={[0, 0.78, -0.21]} rotation={[0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.44, 0.56, 0.045]} />
            <meshStandardMaterial color="#0f172a" roughness={0.78} />
          </mesh>
          {/* Armrests */}
          {[-0.25, 0.25].map((ax, i) => (
            <mesh key={`arm-${i}`} position={[ax, 0.62, -0.02]}>
              <boxGeometry args={[0.045, 0.04, 0.28]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} />
            </mesh>
          ))}
        </group>

        {/* Small Grey Waste Bin Beside Security Desk */}
        <group position={[1.22, 0, -0.1]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.135, 0.105, 0.4, 16]} />
            <meshStandardMaterial color="#64748b" roughness={0.55} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.405, 0]}>
            <torusGeometry args={[0.132, 0.014, 8, 20]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* ==================== 2. CALACATTA MARBLE FEATURE WALL & BACKLIT BPJS LOGO ==================== */}
      <group position={[-0.82, 0, 7.2]}>
        {/* Full-height Calacatta Marble Clad Pier (Z: 6.1..8.3, leaving Z=5.0..6.1 clear for walkway) */}
        <mesh position={[0, CEILING_H / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.18, CEILING_H, 2.2]} />
          <meshStandardMaterial
            map={marbleTex || undefined}
            color="#f8fafc"
            roughness={0.16}
            metalness={0.05}
          />
        </mesh>
        {/* Slim Light-Oak Architectural Framing Trim */}
        <mesh position={[-0.01, CEILING_H / 2, -1.11]}>
          <boxGeometry args={[0.2, CEILING_H, 0.04]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.45} />
        </mesh>
        <mesh position={[-0.01, CEILING_H / 2, 1.11]}>
          <boxGeometry args={[0.2, CEILING_H, 0.04]} />
          <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.45} />
        </mesh>

        {/* 3D Backlit "BPJS Ketenagakerjaan" Logo Plaque facing -X into Lobby */}
        <group position={[-0.105, 1.72, 0]} rotation={[0, -Math.PI / 2, 0]}>
          {/* Soft emerald/white backlit halo diffuser */}
          <mesh position={[0, 0, 0.006]}>
            <planeGeometry args={[1.66, 0.46]} />
            <meshStandardMaterial
              color="#d1fae5"
              emissive="#10b981"
              emissiveIntensity={isDaylight ? 0.55 : 0.95}
              roughness={0.35}
            />
          </mesh>
          {/* Raised White Acrylic Sign Box */}
          <mesh position={[0, 0, 0.022]} castShadow>
            <boxGeometry args={[1.56, 0.39, 0.024]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
          {bpjsLogoTex && (
            <mesh position={[0, 0, 0.036]}>
              <planeGeometry args={[1.52, 0.36]} />
              <meshBasicMaterial map={bpjsLogoTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
      </group>

      {/* ==================== 3. LOBBY FRAMELESS DOUBLE GLASS DOORS (z=+8.3) ==================== */}
      <group position={[-3.45, 0, 8.3]}>
        {/* Slim Charcoal Anodized Top & Bottom Glazing Channels */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[5.2, 0.04, 0.06]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, CEILING_H - 0.03, 0]}>
          <boxGeometry args={[5.2, 0.06, 0.06]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Left & Right Flanking Frameless Sidelite Panels with Hexagonal Frosted Band */}
        {[-1.8, 1.8].map((sx, idx) => (
          <mesh key={`lside-${idx}`} position={[sx, 1.56, 0]}>
            <boxGeometry args={[1.58, 3.04, 0.018]} />
            <meshStandardMaterial
              map={hexTex || undefined}
              color="#eef6ff"
              transparent
              opacity={0.78}
              roughness={0.14}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Overhead Glass Transom Above Double Doors */}
        <mesh position={[0, 2.74, 0]}>
          <boxGeometry args={[2.0, 0.72, 0.018]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.32}
            roughness={0.12}
            depthWrite={false}
          />
        </mesh>

        {/* Double Frameless Tempered Glass Door Leaves with Black Vertical U-Handles */}
        {[-1, 1].map((side, idx) => (
          <group key={`ldoor-${idx}`} position={[side * 0.505, 0, 0]}>
            <mesh position={[0, 1.19, 0]}>
              <boxGeometry args={[0.985, 2.36, 0.018]} />
              <meshStandardMaterial
                map={hexTex || undefined}
                color="#eef6ff"
                transparent
                opacity={0.8}
                roughness={0.12}
                depthWrite={false}
              />
            </mesh>
            {/* Stainless Patch Hinge Fittings */}
            <mesh position={[side * 0.44, 0.07, 0]}>
              <boxGeometry args={[0.1, 0.06, 0.032]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[side * 0.44, 2.33, 0]}>
              <boxGeometry args={[0.1, 0.06, 0.032]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Black Vertical U-Handles (front + back) */}
            <mesh geometry={doorHandleGeom} position={[-side * 0.39, 0, 0.01]}>
              <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh
              geometry={doorHandleGeom}
              position={[-side * 0.39, 0, -0.01]}
              rotation={[0, Math.PI, 0]}
            >
              <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 4. RECESSED BACKLIT CEILING LIGHT PANEL (3.4m x 5.6m) ==================== */}
      {!isCutaway && (
        <group position={[-2.6, 3.08, 9.2]}>
          {/* Dark-Grey Architectural Recessed Soffit Frame */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[3.85, 0.12, 6.05]} />
            <meshStandardMaterial color="#334155" roughness={0.62} />
          </mesh>
          {/* Glowing Backlit White Light Panel (3.4m × 5.6m) */}
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[3.4, 0.025, 5.6]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fef9ec"
              emissiveIntensity={isDaylight ? 0.82 : 1.05}
              roughness={0.25}
            />
          </mesh>
        </group>
      )}

      {/* ==================== 5. LOBBY LOUNGE ALCOVE (X:-6.0..-2.8, Z:+8.8..+15.6) ==================== */}
      <group>
        {/* Darker Grey Porcelain Floor Tile (top at y=+0.026, 8mm above 0.018 marble slab) */}
        <mesh position={[-4.4, 0.022, 12.2]} receiveShadow>
          <boxGeometry args={[3.2, 0.008, 6.8]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.28}
            metalness={0.08}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* West Vertical Light-Oak Wood-Slat Accent Wall */}
        <mesh position={[-6.04, 1.48, 12.2]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 2.94, 6.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <instancedMesh
          ref={loungeSlatsRef}
          args={[undefined, undefined, loungeSlatCount]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
        </instancedMesh>

        {/* Woven Grey Lounge Sofa (x=-5.15, z=12.1, facing +X) */}
        <group position={[-5.15, 0, 12.1]}>
          {/* Oak Plinth & Tapered Legs */}
          {[
            [-0.36, -1.05],
            [0.36, -1.05],
            [-0.36, 1.05],
            [0.36, 1.05],
          ].map(([lx, lz], i) => (
            <mesh key={`sleg-${i}`} position={[lx, 0.08, lz]} castShadow>
              <cylinderGeometry args={[0.026, 0.018, 0.16, 10]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#784f30" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.17, 0]} castShadow>
            <boxGeometry args={[0.92, 0.05, 2.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.52} />
          </mesh>
          {/* Plush Woven Grey Seat Cushion */}
          <mesh geometry={sofaSeatGeom} position={[0.04, 0.3, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#64748b" roughness={0.88} />
          </mesh>
          {/* Backrest & Armrests */}
          <mesh position={[-0.34, 0.56, 0]} castShadow>
            <boxGeometry args={[0.24, 0.44, 2.32]} />
            <meshStandardMaterial color="#475569" roughness={0.88} />
          </mesh>
          {[-1.1, 1.1].map((az, i) => (
            <mesh key={`sarm-${i}`} position={[0.02, 0.48, az]} castShadow>
              <boxGeometry args={[0.9, 0.28, 0.16]} />
              <meshStandardMaterial color="#475569" roughness={0.88} />
            </mesh>
          ))}
          {/* Accent Throw Pillows */}
          {[-0.68, 0.68].map((pz, i) => (
            <mesh
              key={`pill-${i}`}
              position={[-0.14, 0.5, pz]}
              rotation={[0, 0, -0.25]}
              castShadow
            >
              <boxGeometry args={[0.14, 0.28, 0.32]} />
              <meshStandardMaterial color={i === 0 ? "#0f766e" : "#cbd5e1"} roughness={0.9} />
            </mesh>
          ))}
        </group>

        {/* Angled Grey Woven Armchair (x=-3.85, z=10.25) */}
        <group position={[-3.85, 0, 10.25]} rotation={[0, -0.58, 0]}>
          {[
            [-0.28, -0.28],
            [0.28, -0.28],
            [-0.28, 0.28],
            [0.28, 0.28],
          ].map(([lx, lz], i) => (
            <mesh key={`cleg-${i}`} position={[lx, 0.09, lz]} castShadow>
              <cylinderGeometry args={[0.022, 0.016, 0.18, 10]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#784f30" roughness={0.5} />
            </mesh>
          ))}
          <mesh geometry={chairSeatGeom} position={[0, 0.28, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#64748b" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.54, -0.3]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.74, 0.42, 0.18]} />
            <meshStandardMaterial color="#475569" roughness={0.88} />
          </mesh>
          {[-0.34, 0.34].map((ax, i) => (
            <mesh key={`carm-${i}`} position={[ax, 0.45, -0.02]} castShadow>
              <boxGeometry args={[0.12, 0.24, 0.7]} />
              <meshStandardMaterial color="#475569" roughness={0.88} />
            </mesh>
          ))}
        </group>

        {/* Round Walnut Coffee Table (x=-4.05, z=12.2) */}
        <group position={[-4.05, 0, 12.2]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.03, 20]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 0.38, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.45, 0.44, 0.038, 24]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#8a5a36" roughness={0.42} />
          </mesh>
          {/* Decorative Architectural Book & Tray */}
          <mesh position={[-0.08, 0.45, 0.05]} rotation={[0, 0.4, 0]}>
            <boxGeometry args={[0.24, 0.022, 0.18]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
          </mesh>
          <mesh position={[0.12, 0.45, -0.1]}>
            <cylinderGeometry args={[0.08, 0.07, 0.016, 16]} />
            <meshStandardMaterial color="#0f766e" roughness={0.35} />
          </mesh>
        </group>

        {/* 3 Woven Rattan Cage Pendant Lamps (hidden in cutaway) */}
        {!isCutaway &&
          rattanPendantZs.map((pz, idx) => (
            <group key={`rattan-${idx}`} position={[-4.45, 0, pz]}>
              {/* Ceiling canopy & cord */}
              <mesh position={[0, CEILING_H - 0.02, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.45} />
              </mesh>
              <mesh position={[0, 2.78, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 0.82, 8]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
              {/* Warm glowing filament bulb inside cage */}
              <mesh position={[0, 2.34, 0]}>
                <sphereGeometry args={[0.048, 12, 12]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#fbbf24"
                  emissiveIntensity={isDaylight ? 0.9 : 1.45}
                />
              </mesh>
              {/* Woven Rattan Torus Cage Cluster */}
              <group position={[0, 2.34, 0]} rotation={[0, idx * 0.65, 0]}>
                {CAGE_RING_TILTS.map((rot, rIdx) => (
                  <mesh key={`ring-${rIdx}`} rotation={rot} castShadow>
                    <torusGeometry args={[0.21, 0.011, 8, 22]} />
                    <meshStandardMaterial color="#c2955d" roughness={0.68} />
                  </mesh>
                ))}
              </group>
            </group>
          ))}

        {/* Potted Tall Sunflowers in Lounge Corners */}
        {[
          [-5.45, 9.25],
          [-5.45, 15.05],
        ].map(([px, pz], idx) => (
          <group key={`pot-${idx}`} position={[px, 0.026, pz]}>
            {/* Ceramic Ribbed Planter */}
            <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.21, 0.15, 0.48, 18]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.03, 16]} />
              <meshStandardMaterial color="#3b2618" roughness={0.95} />
            </mesh>
            <SunflowerStem
              position={[0, 0.46, 0]}
              scale={1.35}
              stemKey={`lounge_sf_${idx}_a`}
            />
            <SunflowerStem
              position={[-0.05, 0.46, 0.04]}
              scale={1.12}
              stemKey={`lounge_sf_${idx}_b`}
            />
            <SunflowerStem
              position={[0.05, 0.46, -0.04]}
              scale={1.04}
              stemKey={`lounge_sf_${idx}_c`}
            />
          </group>
        ))}
      </group>

      {/* ==================== 6. AREA 4 LIFT BANK (Z=+1.52) & FIRE EXIT STAIRS (Z=-2.4) ==================== */}
      <group>
        {/* 4 Pairs of Brushed Stainless-Steel Elevator Doors */}
        {liftXPositions.map((lx, idx) => (
          <group key={`lift-${idx}`} position={[lx, 0, 1.52]}>
            {/* Stainless Outer Jamb & Header Frame */}
            <mesh position={[-0.69, 1.15, 0.02]} castShadow>
              <boxGeometry args={[0.1, 2.3, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
            </mesh>
            <mesh position={[0.69, 1.15, 0.02]} castShadow>
              <boxGeometry args={[0.1, 2.3, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
            </mesh>
            <mesh position={[0, 2.27, 0.02]} castShadow>
              <boxGeometry args={[1.48, 0.1, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
            </mesh>
            {/* Bi-Parting Left & Right Brushed Steel Door Leaves */}
            <mesh position={[-0.325, 1.11, 0.005]}>
              <boxGeometry args={[0.635, 2.2, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0.325, 1.11, 0.005]}>
              <boxGeometry args={[0.635, 2.2, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.86} roughness={0.22} />
            </mesh>
            {/* Center seam reveal */}
            <mesh position={[0, 1.11, 0.02]}>
              <boxGeometry args={[0.012, 2.2, 0.006]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            {/* Overhead Floor Indicator Plaque ("07") */}
            <mesh position={[0, 2.46, 0.03]}>
              <boxGeometry args={[0.32, 0.18, 0.028]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} />
            </mesh>
            {floor07Tex && (
              <mesh position={[0, 2.46, 0.046]}>
                <planeGeometry args={[0.26, 0.14]} />
                <meshBasicMaterial map={floor07Tex} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            )}
          </group>
        ))}

        {/* Elevator Call Button Panels Between Doors */}
        {callPanelXPositions.map((cx, idx) => (
          <group key={`call-${idx}`} position={[cx, 1.12, 1.53]}>
            <mesh>
              <boxGeometry args={[0.14, 0.28, 0.025]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.045, 0.015]}>
              <circleGeometry args={[0.018, 12]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={0.85}
              />
            </mesh>
            <mesh position={[0, -0.045, 0.015]}>
              <circleGeometry args={[0.018, 12]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* Left & Right Fire Exit Stair Doors & Signage (X = ±3.8, Z = -2.4) */}
        {[-3.8, 3.8].map((sx, idx) => (
          <group key={`stair-${idx}`} position={[sx, 0, 0]}>
            {/* Fire-Rated Exit Door Mounted Flush on South Side of Z=-2.5 Core Divider */}
            <group position={[0, 0, -2.38]}>
              <mesh position={[0, 1.08, 0]} castShadow>
                <boxGeometry args={[1.04, 2.16, 0.045]} />
                <meshStandardMaterial color="#475569" roughness={0.48} metalness={0.35} />
              </mesh>
              {/* Wire-Glass Vision Slit */}
              <mesh position={[0.22, 1.48, 0.025]}>
                <boxGeometry args={[0.2, 0.56, 0.012]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.45} />
              </mesh>
              {/* Stainless Panic Push Bar */}
              <mesh position={[0, 0.98, 0.045]}>
                <boxGeometry args={[0.78, 0.06, 0.04]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.22} />
              </mesh>
              {/* Illuminated Green Fire Exit Signage Above Door */}
              <mesh position={[0, 2.38, 0.02]}>
                <boxGeometry args={[0.52, 0.2, 0.045]} />
                <meshStandardMaterial
                  color="#16a34a"
                  emissive="#22c55e"
                  emissiveIntensity={0.65}
                />
              </mesh>
              {exitSignTex && (
                <mesh position={[0, 2.38, 0.045]}>
                  <planeGeometry args={[0.48, 0.17]} />
                  <meshBasicMaterial map={exitSignTex} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}
            </group>

            {/* Interior Concrete Stair Flight & Safety Nosing inside CORE_STAIRS */}
            <group position={[0, 0, 0]}>
              {[0, 1, 2, 3, 4, 5, 6].map((step) => (
                <group
                  key={`stp-${step}`}
                  position={[0, 0.12 + step * 0.21, -1.6 + step * 0.34]}
                >
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[1.6, 0.2, 0.34]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.84} />
                  </mesh>
                  <mesh position={[0, 0.103, 0.14]}>
                    <boxGeometry args={[1.56, 0.008, 0.035]} />
                    <meshStandardMaterial color="#eab308" roughness={0.5} />
                  </mesh>
                </group>
              ))}
              {/* Steel Handrail */}
              <mesh geometry={stairRailGeom} position={[0.72, 0, 0]}>
                <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

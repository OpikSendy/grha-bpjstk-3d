"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import {
  GROUND_CEILING_H,
  GROUND_Y,
  TOWER_D,
  TOWER_W,
  ZoneId,
} from "@/data/buildingConfig";
import { BpjsLogo3D } from "@/components/shared/BpjsLogo3D";
import { getBeveledPadGeometry } from "@/lib/geometries";
import {
  createSignTexture,
  getBrochureStandTexture,
  getCalacattaMarbleTexture,
  getEntranceMatTexture,
  getFoliageCanopyTexture,
  getHexagonalFrostedGlassTexture,
  getLiftPosterTexture,
  getLightOakTexture,
  getMandiriFasciaTexture,
  getMonolithPylonPanelTexture,
  getPelayananQueueTvTexture,
  getWallClockTexture,
  getWalnutTexture,
} from "@/lib/textures";
import { GroundInstancedFurniture } from "./GroundInstancedFurniture";

export interface GroundLobbyMeshProps {
  isDaylight: boolean;
  onSelectZone?: (zone: ZoneId) => void;
}

const LIFT_X_POSITIONS = [-3.3, -1.1, 1.1, 3.3];
const BOOTH_Z_POSITIONS = [-1.2, 2.0, 5.2, 8.4];
const OCULUS_Z_POSITIONS = [0.4, 4.8, 9.2];

function LargeCircularBench({
  position,
  oakTex,
  foliageTex,
}: {
  position: [number, number, number];
  oakTex: THREE.CanvasTexture | null;
  foliageTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position}>
      {/* Recessed Timber Base Plinth */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.08, 1.02, 0.24, 28]} />
        <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.48} />
      </mesh>
      {/* Plush Circular Upholstered Bench Seat (diameter = 2.40m) */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.16, 0.22, 32]} />
        <meshStandardMaterial color="#475569" roughness={0.84} />
      </mesh>
      {/* Rounded Torus Seat Edge Cushioning */}
      <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.085, 10, 32]} />
        <meshStandardMaterial color="#526075" roughness={0.86} />
      </mesh>
      {/* Central Circular Backrest Drum */}
      <mesh position={[0, 0.66, 0]} castShadow>
        <cylinderGeometry args={[0.52, 0.56, 0.52, 24]} />
        <meshStandardMaterial color="#334155" roughness={0.84} />
      </mesh>
      {/* Oak Collar + Indoor Ornamental Foliage Accent */}
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 0.08, 20]} />
        <meshStandardMaterial map={oakTex || undefined} color="#dec094" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          map={foliageTex || undefined}
          color="#2f6b36"
          roughness={0.88}
        />
      </mesh>
    </group>
  );
}

/**
 * Phase V3-3 Authentic Ground Lobby Interior (Y = +2.40m, Double-Height 4.80m):
 * - Direct Sightline from Entrance to 4-Lift Calacatta Marble Bank + Round Wall Clock + Giant 3D BPJS Logo
 * - Right Wing: Ruang Pelayanan Cabang BPJSTK (wood-slat oculus ceiling, 4 brass/oak curved glass booths 1..4,
 *   glowing orb lamps, blue-oak waiting benches, green wall dado, digital queue TV & ticket kiosk)
 * - Left Front/Mid: Waiting Lounge with 2 Large Circular Benches + Fluted Oak/Marble Reception Desk
 * - Far Left-Back: Bank Mandiri KCP (navy/gold fascia, 3 Teller/CS counters, waiting area & 3-unit ATM alcove)
 */
export function GroundLobbyMesh({ isDaylight, onSelectZone }: GroundLobbyMeshProps) {
  const mandalaNote = undefined;
  void mandalaNote;
  const marbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const hexTex = useMemo(() => getHexagonalFrostedGlassTexture(), []);
  const clockTex = useMemo(() => getWallClockTexture(), []);
  const liftPosterTex = useMemo(() => getLiftPosterTexture(), []);
  const queueTvTex = useMemo(() => getPelayananQueueTvTexture(), []);
  const mandiriFasciaTex = useMemo(() => getMandiriFasciaTexture(), []);
  const totemBannerTex = useMemo(() => getMonolithPylonPanelTexture(), []);
  const entranceMatTex = useMemo(() => getEntranceMatTexture(), []);
  const brochureTex = useMemo(() => getBrochureStandTexture(), []);
  const foliageTex = useMemo(() => getFoliageCanopyTexture(), []);

  const floorGfTex = useMemo(
    () =>
      createSignTexture("GF", {
        width: 128,
        height: 96,
        bg: "#0f172a",
        fg: "#34d399",
        border: "#334155",
        fontSize: 52,
      }),
    [],
  );

  const boothNumTex = useMemo(
    () =>
      ["1", "2", "3", "4"].map((n) =>
        createSignTexture(n, {
          width: 128,
          height: 160,
          bg: "transparent",
          fg: "#b4834c",
          fontSize: 112,
        }),
      ),
    [],
  );

  const atmHeaderTex = useMemo(
    () =>
      createSignTexture("ATM MANDIRI", {
        width: 512,
        height: 112,
        bg: "#003d79",
        fg: "#f5b800",
        border: "#f5b800",
        fontSize: 44,
        subText: "24 JAM · TARIK & SETOR TUNAI",
      }),
    [],
  );

  const receptionSignTex = useMemo(
    () =>
      createSignTexture("RESEPSIONIS & INFORMASI", {
        width: 512,
        height: 112,
        bg: "#0f172a",
        fg: "#f8fafc",
        border: "#39b54a",
        fontSize: 30,
        subText: "GRHA BPJS KETENAGAKERJAAN · GROUND FLOOR",
      }),
    [],
  );

  const receptionTopGeo = useMemo(() => getBeveledPadGeometry(3.8, 0.06, 0.9, 0.05, 0.015), []);
  const wallWhite = isDaylight ? "#f1f5f9" : "#cbd5e1";

  return (
    <group position={[0, GROUND_Y, 0]}>
      {/* ==================== 1. MARBLE FLOOR SLAB, SUB-DECK & COFFERED CEILING ==================== */}
      {/* Structural Slab bridging DROP_OFF_Y (+1.80) to GROUND_Y (+2.40) */}
      <mesh position={[0, -0.31, 0]} receiveShadow>
        <boxGeometry args={[TOWER_W - 0.4, 0.58, TOWER_D - 0.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {/* Glossy Calacatta White Marble Ground Lobby Floor (y = +0.01) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[TOWER_W - 0.5, TOWER_D - 0.5]} />
        <meshStandardMaterial
          map={marbleTex || undefined}
          color="#ffffff"
          roughness={0.14}
          metalness={0.06}
        />
      </mesh>
      {/* Ribbed Charcoal Entrance Welcome Mat inside Sliding Doors (y = +0.022 -> 12mm above marble) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 15.1]} receiveShadow>
        <planeGeometry args={[4.6, 2.1]} />
        <meshStandardMaterial
          map={entranceMatTex || undefined}
          color="#ffffff"
          roughness={0.92}
        />
      </mesh>
      {/* Coffered Double-Height Main Ceiling Slab (y = 4.80m) */}
      <mesh position={[0, GROUND_CEILING_H, 0]}>
        <boxGeometry args={[TOWER_W - 0.5, 0.12, TOWER_D - 0.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.84} />
      </mesh>
      {/* Warm Recessed Architectural Ceiling Light Cove in Main Foyer */}
      <mesh position={[0, GROUND_CEILING_H - 0.08, 9.2]}>
        <boxGeometry args={[9.4, 0.04, 11.2]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fef9ec"
          emissiveIntensity={isDaylight ? 0.55 : 0.95}
        />
      </mesh>

      {/* ==================== 2. CENTRAL CORE: BANK 4 LIFT MARMER + JAM DINDING + LOGO 3D (image_9b2c6a.jpg) ==================== */}
      <group>
        {/* Full-Height Calacatta Marble Lift Core Enclosure (X: -5.2..+5.2, Z: -6.0..+1.5) */}
        <mesh position={[0, GROUND_CEILING_H / 2, -2.25]} castShadow receiveShadow>
          <boxGeometry args={[10.4, GROUND_CEILING_H, 7.5]} />
          <meshStandardMaterial
            map={marbleTex || undefined}
            color="#f8fafc"
            roughness={0.18}
            metalness={0.05}
          />
        </mesh>

        {/* Projecting Horizontal Calacatta Marble Lintel Ledge above Elevator Doors (Y = 2.68m) */}
        <mesh position={[0, 2.68, 1.72]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 0.22, 0.44]} />
          <meshStandardMaterial
            map={marbleTex || undefined}
            color="#ffffff"
            roughness={0.16}
            metalness={0.06}
          />
        </mesh>

        {/* Giant True 3D Official BPJS Ketenagakerjaan Logo centered on Upper Marble Wall (Y = 3.74m) */}
        <BpjsLogo3D
          position={[0, 3.74, 1.54]}
          scale={0.94}
          depth={1.05}
          backlit
          isDaylight={isDaylight}
        />

        {/* Round White Architectural Wall Clock between Lift 2 & 3 (image_9b2c6a.jpg) */}
        <group position={[0, 2.16, 1.53]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.045, 24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
          </mesh>
          {clockTex && (
            <mesh position={[0, 0, 0.025]}>
              <circleGeometry args={[0.23, 24]} />
              <meshBasicMaterial map={clockTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* 4 Brushed Stainless-Steel Elevator Doors with Corporate Blue Door Posters */}
        {LIFT_X_POSITIONS.map((lx, idx) => (
          <group key={`gflift-${idx}`} position={[lx, 0, 1.52]}>
            {/* Outer Brushed Stainless Frame */}
            <mesh position={[-0.74, 1.18, 0.02]}>
              <boxGeometry args={[0.1, 2.36, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0.74, 1.18, 0.02]}>
              <boxGeometry args={[0.1, 2.36, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 2.32, 0.02]}>
              <boxGeometry args={[1.58, 0.1, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Bi-Parting Brushed Steel Door Leaves */}
            <mesh position={[-0.35, 1.14, 0.005]}>
              <boxGeometry args={[0.68, 2.26, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0.35, 1.14, 0.005]}>
              <boxGeometry args={[0.68, 2.26, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Blue Corporate Poster Accent on Elevator Doors (matching image_9b2c6a.jpg) */}
            {liftPosterTex && (
              <mesh position={[0, 1.16, 0.024]}>
                <planeGeometry args={[1.05, 1.58]} />
                <meshStandardMaterial map={liftPosterTex} roughness={0.32} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            )}
            {/* Overhead Digital Floor Indicator ("GF") */}
            <mesh position={[0, 2.48, 0.03]}>
              <boxGeometry args={[0.3, 0.16, 0.028]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} />
            </mesh>
            {floorGfTex && (
              <mesh position={[0, 2.48, 0.046]}>
                <planeGeometry args={[0.25, 0.13]} />
                <meshBasicMaterial map={floorGfTex} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* ==================== 3. RUANG PELAYANAN CABANG BPJSTK (SISI KANAN: X +6.0..+16.5, Z -4.5..+14.5) ==================== */}
      <group>
        {/* Frameless Tall Glass Storefront Wall separating Lobby & Pelayanan (X = +6.0) */}
        {/* Thick Brushed Stainless Horizontal Transom Beam (image_9b2c6e & 9b2cab) */}
        <mesh position={[6.0, 2.46, 5.0]} castShadow>
          <boxGeometry args={[0.18, 0.34, 19.0]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.24} />
        </mesh>
        {/* Upper Clear Glass Wall above Transom Beam (Y: 2.63..4.76) */}
        <mesh position={[6.0, 3.7, 5.0]}>
          <boxGeometry args={[0.03, 2.12, 18.8]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.26}
            roughness={0.1}
            metalness={0.3}
            depthWrite={false}
          />
        </mesh>
        {/* Lower Glass Panels flanking Sliding Entrance Opening (Opening Z: +7.4..+10.4) */}
        <mesh position={[6.0, 1.16, 1.45]}>
          <boxGeometry args={[0.03, 2.3, 11.9]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.24}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[6.0, 1.16, 12.45]}>
          <boxGeometry args={[0.03, 2.3, 4.1]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.24}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>
        {/* Green-Blue-Yellow Vertical BPJS Branding Pillar at Pelayanan Entrance (image_9b2cab) */}
        <group
          position={[5.92, 0, 10.85]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone?.("GF_PELAYANAN");
          }}
        >
          <mesh position={[0, 1.16, 0]} castShadow>
            <boxGeometry args={[0.14, 2.32, 0.72]} />
            <meshStandardMaterial color="#39b54a" roughness={0.35} />
          </mesh>
          {totemBannerTex && (
            <mesh position={[-0.075, 1.16, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.68, 2.24]} />
              <meshBasicMaterial map={totemBannerTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* North & South Solid Partition Walls enclosing Pelayanan Cabang */}
        <mesh position={[11.25, GROUND_CEILING_H / 2, -4.5]} receiveShadow>
          <boxGeometry args={[10.5, GROUND_CEILING_H, 0.16]} />
          <meshStandardMaterial color={wallWhite} roughness={0.75} />
        </mesh>
        <mesh position={[11.25, GROUND_CEILING_H / 2, 14.5]} receiveShadow>
          <boxGeometry args={[10.5, GROUND_CEILING_H, 0.16]} />
          <meshStandardMaterial color={wallWhite} roughness={0.75} />
        </mesh>

        {/* East Back Wall with Vibrant BPJS Green Dado (#39b54a, Y: 0..2.25m) & Crisp White Upper Wall */}
        <mesh position={[16.46, 1.12, 5.0]} receiveShadow>
          <boxGeometry args={[0.14, 2.24, 19.0]} />
          <meshStandardMaterial color="#39b54a" roughness={0.48} />
        </mesh>
        <mesh position={[16.46, 3.52, 5.0]} receiveShadow>
          <boxGeometry args={[0.14, 2.56, 19.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.76} />
        </mesh>

        {/* Sculpted White Dropped Ceiling + 3 Recessed Round Wood-Slat Oculus Cutouts (image_9b1de1 & 9b1e05) */}
        <mesh position={[11.25, 4.42, 5.0]}>
          <boxGeometry args={[10.3, 0.12, 18.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.78} />
        </mesh>
        {OCULUS_Z_POSITIONS.map((oz, oi) => (
          <group key={`oculus-${oi}`} position={[10.4, 4.35, oz]}>
            {/* Recessed circular wood-slat disc */}
            <mesh>
              <cylinderGeometry args={[1.18, 1.18, 0.06, 28]} />
              <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.54} />
            </mesh>
            {/* Outer white cove collar */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
              <torusGeometry args={[1.2, 0.055, 8, 28]} />
              <meshStandardMaterial color="#ffffff" emissive="#fef3c7" emissiveIntensity={0.35} />
            </mesh>
          </group>
        ))}

        {/* Suspended Angled White Corporate Fascia Header with Official 3D BPJS Logo (image_9b1de1) */}
        <group position={[13.95, 3.52, 4.0]}>
          {/* Wood-slat upper soffit accent behind fascia */}
          <mesh position={[0.62, 0.72, 0]}>
            <boxGeometry args={[1.2, 0.14, 11.4]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.5} />
          </mesh>
          {/* Main suspended white angled bulkhead facing -X */}
          <mesh rotation={[0, 0, 0.18]} castShadow>
            <boxGeometry args={[0.24, 1.38, 11.2]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.42} />
          </mesh>
          {/* True 3D BPJS Ketenagakerjaan Logo mounted on angled fascia */}
          <BpjsLogo3D
            position={[-0.14, -0.04, 0]}
            rotation={[0, -Math.PI / 2, -0.18]}
            scale={0.68}
            depth={0.8}
            backlit
            isDaylight={isDaylight}
          />
        </group>

        {/* 4 Curved-Corner Glass Service Booths (Bilik 1, 2, 3, 4) framed in Brass/Light-Oak (image_9b1de1) */}
        {BOOTH_Z_POSITIONS.map((bz, bi) => (
          <group key={`booth-${bi}`} position={[14.3, 0, bz]}>
            {/* Warm Light-Oak CS Service Desk */}
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.84, 0.045, 2.05]} />
              <meshStandardMaterial map={oakTex || undefined} color="#e2c396" roughness={0.44} />
            </mesh>
            <mesh position={[-0.36, 0.37, 0]}>
              <boxGeometry args={[0.04, 0.72, 1.95]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
            </mesh>
            {/* Monitor & Desk Accessories */}
            <mesh position={[0.08, 0.96, -0.25]} rotation={[0, -Math.PI / 2, 0]}>
              <boxGeometry args={[0.52, 0.3, 0.025]} />
              <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.35} />
            </mesh>

            {/* Brass/Oak Framed Frosted-Glass Side Dividers (North & South of each booth) */}
            {[-1.48, 1.48].map((dz, di) => (
              <group key={`bdiv-${di}`} position={[-0.1, 0, dz]}>
                {/* Vertical & Horizontal Brass/Oak Frame Posts */}
                <mesh position={[-1.08, 1.05, 0]}>
                  <boxGeometry args={[0.055, 2.1, 0.055]} />
                  <meshStandardMaterial color="#c69c6d" metalness={0.42} roughness={0.38} />
                </mesh>
                <mesh position={[0, 2.08, 0]}>
                  <boxGeometry args={[2.18, 0.055, 0.055]} />
                  <meshStandardMaterial color="#c69c6d" metalness={0.42} roughness={0.38} />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <boxGeometry args={[2.18, 0.08, 0.06]} />
                  <meshStandardMaterial color="#c69c6d" metalness={0.42} roughness={0.38} />
                </mesh>
                {/* Frosted Glass Partition Leaf */}
                <mesh position={[0, 1.06, 0]}>
                  <boxGeometry args={[2.12, 2.0, 0.02]} />
                  <meshStandardMaterial
                    map={hexTex || undefined}
                    color="#eef6ff"
                    transparent
                    opacity={0.72}
                    roughness={0.18}
                    depthWrite={false}
                  />
                </mesh>
              </group>
            ))}

            {/* Curved Front Corner Glass Shield & Booth Number (1..4) */}
            <mesh position={[-1.18, 1.06, 0.72]}>
              <boxGeometry args={[0.025, 2.02, 1.42]} />
              <meshStandardMaterial
                map={hexTex || undefined}
                color="#eef6ff"
                transparent
                opacity={0.68}
                roughness={0.16}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-1.18, 2.08, 0.72]}>
              <boxGeometry args={[0.055, 0.055, 1.48]} />
              <meshStandardMaterial color="#c69c6d" metalness={0.42} roughness={0.38} />
            </mesh>
            {boothNumTex[bi] && (
              <mesh position={[-1.21, 1.66, 0.92]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[0.32, 0.42]} />
                <meshBasicMaterial map={boothNumTex[bi]} transparent polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            )}
          </group>
        ))}

        {/* 5 Glowing White Orb Lamps mounted along Booth Dividers (matching image_9b1de1 & 9b2c6e) */}
        {[-2.68, 0.52, 3.72, 6.92, 9.88].map((gz, gi) => (
          <mesh key={`borb-${gi}`} position={[13.1, 2.14, gz]}>
            <sphereGeometry args={[0.145, 14, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fef9c3"
              emissiveIntensity={isDaylight ? 1.15 : 1.75}
              roughness={0.18}
            />
          </mesh>
        ))}

        {/* Digital Queue Display TV on South Pelayanan Wall (Z = 14.35) */}
        <group position={[11.6, 2.65, 14.35]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.56, 0.9, 0.06]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {queueTvTex && (
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[1.48, 0.82]} />
              <meshStandardMaterial
                map={queueTvTex}
                emissiveMap={queueTvTex}
                emissive="#ffffff"
                emissiveIntensity={0.45}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>

        {/* Standing Queue Ticket Kiosk Machine & BPJSTK Brochure Stand near Pelayanan Sliding Door */}
        <group position={[7.2, 0, 11.4]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.46, 1.44, 0.36]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.56, 0.06, 0.46]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.18, 0.19]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.34, 0.42, 0.04]} />
            <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.55} />
          </mesh>
          {/* Thermal Ticket Dispenser Slot */}
          <mesh position={[0, 0.86, 0.19]}>
            <boxGeometry args={[0.18, 0.04, 0.03]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} />
          </mesh>
        </group>

        {/* Acrylic & Oak BPJSTK Program Brochure Rack (JHT, JKP, JKK, JKM) */}
        <group position={[8.1, 0, 12.6]} rotation={[0, -0.55, 0]}>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.48, 0.05, 0.34]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow>
            <boxGeometry args={[0.44, 1.42, 0.08]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa371" roughness={0.5} />
          </mesh>
          {brochureTex && (
            <mesh position={[0, 0.86, 0.045]}>
              <planeGeometry args={[0.4, 1.12]} />
              <meshBasicMaterial map={brochureTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
      </group>

      {/* ==================== 4. RUANG TUNGGU KIRI DEPAN (2 BANGKU BUNDAR BESAR) & MEJA RESEPSIONIS ==================== */}
      <group>
        {/* 2 Large Circular Lounge Benches (Diameter 2.40m each, Left Front Lobby) */}
        <LargeCircularBench position={[-8.8, 0, 12.8]} oakTex={oakTex} foliageTex={foliageTex} />
        <LargeCircularBench position={[-13.2, 0, 11.2]} oakTex={oakTex} foliageTex={foliageTex} />

        {/* Main Fluted Light-Oak & Calacatta Marble Reception Desk (Left Mid: X=-11.2, Z=+5.2) */}
        <group
          position={[-11.2, 0, 5.2]}
          rotation={[0, 0.22, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone?.("GF_WAITING_RECEPTION");
          }}
        >
          {/* Main Fluted Oak Carcass */}
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.65, 1.0, 0.78]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.46} />
          </mesh>
          {/* Brushed Brass Kickplate */}
          <mesh position={[0, 0.04, 0.01]}>
            <boxGeometry args={[3.6, 0.08, 0.76]} />
            <meshStandardMaterial color="#b4834c" metalness={0.62} roughness={0.32} />
          </mesh>
          {/* Beveled White Calacatta Marble Countertop */}
          <mesh geometry={receptionTopGeo} position={[0, 1.05, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={marbleTex || undefined}
              color="#ffffff"
              roughness={0.16}
              metalness={0.05}
            />
          </mesh>
          {/* 2 Guest-Log Monitors behind Reception Counter */}
          {[-0.95, 0.85].map((mx, mi) => (
            <mesh key={`recmon-${mi}`} position={[mx, 1.24, -0.08]}>
              <boxGeometry args={[0.48, 0.28, 0.025]} />
              <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.35} />
            </mesh>
          ))}
          {/* Reception Countertop Props: IP Desk Phone, Visitor Logbook & Card Reader */}
          <mesh position={[-1.4, 1.11, 0.14]} castShadow>
            <boxGeometry args={[0.2, 0.06, 0.18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.42} />
          </mesh>
          <mesh position={[0.05, 1.095, 0.2]} rotation={[0, 0.08, 0]}>
            <boxGeometry args={[0.34, 0.025, 0.24]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.62} />
          </mesh>
          <mesh position={[0.38, 1.115, 0.22]}>
            <boxGeometry args={[0.12, 0.07, 0.1]} />
            <meshStandardMaterial color="#0f172a" metalness={0.35} roughness={0.35} />
          </mesh>
          {/* 2 Receptionist Task Chairs behind Counter */}
          {[-0.95, 0.85].map((cx, ci) => (
            <group key={`recch-${ci}`} position={[cx, 0, -0.78]}>
              <mesh position={[0, 0.44, 0]}>
                <boxGeometry args={[0.46, 0.06, 0.44]} />
                <meshStandardMaterial color="#1e293b" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.72, -0.2]}>
                <boxGeometry args={[0.42, 0.5, 0.05]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.22, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.28} />
              </mesh>
            </group>
          ))}
          {/* Reception Front Sign Plaque */}
          {receptionSignTex && (
            <mesh position={[0, 0.62, 0.4]}>
              <planeGeometry args={[1.95, 0.42]} />
              <meshBasicMaterial map={receptionSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* Sleek Building Directory Standing Totem beside Reception */}
        <group position={[-7.2, 0, 6.2]}>
          <mesh position={[0, 0.92, 0]} castShadow>
            <boxGeometry args={[0.72, 1.84, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.12, 0.078]}>
            <planeGeometry args={[0.6, 1.08]} />
            <meshStandardMaterial
              color="#0c4a6e"
              emissive="#0284c7"
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      </group>

      {/* ==================== 5. BANK MANDIRI KCP & BILIK ATM (UJUNG KIRI DALAM: X -16.5..-6.4, Z -15.0..+1.2) ==================== */}
      <group>
        {/* Warm Light Porcelain Banking Floor Overlay (top y = +0.018) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11.45, 0.018, -6.9]} receiveShadow>
          <planeGeometry args={[10.0, 16.0]} />
          <meshStandardMaterial color="#eef2f6" roughness={0.26} />
        </mesh>

        {/* Signature Bank Mandiri Navy Blue (#003d79) & Gold (#f5b800) Illuminated Fascia (Front +Z & East +X) */}
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone?.("GF_MANDIRI");
          }}
        >
          {/* South Storefront Fascia facing Reception & Main Lobby (+Z) */}
          <mesh position={[-11.45, 3.05, 1.2]} castShadow>
            <boxGeometry args={[10.1, 0.92, 0.24]} />
            <meshStandardMaterial color="#003d79" roughness={0.34} />
          </mesh>
          {mandiriFasciaTex && (
            <mesh position={[-11.45, 3.05, 1.33]}>
              <planeGeometry args={[9.9, 0.86]} />
              <meshStandardMaterial
                map={mandiriFasciaTex}
                emissiveMap={mandiriFasciaTex}
                emissive="#ffffff"
                emissiveIntensity={isDaylight ? 0.14 : 0.62}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
          {/* East Side Storefront Fascia facing Core Walkway (+X) */}
          <mesh position={[-6.4, 3.05, -6.9]} castShadow>
            <boxGeometry args={[0.24, 0.92, 16.2]} />
            <meshStandardMaterial color="#003d79" roughness={0.34} />
          </mesh>
          {mandiriFasciaTex && (
            <mesh position={[-6.27, 3.05, -6.9]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[10.4, 0.86]} />
              <meshStandardMaterial
                map={mandiriFasciaTex}
                emissiveMap={mandiriFasciaTex}
                emissive="#ffffff"
                emissiveIntensity={isDaylight ? 0.14 : 0.62}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>

        {/* Bank Mandiri Frameless Glass Storefront (South Z=+1.2 with entry gap, East X=-6.4) */}
        <mesh position={[-14.2, 1.3, 1.2]}>
          <boxGeometry args={[4.5, 2.58, 0.03]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.28} roughness={0.12} depthWrite={false} />
        </mesh>
        <mesh position={[-7.9, 1.3, 1.2]}>
          <boxGeometry args={[3.0, 2.58, 0.03]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.28} roughness={0.12} depthWrite={false} />
        </mesh>
        <mesh position={[-6.4, 1.3, -6.9]}>
          <boxGeometry args={[0.03, 2.58, 16.0]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.28} roughness={0.12} depthWrite={false} />
        </mesh>

        {/* West Teller/CS Feature Backdrop Wall (Navy + Gold Horizontal Ribbon) */}
        <mesh position={[-16.44, 1.65, -7.2]} receiveShadow>
          <boxGeometry args={[0.14, 3.3, 14.8]} />
          <meshStandardMaterial color="#003d79" roughness={0.44} />
        </mesh>
        <mesh position={[-16.35, 2.15, -7.2]}>
          <boxGeometry args={[0.04, 0.24, 14.6]} />
          <meshStandardMaterial color="#f5b800" roughness={0.35} />
        </mesh>

        {/* 3 Bank Mandiri Teller / Customer Service Counters (Z = -11.4, -8.4, -5.4) */}
        {[-11.4, -8.4, -5.4].map((tz, ti) => (
          <group key={`mandiri-ctr-${ti}`} position={[-14.45, 0, tz]}>
            <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.82, 0.96, 2.25]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.36} />
            </mesh>
            {/* Gold accent strip on counter front */}
            <mesh position={[0.42, 0.84, 0]}>
              <boxGeometry args={[0.025, 0.1, 2.22]} />
              <meshStandardMaterial color="#f5b800" roughness={0.32} />
            </mesh>
            {/* Walnut countertop */}
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[0.92, 0.04, 2.3]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#6b4426" roughness={0.42} />
            </mesh>
            {/* Clear Teller Protective Glass Screen */}
            <mesh position={[0.32, 1.38, 0]}>
              <boxGeometry args={[0.02, 0.76, 1.95]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.32} depthWrite={false} />
            </mesh>
            {/* Teller Monitor */}
            <mesh position={[-0.12, 1.18, 0]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[0.48, 0.28, 0.025]} />
              <meshStandardMaterial color="#0f172a" emissive="#2563eb" emissiveIntensity={0.38} />
            </mesh>
          </group>
        ))}

        {/* Dedicated Bilik ATM Mandiri (3 Illuminated ATM Kiosks at Front-East Alcove X=-7.25, Z=-2.4..+0.6) */}
        <group position={[-7.25, 0, -0.9]}>
          {/* Overhead ATM Mandiri Signboard */}
          {atmHeaderTex && (
            <mesh position={[-0.2, 2.28, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[2.9, 0.44]} />
              <meshStandardMaterial
                map={atmHeaderTex}
                emissiveMap={atmHeaderTex}
                emissive="#ffffff"
                emissiveIntensity={0.32}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
          {[-0.95, 0, 0.95].map((az, ai) => (
            <group key={`atm-${ai}`} position={[0, 0, az]}>
              {/* Navy ATM Kiosk Hood */}
              <mesh position={[0, 1.02, 0]} castShadow>
                <boxGeometry args={[0.74, 2.04, 0.82]} />
                <meshStandardMaterial color="#003d79" roughness={0.36} />
              </mesh>
              {/* Gold Trim Accent Top */}
              <mesh position={[-0.38, 1.88, 0]}>
                <boxGeometry args={[0.04, 0.14, 0.78]} />
                <meshStandardMaterial color="#f5b800" roughness={0.32} />
              </mesh>
              {/* Glowing ATM Screen facing -X into Banking Hall */}
              <mesh position={[-0.38, 1.32, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[0.46, 0.36]} />
                <meshStandardMaterial
                  color="#38bdf8"
                  emissive="#0ea5e9"
                  emissiveIntensity={0.85}
                />
              </mesh>
              {/* Keypad Ledge */}
              <mesh position={[-0.44, 0.98, 0]}>
                <boxGeometry args={[0.2, 0.06, 0.54]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.28} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ==================== 6. GPU-INSTANCED GROUND FURNITURE, WOOD SLATS & 36 DOWNLIGHTS ==================== */}
      <GroundInstancedFurniture isDaylight={isDaylight} />
    </group>
  );
}

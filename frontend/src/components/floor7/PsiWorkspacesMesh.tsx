"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { FLOOR7_Y } from "@/data/buildingConfig";
import { DeskSeat, FLOOR7_DESKS } from "@/data/floor7Directory";
import { createNocDashboardTexture, createSignTexture, getLightOakTexture } from "@/lib/textures";
import { InstancedCeilingMep, InstancedWorkstations } from "./OfficeInstancedFurniture";

export interface PsiWorkspacesMeshProps {
  isDaylight: boolean;
  isCutaway: boolean;
  selectedSeatId: string | null;
  onSelectSeat?: (seat: DeskSeat) => void;
}

interface TJunctionCredenzaSpec {
  id: string;
  teamLabel: string;
  x: number;
  z: number;
  facingSign: 1 | -1;
}

const T_JUNCTION_CREDENZAS: TJunctionCredenzaSpec[] = [
  { id: "tc-psi2", teamLabel: "PSI 2 · CORE", x: -4.95, z: -12.6, facingSign: 1 },
  { id: "tc-psi1", teamLabel: "PSI 1 · FRONTEND", x: 3.15, z: -10.8, facingSign: 1 },
  { id: "tc-psi3", teamLabel: "PSI 3 · DATA", x: 3.15, z: -14.6, facingSign: 1 },
  { id: "tc-psi4", teamLabel: "PSI 4 · SECOPS", x: 4.75, z: -12.6, facingSign: -1 },
];

function SeatSelectionBadge({ seat }: { seat: DeskSeat }) {
  const badgeTex = useMemo(
    () =>
      createSignTexture(seat.seatCode, {
        width: 512,
        height: 160,
        bg: "#064e3b",
        fg: "#ecfdf5",
        border: "#10b981",
        fontSize: 44,
        subText: seat.occupantName,
      }),
    [seat.seatCode, seat.occupantName],
  );

  return (
    <group position={[0, 0, 0]}>
      {/* Floor perimeter emerald/teal halo (y=0.022, 10mm above carpet 0.012) */}
      <mesh position={[0, 0.022, -0.44]}>
        <boxGeometry args={[1.56, 0.012, 0.04]} />
        <meshStandardMaterial color="#10b981" emissive="#14b8a6" emissiveIntensity={1.65} />
      </mesh>
      <mesh position={[0, 0.022, 0.8]}>
        <boxGeometry args={[1.56, 0.012, 0.04]} />
        <meshStandardMaterial color="#10b981" emissive="#14b8a6" emissiveIntensity={1.65} />
      </mesh>
      <mesh position={[-0.76, 0.022, 0.18]}>
        <boxGeometry args={[0.04, 0.012, 1.28]} />
        <meshStandardMaterial color="#10b981" emissive="#14b8a6" emissiveIntensity={1.65} />
      </mesh>
      <mesh position={[0.76, 0.022, 0.18]}>
        <boxGeometry args={[0.04, 0.012, 1.28]} />
        <meshStandardMaterial color="#10b981" emissive="#14b8a6" emissiveIntensity={1.65} />
      </mesh>

      {/* Subtle desk-level selection rail */}
      <mesh position={[0, 0.76, 0.365]}>
        <boxGeometry args={[1.44, 0.014, 0.016]} />
        <meshStandardMaterial color="#14b8a6" emissive="#10b981" emissiveIntensity={1.4} />
      </mesh>

      {/* Floating seat badge above acoustic divider */}
      {badgeTex && (
        <group position={[0, 1.48, -0.35]}>
          <mesh>
            <boxGeometry args={[0.92, 0.3, 0.024]} />
            <meshStandardMaterial color="#022c22" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.88, 0.27]} />
            <meshBasicMaterial map={badgeTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
          <mesh position={[0, 0, -0.014]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.88, 0.27]} />
            <meshBasicMaterial map={badgeTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function TJunctionCredenza({
  spec,
  oakTex,
}: {
  spec: TJunctionCredenzaSpec;
  oakTex: THREE.CanvasTexture | null;
}) {
  const signTex = useMemo(
    () =>
      createSignTexture(spec.teamLabel, {
        width: 512,
        height: 128,
        bg: "#0f172a",
        fg: "#f8fafc",
        border: "#0284c7",
        fontSize: 42,
      }),
    [spec.teamLabel],
  );

  const doorOffsetsZ = [-0.46, 0, 0.46];

  return (
    <group position={[spec.x, 0, spec.z]}>
      {/* Recessed matte-charcoal plinth (resting on carpet y=0.012) */}
      <mesh position={[0, 0.042, 0]}>
        <boxGeometry args={[0.38, 0.06, 1.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      {/* Main light-oak credenza body */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.98, 1.44]} />
        <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
      </mesh>
      {/* Overhanging oak countertop */}
      <mesh position={[0, 1.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.036, 1.48]} />
        <meshStandardMaterial map={oakTex || undefined} color="#e6c695" roughness={0.42} />
      </mesh>

      {/* 3 lockable cabinet doors + black keyhole hardware facing corridor */}
      {doorOffsetsZ.map((dz, di) => (
        <group key={`tdoor-${di}`} position={[spec.facingSign * 0.215, 0.56, dz]}>
          <mesh>
            <boxGeometry args={[0.018, 0.9, 0.44]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
          </mesh>
          {/* Black keyhole lock plate */}
          <mesh position={[spec.facingSign * 0.012, 0.34, 0.14]}>
            <boxGeometry args={[0.01, 0.038, 0.022]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Sleek black pull handle */}
          <mesh position={[spec.facingSign * 0.014, 0.2, 0.14]}>
            <boxGeometry args={[0.012, 0.12, 0.014]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Team placard on top */}
      {signTex && (
        <group position={[0, 1.16, -0.35]} rotation={[0, spec.facingSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[0.44, 0.13, 0.025]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.42, 0.11]} />
            <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        </group>
      )}

      {/* Small architectural ceramic pot + greenery on top */}
      <group position={[0, 1.09, 0.45]}>
        <mesh position={[0, 0.075, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.075, 0.15, 14]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <dodecahedronGeometry args={[0.11, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Lantai 7 IT Open-Plan Workspaces (PSI 1–4):
 * - GPU-instanced 32 workstations & ceiling MEP
 * - Interactive seat selection hitboxes & highlighted emerald/teal selection halo
 * - 4 T-junction lockable light-oak credenzas
 * - North-wall continuous credenzas + twin 65" NOC monitoring TVs
 * - Vertical wood-slat feature wall + 65" sprint TV + rolling whiteboard
 * - NE corner 8-door credenza + Brother white laser printer + black mini-fridge
 */
export function PsiWorkspacesMesh({
  isDaylight,
  isCutaway,
  selectedSeatId,
  onSelectSeat,
}: PsiWorkspacesMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);

  const nocLeftTex = useMemo(
    () => createNocDashboardTexture("NOC CORE JHT & API · PSI 1–4", "#10b981"),
    [],
  );
  const nocRightTex = useMemo(
    () => createNocDashboardTexture("SOC TELEMETRY & INFRA · L7", "#38bdf8"),
    [],
  );
  const slatTvTex = useMemo(
    () => createNocDashboardTexture("PSI 2 ARCHITECTURE · SPRINT LIVE", "#0ea5e9"),
    [],
  );
  const whiteboardTex = useMemo(
    () =>
      createSignTexture("SPRINT SYNC · PSI 2", {
        width: 512,
        height: 360,
        bg: "#f8fafc",
        fg: "#0f172a",
        border: "#cbd5e1",
        fontSize: 34,
        subText: "CORE JHT -> KAFKA -> PORTAL RPT",
      }),
    [],
  );

  // North continuous credenza modular bays (x = -10.8 .. +8.8 -> 14 bays of 1.4m each)
  const northCredenzaBays = useMemo(
    () => Array.from({ length: 14 }, (_, idx) => -10.1 + idx * 1.4),
    [],
  );

  // 22 vertical oak slats along X = -12.20 covering Z: -13.25 .. -11.45
  const woodSlatOffsetsZ = useMemo(
    () => Array.from({ length: 22 }, (_, i) => -13.21 + i * 0.084),
    [],
  );

  const selectedSeat = useMemo(
    () => FLOOR7_DESKS.find((d) => d.id === selectedSeatId) ?? null,
    [selectedSeatId],
  );

  const screenEmissiveIntensity = isDaylight ? 0.38 : 0.72;

  return (
    <group position={[0, FLOOR7_Y, 0]}>
      {/* 1. GPU-Instanced 32 Workstations & Ceiling MEP */}
      <InstancedWorkstations desks={FLOOR7_DESKS} />
      <InstancedCeilingMep isCutaway={isCutaway} isDaylight={isDaylight} />

      {/* 2. Clickable Seat Selection Hitboxes + Active Halo Frame */}
      {FLOOR7_DESKS.map((seat) => (
        <group
          key={seat.id}
          position={[seat.localPos[0], seat.localPos[1], seat.localPos[2]]}
          rotation={[0, seat.rotY, 0]}
        >
          <mesh
            position={[0, 0.78, 0.12]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSeat?.(seat);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "auto";
            }}
          >
            <boxGeometry args={[1.4, 0.54, 1.04]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}
      {selectedSeat && (
        <group
          position={[
            selectedSeat.localPos[0],
            selectedSeat.localPos[1],
            selectedSeat.localPos[2],
          ]}
          rotation={[0, selectedSeat.rotY, 0]}
        >
          <SeatSelectionBadge seat={selectedSeat} />
        </group>
      )}

      {/* 3. Four T-Junction Lockable Light-Oak Credenzas (IMG_0435) */}
      {T_JUNCTION_CREDENZAS.map((spec) => (
        <TJunctionCredenza key={spec.id} spec={spec} oakTex={oakTex} />
      ))}

      {/* 4. Continuous Back-Wall Light-Oak Credenzas + Twin 65" NOC Monitoring TVs (z = -16.25) */}
      <group position={[0, 0, -16.25]}>
        {/* Continuous top counter & base plinth spanning x = -10.8 .. +8.8 */}
        <mesh position={[-1.0, 0.042, 0]}>
          <boxGeometry args={[19.52, 0.06, 0.42]} />
          <meshStandardMaterial color="#1e293b" roughness={0.68} />
        </mesh>
        <mesh position={[-1.0, 0.825, 0]} castShadow receiveShadow>
          <boxGeometry args={[19.64, 0.032, 0.48]} />
          <meshStandardMaterial map={oakTex || undefined} color="#e6c695" roughness={0.42} />
        </mesh>
        {northCredenzaBays.map((bx, bi) => (
          <group key={`ncb-${bi}`} position={[bx, 0.44, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.38, 0.74, 0.44]} />
              <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
            </mesh>
            {/* Left & right door seam + black pulls */}
            <mesh position={[-0.34, 0, 0.224]}>
              <boxGeometry args={[0.66, 0.7, 0.014]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
            </mesh>
            <mesh position={[0.34, 0, 0.224]}>
              <boxGeometry args={[0.66, 0.7, 0.014]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
            </mesh>
            <mesh position={[-0.06, 0.16, 0.236]}>
              <boxGeometry args={[0.014, 0.11, 0.012]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0.06, 0.16, 0.236]}>
              <boxGeometry args={[0.014, 0.11, 0.012]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Twin 65" NOC Monitoring TVs */}
        {[
          { x: -1.65, tex: nocLeftTex },
          { x: 0.15, tex: nocRightTex },
        ].map((tv, ti) => (
          <group key={`noctv-${ti}`} position={[tv.x, 0, -0.11]}>
            {/* Twin black steel VESA riser poles from credenza */}
            {[-0.36, 0.36].map((px, pi) => (
              <mesh key={`pole-${pi}`} position={[px, 1.25, -0.02]}>
                <boxGeometry args={[0.045, 0.84, 0.045]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.32} />
              </mesh>
            ))}
            {/* TV Bezel (1.46m x 0.84m) */}
            <mesh position={[0, 1.66, 0]} castShadow>
              <boxGeometry args={[1.46, 0.84, 0.05]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            {/* Glowing NOC Telemetry Panel */}
            {tv.tex && (
              <mesh position={[0, 1.66, 0.028]}>
                <planeGeometry args={[1.4, 0.78]} />
                <meshStandardMaterial
                  map={tv.tex}
                  emissiveMap={tv.tex}
                  emissive="#ffffff"
                  emissiveIntensity={screenEmissiveIntensity}
                  roughness={0.22}
                  polygonOffset
                  polygonOffsetFactor={-2}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* 5. Vertical Wood-Slat Feature Wall (IMG_0410) + 65" TV + Rolling Tripod Whiteboard */}
      <group position={[-12.22, 0, 0]}>
        {/* Dark acoustic felt backing panel north of Asdep 4 door (Z: -13.28 .. -11.42) */}
        <mesh position={[-0.02, 1.48, -12.35]} castShadow receiveShadow>
          <boxGeometry args={[0.04, 2.94, 1.86]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        {/* 22 vertical oak slats */}
        {woodSlatOffsetsZ.map((sz, si) => (
          <mesh key={`slat-${si}`} position={[0.018, 1.48, sz]} castShadow>
            <boxGeometry args={[0.042, 2.94, 0.036]} />
            <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.44} />
          </mesh>
        ))}
        {/* Top warm LED architectural wash strip */}
        <mesh position={[0.03, 2.94, -12.35]}>
          <boxGeometry args={[0.04, 0.024, 1.86]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fde68a"
            emissiveIntensity={isDaylight ? 0.55 : 1.15}
          />
        </mesh>
        {/* Floating light-oak media ledge */}
        <mesh position={[0.16, 0.8, -12.35]} castShadow>
          <boxGeometry args={[0.26, 0.045, 1.56]} />
          <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.44} />
        </mesh>
        {/* 65" Smart TV mounted on wood-slat wall facing +X */}
        <group position={[0.075, 1.62, -12.35]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.44, 0.82, 0.048]} />
            <meshStandardMaterial color="#0f172a" roughness={0.32} />
          </mesh>
          {slatTvTex && (
            <mesh position={[0, 0, 0.027]}>
              <planeGeometry args={[1.38, 0.76]} />
              <meshStandardMaterial
                map={slatTvTex}
                emissiveMap={slatTvTex}
                emissive="#ffffff"
                emissiveIntensity={screenEmissiveIntensity}
                roughness={0.22}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* Rolling Tripod / Mobile Glass Whiteboard near PSI 2 West corner */}
      <group position={[-11.55, 0, -14.15]} rotation={[0, 0.48, 0]}>
        {/* Lower aluminum crossbar + 4 black caster legs */}
        {[-0.52, 0.52].map((lx, li) => (
          <group key={`wbleg-${li}`} position={[lx, 0, 0]}>
            <mesh position={[0, 0.065, 0]}>
              <boxGeometry args={[0.04, 0.036, 0.52]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.9, 0]} castShadow>
              <boxGeometry args={[0.036, 1.68, 0.036]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
            </mesh>
            {[-0.22, 0.22].map((wz, wi) => (
              <mesh key={`wbc-${wi}`} position={[0, 0.03, wz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.022, 0.024, 10]} />
                <meshStandardMaterial color="#0f172a" roughness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Marker tray */}
        <mesh position={[0, 0.84, 0.04]}>
          <boxGeometry args={[1.14, 0.025, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.32} />
        </mesh>
        {/* Whiteboard Frame & Canvas */}
        <mesh position={[0, 1.32, 0]} castShadow>
          <boxGeometry args={[1.18, 0.88, 0.034]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.35} roughness={0.38} />
        </mesh>
        {whiteboardTex && (
          <mesh position={[0, 1.32, 0.019]}>
            <planeGeometry args={[1.12, 0.82]} />
            <meshBasicMaterial map={whiteboardTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* 6. Brother White Laser Printer + Black Mini-Fridge Corner on 8-Door Light-Oak Credenza (IMG_0412) */}
      <group position={[10.95, 0, -16.0]}>
        {/* Toe-kick plinth */}
        <mesh position={[0, 0.042, 0]}>
          <boxGeometry args={[2.32, 0.06, 0.46]} />
          <meshStandardMaterial color="#1e293b" roughness={0.68} />
        </mesh>
        {/* 8-Door Light-Oak Credenza Carcass */}
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.36, 0.78, 0.5]} />
          <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
        </mesh>
        {/* Overhanging Top Counter */}
        <mesh position={[0, 0.865, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.032, 0.54]} />
          <meshStandardMaterial map={oakTex || undefined} color="#e6c695" roughness={0.42} />
        </mesh>
        {/* 8 Distinct Oak Cabinet Doors (4 cols x 2 tiers) */}
        {[-0.86, -0.29, 0.29, 0.86].map((dx, ci) =>
          [0.27, 0.65].map((dy, ri) => (
            <group key={`8door-${ci}-${ri}`} position={[dx, dy, 0.254]}>
              <mesh>
                <boxGeometry args={[0.54, 0.35, 0.014]} />
                <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
              </mesh>
              <mesh position={[0.18, 0, 0.012]}>
                <boxGeometry args={[0.014, 0.09, 0.012]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
              </mesh>
            </group>
          )),
        )}

        {/* Brother White Multifunction Laser Printer */}
        <group position={[-0.5, 0.88, 0.02]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.48, 0.32, 0.44]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.36} />
          </mesh>
          {/* Charcoal ADF Scanner Lid */}
          <mesh position={[0, 0.355, -0.02]} castShadow>
            <boxGeometry args={[0.46, 0.075, 0.36]} />
            <meshStandardMaterial color="#334155" roughness={0.48} />
          </mesh>
          {/* Paper Output Tray & A4 Stack */}
          <mesh position={[0, 0.21, 0.22]}>
            <boxGeometry args={[0.26, 0.025, 0.08]} />
            <meshStandardMaterial color="#ffffff" roughness={0.65} />
          </mesh>
          {/* Front Control Screen + Green Power LED */}
          <mesh position={[0, 0.29, 0.222]}>
            <boxGeometry args={[0.16, 0.045, 0.014]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[0.13, 0.29, 0.224]}>
            <boxGeometry args={[0.016, 0.016, 0.014]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.6} />
          </mesh>
        </group>

        {/* Office Paper Ream Stack & Binder Organizer */}
        <group position={[0.48, 0.88, 0]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.3, 0.12, 0.22]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
          </mesh>
          <mesh position={[0.28, 0.14, -0.02]} castShadow>
            <boxGeometry args={[0.18, 0.28, 0.24]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.55} />
          </mesh>
        </group>

        {/* Black Mini-Fridge immediately East of 8-door credenza (x = 10.95 + 1.54 = 12.49, clear of NE pier) */}
        <group position={[1.54, 0, 0.02]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.86, 0.52]} />
            <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.28} />
          </mesh>
          {/* Glossy front door panel + silver badge */}
          <mesh position={[0, 0.44, 0.264]}>
            <boxGeometry args={[0.5, 0.82, 0.018]} />
            <meshStandardMaterial color="#1f2937" roughness={0.22} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.72, 0.276]}>
            <boxGeometry args={[0.12, 0.024, 0.008]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

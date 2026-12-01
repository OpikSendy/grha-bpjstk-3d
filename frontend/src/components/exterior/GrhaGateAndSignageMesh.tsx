"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CCTV_CAMERAS, CctvId, PODIUM_Y } from "@/data/buildingConfig";
import { createSignTexture, getLightOakTexture } from "@/lib/textures";

export interface GrhaGateAndSignageMeshProps {
  isDaylight: boolean;
  simulationActive: boolean;
}

const gateGeomCache = new Map<string, THREE.BufferGeometry>();
const gateTexCache = new Map<string, THREE.CanvasTexture>();

function getCurvedGateCanopyGeometry(): THREE.BufferGeometry {
  const key = "bpjs_curved_gate_canopy_v1";
  const hit = gateGeomCache.get(key);
  if (hit) return hit;

  const halfW = 5.75; // total width 11.5m
  const s = new THREE.Shape();
  s.moveTo(-halfW, 3.56);
  s.quadraticCurveTo(0, 4.14, halfW, 3.56);
  s.lineTo(halfW, 4.06);
  s.quadraticCurveTo(0, 4.62, -halfW, 4.06);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 2.3,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 24,
  });
  g.translate(0, 0, -1.15);
  gateGeomCache.set(key, g);
  return g;
}

function getMerahPutihTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "merah_putih_flag_v1";
  const hit = gateTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#dc2626";
    g.fillRect(0, 0, 256, 80);
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 80, 256, 80);
    // Subtle woven fabric sheen lines
    g.fillStyle = "rgba(15, 23, 42, 0.04)";
    for (let x = 0; x < 256; x += 6) {
      g.fillRect(x, 0, 2, 160);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  gateTexCache.set(key, tex);
  return tex;
}

function getBpjsPylonTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "bpjs_pylon_totem_v1";
  const hit = gateTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 1024;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 0, 320, 1024);

    // Emerald header & bottom plinth accent
    g.fillStyle = "#146c43";
    g.fillRect(0, 0, 320, 96);
    g.fillRect(0, 928, 320, 96);

    // Yellow vertical rib accent
    g.fillStyle = "#eab308";
    g.fillRect(0, 96, 22, 832);

    // BPJS circular emblem graphic
    g.lineWidth = 14;
    g.strokeStyle = "#146c43";
    g.beginPath();
    g.arc(166, 240, 62, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = "#eab308";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(166, 240, 40, -Math.PI * 0.25, Math.PI * 0.85);
    g.stroke();

    g.strokeStyle = "#0284c7";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(166, 240, 24, 0, Math.PI * 2);
    g.stroke();

    // Brand typography
    g.fillStyle = "#0f172a";
    g.textAlign = "center";
    g.font = '800 38px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("BPJS", 168, 376);
    g.font = '700 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillStyle = "#146c43";
    g.fillText("Ketenagakerjaan", 168, 418);

    g.fillStyle = "#cbd5e1";
    g.fillRect(48, 458, 224, 3);

    g.fillStyle = "#1e293b";
    g.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KANTOR PUSAT", 168, 512);
    g.fillStyle = "#9a5b32";
    g.font = '700 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Grha bpjamsostek", 168, 554);

    g.fillStyle = "#475569";
    g.font = '500 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Jl. Jend. Gatot Subroto", 168, 636);
    g.fillText("Kav. 79 · Jakarta Selatan", 168, 668);

    // Emerald footer badge
    g.fillStyle = "#ffffff";
    g.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("LINDUNGI PEKERJA", 160, 982);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  gateTexCache.set(key, tex);
  return tex;
}

const FLAG_W = 2.1;
const FLAG_H = 1.35;
const FLAG_SEG_X = 14;
const FLAG_SEG_Y = 6;

const _camVec = new THREE.Vector3();
const _targetVec = new THREE.Vector3();

/**
 * Terracotta Monument Sign Wall ("Grha bpjamsostek"), Curved Dark-Green Security Gate + Pos Satpam,
 * Animated Red-White Barrier Arms, Vertical BPJS Pylon Sign, and Animated Merah Putih Flagpole.
 */
export function GrhaGateAndSignageMesh({
  isDaylight,
  simulationActive,
}: GrhaGateAndSignageMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const canopyGeo = useMemo(() => getCurvedGateCanopyGeometry(), []);
  const flagTex = useMemo(() => getMerahPutihTexture(), []);
  const pylonTex = useMemo(() => getBpjsPylonTexture(), []);

  const monumentSignTex = useMemo(
    () =>
      createSignTexture("Grha bpjamsostek", {
        width: 1024,
        height: 192,
        bg: "#9a5b32",
        fg: "#ffffff",
        fontSize: 84,
        subText: "BPJS KETENAGAKERJAAN · KANTOR PUSAT",
      }),
    [],
  );

  const masukSignTex = useMemo(
    () =>
      createSignTexture("MASUK", {
        width: 384,
        height: 128,
        bg: "#1d4ed8",
        fg: "#ffffff",
        border: "#f8fafc",
        fontSize: 52,
        subText: "IN · KENDARAAN",
      }),
    [],
  );

  const keluarSignTex = useMemo(
    () =>
      createSignTexture("KELUAR", {
        width: 384,
        height: 128,
        bg: "#dc2626",
        fg: "#ffffff",
        border: "#f8fafc",
        fontSize: 52,
        subText: "OUT · GATOT SUBROTO",
      }),
    [],
  );

  // Subdivided flag geometry with pre-cached rest X/Y arrays for zero-alloc vertex ripple
  const { flagGeo, restX, restY } = useMemo(() => {
    const g = new THREE.PlaneGeometry(FLAG_W, FLAG_H, FLAG_SEG_X, FLAG_SEG_Y);
    // Shift left edge to X = 0 so flag attaches cleanly to pole at X = 0
    g.translate(FLAG_W / 2, 0, 0);
    const pos = g.attributes.position;
    const rx = new Float32Array(pos.count);
    const ry = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      rx[i] = pos.getX(i);
      ry[i] = pos.getY(i);
    }
    return { flagGeo: g, restX: rx, restY: ry };
  }, []);

  useEffect(() => {
    return () => {
      flagGeo.dispose();
    };
  }, [flagGeo]);

  // Physical CCTV housing at CAM_EXT_GATE offset -0.44m backward along gaze vector
  const cctvTransform = useMemo(() => {
    const camId: CctvId = "CAM_EXT_GATE";
    const spec = CCTV_CAMERAS[camId];
    _camVec.set(spec.position[0], spec.position[1], spec.position[2]);
    _targetVec.set(spec.lookAt[0], spec.lookAt[1], spec.lookAt[2]);
    const dir = _targetVec.clone().sub(_camVec).normalize();
    const mountPos = _camVec.clone().addScaledVector(dir, -0.44);
    const m = new THREE.Matrix4().lookAt(mountPos, _targetVec, new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    return {
      pos: [mountPos.x, mountPos.y, mountPos.z] as [number, number, number],
      quat: q,
    };
  }, []);

  const masukArmRef = useRef<THREE.Group>(null);
  const keluarArmRef = useRef<THREE.Group>(null);
  const simTimeRef = useRef(0);

  // Single zero-allocation useFrame driving both boom gate arms + Merah Putih flag cloth
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (simulationActive) {
      simTimeRef.current += dt;
    }

    const t = simTimeRef.current;
    // Staggered 9s cycle: MASUK opens for 0..3.6s, KELUAR opens for 4.5..8.1s
    const phase = t % 9.0;
    const masukTarget = simulationActive && phase < 3.6 ? -0.88 : 0.0;
    const keluarTarget = simulationActive && phase >= 4.5 && phase < 8.1 ? 0.88 : 0.0;

    if (masukArmRef.current) {
      masukArmRef.current.rotation.z = THREE.MathUtils.damp(
        masukArmRef.current.rotation.z,
        masukTarget,
        5.5,
        dt,
      );
    }
    if (keluarArmRef.current) {
      keluarArmRef.current.rotation.z = THREE.MathUtils.damp(
        keluarArmRef.current.rotation.z,
        keluarTarget,
        5.5,
        dt,
      );
    }

    // Flag cloth animation (zero allocations)
    const posAttr = flagGeo.attributes.position as THREE.BufferAttribute;
    if (simulationActive) {
      for (let i = 0; i < posAttr.count; i++) {
        const x = restX[i];
        const y = restY[i];
        const normX = x / FLAG_W;
        const waveZ = Math.sin(x * 3.1 - t * 5.2 + y * 1.4) * 0.22 * normX;
        const droopY = -0.09 * normX * normX;
        posAttr.setXYZ(i, x, y + droopY, waveZ);
      }
      posAttr.needsUpdate = true;
    } else {
      for (let i = 0; i < posAttr.count; i++) {
        const x = restX[i];
        const y = restY[i];
        const normX = x / FLAG_W;
        const staticFoldZ = Math.sin(x * 2.4) * 0.06 * normX;
        const droopY = -0.18 * normX * normX;
        posAttr.setXYZ(i, x, y + droopY, staticFoldZ);
      }
      posAttr.needsUpdate = true;
    }
  });

  const shrubGreen = isDaylight ? "#2f6b36" : "#1a3c1f";
  const topiaryGreen = isDaylight ? "#3b8244" : "#224e28";

  return (
    <group>
      {/* ==================== 1. TERRACOTTA MONUMENT SIGN WALL ("Grha bpjamsostek") ==================== */}
      <group position={[-10.0, 0, 55.6]}>
        {/* Dark granite base plinth */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.9, 0.24, 0.72]} />
          <meshStandardMaterial color="#3f3a36" roughness={0.74} />
        </mesh>
        {/* Warm Terracotta-Brown Masonry Body (h = 1.65m total) */}
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.5, 1.34, 0.48]} />
          <meshStandardMaterial color="#9a5b32" roughness={0.78} />
        </mesh>
        {/* Warm travertine stone coping cap */}
        <mesh position={[0, 1.61, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.8, 0.1, 0.58]} />
          <meshStandardMaterial color="#d6d3cd" roughness={0.62} />
        </mesh>
        {/* Brushed silver trim band above & below lettering */}
        <mesh position={[0, 1.4, 0.25]}>
          <boxGeometry args={[11.2, 0.035, 0.02]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.28} />
        </mesh>
        {/* Front Crisp Sign Plane (+Z facing Gatot Subroto) */}
        {monumentSignTex && (
          <mesh position={[0, 0.92, 0.255]}>
            <planeGeometry args={[11.4, 1.04]} />
            <meshBasicMaterial map={monumentSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {/* Architectural Ground Uplight Fixtures along monument front */}
        {[-4.2, 0, 4.2].map((ux, ui) => (
          <mesh key={`monu-up-${ui}`} position={[ux, 0.04, 0.56]}>
            <boxGeometry args={[0.36, 0.06, 0.2]} />
            <meshStandardMaterial
              color="#334155"
              emissive="#fef3c7"
              emissiveIntensity={isDaylight ? 0.08 : 0.85}
            />
          </mesh>
        ))}

        {/* Manicured Green Shrubs & Spherical Topiary Accents around base */}
        <mesh position={[0, 0.08, 0.68]} receiveShadow>
          <boxGeometry args={[14.8, 0.16, 0.65]} />
          <meshStandardMaterial color="#64748b" roughness={0.82} />
        </mesh>
        {[-6.4, -4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8, 6.4].map((sx, si) => (
          <mesh key={`shb-${si}`} position={[sx, 0.3, 0.68]} castShadow>
            <sphereGeometry args={[0.34 + (si % 2) * 0.05, 10, 8]} />
            <meshStandardMaterial color={si % 2 === 0 ? shrubGreen : topiaryGreen} roughness={0.88} />
          </mesh>
        ))}
        {/* Flanking manicured topiary spheres at both monument wall ends */}
        {[-7.4, 7.4].map((tx, ti) => (
          <group key={`topi-${ti}`} position={[tx, 0, 0.12]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.55, 0.6, 0.44, 12]} />
              <meshStandardMaterial color="#64748b" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.82, 0]} castShadow>
              <icosahedronGeometry args={[0.58, 1]} />
              <meshStandardMaterial color={topiaryGreen} roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Low Perimeter Campus Fence connecting Monument Wall & Gate */}
      {[
        { pos: [-22.4, 0.58, 55.6] as [number, number, number], w: 9.8 },
        { pos: [1.3, 0.58, 55.6] as [number, number, number], w: 8.6 },
        { pos: [23.6, 0.58, 55.6] as [number, number, number], w: 8.6 },
      ].map((f, fi) => (
        <group key={`pfence-${fi}`} position={f.pos}>
          <mesh position={[0, -0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[f.w, 0.48, 0.28]} />
            <meshStandardMaterial color="#9a5b32" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[f.w, 0.58, 0.06]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
          </mesh>
        </group>
      ))}

      {/* ==================== 2. CURVED DARK-GREEN SECURITY GATE & POS SATPAM ==================== */}
      <group position={[11.5, 0, 55.0]}>
        {/* Curved Thick Dark-Green BPJS Canopy (#146c43, w = 11.5m, h = 4.6m peak) */}
        <mesh geometry={canopyGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#146c43" roughness={0.34} metalness={0.22} />
        </mesh>
        {/* Warm recessed under-canopy LED soffit strips */}
        {[-2.9, 2.9].map((lx, li) => (
          <mesh key={`gstrip-${li}`} position={[lx, 3.84, 0]}>
            <boxGeometry args={[4.2, 0.04, 0.9]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#fef3c7"
              emissiveIntensity={isDaylight ? 0.15 : 0.78}
            />
          </mesh>
        ))}

        {/* Outer Steel Support Columns (X = ±5.35 relative to gate center -> X = 6.15 & 16.85) */}
        {[-5.35, 5.35].map((cx, ci) => (
          <group key={`gcol-${ci}`} position={[cx, 0, 0]}>
            <mesh position={[0, 0.16, 0]} castShadow>
              <boxGeometry args={[0.72, 0.32, 1.3]} />
              <meshStandardMaterial color="#64748b" roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.95, -0.45]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 3.65, 12]} />
              <meshStandardMaterial color="#146c43" metalness={0.35} roughness={0.35} />
            </mesh>
            <mesh position={[0, 1.95, 0.45]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 3.65, 12]} />
              <meshStandardMaterial color="#146c43" metalness={0.35} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Center Island Curb & Pos Satpam Guard Booth */}
        <mesh position={[0, 0.07, -0.4]} receiveShadow>
          <boxGeometry args={[2.0, 0.14, 5.8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.07, 2.5]} receiveShadow>
          <cylinderGeometry args={[1.0, 1.0, 0.14, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.07, -3.3]} receiveShadow>
          <cylinderGeometry args={[1.0, 1.0, 0.14, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
        </mesh>

        {/* Pos Satpam Booth (lower concrete piers + glass guard windows + dark ventilated louver fascia) */}
        <group position={[0, 0.14, -0.1]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.64, 1.04, 2.9]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
          </mesh>
          {/* Corner concrete mullions */}
          {[
            [-0.76, -1.38],
            [0.76, -1.38],
            [-0.76, 1.38],
            [0.76, 1.38],
          ].map(([px, pz], pi) => (
            <mesh key={`pmul-${pi}`} position={[px, 1.56, pz]} castShadow>
              <boxGeometry args={[0.14, 1.1, 0.14]} />
              <meshStandardMaterial color="#64748b" roughness={0.55} />
            </mesh>
          ))}
          {/* Wrap-around guard glass windows */}
          <mesh position={[0, 1.56, 0]}>
            <boxGeometry args={[1.54, 1.02, 2.78]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.44}
              roughness={0.12}
              metalness={0.35}
              depthWrite={false}
            />
          </mesh>
          {/* Interior warm security desk & monitor */}
          <mesh position={[0, 0.92, 0.2]}>
            <boxGeometry args={[0.95, 0.1, 1.75]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b484" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.24, 0.6]}>
            <boxGeometry args={[0.45, 0.28, 0.05]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive="#38bdf8"
              emissiveIntensity={isDaylight ? 0.25 : 0.75}
            />
          </mesh>
          {/* Dark Ventilated Louver Upper Fascia */}
          <mesh position={[0, 2.38, 0]} castShadow>
            <boxGeometry args={[1.76, 0.56, 3.04]} />
            <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.4} />
          </mesh>
          {/* Louver horizontal slats detail */}
          {[2.22, 2.36, 2.5].map((ly, li) => (
            <mesh key={`slat-${li}`} position={[0, ly, 0]}>
              <boxGeometry args={[1.8, 0.04, 3.08]} />
              <meshStandardMaterial color="#475569" roughness={0.5} />
            </mesh>
          ))}
          {/* Security amber beacon on roof */}
          <mesh position={[0, 2.76, 1.1]}>
            <cylinderGeometry args={[0.08, 0.1, 0.18, 10]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={isDaylight ? 0.3 : 1.0}
            />
          </mesh>
        </group>

        {/* Overhead "MASUK" (blue) & "KELUAR" (red) Canopy Fascia Signs */}
        {masukSignTex && (
          <>
            <mesh position={[-2.9, 3.92, 1.21]}>
              <planeGeometry args={[2.5, 0.68]} />
              <meshBasicMaterial map={masukSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh position={[-2.9, 3.92, -1.21]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.5, 0.68]} />
              <meshBasicMaterial map={masukSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </>
        )}
        {keluarSignTex && (
          <>
            <mesh position={[2.9, 3.92, 1.21]}>
              <planeGeometry args={[2.5, 0.68]} />
              <meshBasicMaterial map={keluarSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh position={[2.9, 3.92, -1.21]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[2.5, 0.68]} />
              <meshBasicMaterial map={keluarSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </>
        )}

        {/* Outer Roadside "MASUK" & "KELUAR" Lane Signposts */}
        <group position={[-5.45, 0, 1.45]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 2.3, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
          </mesh>
          {masukSignTex && (
            <mesh position={[0, 2.05, 0.05]}>
              <planeGeometry args={[1.35, 0.45]} />
              <meshBasicMaterial map={masukSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
        <group position={[5.45, 0, 1.45]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 2.3, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
          </mesh>
          {keluarSignTex && (
            <mesh position={[0, 2.05, 0.05]}>
              <planeGeometry args={[1.35, 0.45]} />
              <meshBasicMaterial map={keluarSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* Animated Red-White Barrier Gate Pedestals & Arms (Z = -2.0 -> world Z = 53.0) */}
        {/* MASUK Barrier (-X arm across lane) */}
        <group position={[-0.75, 0.14, -2.0]}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.36, 1.04, 0.36]} />
            <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.38, 0.08, 0.38]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <group ref={masukArmRef} position={[0, 0.88, 0]}>
            {[0, 1, 2, 3, 4, 5].map((seg) => (
              <mesh key={`ma-${seg}`} position={[-0.3 - seg * 0.6, 0, 0.2]} castShadow>
                <boxGeometry args={[0.59, 0.09, 0.05]} />
                <meshStandardMaterial
                  color={seg % 2 === 0 ? "#dc2626" : "#f8fafc"}
                  roughness={0.35}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* KELUAR Barrier (+X arm across lane) */}
        <group position={[0.75, 0.14, -2.0]}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.36, 1.04, 0.36]} />
            <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.38, 0.08, 0.38]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <group ref={keluarArmRef} position={[0, 0.88, 0]}>
            {[0, 1, 2, 3, 4, 5].map((seg) => (
              <mesh key={`ka-${seg}`} position={[0.3 + seg * 0.6, 0, 0.2]} castShadow>
                <boxGeometry args={[0.59, 0.09, 0.05]} />
                <meshStandardMaterial
                  color={seg % 2 === 0 ? "#dc2626" : "#f8fafc"}
                  roughness={0.35}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* Physical CCTV Housing for CAM_EXT_GATE (offset behind lens so POV never clips) */}
      <group position={cctvTransform.pos} quaternion={cctvTransform.quat}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.28, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} />
        </mesh>
      </group>

      {/* ==================== 3. VERTICAL BPJS PYLON SIGN (X = +18.2, Z = +55.2, h = 5.4m) ==================== */}
      <group position={[18.2, 0, 55.2]}>
        {/* Granite base plinth */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.36, 0.86]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        {/* Main totem structural core */}
        <mesh position={[0, 2.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.44, 5.04, 0.42]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.34} />
        </mesh>
        {/* Emerald green left accent side & yellow top crown bar */}
        <mesh position={[-0.75, 2.88, 0]} castShadow>
          <boxGeometry args={[0.08, 5.04, 0.46]} />
          <meshStandardMaterial color="#146c43" roughness={0.36} />
        </mesh>
        <mesh position={[0.75, 2.88, 0]} castShadow>
          <boxGeometry args={[0.08, 5.04, 0.46]} />
          <meshStandardMaterial color="#eab308" roughness={0.36} />
        </mesh>
        {pylonTex && (
          <>
            <mesh position={[0, 2.88, 0.22]}>
              <planeGeometry args={[1.38, 4.92]} />
              <meshBasicMaterial map={pylonTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh position={[0, 2.88, -0.22]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.38, 4.92]} />
              <meshBasicMaterial map={pylonTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </>
        )}
      </group>

      {/* ==================== 4. MERAH PUTIH FLAGPOLE (ON ELEVATED PODIUM) ==================== */}
      <group position={[-9.5, PODIUM_Y, 21.6]}>
        {/* Stepped circular travertine pedestal */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 1.0, 0.24, 20]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.72, 0.2, 20]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        {/* Brushed stainless tapered flagpole (h = 10.5m) */}
        <mesh position={[0, 5.55, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.11, 10.5, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Golden brass finial sphere */}
        <mesh position={[0, 10.9, 0]}>
          <sphereGeometry args={[0.12, 12, 10]} />
          <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Animated Merah Putih Flag */}
        <mesh geometry={flagGeo} position={[0.05, 9.95, 0]} castShadow>
          <meshStandardMaterial
            map={flagTex || undefined}
            side={THREE.DoubleSide}
            roughness={0.72}
          />
        </mesh>
      </group>
    </group>
  );
}

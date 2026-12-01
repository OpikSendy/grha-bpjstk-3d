"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BpjsLogo3D } from "@/components/shared/BpjsLogo3D";
import { CCTV_CAMERAS, CctvId, PODIUM_Y } from "@/data/buildingConfig";
import { getCurvedPylonSlabGeometry } from "@/lib/geometries";
import {
  createSignTexture,
  getAssemblyPointSignTexture,
  getLightOakTexture,
  getMonolithPylonPanelTexture,
  getReliefLetteringTexture,
  getTerracottaGroovedTexture,
} from "@/lib/textures";

export interface GrhaGateAndSignageMeshProps {
  isDaylight: boolean;
  simulationActive: boolean;
}

const gateTexCache = new Map<string, THREE.CanvasTexture>();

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

const FLAG_W = 2.1;
const FLAG_H = 1.35;
const FLAG_SEG_X = 14;
const FLAG_SEG_Y = 6;

const _camVec = new THREE.Vector3();
const _targetVec = new THREE.Vector3();

// 6 Classic Black Twin-Globe Drop-Off Lamps on Elevated Podium (Z=21.6 & Z=26.6)
const TWIN_GLOBE_COORDS: Array<[number, number]> = [
  [-7.2, 21.6],
  [7.2, 21.6],
  [-12.8, 26.6],
  [-4.2, 26.6],
  [4.2, 26.6],
  [12.8, 26.6],
];

const FRONT_LEAF_PICKETS = 26;
const REAR_GATE_PICKETS = 22;
const PERIMETER_PICKETS = 46; // 42 west + 4 short east connector to X = +22.2 wall

/**
 * Phase 3 Authentic Grha BPJSTK Front & Rear Gate Architecture:
 * - Grooved Terracotta Monument Sign Wall with physical 3D relief "Grha bpjamsostek" lettering
 * - Wide Black Iron Sliding Fence Gate (instanced pickets) + inner automated red-white boom barriers
 * - Minimalist Grey ACP Pedestrian Portal + iron wicket gate
 * - Curved Monolithic Grey Pylon Sign with green-blue-yellow BPJS graphic panel & curved hedge
 * - 6 Instanced Classic Black Twin-Globe Podium Drop-Off Lamps + Animated Merah Putih Flagpole
 * - Rear Gate on Jl. Komp. Polri (white-grey flat-roof Pos Satpam, sliding gate, orange water barriers)
 * - Rear Perimeter Exterior Steel Staircase + Green "Assembly Point" Sign & Bench
 */
export function GrhaGateAndSignageMesh({
  isDaylight,
  simulationActive,
}: GrhaGateAndSignageMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const terracottaTex = useMemo(() => getTerracottaGroovedTexture(), []);
  const reliefWhiteTex = useMemo(
    () => getReliefLetteringTexture("Grha bpjamsostek", "#ffffff"),
    [],
  );
  const reliefSideTex = useMemo(
    () => getReliefLetteringTexture("Grha bpjamsostek", "#d6dce4"),
    [],
  );
  const pylonSlabGeo = useMemo(() => getCurvedPylonSlabGeometry(1.9, 5.4, 0.56), []);
  const pylonPanelTex = useMemo(() => getMonolithPylonPanelTexture(), []);
  const assemblySignTex = useMemo(() => getAssemblyPointSignTexture(), []);
  const flagTex = useMemo(() => getMerahPutihTexture(), []);

  const masukSignTex = useMemo(
    () =>
      createSignTexture("MASUK", {
        width: 320,
        height: 112,
        bg: "#1d4ed8",
        fg: "#ffffff",
        border: "#f8fafc",
        fontSize: 44,
        subText: "IN · KENDARAAN",
      }),
    [],
  );

  const keluarSignTex = useMemo(
    () =>
      createSignTexture("KELUAR", {
        width: 320,
        height: 112,
        bg: "#dc2626",
        fg: "#ffffff",
        border: "#f8fafc",
        fontSize: 44,
        subText: "OUT · GATOT SUBROTO",
      }),
    [],
  );

  // Subdivided flag geometry with pre-cached rest X/Y arrays for zero-alloc vertex ripple
  const { flagGeo, restX, restY } = useMemo(() => {
    const g = new THREE.PlaneGeometry(FLAG_W, FLAG_H, FLAG_SEG_X, FLAG_SEG_Y);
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

  // Instanced refs for iron fence pickets & twin-globe lamps
  const leftGatePicketsRef = useRef<THREE.InstancedMesh>(null);
  const rightGatePicketsRef = useRef<THREE.InstancedMesh>(null);
  const perimeterPicketsRef = useRef<THREE.InstancedMesh>(null);
  const rearGatePicketsRef = useRef<THREE.InstancedMesh>(null);
  const lampPoleRef = useRef<THREE.InstancedMesh>(null);
  const lampCrossRef = useRef<THREE.InstancedMesh>(null);
  const lampGlobeRef = useRef<THREE.InstancedMesh>(null);

  // Animation refs
  const leftGateLeafRef = useRef<THREE.Group>(null);
  const rightGateLeafRef = useRef<THREE.Group>(null);
  const masukArmRef = useRef<THREE.Group>(null);
  const keluarArmRef = useRef<THREE.Group>(null);
  const simTimeRef = useRef(0);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    // 1. Left & Right Sliding Front Gate Iron Pickets (each leaf = 5.7m wide, 26 vertical bars)
    for (const ref of [leftGatePicketsRef.current, rightGatePicketsRef.current]) {
      if (!ref) continue;
      for (let i = 0; i < FRONT_LEAF_PICKETS; i++) {
        const px = -2.68 + (i / (FRONT_LEAF_PICKETS - 1)) * 5.36;
        dummy.position.set(px, 0.92, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ref.setMatrixAt(i, dummy.matrix);
      }
      ref.instanceMatrix.needsUpdate = true;
    }

    // 2. Perimeter Black Iron Fence Extensions (West: X=-27.2..-10.4 -> 42 bars; East: X=21.2..27.4 -> 12 bars)
    if (perimeterPicketsRef.current) {
      let idx = 0;
      for (let i = 0; i < 42; i++) {
        const px = -27.2 + (i / 41) * 16.8;
        dummy.position.set(px, 1.02, 55.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        perimeterPicketsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      for (let j = 0; j < 4; j++) {
        const px = 20.85 + (j / 3) * 1.15;
        dummy.position.set(px, 1.02, 55.6);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        perimeterPicketsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      perimeterPicketsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Side Gate Sliding Iron Fence Pickets (retracted open along inner west wall at X=-27.45, Z=+31.9..+36.7)
    if (rearGatePicketsRef.current) {
      for (let i = 0; i < REAR_GATE_PICKETS; i++) {
        const pz = 31.9 + (i / (REAR_GATE_PICKETS - 1)) * 4.8;
        dummy.position.set(-27.45, 1.02, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rearGatePicketsRef.current.setMatrixAt(i, dummy.matrix);
      }
      rearGatePicketsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. 6 Classic Black Twin-Globe Drop-Off Lamps on Elevated Podium
    if (lampPoleRef.current && lampCrossRef.current && lampGlobeRef.current) {
      TWIN_GLOBE_COORDS.forEach(([lx, lz], i) => {
        dummy.position.set(lx, PODIUM_Y + 1.82, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampPoleRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, PODIUM_Y + 3.58, lz);
        dummy.updateMatrix();
        lampCrossRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx - 0.36, PODIUM_Y + 3.74, lz);
        dummy.updateMatrix();
        lampGlobeRef.current!.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(lx + 0.36, PODIUM_Y + 3.74, lz);
        dummy.updateMatrix();
        lampGlobeRef.current!.setMatrixAt(i * 2 + 1, dummy.matrix);
      });
      lampPoleRef.current.instanceMatrix.needsUpdate = true;
      lampCrossRef.current.instanceMatrix.needsUpdate = true;
      lampGlobeRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  // Single zero-allocation useFrame driving sliding front gate leaves, inner boom barriers & flag cloth
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (simulationActive) {
      simTimeRef.current += dt;
    }

    const t = simTimeRef.current;
    // Active office hours: front sliding iron leaves sit open; paused: closed like weekend Street View
    const leftTargetX = simulationActive ? 8.35 : 12.95;
    const rightTargetX = simulationActive ? 20.55 : 18.85;
    if (leftGateLeafRef.current) {
      leftGateLeafRef.current.position.x = THREE.MathUtils.damp(
        leftGateLeafRef.current.position.x,
        leftTargetX,
        3.2,
        dt,
      );
    }
    if (rightGateLeafRef.current) {
      rightGateLeafRef.current.position.x = THREE.MathUtils.damp(
        rightGateLeafRef.current.position.x,
        rightTargetX,
        3.2,
        dt,
      );
    }

    // Staggered 9s cycle for inner automated boom arms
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
  const acpGrey = isDaylight ? "#cbd2d9" : "#64748b";
  const acpDarkGrey = isDaylight ? "#94a3b8" : "#475569";

  return (
    <group>
      {/* ==================== 1. GROOVED TERRACOTTA MONUMENT WALL + 3D RELIEF "Grha bpjamsostek" ==================== */}
      <group position={[2.6, 0, 55.6]}>
        {/* Dark granite base plinth */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.9, 0.24, 0.78]} />
          <meshStandardMaterial color="#3f3a36" roughness={0.74} />
        </mesh>
        {/* Grooved Horizontal Terracotta Cladding Body (w = 13.5m, h = 1.72m) */}
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.5, 1.56, 0.54]} />
          <meshStandardMaterial
            map={terracottaTex || undefined}
            color="#ffffff"
            roughness={0.76}
          />
        </mesh>
        {/* Crisp top coping cap */}
        <mesh position={[0, 1.81, 0]} castShadow>
          <boxGeometry args={[13.68, 0.08, 0.6]} />
          <meshStandardMaterial color="#c98456" roughness={0.68} />
        </mesh>

        {/* Physical 3D Relief Lettering "Grha bpjamsostek" (5 layered depth slices -> 5.5cm real projection) */}
        {reliefSideTex &&
          [0.285, 0.296, 0.307, 0.318].map((zOff, idx) => (
            <mesh key={`rel-side-${idx}`} position={[0, 1.08, zOff]}>
              <planeGeometry args={[10.8, 1.24]} />
              <meshStandardMaterial
                map={reliefSideTex}
                alphaTest={0.45}
                roughness={0.45}
                metalness={0.22}
              />
            </mesh>
          ))}
        {reliefWhiteTex && (
          <mesh position={[0, 1.08, 0.33]}>
            <planeGeometry args={[10.8, 1.24]} />
            <meshStandardMaterial
              map={reliefWhiteTex}
              alphaTest={0.45}
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={isDaylight ? 0.05 : 0.68}
              roughness={0.28}
              metalness={0.18}
            />
          </mesh>
        )}

        {/* Ground Uplight Fixtures along monument front */}
        {[-4.5, -1.5, 1.5, 4.5].map((ux, ui) => (
          <mesh key={`monu-up-${ui}`} position={[ux, 0.04, 0.56]}>
            <boxGeometry args={[0.32, 0.06, 0.18]} />
            <meshStandardMaterial
              color="#334155"
              emissive="#fef3c7"
              emissiveIntensity={isDaylight ? 0.08 : 0.95}
            />
          </mesh>
        ))}

        {/* Dense Clipped Linear Shrub Bed along Monument Base */}
        <mesh position={[0, 0.24, 0.68]} castShadow receiveShadow>
          <boxGeometry args={[13.6, 0.44, 0.56]} />
          <meshStandardMaterial color={shrubGreen} roughness={0.9} />
        </mesh>
      </group>

      {/* ==================== 2. WIDE BLACK IRON SLIDING FENCE GATE (NO GREEN CANOPY) ==================== */}
      {/* Concrete Gate Side Piers & Lower Steel Track Rail (X: +3.8 .. +15.6, Z = 55.4) */}
      {[3.75, 15.65].map((px, pi) => (
        <mesh key={`gpier-${pi}`} position={[px, 1.05, 55.4]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 2.1, 0.44]} />
          <meshStandardMaterial color={acpDarkGrey} roughness={0.65} />
        </mesh>
      ))}
      <mesh position={[9.7, 0.03, 55.4]}>
        <boxGeometry args={[12.2, 0.04, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Left Sliding Black Iron Leaf (Entry Side) */}
      <group ref={leftGateLeafRef} position={[2.15, 0, 55.4]}>
        {/* Top, Mid & Bottom Heavy Black Steel Frame Rails */}
        <mesh position={[0, 1.78, 0]} castShadow>
          <boxGeometry args={[5.75, 0.09, 0.08]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[5.75, 0.06, 0.07]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[5.75, 0.12, 0.09]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        {[-2.84, 2.84].map((ex, ei) => (
          <mesh key={`lge-${ei}`} position={[ex, 0.96, 0]}>
            <boxGeometry args={[0.09, 1.7, 0.09]} />
            <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
          </mesh>
        ))}
        <instancedMesh
          ref={leftGatePicketsRef}
          args={[undefined, undefined, FRONT_LEAF_PICKETS]}
          frustumCulled={false}
        >
          <boxGeometry args={[0.04, 1.62, 0.04]} />
          <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.36} />
        </instancedMesh>
      </group>

      {/* Right Sliding Black Iron Leaf (Exit Side) */}
      <group ref={rightGateLeafRef} position={[20.55, 0, 55.3]}>
        <mesh position={[0, 1.78, 0]} castShadow>
          <boxGeometry args={[5.75, 0.09, 0.08]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[5.75, 0.06, 0.07]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[5.75, 0.12, 0.09]} />
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
        </mesh>
        {[-2.84, 2.84].map((ex, ei) => (
          <mesh key={`rge-${ei}`} position={[ex, 0.96, 0]}>
            <boxGeometry args={[0.09, 1.7, 0.09]} />
            <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.34} />
          </mesh>
        ))}
        <instancedMesh
          ref={rightGatePicketsRef}
          args={[undefined, undefined, FRONT_LEAF_PICKETS]}
          frustumCulled={false}
        >
          <boxGeometry args={[0.04, 1.62, 0.04]} />
          <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.36} />
        </instancedMesh>
      </group>

      {/* Inner Automated Boom Barrier Island (Z = 51.2, X = 9.8) matching street-view bollards behind gate */}
      <group position={[15.9, 0, 51.2]}>
        <mesh position={[0, 0.07, 0]} receiveShadow>
          <boxGeometry args={[1.55, 0.14, 3.6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
        </mesh>

        {/* MASUK Boom Pedestal & Red-White Arm */}
        <group position={[-0.45, 0.14, 0]}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.36, 1.04, 0.36]} />
            <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.38, 0.08, 0.38]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <group ref={masukArmRef} position={[0, 0.88, 0]}>
            {[0, 1, 2, 3, 4, 5, 6].map((seg) => (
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

        {/* KELUAR Boom Pedestal & Red-White Arm */}
        <group position={[0.45, 0.14, 0]}>
          <mesh position={[0, 0.52, 0]} castShadow>
            <boxGeometry args={[0.36, 1.04, 0.36]} />
            <meshStandardMaterial color="#ea580c" roughness={0.38} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.38, 0.08, 0.38]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <group ref={keluarArmRef} position={[0, 0.88, 0]}>
            {[0, 1, 2, 3, 4, 5, 6].map((seg) => (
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

        {/* Compact Lane Signposts */}
        <group position={[-5.4, 0, 2.2]}>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.1, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
          </mesh>
          {masukSignTex && (
            <mesh position={[0, 1.9, 0.045]}>
              <planeGeometry args={[1.18, 0.42]} />
              <meshBasicMaterial map={masukSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
        <group position={[5.4, 0, 2.2]}>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.1, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
          </mesh>
          {keluarSignTex && (
            <mesh position={[0, 1.9, 0.045]}>
              <planeGeometry args={[1.18, 0.42]} />
              <meshBasicMaterial map={keluarSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
      </group>

      {/* ==================== 3. MINIMALIST GREY ACP PEDESTRIAN PORTAL (X = +16.85, Z = 55.2) ==================== */}
      <group position={[23.25, 0, 55.2]}>
        {/* Left & Right Minimalist ACP Portal Legs */}
        {[-0.95, 0.95].map((lx, li) => (
          <mesh key={`ppl-${li}`} position={[lx, 1.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.32, 3.24, 0.62]} />
            <meshStandardMaterial color={acpGrey} roughness={0.44} metalness={0.24} />
          </mesh>
        ))}
        {/* Thick Horizontal ACP Lintel Beam */}
        <mesh position={[0, 3.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.24, 0.36, 0.66]} />
          <meshStandardMaterial color={acpGrey} roughness={0.42} metalness={0.26} />
        </mesh>
        {/* Subtle Recessed Under-Portal Downlight Strip */}
        <mesh position={[0, 2.87, 0]}>
          <boxGeometry args={[1.35, 0.03, 0.24]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#fef3c7"
            emissiveIntensity={isDaylight ? 0.15 : 0.85}
          />
        </mesh>
        {/* Small Side Iron Wicket Gate Frame inside Portal */}
        <mesh position={[-0.25, 0.92, 0.04]}>
          <boxGeometry args={[1.05, 1.68, 0.04]} />
          <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.38} wireframe />
        </mesh>
      </group>

      {/* ==================== 4. CURVED MONOLITHIC GREY PYLON SIGN (X = +19.5, Z = 55.2) ==================== */}
      <group position={[26.4, 0, 55.2]}>
        {/* Dark Concrete Footing */}
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[2.18, 0.32, 0.88]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
        {/* Extruded Curved-Top Monolithic Grey ACP Slab */}
        <mesh geometry={pylonSlabGeo} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={acpGrey} roughness={0.38} metalness={0.26} />
        </mesh>
        {/* Vibrant Green-Blue-Yellow BPJS Graphic Inset Panels (Front & Back) */}
        {pylonPanelTex && (
          <>
            <mesh position={[0, 3.02, 0.315]}>
              <planeGeometry args={[1.36, 3.72]} />
              <meshStandardMaterial
                map={pylonPanelTex}
                emissiveMap={pylonPanelTex}
                emissive="#ffffff"
                emissiveIntensity={isDaylight ? 0.06 : 0.62}
                roughness={0.28}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
            <mesh position={[0, 3.02, -0.315]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.36, 3.72]} />
              <meshStandardMaterial
                map={pylonPanelTex}
                emissiveMap={pylonPanelTex}
                emissive="#ffffff"
                emissiveIntensity={isDaylight ? 0.06 : 0.62}
                roughness={0.28}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          </>
        )}
        {/* True 3D Official BPJS Emblem protruding from Curved White Pylon Header (Front & Back) */}
        <BpjsLogo3D
          emblemOnly
          position={[0, 4.34, 0.32]}
          scale={0.78}
          depth={0.9}
          backlit={!isDaylight}
          isDaylight={isDaylight}
        />
        <BpjsLogo3D
          emblemOnly
          position={[0, 4.34, -0.32]}
          rotation={[0, Math.PI, 0]}
          scale={0.78}
          depth={0.9}
          backlit={!isDaylight}
          isDaylight={isDaylight}
        />
        {/* Rounded Manicured Green Hedge Bed at Pylon Base (matching image_9957ae.jpg) */}
        <mesh position={[0, 0.32, 0.72]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.56, 0.76]} />
          <meshStandardMaterial color={topiaryGreen} roughness={0.88} />
        </mesh>
        {[-1.12, 1.12].map((hx, hi) => (
          <mesh key={`phcap-${hi}`} position={[hx, 0.32, 0.72]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.56, 12]} />
            <meshStandardMaterial color={topiaryGreen} roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* Front Perimeter Masonry Base + Black Iron Fence Extensions (West & East of Monument/Pylon) */}
      <mesh position={[-16.0, 0.24, 55.6]} receiveShadow>
        <boxGeometry args={[23.6, 0.48, 0.28]} />
        <meshStandardMaterial color={acpDarkGrey} roughness={0.8} />
      </mesh>
      <mesh position={[28.55, 0.24, 55.6]} receiveShadow>
        <boxGeometry args={[1.9, 0.48, 0.28]} />
        <meshStandardMaterial color={acpDarkGrey} roughness={0.8} />
      </mesh>
      <mesh position={[-16.0, 1.56, 55.6]}>
        <boxGeometry args={[23.6, 0.06, 0.06]} />
        <meshStandardMaterial color="#18181b" metalness={0.58} roughness={0.35} />
      </mesh>
      <mesh position={[28.55, 1.56, 55.6]}>
        <boxGeometry args={[1.9, 0.06, 0.06]} />
        <meshStandardMaterial color="#18181b" metalness={0.58} roughness={0.35} />
      </mesh>
      <instancedMesh
        ref={perimeterPicketsRef}
        args={[undefined, undefined, PERIMETER_PICKETS]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.036, 1.12, 0.036]} />
        <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.36} />
      </instancedMesh>

      {/* ==================== 5. PHYSICAL CCTV HOUSING FOR CAM_EXT_GATE ==================== */}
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

      {/* ==================== 6. MERAH PUTIH FLAGPOLE & 6 TWIN-GLOBE PODIUM LAMPS ==================== */}
      <group position={[-9.5, PODIUM_Y, 21.6]}>
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 1.0, 0.24, 20]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.72, 0.2, 20]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.55} />
        </mesh>
        <mesh position={[0, 5.55, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.11, 10.5, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 10.9, 0]}>
          <sphereGeometry args={[0.12, 12, 10]} />
          <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh geometry={flagGeo} position={[0.05, 9.95, 0]} castShadow>
          <meshStandardMaterial
            map={flagTex || undefined}
            side={THREE.DoubleSide}
            roughness={0.72}
          />
        </mesh>
      </group>

      {/* 6 Instanced Classic Black Twin-Globe Drop-Off Garden Lamps (3 Draw Calls) */}
      <instancedMesh
        ref={lampPoleRef}
        args={[undefined, undefined, TWIN_GLOBE_COORDS.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.045, 0.075, 3.64, 10]} />
        <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
      </instancedMesh>
      <instancedMesh
        ref={lampCrossRef}
        args={[undefined, undefined, TWIN_GLOBE_COORDS.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.78, 0.055, 0.055]} />
        <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
      </instancedMesh>
      <instancedMesh
        ref={lampGlobeRef}
        args={[undefined, undefined, TWIN_GLOBE_COORDS.length * 2]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.165, 12, 10]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#fef08a"
          emissiveIntensity={isDaylight ? 0.2 : 1.65}
          roughness={0.22}
        />
      </instancedMesh>

      {/* ==================== 7. SIDE SECURITY GATE & POS SATPAM ON JL. KOMP. POLRI (Z = +40.0, X = -27.8) ==================== */}
      <group>
        {/* Gate Flanking White-Grey Concrete Pillars (opening Z: +37.0 .. +43.0) */}
        {[36.95, 43.05].map((gz, gi) => (
          <mesh key={`rgp-${gi}`} position={[-27.8, 1.18, gz]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 2.36, 0.56]} />
            <meshStandardMaterial color={isDaylight ? "#e2e6ea" : "#64748b"} roughness={0.75} />
          </mesh>
        ))}

        {/* Open Retracted Black Iron Sliding Gate along Inner West Wall (Z: +31.8 .. +36.9) */}
        <mesh position={[-27.45, 1.88, 34.3]}>
          <boxGeometry args={[0.07, 0.08, 5.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[-27.45, 0.16, 34.3]}>
          <boxGeometry args={[0.07, 0.08, 5.1]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
        </mesh>
        <instancedMesh
          ref={rearGatePicketsRef}
          args={[undefined, undefined, REAR_GATE_PICKETS]}
          frustumCulled={false}
        >
          <boxGeometry args={[0.036, 1.72, 0.036]} />
          <meshStandardMaterial color="#1f2937" metalness={0.58} roughness={0.36} />
        </instancedMesh>

        {/* White-Grey Flat-Roof Side Pos Satpam Guard Booth (right/south of opening: X = -26.0, Z = +44.8) */}
        <group position={[-26.0, 0, 44.8]}>
          {/* Lower Grey Dado Band */}
          <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 1.16, 3.1]} />
            <meshStandardMaterial color={isDaylight ? "#aeb7c2" : "#475569"} roughness={0.74} />
          </mesh>
          {/* Upper Off-White Wall Body */}
          <mesh position={[0, 1.82, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 1.32, 3.1]} />
            <meshStandardMaterial color={isDaylight ? "#e5e9ee" : "#64748b"} roughness={0.72} />
          </mesh>
          {/* Overhanging Flat Grey Fascia Roof */}
          <mesh position={[-0.1, 2.66, -0.1]} castShadow receiveShadow>
            <boxGeometry args={[3.35, 0.36, 3.65]} />
            <meshStandardMaterial color={isDaylight ? "#94a3b8" : "#334155"} roughness={0.58} />
          </mesh>
          {/* Aluminum-Framed Guard Windows facing Jl. Komp. Polri (-X) & Gate Opening (-Z) */}
          <mesh position={[-1.42, 1.72, -0.2]}>
            <boxGeometry args={[0.06, 0.96, 1.28]} />
            <meshStandardMaterial
              color="#93c5fd"
              metalness={0.55}
              roughness={0.14}
              transparent
              opacity={0.72}
            />
          </mesh>
          <mesh position={[0.1, 1.72, -1.57]}>
            <boxGeometry args={[1.42, 0.96, 0.06]} />
            <meshStandardMaterial
              color="#93c5fd"
              metalness={0.55}
              roughness={0.14}
              transparent
              opacity={0.72}
            />
          </mesh>
          {/* Guard Bench outside Booth facing Gate Lane */}
          <mesh position={[-0.2, 0.44, -1.95]} castShadow>
            <boxGeometry args={[1.45, 0.07, 0.42]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.62} />
          </mesh>
        </group>

        {/* 2 Orange Plastic Water Barriers flanking Front Parking Aisle Entry */}
        {[
          [-24.4, 38.5],
          [-24.4, 41.3],
        ].map(([bx, bz], bi) => (
          <group key={`wbar-${bi}`} position={[bx, 0, bz]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[0.42, 0.84, 1.15]} />
              <meshStandardMaterial color="#ea580c" roughness={0.52} />
            </mesh>
            <mesh position={[-0.22, 0.56, 0]}>
              <boxGeometry args={[0.02, 0.16, 0.86]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 8. REAR PERIMETER EXTERIOR STEEL STAIRCASE & "ASSEMBLY POINT" SIGN ==================== */}
      <group position={[-16.5, 0, -34.15]}>
        {/* Green HSE "Assembly Point" Wall Sign facing Jl. Komp. Polri Rear Street (-Z) */}
        {assemblySignTex && (
          <mesh position={[-2.8, 1.48, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.88, 0.88]} />
            <meshBasicMaterial map={assemblySignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* Black Steel Exterior Access Staircase & Upper Landing Platform (image_995e94.jpg) */}
        <group position={[0, 0, -0.82]}>
          {/* Upper Steel Landing Platform */}
          <mesh position={[0.75, 1.24, 0.05]} castShadow>
            <boxGeometry args={[1.35, 0.08, 1.25]} />
            <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.42} />
          </mesh>
          {/* Connector Ramp descending smoothly into flat Rear Motorcycle Yard */}
          <mesh position={[0.75, 0.64, 1.65]} rotation={[-0.52, 0, 0]} castShadow>
            <boxGeometry args={[1.35, 0.1, 2.5]} />
            <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.45} />
          </mesh>
          {/* Platform Support Legs */}
          {[
            [0.12, -0.52],
            [1.38, -0.52],
            [0.12, 0.6],
            [1.38, 0.6],
          ].map(([lx, lz], li) => (
            <mesh key={`stleg-${li}`} position={[lx, 0.62, lz]}>
              <boxGeometry args={[0.06, 1.24, 0.06]} />
              <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.4} />
            </mesh>
          ))}
          {/* 6 Steel Stair Treads rising from X = -1.2 to X = +0.05 */}
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <mesh
              key={`exstp-${step}`}
              position={[-1.12 + step * 0.22, 0.16 + step * 0.2, 0.05]}
              castShadow
            >
              <boxGeometry args={[0.24, 0.045, 1.12]} />
              <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
          {/* Sloped Stair Handrails & Upper Guardrail */}
          {[-0.5, 0.58].map((rz, ri) => (
            <mesh
              key={`sthr-${ri}`}
              position={[-0.55, 1.15, rz]}
              rotation={[0, 0, 0.72]}
            >
              <boxGeometry args={[1.65, 0.045, 0.045]} />
              <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0.75, 2.02, -0.5]}>
            <boxGeometry args={[1.35, 0.045, 0.045]} />
            <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Wooden Roadside Bench tucked beside Staircase */}
          <group position={[0.78, 0, -0.78]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[1.25, 0.06, 0.42]} />
              <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.72} />
            </mesh>
            {[-0.52, 0.52].map((blx, bli) => (
              <mesh key={`wbl-${bli}`} position={[blx, 0.22, 0]}>
                <boxGeometry args={[0.07, 0.44, 0.36]} />
                <meshStandardMaterial color="#784f2b" roughness={0.78} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

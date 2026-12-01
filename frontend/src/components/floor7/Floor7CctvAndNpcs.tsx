"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CCTV_CAMERAS, CctvId, FLOOR7_Y } from "@/data/buildingConfig";
import { DeskSeat, FLOOR7_DESKS } from "@/data/floor7Directory";

export interface Floor7CctvAndNpcsProps {
  simulationActive: boolean;
  activeCctvId?: CctvId | null;
  onSelectCctv?: (id: CctvId) => void;
}

interface StaffVisualStyle {
  shirt: string;
  pants: string;
  skin: string;
  hair: string;
}

const SEATED_DESK_IDS = [
  "PSI2-N1",
  "PSI2-S2",
  "PSI1-N1",
  "PSI1-S1",
  "PSI3-N1",
  "PSI3-S2",
  "PSI4-N1",
  "PSI4-S2",
];

const STAFF_STYLES: StaffVisualStyle[] = [
  { shirt: "#1e3a8a", pants: "#1e293b", skin: "#e0ac84", hair: "#1c1917" }, // Navy batik
  { shirt: "#0f766e", pants: "#334155", skin: "#c68b59", hair: "#0f172a" }, // Emerald shirt
  { shirt: "#e2e8f0", pants: "#1e293b", skin: "#f1c29b", hair: "#292524" }, // Crisp oxford white
  { shirt: "#7c2d12", pants: "#1e293b", skin: "#b97d52", hair: "#171717" }, // Terracotta batik
  { shirt: "#0369a1", pants: "#334155", skin: "#e0ac84", hair: "#1e1b18" }, // Sky corporate
  { shirt: "#334155", pants: "#0f172a", skin: "#d2996c", hair: "#1c1917" }, // Charcoal blazer
  { shirt: "#047857", pants: "#1e293b", skin: "#eab68e", hair: "#27272a" }, // Sage corporate
  { shirt: "#475569", pants: "#0f172a", skin: "#c68b59", hair: "#18181b" }, // Slate polo
];

interface LoopDef {
  id: string;
  waypoints: Array<[number, number]>;
  speed: number;
  phaseOffset: number;
  style: StaffVisualStyle;
}

interface PrecomputedLoop extends LoopDef {
  segLens: number[];
  cumLens: number[];
  totalLen: number;
  segDirs: Array<[number, number, number]>; // [dx, dz, yaw]
}

const RAW_WALK_LOOPS: LoopDef[] = [
  {
    id: "walk-core",
    waypoints: [
      [-6.6, -7.2],
      [6.6, -7.2],
      [6.6, 5.45],
      [-6.6, 5.45],
    ],
    speed: 0.95,
    phaseOffset: 0,
    style: { shirt: "#0f766e", pants: "#1e293b", skin: "#d9a074", hair: "#1c1917" },
  },
  {
    id: "walk-psi-aisle",
    waypoints: [
      [-4.0, -8.0],
      [4.0, -8.0],
      [4.0, -12.7],
      [-4.0, -12.7],
    ],
    speed: 0.85,
    phaseOffset: 9.5,
    style: { shirt: "#1d4ed8", pants: "#334155", skin: "#e6b893", hair: "#18181b" },
  },
  {
    id: "walk-west-exec",
    waypoints: [
      [-10.6, -8.4],
      [-8.2, -8.4],
      [-8.2, 13.8],
      [-10.6, 13.8],
    ],
    speed: 0.9,
    phaseOffset: 17.0,
    style: { shirt: "#cbd5e1", pants: "#0f172a", skin: "#c68b59", hair: "#171717" },
  },
];

function precomputeLoops(loops: LoopDef[]): PrecomputedLoop[] {
  return loops.map((loop) => {
    const n = loop.waypoints.length;
    const segLens: number[] = [];
    const cumLens: number[] = [0];
    const segDirs: Array<[number, number, number]> = [];
    let totalLen = 0;

    for (let i = 0; i < n; i++) {
      const [ax, az] = loop.waypoints[i];
      const [bx, bz] = loop.waypoints[(i + 1) % n];
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz);
      totalLen += len;
      segLens.push(len);
      cumLens.push(totalLen);
      segDirs.push([dx / len, dz / len, Math.atan2(dx, dz)]);
    }

    return {
      ...loop,
      segLens,
      cumLens,
      totalLen,
      segDirs,
    };
  });
}

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

/**
 * Physical 3D Dome CCTV Camera Fixtures + Articulated Corporate Staff NPCs (Seated IT, Security, Corridor Walkers).
 */
export function Floor7CctvAndNpcs({
  simulationActive,
  activeCctvId,
  onSelectCctv,
}: Floor7CctvAndNpcsProps) {
  const cctvList = useMemo(
    () => Object.values(CCTV_CAMERAS).filter((c) => c.floor === "FLOOR_7_RPT"),
    [],
  );

  // Precompute aim yaw & pitch for each CCTV lens barrel
  const cctvAims = useMemo(
    () =>
      cctvList.map((cam) => {
        const dx = cam.lookAt[0] - cam.position[0];
        const dy = cam.lookAt[1] - cam.position[1];
        const dz = cam.lookAt[2] - cam.position[2];
        const horiz = Math.hypot(dx, dz);
        return {
          yaw: Math.atan2(dx, dz),
          pitch: Math.atan2(-dy, horiz),
        };
      }),
    [cctvList],
  );

  // 8 WFO Seated Engineers mapped directly from FLOOR7_DESKS
  const seatedEngineers = useMemo<Array<{ seat: DeskSeat; style: StaffVisualStyle }>>(() => {
    const out: Array<{ seat: DeskSeat; style: StaffVisualStyle }> = [];
    SEATED_DESK_IDS.forEach((id, idx) => {
      const found = FLOOR7_DESKS.find((d) => d.id === id);
      if (found) {
        out.push({ seat: found, style: STAFF_STYLES[idx % STAFF_STYLES.length] });
      }
    });
    return out;
  }, []);

  const walkLoops = useMemo(() => precomputeLoops(RAW_WALK_LOOPS), []);

  // Refs for zero-allocation useFrame animation
  const simTimeRef = useRef(0);
  const cctvLedMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const seatedArmLRefs = useRef<Array<THREE.Group | null>>([]);
  const seatedArmRRefs = useRef<Array<THREE.Group | null>>([]);
  const seatedHeadRefs = useRef<Array<THREE.Group | null>>([]);
  const securityHeadRef = useRef<THREE.Group | null>(null);

  const walkerGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerLegLRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerLegRRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerArmLRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerArmRRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerYawRefs = useRef<number[]>(walkLoops.map((l) => l.segDirs[0][2]));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (simulationActive) {
      simTimeRef.current += dt;
    }
    const t = simTimeRef.current;

    // 1. Blinking red status LEDs on all 4 CCTV dome cameras (scalar-only mutation)
    for (let i = 0; i < cctvList.length; i++) {
      const mat = cctvLedMatsRef.current[i];
      if (!mat) continue;
      if (!simulationActive) {
        mat.emissiveIntensity = 0.35;
      } else {
        const pulse = Math.sin(t * 4.2 + i * 1.1);
        mat.emissiveIntensity = pulse > 0.15 ? 2.1 : 0.25;
      }
    }

    // 2. Seated IT engineers soft typing + subtle head glance
    for (let i = 0; i < seatedEngineers.length; i++) {
      const armL = seatedArmLRefs.current[i];
      const armR = seatedArmRRefs.current[i];
      const head = seatedHeadRefs.current[i];
      if (simulationActive) {
        if (armL) armL.rotation.x = 0.88 + Math.sin(t * 7.5 + i * 1.4) * 0.1;
        if (armR) armR.rotation.x = 0.88 + Math.cos(t * 8.1 + i * 1.7) * 0.1;
        if (head) head.rotation.y = Math.sin(t * 0.8 + i * 2.1) * 0.14;
      }
    }

    // 3. Security officer subtle lobby scan
    if (securityHeadRef.current && simulationActive) {
      securityHeadRef.current.rotation.y = Math.sin(t * 0.65) * 0.26;
    }

    // 4. Walking IT staff along rectangular corridor loops (zero Vector3 allocation)
    for (let i = 0; i < walkLoops.length; i++) {
      const loop = walkLoops[i];
      const grp = walkerGroupRefs.current[i];
      if (!grp) continue;

      const rawDist = (t * loop.speed + loop.phaseOffset) % loop.totalLen;
      const dist = rawDist < 0 ? rawDist + loop.totalLen : rawDist;

      let segIdx = 0;
      for (let s = 0; s < loop.segLens.length; s++) {
        if (dist <= loop.cumLens[s + 1]) {
          segIdx = s;
          break;
        }
      }

      const localDist = dist - loop.cumLens[segIdx];
      const [ax, az] = loop.waypoints[segIdx];
      const [dx, dz, targetYaw] = loop.segDirs[segIdx];
      const px = ax + dx * localDist;
      const pz = az + dz * localDist;

      grp.position.set(px, 0, pz);
      const nextYaw = shortestAngleLerp(
        walkerYawRefs.current[i],
        targetYaw,
        Math.min(1, dt * 8.5),
      );
      walkerYawRefs.current[i] = nextYaw;
      grp.rotation.y = nextYaw;

      const stride = simulationActive ? Math.sin(t * 6.4 + i * 1.9) * 0.45 : 0;
      const legL = walkerLegLRefs.current[i];
      const legR = walkerLegRRefs.current[i];
      const armL = walkerArmLRefs.current[i];
      const armR = walkerArmRRefs.current[i];
      if (legL) legL.rotation.x = stride;
      if (legR) legR.rotation.x = -stride;
      if (armL) armL.rotation.x = -stride * 0.72;
      if (armR) armR.rotation.x = stride * 0.72;
    }
  });

  return (
    <group>
      {/* ==================== 1. 4 PHYSICAL 3D DOME CCTV FIXTURES (WORLD COORDS) ==================== */}
      {cctvList.map((cam, idx) => {
        const isActive = activeCctvId === cam.id;
        const aim = cctvAims[idx];
        return (
          <group
            key={cam.id}
            position={cam.position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectCctv?.(cam.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (typeof document !== "undefined") document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              if (typeof document !== "undefined") document.body.style.cursor = "auto";
            }}
          >
            {/* Ceiling Mount Plate & Drop Collar */}
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.03, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.12, 14]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} />
            </mesh>
            {/* White Dome Shroud Housing */}
            <mesh position={[0, 0.0, 0]}>
              <cylinderGeometry args={[0.12, 0.125, 0.06, 20]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.28} />
            </mesh>
            {/* Active Selection Ring */}
            <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.118, 0.012, 8, 24]} />
              <meshStandardMaterial
                color={isActive ? "#10b981" : "#334155"}
                emissive={isActive ? "#10b981" : "#000000"}
                emissiveIntensity={isActive ? 1.15 : 0}
              />
            </mesh>
            {/* Smoked Acrylic Hemisphere Dome */}
            <mesh position={[0, -0.03, 0]}>
              <sphereGeometry args={[0.105, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
              <meshStandardMaterial
                color="#0f172a"
                roughness={0.12}
                metalness={0.35}
                transparent
                opacity={0.78}
              />
            </mesh>
            {/* Aimed Inner Lens Barrel toward cam.lookAt */}
            <group position={[0, -0.055, 0]} rotation={[0, aim.yaw, 0]}>
              <mesh rotation={[aim.pitch + Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.032, 0.038, 0.08, 12]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.28} />
              </mesh>
            </group>
            {/* Blinking Red Status LED */}
            <mesh position={[0.09, -0.015, 0.065]}>
              <sphereGeometry args={[0.014, 10, 10]} />
              <meshStandardMaterial
                ref={(el) => {
                  cctvLedMatsRef.current[idx] = el;
                }}
                color="#ef4444"
                emissive="#dc2626"
                emissiveIntensity={1.6}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* ==================== 2. LANTAI 7 STAFF NPCs (LOCAL FLOOR7_Y COORDS) ==================== */}
      <group position={[0, FLOOR7_Y, 0]}>
        {/* 2A. 8 Seated IT Engineers at PSI Desks */}
        {seatedEngineers.map(({ seat, style }, idx) => (
          <group
            key={seat.id}
            position={[seat.localPos[0], 0, seat.localPos[2]]}
            rotation={[0, seat.rotY, 0]}
          >
            {/* Thighs & Bent Lower Legs facing -Z toward desk */}
            {[-0.085, 0.085].map((lx, lIdx) => (
              <group key={`sleg-${lIdx}`} position={[lx, 0.46, -0.04]}>
                <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.048, 0.28, 10]} />
                  <meshStandardMaterial color={style.pants} roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.2, -0.26]} castShadow>
                  <cylinderGeometry args={[0.045, 0.038, 0.36, 10]} />
                  <meshStandardMaterial color={style.pants} roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.39, -0.3]}>
                  <boxGeometry args={[0.08, 0.045, 0.14]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.65} />
                </mesh>
              </group>
            ))}

            {/* Torso */}
            <mesh position={[0, 0.72, 0.03]} rotation={[-0.08, 0, 0]} castShadow>
              <cylinderGeometry args={[0.135, 0.115, 0.46, 12]} />
              <meshStandardMaterial color={style.shirt} roughness={0.75} />
            </mesh>

            {/* Head & Hair */}
            <group
              ref={(el) => {
                seatedHeadRefs.current[idx] = el;
              }}
              position={[0, 1.04, 0.01]}
            >
              <mesh castShadow>
                <sphereGeometry args={[0.1, 14, 12]} />
                <meshStandardMaterial color={style.skin} roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.045, 0.015]}>
                <sphereGeometry args={[0.104, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={style.hair} roughness={0.85} />
              </mesh>
            </group>

            {/* Articulated Typing Arms */}
            <group
              ref={(el) => {
                seatedArmLRefs.current[idx] = el;
              }}
              position={[-0.165, 0.88, 0.01]}
              rotation={[0.88, 0, 0.1]}
            >
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.034, 0.28, 8]} />
                <meshStandardMaterial color={style.shirt} roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={style.skin} roughness={0.68} />
              </mesh>
            </group>
            <group
              ref={(el) => {
                seatedArmRRefs.current[idx] = el;
              }}
              position={[0.165, 0.88, 0.01]}
              rotation={[0.88, 0, -0.1]}
            >
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.034, 0.28, 8]} />
                <meshStandardMaterial color={style.shirt} roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={style.skin} roughness={0.68} />
              </mesh>
            </group>
          </group>
        ))}

        {/* 2B. 1 Security Officer Seated at Security Reception Desk (x=-2.2, z=+6.85, facing +Z) */}
        <group position={[-2.2, 0, 6.85]} rotation={[0, Math.PI, 0]}>
          {[-0.085, 0.085].map((lx, lIdx) => (
            <group key={`secleg-${lIdx}`} position={[lx, 0.46, -0.04]}>
              <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.056, 0.048, 0.28, 10]} />
                <meshStandardMaterial color="#0f172a" roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.2, -0.26]} castShadow>
                <cylinderGeometry args={[0.045, 0.038, 0.36, 10]} />
                <meshStandardMaterial color="#0f172a" roughness={0.78} />
              </mesh>
            </group>
          ))}
          {/* Navy Security Uniform + Silver Chest Badge */}
          <mesh position={[0, 0.74, 0.02]} castShadow>
            <cylinderGeometry args={[0.142, 0.12, 0.48, 12]} />
            <meshStandardMaterial color="#172554" roughness={0.68} />
          </mesh>
          <mesh position={[-0.06, 0.82, -0.115]}>
            <boxGeometry args={[0.045, 0.035, 0.01]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Head & Security Cap */}
          <group ref={securityHeadRef} position={[0, 1.07, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.1, 14, 12]} />
              <meshStandardMaterial color="#d2996c" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.105, 0.102, 0.05, 14]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.04, -0.095]}>
              <boxGeometry args={[0.14, 0.015, 0.07]} />
              <meshStandardMaterial color="#020617" roughness={0.4} />
            </mesh>
          </group>
          {/* Resting Arms */}
          {[-0.17, 0.17].map((ax, aIdx) => (
            <mesh key={`sa-${aIdx}`} position={[ax, 0.74, -0.08]} rotation={[0.55, 0, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.034, 0.3, 8]} />
              <meshStandardMaterial color="#172554" roughness={0.68} />
            </mesh>
          ))}
        </group>

        {/* 2C. 3 Walking IT Staff on Rectangular Corridor Loops */}
        {walkLoops.map((loop, idx) => (
          <group
            key={loop.id}
            ref={(el) => {
              walkerGroupRefs.current[idx] = el;
            }}
            position={[loop.waypoints[0][0], 0, loop.waypoints[0][1]]}
            rotation={[0, loop.segDirs[0][2], 0]}
          >
            {/* Left & Right Legs (pivoting at hip y=0.82) */}
            <group
              ref={(el) => {
                walkerLegLRefs.current[idx] = el;
              }}
              position={[-0.085, 0.82, 0]}
            >
              <mesh position={[0, -0.38, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.04, 0.76, 10]} />
                <meshStandardMaterial color={loop.style.pants} roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.78, 0.04]}>
                <boxGeometry args={[0.082, 0.05, 0.15]} />
                <meshStandardMaterial color="#0f172a" roughness={0.6} />
              </mesh>
            </group>
            <group
              ref={(el) => {
                walkerLegRRefs.current[idx] = el;
              }}
              position={[0.085, 0.82, 0]}
            >
              <mesh position={[0, -0.38, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.04, 0.76, 10]} />
                <meshStandardMaterial color={loop.style.pants} roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.78, 0.04]}>
                <boxGeometry args={[0.082, 0.05, 0.15]} />
                <meshStandardMaterial color="#0f172a" roughness={0.6} />
              </mesh>
            </group>

            {/* Torso + Lanyard ID Card */}
            <mesh position={[0, 1.09, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.115, 0.52, 12]} />
              <meshStandardMaterial color={loop.style.shirt} roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.12, 0.132]}>
              <boxGeometry args={[0.05, 0.075, 0.008]} />
              <meshStandardMaterial color="#10b981" roughness={0.4} />
            </mesh>

            {/* Head & Hair */}
            <group position={[0, 1.46, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.102, 14, 12]} />
                <meshStandardMaterial color={loop.style.skin} roughness={0.68} />
              </mesh>
              <mesh position={[0, 0.045, -0.01]}>
                <sphereGeometry args={[0.106, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color={loop.style.hair} roughness={0.85} />
              </mesh>
            </group>

            {/* Left & Right Swinging Arms (pivoting at shoulder y=1.30) */}
            <group
              ref={(el) => {
                walkerArmLRefs.current[idx] = el;
              }}
              position={[-0.175, 1.3, 0]}
            >
              <mesh position={[0, -0.22, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.032, 0.44, 8]} />
                <meshStandardMaterial color={loop.style.shirt} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.46, 0]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={loop.style.skin} roughness={0.68} />
              </mesh>
            </group>
            <group
              ref={(el) => {
                walkerArmRRefs.current[idx] = el;
              }}
              position={[0.175, 1.3, 0]}
            >
              <mesh position={[0, -0.22, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.032, 0.44, 8]} />
                <meshStandardMaterial color={loop.style.shirt} roughness={0.72} />
              </mesh>
              <mesh position={[0, -0.46, 0]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={loop.style.skin} roughness={0.68} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

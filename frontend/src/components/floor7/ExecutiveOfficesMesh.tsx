"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FLOOR7_Y, ZoneId } from "@/data/buildingConfig";
import { BookableRoomId, RoomBooking } from "@/data/roomBookings";
import { getBeveledPadGeometry, getCachedTubeGeometry } from "@/lib/geometries";
import { createNocDashboardTexture, createSignTexture, getLightOakTexture } from "@/lib/textures";

export interface ExecutiveOfficesMeshProps {
  bookings: RoomBooking[];
  onSelectZone?: (zone: ZoneId) => void;
}

interface ExecSuiteSpec {
  zoneId: ZoneId;
  label: string;
  subtitle: string;
  zCenter: number;
}

const EXEC_SUITES: ExecSuiteSpec[] = [
  { zoneId: "L7_ASDEP_4", label: "ASDEP 4", subtitle: "Core Architecture & Eng.", zCenter: -10.85 },
  { zoneId: "L7_ASDEP_3", label: "ASDEP 3", subtitle: "Data Eng. & Governance", zCenter: -5.65 },
  { zoneId: "L7_ASDEP_2", label: "ASDEP 2", subtitle: "Operasional & Layanan IT", zCenter: -0.55 },
  { zoneId: "L7_ASDEP_1", label: "ASDEP 1", subtitle: "Perencanaan & Dev. TI", zCenter: 4.5 },
  { zoneId: "L7_PMK", label: "PMK", subtitle: "Pengelolaan Mutu & Kinerja", zCenter: 9.3 },
];

interface ChairPose {
  x: number;
  z: number;
  rotY: number;
}

function InstancedExecutiveChairs({
  poses,
  seatColor = "#18181b",
}: {
  poses: ChairPose[];
  seatColor?: string;
}) {
  const count = Math.max(1, poses.length);
  const seatGeo = useMemo(
    () => getBeveledPadGeometry(0.48, 0.068, 0.46, 0.06, 0.018),
    [],
  );
  const backGeo = useMemo(
    () => getBeveledPadGeometry(0.45, 0.048, 0.54, 0.08, 0.014),
    [],
  );

  const seatRef = useRef<THREE.InstancedMesh>(null);
  const backRef = useRef<THREE.InstancedMesh>(null);
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (poses.length === 0) return;

    const chairObj = new THREE.Object3D();
    const partObj = new THREE.Object3D();
    const baseMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    const setPart = (
      mesh: THREE.InstancedMesh | null,
      idx: number,
      px: number,
      py: number,
      pz: number,
      rx = 0,
      ry = 0,
      rz = 0,
    ) => {
      if (!mesh) return;
      partObj.position.set(px, py, pz);
      partObj.rotation.set(rx, ry, rz);
      partObj.scale.set(1, 1, 1);
      partObj.updateMatrix();
      finalMat.multiplyMatrices(baseMat, partObj.matrix);
      mesh.setMatrixAt(idx, finalMat);
    };

    poses.forEach((p, i) => {
      chairObj.position.set(p.x, 0, p.z);
      chairObj.rotation.set(0, p.rotY, 0);
      chairObj.scale.set(1, 1, 1);
      chairObj.updateMatrix();
      baseMat.copy(chairObj.matrix);

      // Chair faces +Z in local space (backrest at -Z)
      setPart(seatRef.current, i, 0, 0.455, 0);
      setPart(backRef.current, i, 0, 0.77, -0.22, Math.PI / 2 + 0.13, 0, 0);
      setPart(stemRef.current, i, 0, 0.25, 0);
      setPart(armRef.current, i * 2, -0.25, 0.62, 0.01);
      setPart(armRef.current, i * 2 + 1, 0.25, 0.62, 0.01);

      for (let k = 0; k < 5; k++) {
        const ang = (k * Math.PI * 2) / 5;
        setPart(
          baseRef.current,
          i * 5 + k,
          Math.sin(ang) * 0.13,
          0.055,
          Math.cos(ang) * 0.13,
          -0.12,
          ang,
          0,
        );
      }
    });

    for (const m of [
      seatRef.current,
      backRef.current,
      stemRef.current,
      baseRef.current,
      armRef.current,
    ]) {
      if (m) m.instanceMatrix.needsUpdate = true;
    }
  }, [poses]);

  if (poses.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={seatRef}
        args={[seatGeo, undefined, count]}
        dispose={null}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial color={seatColor} roughness={0.62} />
      </instancedMesh>
      <instancedMesh
        ref={backRef}
        args={[backGeo, undefined, count]}
        dispose={null}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial color={seatColor} roughness={0.58} />
      </instancedMesh>
      <instancedMesh
        ref={stemRef}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.028, 0.028, 0.36, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.22} />
      </instancedMesh>
      <instancedMesh
        ref={baseRef}
        args={[undefined, undefined, count * 5]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.032, 0.026, 0.27]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.24} />
      </instancedMesh>
      <instancedMesh
        ref={armRef}
        args={[undefined, undefined, count * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.048, 0.03, 0.26]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </instancedMesh>
    </group>
  );
}

function ExecHighBackLeatherChair({
  position,
  rotY,
}: {
  position: [number, number, number];
  rotY: number;
}) {
  const seatGeo = useMemo(
    () => getBeveledPadGeometry(0.54, 0.08, 0.5, 0.07, 0.02),
    [],
  );
  const backGeo = useMemo(
    () => getBeveledPadGeometry(0.5, 0.06, 0.68, 0.09, 0.018),
    [],
  );

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={seatGeo} dispose={null} position={[0, 0.47, 0]} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.42} />
      </mesh>
      <mesh
        geometry={backGeo}
        dispose={null}
        position={[0, 0.85, -0.22]}
        rotation={[Math.PI / 2 + 0.12, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
      {/* Headrest accent */}
      <mesh position={[0, 1.15, -0.25]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.07]} />
        <meshStandardMaterial color="#1f2937" roughness={0.44} />
      </mesh>
      {/* Chrome arms & 5-star base */}
      {[-0.28, 0.28].map((ax, ai) => (
        <mesh key={`ea-${ai}`} position={[ax, 0.65, 0]}>
          <boxGeometry args={[0.055, 0.032, 0.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.42} />
        </mesh>
      ))}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.38, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.2} />
      </mesh>
      {[0, 1, 2, 3, 4].map((k) => {
        const ang = (k * Math.PI * 2) / 5;
        return (
          <mesh
            key={`eb-${k}`}
            position={[Math.sin(ang) * 0.15, 0.055, Math.cos(ang) * 0.15]}
            rotation={[-0.12, ang, 0]}
          >
            <boxGeometry args={[0.036, 0.028, 0.31]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
          </mesh>
        );
      })}
    </group>
  );
}

function GuestVisitorChair({
  position,
  rotY,
}: {
  position: [number, number, number];
  rotY: number;
}) {
  const seatGeo = useMemo(
    () => getBeveledPadGeometry(0.46, 0.055, 0.44, 0.06, 0.015),
    [],
  );
  const backGeo = useMemo(
    () => getBeveledPadGeometry(0.44, 0.045, 0.4, 0.06, 0.012),
    [],
  );

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={seatGeo} dispose={null} position={[0, 0.45, 0]} castShadow>
        <meshStandardMaterial color="#334155" roughness={0.72} />
      </mesh>
      <mesh
        geometry={backGeo}
        dispose={null}
        position={[0, 0.72, -0.2]}
        rotation={[Math.PI / 2 + 0.1, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Sled tubular frame */}
      {[-0.21, 0.21].map((lx, li) => (
        <group key={`gl-${li}`} position={[lx, 0, 0]}>
          <mesh position={[0, 0.23, 0.18]}>
            <boxGeometry args={[0.025, 0.42, 0.025]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.23, -0.18]}>
            <boxGeometry args={[0.025, 0.42, 0.025]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.032, 0]}>
            <boxGeometry args={[0.026, 0.022, 0.42]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.24} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WarmDeskLamp({ position }: { position: [number, number, number] }) {
  const neckGeo = useMemo(
    () =>
      getCachedTubeGeometry(
        "l7_exec_desk_lamp_neck_v1",
        [
          [0, 0.02, 0],
          [0, 0.26, -0.04],
          [0.08, 0.38, 0.02],
          [0.14, 0.34, 0.04],
        ],
        0.011,
        14,
      ),
    [],
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.014, 0]}>
        <cylinderGeometry args={[0.075, 0.08, 0.024, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh geometry={neckGeo} dispose={null}>
        <meshStandardMaterial color="#b45309" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0.14, 0.31, 0.04]} rotation={[0, 0, 0.25]}>
        <cylinderGeometry args={[0.04, 0.085, 0.09, 14]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={1.15}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function DoorNameplate({
  position,
  rotY,
  label,
  subText,
  onClick,
}: {
  position: [number, number, number];
  rotY: number;
  label: string;
  subText: string;
  onClick?: () => void;
}) {
  const tex = useMemo(
    () =>
      createSignTexture(label, {
        width: 512,
        height: 160,
        bg: "#0f172a",
        fg: "#f8fafc",
        border: "#38bdf8",
        fontSize: 48,
        subText,
      }),
    [label, subText],
  );

  return (
    <group
      position={position}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <mesh>
        <boxGeometry args={[0.52, 0.18, 0.018]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.28} />
      </mesh>
      {tex && (
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.48, 0.15]} />
          <meshBasicMaterial map={tex} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
    </group>
  );
}

function LiveBookingPlaque({
  position,
  rotY,
  roomTitle,
  roomCapacityText,
  roomBookings,
  onClick,
}: {
  position: [number, number, number];
  rotY: number;
  roomTitle: string;
  roomCapacityText: string;
  roomBookings: RoomBooking[];
  onClick?: () => void;
}) {
  const nextBooking = roomBookings[0] ?? null;
  const isBooked = nextBooking !== null;

  const headline = isBooked
    ? nextBooking.title.slice(0, 34)
    : "TERSEDIA HARI INI";
  const subText = isBooked
    ? `${nextBooking.startTime}–${nextBooking.endTime} · ${nextBooking.pic} (${nextBooking.team})`
    : `${roomTitle} · ${roomCapacityText}`;

  const plaqueTex = useMemo(
    () =>
      createSignTexture(headline, {
        width: 640,
        height: 224,
        bg: isBooked ? "#0c2340" : "#064e3b",
        fg: "#f8fafc",
        border: isBooked ? "#0284c7" : "#10b981",
        fontSize: 32,
        subText,
      }),
    [headline, subText, isBooked],
  );

  const ledColor = isBooked ? "#0284c7" : "#10b981";

  return (
    <group
      position={position}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Brushed aluminum tablet frame + status LED halo */}
      <mesh>
        <boxGeometry args={[0.56, 0.24, 0.024]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.125, 0.004]}>
        <boxGeometry args={[0.54, 0.012, 0.022]} />
        <meshStandardMaterial color={ledColor} emissive={ledColor} emissiveIntensity={1.6} />
      </mesh>
      {plaqueTex && (
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[0.52, 0.2]} />
          <meshBasicMaterial map={plaqueTex} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Lantai 7 Executive Wing (Asdep 4..1, PMK, Deputi) + South Rooms (Meeting Room & Deep Room):
 * - 5 Asdep/PMK offices + larger Deputi corner suite with L-desk & guest lounge sofa
 * - Meeting Room: 12-person oak conference table, GPU-instanced chairs, 75" wall TV, live booking plaque
 * - Deep Room: 3 acoustic blue-grey focus work booths, lounge table + armchairs, warm sconces, booking plaque
 */
export function ExecutiveOfficesMesh({
  bookings,
  onSelectZone,
}: ExecutiveOfficesMeshProps) {
  const oakTex = useMemo(() => getLightOakTexture(), []);

  const meetingTvTex = useMemo(
    () => createNocDashboardTexture("PRESENTASI RPT · MEETING ROOM L7", "#0284c7"),
    [],
  );
  const deepTvTex = useMemo(
    () => createNocDashboardTexture("FOCUS TELEMETRY · DEEP ROOM L7", "#b45309"),
    [],
  );

  // Beveled conference tabletop & lounge table geometries
  const confTableGeo = useMemo(
    () => getBeveledPadGeometry(1.48, 0.045, 4.1, 0.14, 0.014),
    [],
  );
  const loungeTableGeo = useMemo(
    () => getBeveledPadGeometry(1.12, 0.04, 0.78, 0.16, 0.014),
    [],
  );

  // 12 Meeting Room conference chairs (instanced)
  const meetingChairPoses = useMemo<ChairPose[]>(() => {
    const arr: ChairPose[] = [];
    const zs = [11.0, 11.8, 12.6, 13.4, 14.2];
    for (const z of zs) {
      arr.push({ x: 0.86, z, rotY: Math.PI / 2 });
      arr.push({ x: 2.74, z, rotY: -Math.PI / 2 });
    }
    arr.push({ x: 1.8, z: 10.12, rotY: 0 });
    arr.push({ x: 1.8, z: 15.08, rotY: Math.PI });
    return arr;
  }, []);

  const meetingBookings = useMemo(
    () => bookings.filter((b) => b.roomId === ("L7_MEETING" satisfies BookableRoomId)),
    [bookings],
  );
  const deepBookings = useMemo(
    () => bookings.filter((b) => b.roomId === ("L7_DEEP_ROOM" satisfies BookableRoomId)),
    [bookings],
  );

  return (
    <group position={[0, FLOOR7_Y, 0]}>
      {/* ==================== 1. ASDEP 4, 3, 2, 1 & PMK EXECUTIVE OFFICES ==================== */}
      {EXEC_SUITES.map((suite) => (
        <group key={suite.zoneId}>
          {/* Area Rug (y=0.021 -> 9mm above carpet 0.012) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.7, 0.021, suite.zCenter]} receiveShadow>
            <planeGeometry args={[2.65, 2.95]} />
            <meshStandardMaterial color="#78716c" roughness={0.92} />
          </mesh>

          {/* Rear Light-Oak Credenza against West Perimeter */}
          <group position={[-16.18, 0, suite.zCenter]}>
            <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.48, 0.76, 2.15]} />
              <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
            </mesh>
            <mesh position={[0, 0.79, 0]}>
              <boxGeometry args={[0.51, 0.028, 2.2]} />
              <meshStandardMaterial map={oakTex || undefined} color="#e6c695" roughness={0.42} />
            </mesh>
            {/* Binder / document props */}
            <mesh position={[0.04, 0.9, -0.65]} castShadow>
              <boxGeometry args={[0.24, 0.22, 0.28]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.55} />
            </mesh>
          </group>

          {/* Executive Light-Oak Desk facing +X */}
          <group position={[-14.72, 0, suite.zCenter]}>
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.78, 0.04, 1.66]} />
              <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.44} />
            </mesh>
            <mesh position={[0.35, 0.38, 0]} castShadow>
              <boxGeometry args={[0.04, 0.7, 1.56]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
            </mesh>
            {[-0.76, 0.76].map((lz, li) => (
              <mesh key={`edl-${li}`} position={[0, 0.37, lz]}>
                <boxGeometry args={[0.72, 0.7, 0.045]} />
                <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.45} />
              </mesh>
            ))}
            {/* Slim Laptop / Workstation Screen */}
            <mesh position={[0.02, 0.77, 0.08]}>
              <boxGeometry args={[0.26, 0.015, 0.36]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh position={[0.14, 0.87, 0.08]} rotation={[0, 0, -0.2]}>
              <boxGeometry args={[0.015, 0.22, 0.35]} />
              <meshStandardMaterial color="#1e293b" emissive="#0284c7" emissiveIntensity={0.35} />
            </mesh>
          </group>

          {/* Warm Desk Lamp */}
          <WarmDeskLamp position={[-14.84, 0.76, suite.zCenter - 0.62]} />

          {/* High-Back Black Leather Executive Chair */}
          <ExecHighBackLeatherChair
            position={[-15.42, 0, suite.zCenter]}
            rotY={Math.PI / 2}
          />

          {/* 2 Guest Visitor Chairs */}
          <GuestVisitorChair
            position={[-13.92, 0, suite.zCenter - 0.44]}
            rotY={-Math.PI / 2}
          />
          <GuestVisitorChair
            position={[-13.92, 0, suite.zCenter + 0.44]}
            rotY={-Math.PI / 2}
          />

          {/* Exterior Frosted Glass Door Nameplate */}
          <DoorNameplate
            position={[-12.33, 1.6, suite.zCenter - 0.94]}
            rotY={Math.PI / 2}
            label={suite.label}
            subText={suite.subtitle}
            onClick={() => onSelectZone?.(suite.zoneId)}
          />
        </group>
      ))}

      {/* ==================== 2. DEPUTI CORNER SUITE (L7_DEPUTI, Z: 11.65..16.75) ==================== */}
      {/* Carefully placed clear of SW corner structural pier (X: -17..-13.2, Z: 13.2..17.0) */}
      <group>
        {/* Executive Area Rug */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.8, 0.021, 12.42]} receiveShadow>
          <planeGeometry args={[2.75, 1.32]} />
          <meshStandardMaterial color="#78716c" roughness={0.92} />
        </mesh>

        {/* Larger L-Shaped Light-Oak Executive Desk */}
        <group position={[-13.8, 0, 12.46]}>
          {/* Main Desk Wing */}
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.74, 0.042, 1.38]} />
            <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.44} />
          </mesh>
          <mesh position={[0.33, 0.38, 0]}>
            <boxGeometry args={[0.04, 0.7, 1.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#d6b078" roughness={0.48} />
          </mesh>
          {/* Side L-Return Wing */}
          <mesh position={[-0.68, 0.735, 0.46]} castShadow receiveShadow>
            <boxGeometry args={[1.12, 0.04, 0.46]} />
            <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
          </mesh>
          <mesh position={[-1.18, 0.37, 0.46]}>
            <boxGeometry args={[0.05, 0.7, 0.42]} />
            <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.45} />
          </mesh>
          {/* Dual/Wide Executive Display */}
          <mesh position={[0.06, 0.91, -0.08]} rotation={[0, -Math.PI / 2, 0]}>
            <boxGeometry args={[0.58, 0.32, 0.02]} />
            <meshStandardMaterial color="#0f172a" emissive="#0284c7" emissiveIntensity={0.4} />
          </mesh>
        </group>

        <WarmDeskLamp position={[-13.9, 0.76, 11.9]} />
        <ExecHighBackLeatherChair position={[-14.44, 0, 12.32]} rotY={Math.PI / 2} />
        <GuestVisitorChair position={[-13.08, 0, 12.14]} rotY={-Math.PI / 2} />
        <GuestVisitorChair position={[-13.08, 0, 12.76]} rotY={-Math.PI / 2} />

        {/* Small Guest Sofa + Oak Coffee Table in West Pocket */}
        <group position={[-16.14, 0, 12.46]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[1.28, 0.34, 0.68]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.54, -0.25]} castShadow>
            <boxGeometry args={[1.28, 0.36, 0.18]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          {[-0.56, 0.56].map((ax, ai) => (
            <mesh key={`darm-${ai}`} position={[ax, 0.42, 0]}>
              <boxGeometry args={[0.14, 0.26, 0.66]} />
              <meshStandardMaterial color="#475569" roughness={0.78} />
            </mesh>
          ))}
        </group>
        {/* Oak Coffee Table */}
        <group position={[-15.42, 0, 12.46]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.42, 0.032, 0.72]} />
            <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[0.26, 0.4, 0.5]} />
            <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.4} />
          </mesh>
        </group>

        {/* Clear East-South Credenza & Warm Floor Lamp (X: -13.0..-12.55, Z: 15.1..16.5) */}
        <group position={[-12.8, 0, 15.65]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.4, 0.8, 1.15]} />
            <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
          </mesh>
        </group>
        <group position={[-12.82, 0, 16.46]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.03, 14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 1.56, 10]} />
            <meshStandardMaterial color="#b45309" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.62, 0]}>
            <cylinderGeometry args={[0.14, 0.19, 0.22, 16]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.05} />
          </mesh>
        </group>

        {/* Exterior DEPUTI Nameplate */}
        <DoorNameplate
          position={[-12.33, 1.6, 13.28]}
          rotY={Math.PI / 2}
          label="DEPUTI"
          subText="Deputi Bidang TI · Corner Suite"
          onClick={() => onSelectZone?.("L7_DEPUTI")}
        />
      </group>

      {/* ==================== 3. MEETING ROOM (X: -0.8..+4.4, Z: +8.5..+16.8) ==================== */}
      <group>
        {/* 12-Person Light-Oak Conference Table */}
        <group position={[1.8, 0, 12.6]}>
          <mesh
            geometry={confTableGeo}
            dispose={null}
            position={[0, 0.75, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.42} />
          </mesh>
          {/* Central Recessed Cable Grommet Trough */}
          <mesh position={[0, 0.774, 0]}>
            <boxGeometry args={[0.22, 0.012, 2.8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.35} />
          </mesh>
          {/* Twin Architectural Table Pedestals */}
          {[-1.15, 1.15].map((pz, pi) => (
            <mesh key={`mped-${pi}`} position={[0, 0.37, pz]} castShadow>
              <boxGeometry args={[0.74, 0.72, 0.28]} />
              <meshStandardMaterial color="#1e293b" metalness={0.32} roughness={0.46} />
            </mesh>
          ))}
        </group>

        {/* 12 GPU-Instanced Conference Chairs */}
        <InstancedExecutiveChairs poses={meetingChairPoses} seatColor="#1f2937" />

        {/* 75" Wall Presentation TV & Oak AV Credenza at z = +16.55 */}
        <group position={[1.8, 0, 16.55]}>
          <mesh position={[0, 1.2, 0.04]} castShadow>
            <boxGeometry args={[2.18, 2.38, 0.08]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.25, -0.18]} castShadow>
            <boxGeometry args={[1.95, 0.46, 0.38]} />
            <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
          </mesh>
          {/* 75" Presentation TV facing -Z */}
          <group position={[0, 1.56, -0.03]} rotation={[0, Math.PI, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.72, 0.98, 0.05]} />
              <meshStandardMaterial color="#0f172a" roughness={0.28} />
            </mesh>
            {meetingTvTex && (
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[1.65, 0.92]} />
                <meshStandardMaterial
                  map={meetingTvTex}
                  emissiveMap={meetingTvTex}
                  emissive="#ffffff"
                  emissiveIntensity={0.52}
                  roughness={0.22}
                  polygonOffset
                  polygonOffsetFactor={-2}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* Digital Live Booking Status Plaque outside Meeting Room Door (z = +8.42) */}
        <LiveBookingPlaque
          position={[0.72, 1.52, 8.42]}
          rotY={Math.PI}
          roomTitle="MEETING ROOM"
          roomCapacityText="KAPASITAS 12 ORANG"
          roomBookings={meetingBookings}
          onClick={() => onSelectZone?.("L7_MEETING")}
        />
      </group>

      {/* ==================== 4. DEEP ROOM (X: +4.4..+9.2, Z: +8.5..+16.8) ==================== */}
      <group>
        {/* 3 Acoustic Blue-Grey Focus Work Booths along East Wall (X = +8.52) */}
        {[10.6, 12.6, 14.6].map((bz, bi) => (
          <group key={`pod-${bi}`} position={[8.52, 0, bz]}>
            {/* Outer U-Shaped Acoustic Shell (back + top + north/south wings) */}
            <mesh position={[0.48, 1.07, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.08, 2.12, 1.44]} />
              <meshStandardMaterial color="#475569" roughness={0.88} />
            </mesh>
            <mesh position={[0, 2.09, 0]} castShadow>
              <boxGeometry args={[1.04, 0.08, 1.44]} />
              <meshStandardMaterial color="#475569" roughness={0.88} />
            </mesh>
            {[-0.68, 0.68].map((wz, wi) => (
              <mesh key={`pw-${wi}`} position={[0, 1.07, wz]} castShadow receiveShadow>
                <boxGeometry args={[1.04, 2.12, 0.08]} />
                <meshStandardMaterial color="#3b4d63" roughness={0.88} />
              </mesh>
            ))}
            {/* Built-in Light-Oak Laptop Work Ledge */}
            <mesh position={[0.2, 0.74, 0]} castShadow>
              <boxGeometry args={[0.48, 0.036, 1.26]} />
              <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.44} />
            </mesh>
            {/* Compact Monitor inside Pod */}
            <mesh position={[0.36, 1.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <boxGeometry args={[0.56, 0.32, 0.022]} />
              <meshStandardMaterial color="#0f172a" emissive="#1e40af" emissiveIntensity={0.42} />
            </mesh>
            {/* Built-in Focus Bench Stool */}
            <mesh position={[-0.28, 0.45, 0]} castShadow>
              <boxGeometry args={[0.4, 0.08, 0.68]} />
              <meshStandardMaterial color="#1e293b" roughness={0.74} />
            </mesh>
            <mesh position={[-0.45, 0.22, 0]}>
              <boxGeometry args={[0.06, 0.42, 0.56]} />
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </mesh>
            {/* Warm Overhead Pod LED Strip */}
            <mesh position={[0.08, 2.04, 0]}>
              <boxGeometry args={[0.14, 0.014, 1.1]} />
              <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}

        {/* Quiet Oak Lounge Table + 2 Armchairs on Area Rug */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.75, 0.021, 13.8]} receiveShadow>
          <planeGeometry args={[2.0, 3.2]} />
          <meshStandardMaterial color="#64748b" roughness={0.92} />
        </mesh>
        <group position={[5.75, 0, 13.8]}>
          <mesh
            geometry={loungeTableGeo}
            dispose={null}
            position={[0, 0.52, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={oakTex || undefined} color="#e5c491" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.49, 14]} />
            <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <cylinderGeometry args={[0.34, 0.34, 0.025, 18]} />
            <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>

        {/* 2 Quiet Lounge Armchairs */}
        {[
          { z: 12.65, rotY: 0 },
          { z: 14.95, rotY: Math.PI },
        ].map((ac, ai) => (
          <group key={`lac-${ai}`} position={[5.75, 0, ac.z]} rotation={[0, ac.rotY, 0]}>
            <mesh position={[0, 0.38, 0]} castShadow>
              <boxGeometry args={[0.68, 0.18, 0.66]} />
              <meshStandardMaterial color="#334155" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.66, -0.25]} castShadow>
              <boxGeometry args={[0.68, 0.42, 0.16]} />
              <meshStandardMaterial color="#334155" roughness={0.78} />
            </mesh>
            {[-0.29, 0.29].map((ax, xi) => (
              <mesh key={`laa-${xi}`} position={[ax, 0.52, 0]}>
                <boxGeometry args={[0.1, 0.24, 0.62]} />
                <meshStandardMaterial color="#475569" roughness={0.76} />
              </mesh>
            ))}
            {[
              [-0.27, -0.25],
              [0.27, -0.25],
              [-0.27, 0.25],
              [0.27, 0.25],
            ].map(([lx, lz], li) => (
              <mesh key={`lal-${li}`} position={[lx, 0.15, lz]}>
                <cylinderGeometry args={[0.022, 0.016, 0.28, 10]} />
                <meshStandardMaterial color="#a87c51" roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}

        {/* 55" Wall Monitor on South Media Console */}
        <group position={[6.3, 0, 16.45]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[1.4, 0.44, 0.36]} />
            <meshStandardMaterial map={oakTex || undefined} color="#deb982" roughness={0.46} />
          </mesh>
          <mesh position={[0, 1.32, 0.08]} castShadow>
            <boxGeometry args={[1.28, 0.74, 0.045]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {deepTvTex && (
            <mesh position={[0, 1.32, 0.106]}>
              <planeGeometry args={[1.22, 0.68]} />
              <meshStandardMaterial
                map={deepTvTex}
                emissiveMap={deepTvTex}
                emissive="#ffffff"
                emissiveIntensity={0.48}
                roughness={0.22}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
          )}
        </group>

        {/* Warm Wall Sconce Glow along Deep Room East Wall */}
        {[9.5, 11.6, 13.6, 15.8].map((sz, si) => (
          <group key={`sconce-${si}`} position={[9.08, 2.28, sz]}>
            <mesh>
              <boxGeometry args={[0.06, 0.22, 0.14]} />
              <meshStandardMaterial color="#b45309" metalness={0.62} roughness={0.32} />
            </mesh>
            <mesh position={[-0.02, 0, 0]}>
              <boxGeometry args={[0.04, 0.18, 0.1]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#fbbf24"
                emissiveIntensity={1.35}
              />
            </mesh>
          </group>
        ))}
        <pointLight
          position={[6.5, 2.3, 13.0]}
          color="#fde68a"
          intensity={0.42}
          distance={6.5}
          decay={2}
        />

        {/* Digital Live Booking Status Plaque outside Deep Room Door (z = +8.42) */}
        <LiveBookingPlaque
          position={[5.72, 1.52, 8.42]}
          rotY={Math.PI}
          roomTitle="DEEP ROOM"
          roomCapacityText="3 FOCUS PODS · LOUNGE"
          roomBookings={deepBookings}
          onClick={() => onSelectZone?.("L7_DEEP_ROOM")}
        />
      </group>
    </group>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  CCTV_CAMERAS,
  CctvId,
  FLOOR7_Y,
  GROUND_Y,
  LOWER_GROUND_Y,
  ViewFloorMode,
  ZONE_CAMERA_PRESETS,
  ZoneId,
} from "@/data/buildingConfig";
import { DeskSeat } from "@/data/floor7Directory";
import { RoomBooking } from "@/data/roomBookings";
import { clampCameraPosition, getExteriorGroundY } from "@/lib/collisionBounds";
import { GrhaTowerShellMesh } from "./GrhaTowerShellMesh";
import { Floor7ShellMesh } from "./Floor7ShellMesh";
import { PsiWorkspacesMesh } from "../floor7/PsiWorkspacesMesh";
import { ExecutiveOfficesMesh } from "../floor7/ExecutiveOfficesMesh";
import { Floor7LobbyCoreMesh } from "../floor7/Floor7LobbyCoreMesh";
import { SerbagunaPantryMusholaMesh } from "../floor7/SerbagunaPantryMusholaMesh";
import { Floor7CctvAndNpcs } from "../floor7/Floor7CctvAndNpcs";
import { GroundLobbyMesh } from "../ground/GroundLobbyMesh";
import { LowerGroundMesh } from "../lowerGround/LowerGroundMesh";
import { GatotSubrotoCampusMesh } from "../exterior/GatotSubrotoCampusMesh";
import { GrhaGateAndSignageMesh } from "../exterior/GrhaGateAndSignageMesh";
import { ExteriorInstancedAssets } from "../exterior/ExteriorInstancedAssets";
import type { CameraTelemetry } from "../ui/Floor7MiniMap";

export interface GrhaScene3DProps {
  activeZone: ZoneId;
  viewMode: ViewFloorMode;
  isDaylight: boolean;
  isCutaway: boolean;
  simulationActive: boolean;
  activeCctvId: CctvId | null;
  selectedSeat: DeskSeat | null;
  cameraSnapTick: number;
  focusSeatTick: number;
  bookings: RoomBooking[];
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  onSelectZone: (zone: ZoneId) => void;
  onSelectSeat: (seat: DeskSeat) => void;
  onSelectCctv: (id: CctvId) => void;
}

interface SafeGlidePath {
  points: THREE.Vector3[];
  cumLengths: number[];
  totalLength: number;
}

/**
 * 2D Liang-Barsky slab intersection test in XZ plane (zero allocations).
 */
function segmentIntersectsBox2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
): boolean {
  const dx = bx - ax;
  const dz = bz - az;
  let tMin = 0;
  let tMax = 1;

  const checkAxis = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-6) return q >= 0;
    const t = q / p;
    if (p < 0) {
      if (t > tMax) return false;
      if (t > tMin) tMin = t;
    } else {
      if (t < tMin) return false;
      if (t < tMax) tMax = t;
    }
    return true;
  };

  if (!checkAxis(-dx, ax - minX)) return false;
  if (!checkAxis(dx, maxX - ax)) return false;
  if (!checkAxis(-dz, az - minZ)) return false;
  if (!checkAxis(dz, maxZ - az)) return false;
  return tMin <= tMax;
}

function buildSafeGlidePath(rawPoints: THREE.Vector3[], divisions = 84): SafeGlidePath | null {
  const cleanPts: THREE.Vector3[] = [];
  for (const p of rawPoints) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
      continue;
    }
    if (cleanPts.length === 0 || cleanPts[cleanPts.length - 1].distanceToSquared(p) > 0.0025) {
      cleanPts.push(p.clone());
    }
  }
  if (cleanPts.length < 2) return null;

  const sampled: THREE.Vector3[] = [];
  if (cleanPts.length === 2) {
    for (let i = 0; i <= divisions; i++) {
      sampled.push(new THREE.Vector3().lerpVectors(cleanPts[0], cleanPts[1], i / divisions));
    }
  } else {
    const curve = new THREE.CatmullRomCurve3(cleanPts, false, "centripetal", 0.5);
    for (let i = 0; i <= divisions; i++) {
      if (i === 0) sampled.push(cleanPts[0].clone());
      else if (i === divisions) sampled.push(cleanPts[cleanPts.length - 1].clone());
      else {
        const pt = curve.getPoint(i / divisions);
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z)) {
          sampled.push(pt);
        }
      }
    }
  }
  if (sampled.length < 2) return null;

  const cumLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < sampled.length; i++) {
    total += sampled[i].distanceTo(sampled[i - 1]);
    cumLengths.push(total);
  }
  if (!Number.isFinite(total) || total < 0.12) return null;
  return { points: sampled, cumLengths, totalLength: total };
}

function sampleSafeGlidePath(path: SafeGlidePath, u: number, out: THREE.Vector3): THREE.Vector3 {
  const pts = path.points;
  const lens = path.cumLengths;
  const lastIdx = pts.length - 1;
  if (!Number.isFinite(u) || u >= 1) return out.copy(pts[lastIdx]);
  if (u <= 0) return out.copy(pts[0]);

  const targetDist = u * path.totalLength;
  let lo = 0;
  let hi = lastIdx;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (lens[mid] <= targetDist) lo = mid;
    else hi = mid;
  }
  const segLen = lens[hi] - lens[lo];
  if (segLen <= 1e-6) return out.copy(pts[lo]);
  const alpha = THREE.MathUtils.clamp((targetDist - lens[lo]) / segLen, 0, 1);
  return out.lerpVectors(pts[lo], pts[hi], alpha);
}

/**
 * Throttles 2048x2048 shadow map updates to ~15 Hz during active simulation (0 Hz when paused).
 */
function SmartShadowManager({
  simulationActive,
  dirtyKey,
}: {
  simulationActive: boolean;
  dirtyKey: string;
}) {
  const { gl } = useThree();
  const frameRef = useRef(0);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl, dirtyKey]);

  useFrame(() => {
    if (!simulationActive) return;
    frameRef.current += 1;
    if (frameRef.current % 4 === 0) {
      gl.shadowMap.needsUpdate = true;
    }
  });

  return null;
}

/**
 * Keeps ACES Filmic exposure calibrated cleanly per floor (slightly brighter inside semi-basement LG).
 */
function ExposureCalibrator({
  isDaylight,
  viewMode,
  activeCctvId,
}: {
  isDaylight: boolean;
  viewMode: ViewFloorMode;
  activeCctvId: CctvId | null;
}) {
  const { gl } = useThree();

  useEffect(() => {
    const activeFloor = activeCctvId ? CCTV_CAMERAS[activeCctvId].floor : viewMode;
    if (activeFloor === "LOWER_GROUND") {
      gl.toneMappingExposure = isDaylight ? 1.08 : 1.02;
    } else if (activeFloor === "GROUND_LOBBY" || activeFloor === "FLOOR_7_RPT") {
      gl.toneMappingExposure = isDaylight ? 1.05 : 0.98;
    } else {
      gl.toneMappingExposure = isDaylight ? 1.04 : 0.94;
    }
  }, [gl, isDaylight, viewMode, activeCctvId]);

  return null;
}

/**
 * Zero-allocation live FPS, frame-time, and 4-Level Culling diagnostics exposed on window.__GRHA_PERF__().
 */
function PerfDiagnosticsBridge({
  activeZone,
  viewMode,
  isDaylight,
  isCutaway,
  simulationActive,
  showExteriorMicro,
  showLowerGround,
  showGroundLobby,
  showFloor7Interior,
  showFloor7Npcs,
}: {
  activeZone: ZoneId;
  viewMode: ViewFloorMode;
  isDaylight: boolean;
  isCutaway: boolean;
  simulationActive: boolean;
  showExteriorMicro: boolean;
  showLowerGround: boolean;
  showGroundLobby: boolean;
  showFloor7Interior: boolean;
  showFloor7Npcs: boolean;
}) {
  const { gl } = useThree();
  const statsRef = useRef({
    frames: 0,
    accTime: 0,
    maxDelta: 0,
    fps: 60,
    avgFrameMs: 16.67,
    maxFrameMs: 16.67,
  });
  const metaRef = useRef({
    activeZone,
    viewMode,
    isDaylight,
    isCutaway,
    simulationActive,
    showExteriorMicro,
    showLowerGround,
    showGroundLobby,
    showFloor7Interior,
    showFloor7Npcs,
  });

  useEffect(() => {
    metaRef.current = {
      activeZone,
      viewMode,
      isDaylight,
      isCutaway,
      simulationActive,
      showExteriorMicro,
      showLowerGround,
      showGroundLobby,
      showFloor7Interior,
      showFloor7Npcs,
    };
  }, [
    activeZone,
    viewMode,
    isDaylight,
    isCutaway,
    simulationActive,
    showExteriorMicro,
    showLowerGround,
    showGroundLobby,
    showFloor7Interior,
    showFloor7Npcs,
  ]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.25);
    const s = statsRef.current;
    s.frames += 1;
    s.accTime += dt;
    if (dt > s.maxDelta) s.maxDelta = dt;

    if (s.accTime >= 0.5) {
      s.fps = Math.round(s.frames / s.accTime);
      s.avgFrameMs = Number(((s.accTime / s.frames) * 1000).toFixed(2));
      s.maxFrameMs = Number((s.maxDelta * 1000).toFixed(2));
      s.frames = 0;
      s.accTime = 0;
      s.maxDelta = 0;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    (
      window as unknown as {
        __GRHA_PERF__?: () => Record<string, number | string | boolean>;
      }
    ).__GRHA_PERF__ = () => ({
      fps: statsRef.current.fps,
      avgFrameMs: statsRef.current.avgFrameMs,
      maxFrameMs: statsRef.current.maxFrameMs,
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      dpr: gl.getPixelRatio(),
      zone: metaRef.current.activeZone,
      viewMode: metaRef.current.viewMode,
      mode: metaRef.current.isDaylight ? "DAYLIGHT" : "NIGHT",
      cutaway: metaRef.current.isCutaway,
      simulation: metaRef.current.simulationActive,
      cullingExteriorMicro: !metaRef.current.showExteriorMicro,
      cullingLowerGround: !metaRef.current.showLowerGround,
      cullingGroundLobby: !metaRef.current.showGroundLobby,
      cullingFloor7Interior: !metaRef.current.showFloor7Interior,
      cullingFloor7Npcs: !metaRef.current.showFloor7Npcs,
    });
  }, [gl]);

  return null;
}

/**
 * Calibrated 4-Level Architectural Lighting & Keyed 128px Sky/Cloud IBL Environment:
 * - Zero runtime cost per frame (frames={1}, re-baked only when toggling Daylight/Night)
 * - Softens exterior sun while inside semi-basement LG so Mosque lighting stays warm & authentic
 * - At most 3 pointLights active on the current indoor floor; 0 pointLights in EXTERIOR
 */
function GrhaLightingAndIBL({
  isDaylight,
  viewMode,
  activeCctvId,
}: {
  isDaylight: boolean;
  viewMode: ViewFloorMode;
  activeCctvId: CctvId | null;
}) {
  const cctvFloor = activeCctvId ? CCTV_CAMERAS[activeCctvId].floor : null;
  const activeFloor = cctvFloor ?? viewMode;

  const insideL7 = activeFloor === "FLOOR_7_RPT";
  const insideGf = activeFloor === "GROUND_LOBBY";
  const insideLg = activeFloor === "LOWER_GROUND";

  const bg = isDaylight ? "#cfe0f0" : "#080f1d";
  const fogColor = isDaylight ? "#d8e5f2" : "#0b1426";

  // Soften exterior direct sun inside semi-basement LG to prevent harsh basement light leaks
  const sunIntensity = insideLg
    ? isDaylight
      ? 0.34
      : 0.18
    : isDaylight
      ? 1.55
      : 0.52;
  const ambientIntensity = insideLg
    ? isDaylight
      ? 0.72
      : 0.46
    : isDaylight
      ? 0.56
      : 0.24;

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[fogColor, isDaylight ? 210 : 115, isDaylight ? 540 : 290]} />

      <ambientLight
        intensity={ambientIntensity}
        color={insideLg ? "#fffbf2" : isDaylight ? "#f8fbff" : "#94a3b8"}
      />
      <hemisphereLight
        args={[
          isDaylight ? "#e8f4ff" : "#334e70",
          isDaylight ? "#64748b" : "#0a111f",
          insideLg ? 0.52 : isDaylight ? 0.78 : 0.36,
        ]}
      />

      {/* Primary Key Sun (Daylight) / Cool Rim Moonlight (Night) */}
      <directionalLight
        position={isDaylight ? [52, 84, 58] : [-44, 76, 48]}
        intensity={sunIntensity}
        color={isDaylight ? "#fff9ed" : "#93c5fd"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-camera-near={5}
        shadow-camera-far={240}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Subtle cool sky fill opposite the sun (no shadows -> 0 shadow pass cost) */}
      <directionalLight
        position={isDaylight ? [-48, 36, -52] : [36, 28, 42]}
        intensity={insideLg ? 0.14 : isDaylight ? 0.32 : 0.16}
        color={isDaylight ? "#bae6fd" : "#fcd34d"}
      />

      {/* Lantai 7 balanced interior fill lights (active only indoors L7) */}
      {insideL7 && (
        <>
          <pointLight position={[-1, FLOOR7_Y + 2.8, -11.5]} intensity={16} distance={24} color="#f8fafc" />
          <pointLight position={[-2.5, FLOOR7_Y + 2.8, 10.5]} intensity={14} distance={22} color="#fffbeb" />
          <pointLight position={[12.0, FLOOR7_Y + 2.8, -2.5]} intensity={14} distance={22} color="#fffbeb" />
        </>
      )}

      {/* Ground Lobby balanced interior fill lights (active only indoors GF) */}
      {insideGf && (
        <>
          <pointLight position={[0, GROUND_Y + 4.1, 8.5]} intensity={20} distance={26} color="#fffcf5" />
          <pointLight position={[11.2, GROUND_Y + 3.8, 4.8]} intensity={18} distance={24} color="#f8fafc" />
          <pointLight position={[-11.2, GROUND_Y + 3.8, -4.5]} intensity={16} distance={24} color="#eff6ff" />
        </>
      )}

      {/* Lantai LG balanced interior fill lights (active only indoors LG) */}
      {insideLg && (
        <>
          <pointLight position={[-1.5, LOWER_GROUND_Y + 2.55, 11.2]} intensity={19} distance={24} color="#fffaf0" />
          <pointLight position={[0.0, LOWER_GROUND_Y + 2.55, 3.8]} intensity={15} distance={22} color="#f8fafc" />
          <pointLight position={[-8.5, LOWER_GROUND_Y + 2.55, -9.5]} intensity={15} distance={22} color="#f8fafc" />
        </>
      )}

      {/* Keyed Day/Night IBL CubeMap (baked once per toggle at 128px -> 0ms runtime cost) */}
      <Environment key={isDaylight ? "ibl-day" : "ibl-night"} resolution={128} frames={1}>
        {isDaylight ? (
          <>
            <Lightformer
              form="rect"
              intensity={1.9}
              color="#cbe5ff"
              position={[0, 48, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
            <Lightformer
              form="circle"
              intensity={4.2}
              color="#fffaf0"
              position={[44, 46, 44]}
              scale={[14, 14, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.45}
              color="#f4faff"
              position={[0, 22, 65]}
              rotation={[0, Math.PI, 0]}
              scale={[85, 22, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.25}
              color="#eef7ff"
              position={[0, 24, -65]}
              rotation={[0, 0, 0]}
              scale={[85, 22, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#e0f2fe"
              position={[65, 20, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[80, 20, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.85}
              color="#e0f2fe"
              position={[-65, 20, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[80, 20, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.55}
              color="#64748b"
              position={[0, -24, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[90, 90, 1]}
            />
          </>
        ) : (
          <>
            <Lightformer
              form="rect"
              intensity={0.55}
              color="#1e3a5f"
              position={[0, 48, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
            <Lightformer
              form="circle"
              intensity={1.2}
              color="#bfdbfe"
              position={[-38, 42, 42]}
              scale={[12, 12, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.52}
              color="#f59e0b"
              position={[0, 10, 65]}
              rotation={[0, Math.PI, 0]}
              scale={[75, 14, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.42}
              color="#38bdf8"
              position={[0, 14, -65]}
              rotation={[0, 0, 0]}
              scale={[70, 14, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.38}
              color="#fde68a"
              position={[65, 12, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[70, 14, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.35}
              color="#60a5fa"
              position={[-65, 12, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[70, 14, 1]}
            />
          </>
        )}
      </Environment>
    </>
  );
}

// Module-level scratch vectors for zero-allocation camera rig updates
const _camPosScratch = new THREE.Vector3();
const _camTargetScratch = new THREE.Vector3();
const _fwdScratch = new THREE.Vector3();
const _rightScratch = new THREE.Vector3();
const _walkDeltaScratch = new THREE.Vector3();
const _dirScratch = new THREE.Vector3();

function SpatialCameraRig({
  activeZone,
  viewMode,
  isCutaway,
  activeCctvId,
  selectedSeat,
  cameraSnapTick,
  focusSeatTick,
  cameraTelemetryRef,
  onGlidingChange,
}: {
  activeZone: ZoneId;
  viewMode: ViewFloorMode;
  isCutaway: boolean;
  activeCctvId: CctvId | null;
  selectedSeat: DeskSeat | null;
  cameraSnapTick: number;
  focusSeatTick: number;
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  onGlidingChange: (gliding: boolean) => void;
}) {
  const { camera, gl } = useThree();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);

  const glidePathRef = useRef<SafeGlidePath | null>(null);
  const glideProgressRef = useRef(1);
  const glideDurationRef = useRef(1.4);
  const glideStartTargetRef = useRef(new THREE.Vector3());
  const glideEndTargetRef = useRef(new THREE.Vector3());
  const glideStartFovRef = useRef(52);
  const glideEndFovRef = useRef(52);
  const wasGlidingRef = useRef(false);

  const keysRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const lastZoneKeyRef = useRef("");
  const lastSeatTickRef = useRef(0);
  const prevViewModeRef = useRef<ViewFloorMode>(viewMode);

  // Live CCTV PTZ state
  const preCctvRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    fov: number;
  } | null>(null);
  const prevCctvRef = useRef<CctvId | null>(null);
  const cctvYawRef = useRef(0);
  const cctvPitchRef = useRef(0);
  const cctvPanRef = useRef(0);
  const cctvTiltRef = useRef(0);
  const isDraggingCctvRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });

  const handoffToOrbit = useCallback(
    (target: THREE.Vector3, pos?: THREE.Vector3, fov?: number) => {
      if (pos) camera.position.copy(pos);
      if (fov && "fov" in camera && camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(target);
      const ctrl = controlsRef.current;
      if (ctrl) {
        ctrl.target.copy(target);
        const prevDamp = ctrl.enableDamping;
        ctrl.enableDamping = false;
        ctrl.enabled = !activeCctvId;
        ctrl.update();
        ctrl.enableDamping = prevDamp;
      }
    },
    [camera, activeCctvId],
  );

  // Initial mount orientation
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const preset = ZONE_CAMERA_PRESETS[activeZone];
    const p = new THREE.Vector3(...preset.position);
    const t = new THREE.Vector3(...preset.target);
    lastZoneKeyRef.current = `${activeZone}-${cameraSnapTick}`;
    prevViewModeRef.current = viewMode;
    handoffToOrbit(t, p, preset.fov);
  }, [activeZone, viewMode, cameraSnapTick, handoffToOrbit]);

  /**
   * 4-Level Architectural SafeGlidePath Router:
   * - Exterior <-> Exterior: orbits cleanly around the chamfered tower if line crosses building box
   * - Exterior <-> Ground Lobby: flies through front bullnose canopy entrance threshold
   * - Indoor <-> Indoor across floors (LG <-> GF <-> L7): glides vertically along 4-Lift Serambi axis
   * - Indoor <-> Indoor same floor: bypasses the solid Central Core along nearest corridor
   */
  const startGlide = useCallback(
    (
      endPos: THREE.Vector3,
      endTarget: THREE.Vector3,
      endFov: number,
      fromMode: ViewFloorMode,
      toMode: ViewFloorMode,
      toCutaway = false,
    ) => {
      const startPos = camera.position.clone();
      const ctrlTarget = controlsRef.current?.target
        ? (controlsRef.current.target as THREE.Vector3).clone()
        : endTarget.clone();

      const dist = startPos.distanceTo(endPos);
      if (dist < 0.25) {
        glidePathRef.current = null;
        glideProgressRef.current = 1;
        handoffToOrbit(endTarget, endPos, endFov);
        return;
      }

      const rawPts: THREE.Vector3[] = [startPos];
      const fromIndoor = fromMode !== "EXTERIOR";
      const toIndoor = toMode !== "EXTERIOR";

      if (toCutaway) {
        // Lift cleanly upward into overhead cutaway view
        rawPts.push(
          new THREE.Vector3(
            (startPos.x + endPos.x) * 0.5,
            Math.max(startPos.y, endPos.y) + 6,
            Math.max(startPos.z, endPos.z) + 4,
          ),
        );
      } else if (!fromIndoor && !toIndoor) {
        // Exterior <-> Exterior: orbit around chamfered tower instead of cutting through it
        if (
          startPos.y < 56 &&
          endPos.y < 56 &&
          segmentIntersectsBox2D(startPos.x, startPos.z, endPos.x, endPos.z, -21, 21, -21, 21)
        ) {
          const midY = Math.max(startPos.y, endPos.y, 16);
          const eastWp = new THREE.Vector3(46, midY, 0);
          const westWp = new THREE.Vector3(-46, midY, 0);
          const eastCost = startPos.distanceTo(eastWp) + eastWp.distanceTo(endPos);
          const westCost = startPos.distanceTo(westWp) + westWp.distanceTo(endPos);
          rawPts.push(eastCost <= westCost ? eastWp : westWp);
        }
      } else if (fromIndoor && toIndoor && fromMode !== toMode) {
        // Cross-floor indoor transition (LG <-> GF <-> L7): ride the 4-Lift Serambi axis (x=0, z=4.6)
        const startLift = new THREE.Vector3(0, startPos.y, 4.6);
        const endLift = new THREE.Vector3(0, endPos.y, 4.6);
        if (startPos.distanceTo(startLift) > 2.2) rawPts.push(startLift);
        rawPts.push(endLift);
      } else if (fromIndoor && toIndoor && fromMode === toMode) {
        // Same-floor indoor transition: detour around solid Central Core if straight segment hits it
        if (
          segmentIntersectsBox2D(startPos.x, startPos.z, endPos.x, endPos.z, -5.4, 5.4, -6.4, 2.2)
        ) {
          const yMid = (startPos.y + endPos.y) * 0.5;
          const candidates = [
            new THREE.Vector3(0, yMid, 4.6),
            new THREE.Vector3(0, yMid, -7.8),
            new THREE.Vector3(-7.4, yMid, -1.8),
            new THREE.Vector3(7.4, yMid, -1.8),
          ];
          let bestWp = candidates[0];
          let bestCost = Infinity;
          for (const wp of candidates) {
            const cost = startPos.distanceTo(wp) + wp.distanceTo(endPos);
            if (cost < bestCost) {
              bestCost = cost;
              bestWp = wp;
            }
          }
          rawPts.push(bestWp);
        }
      } else {
        // Exterior <-> Indoor transition
        const indoorMode = toIndoor ? toMode : fromMode;
        if (indoorMode === "GROUND_LOBBY") {
          rawPts.push(new THREE.Vector3(0, GROUND_Y + 2.0, 23.0));
        } else if (indoorMode === "LOWER_GROUND") {
          rawPts.push(new THREE.Vector3(0, GROUND_Y + 2.0, 23.0));
          rawPts.push(new THREE.Vector3(0, LOWER_GROUND_Y + 1.65, 5.2));
        } else if (indoorMode === "FLOOR_7_RPT") {
          const approachX = THREE.MathUtils.clamp((startPos.x + endPos.x) * 0.4, -10, 10);
          rawPts.push(new THREE.Vector3(approachX, FLOOR7_Y + 2.2, 24.5));
        }
      }

      rawPts.push(endPos);

      const path = buildSafeGlidePath(rawPts);
      if (!path) {
        handoffToOrbit(endTarget, endPos, endFov);
        return;
      }

      glidePathRef.current = path;
      glideProgressRef.current = 0;
      glideDurationRef.current = THREE.MathUtils.clamp(path.totalLength * 0.026, 0.78, 1.95);
      glideStartTargetRef.current.copy(ctrlTarget);
      glideEndTargetRef.current.copy(endTarget);
      glideStartFovRef.current = "fov" in camera ? camera.fov : 54;
      glideEndFovRef.current = endFov;
      if (controlsRef.current) controlsRef.current.enabled = false;
    },
    [camera, handoffToOrbit],
  );

  // Trigger zone glide when zone or snap tick changes
  useEffect(() => {
    if (activeCctvId) return;
    const zoneKey = `${activeZone}-${cameraSnapTick}`;
    if (zoneKey === lastZoneKeyRef.current) return;
    lastZoneKeyRef.current = zoneKey;

    const fromMode = prevViewModeRef.current;
    prevViewModeRef.current = viewMode;

    const preset = ZONE_CAMERA_PRESETS[activeZone];
    startGlide(
      new THREE.Vector3(...preset.position),
      new THREE.Vector3(...preset.target),
      preset.fov,
      fromMode,
      viewMode,
      activeZone === "L7_CUTAWAY" || isCutaway,
    );
  }, [activeZone, viewMode, isCutaway, cameraSnapTick, activeCctvId, startGlide]);

  // Trigger seat glide when employee workstation clicked
  useEffect(() => {
    if (activeCctvId || !selectedSeat || focusSeatTick === lastSeatTickRef.current) return;
    lastSeatTickRef.current = focusSeatTick;

    const fromMode = prevViewModeRef.current;
    prevViewModeRef.current = "FLOOR_7_RPT";

    const [sx, , sz] = selectedSeat.localPos;
    const cos = Math.cos(selectedSeat.rotY);
    const sin = Math.sin(selectedSeat.rotY);
    const offX = 0.45 * cos + 1.75 * sin;
    const offZ = -0.45 * sin + 1.75 * cos;

    const endPos = new THREE.Vector3(sx + offX, FLOOR7_Y + 1.52, sz + offZ);
    clampCameraPosition(endPos, "FLOOR_7_RPT", isCutaway);
    const endTarget = new THREE.Vector3(sx, FLOOR7_Y + 0.96, sz);
    startGlide(endPos, endTarget, 52, fromMode, "FLOOR_7_RPT", false);
  }, [selectedSeat, focusSeatTick, activeCctvId, isCutaway, startGlide]);

  // Live CCTV mode enter/exit + PTZ drag listeners
  useEffect(() => {
    const dom = gl.domElement;
    if (activeCctvId && prevCctvRef.current !== activeCctvId) {
      if (!prevCctvRef.current) {
        preCctvRef.current = {
          pos: camera.position.clone(),
          target: controlsRef.current?.target
            ? (controlsRef.current.target as THREE.Vector3).clone()
            : new THREE.Vector3(0, FLOOR7_Y + 1, 0),
          fov: "fov" in camera ? camera.fov : 54,
        };
      }
      prevCctvRef.current = activeCctvId;
      glidePathRef.current = null;
      glideProgressRef.current = 1;

      const spec = CCTV_CAMERAS[activeCctvId];
      camera.position.set(...spec.position);
      const look = new THREE.Vector3(...spec.lookAt).sub(camera.position).normalize();
      cctvYawRef.current = Math.atan2(look.x, look.z);
      cctvPitchRef.current = Math.asin(THREE.MathUtils.clamp(look.y, -0.85, 0.85));
      cctvPanRef.current = 0;
      cctvTiltRef.current = 0;
      if ("fov" in camera) {
        camera.fov = spec.fov;
        camera.updateProjectionMatrix();
      }
      if (controlsRef.current) controlsRef.current.enabled = false;
    } else if (!activeCctvId && prevCctvRef.current) {
      prevCctvRef.current = null;
      if (preCctvRef.current) {
        handoffToOrbit(
          preCctvRef.current.target,
          preCctvRef.current.pos,
          preCctvRef.current.fov,
        );
        preCctvRef.current = null;
      }
    }

    const onDown = (e: PointerEvent) => {
      if (!activeCctvId) return;
      isDraggingCctvRef.current = true;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!isDraggingCctvRef.current || !activeCctvId) return;
      const dx = e.clientX - lastPtrRef.current.x;
      const dy = e.clientY - lastPtrRef.current.y;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
      cctvPanRef.current = THREE.MathUtils.clamp(cctvPanRef.current - dx * 0.004, -0.65, 0.65);
      cctvTiltRef.current = THREE.MathUtils.clamp(cctvTiltRef.current - dy * 0.004, -0.35, 0.25);
    };
    const onUp = () => {
      isDraggingCctvRef.current = false;
    };
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [activeCctvId, camera, gl.domElement, handoffToOrbit]);

  // WASD keyboard registration
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      keysRef.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (activeCctvId) {
      const yaw = cctvYawRef.current + cctvPanRef.current;
      const pitch = cctvPitchRef.current + cctvTiltRef.current;
      _dirScratch.set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      );
      _camTargetScratch.copy(camera.position).add(_dirScratch);
      camera.lookAt(_camTargetScratch);
    } else if (glidePathRef.current && glideProgressRef.current < 1) {
      glideProgressRef.current = Math.min(
        1,
        glideProgressRef.current + delta / glideDurationRef.current,
      );
      const u = glideProgressRef.current;
      const ease = u * u * (3 - 2 * u);

      sampleSafeGlidePath(glidePathRef.current, ease, _camPosScratch);
      _camTargetScratch.lerpVectors(glideStartTargetRef.current, glideEndTargetRef.current, ease);
      camera.position.copy(_camPosScratch);
      camera.lookAt(_camTargetScratch);

      if ("fov" in camera) {
        const nextFov = THREE.MathUtils.lerp(
          glideStartFovRef.current,
          glideEndFovRef.current,
          ease,
        );
        if (Math.abs(camera.fov - nextFov) > 0.02) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
      }

      if (glideProgressRef.current >= 1) {
        glidePathRef.current = null;
        handoffToOrbit(glideEndTargetRef.current);
      }
    } else if (controlsRef.current) {
      const keys = keysRef.current;
      if (keys.size > 0) {
        camera.getWorldDirection(_fwdScratch);
        _fwdScratch.y = 0;
        if (_fwdScratch.lengthSq() > 0.0001) _fwdScratch.normalize();
        _rightScratch.crossVectors(_fwdScratch, THREE.Object3D.DEFAULT_UP).normalize();

        _walkDeltaScratch.set(0, 0, 0);
        if (keys.has("w") || keys.has("arrowup")) _walkDeltaScratch.add(_fwdScratch);
        if (keys.has("s") || keys.has("arrowdown")) _walkDeltaScratch.sub(_fwdScratch);
        if (keys.has("d") || keys.has("arrowright")) _walkDeltaScratch.add(_rightScratch);
        if (keys.has("a") || keys.has("arrowleft")) _walkDeltaScratch.sub(_rightScratch);

        if (_walkDeltaScratch.lengthSq() > 0) {
          const isTightIndoors =
            (viewMode === "FLOOR_7_RPT" && !isCutaway) ||
            viewMode === "LOWER_GROUND" ||
            (viewMode === "GROUND_LOBBY" && camera.position.z <= 17.5);
          const walkSpeed = isTightIndoors ? 4.4 : 10.5;
          _walkDeltaScratch.normalize().multiplyScalar(delta * walkSpeed);

          const prevX = camera.position.x;
          const prevY = camera.position.y;
          const prevZ = camera.position.z;
          const prevGroundY =
            viewMode === "EXTERIOR" || (viewMode === "GROUND_LOBBY" && prevZ > 17.2)
              ? getExteriorGroundY(prevX, prevZ)
              : null;

          camera.position.x += _walkDeltaScratch.x;
          camera.position.z += _walkDeltaScratch.z;

          // Smooth terrain-following up & down ramps/stairs during ground-level walkthroughs
          if (prevGroundY !== null && prevY - prevGroundY < 3.6) {
            const nextGroundY = getExteriorGroundY(camera.position.x, camera.position.z);
            const elevDelta = nextGroundY - prevGroundY;
            if (Math.abs(elevDelta) > 0.0001) {
              camera.position.y += elevDelta;
              controlsRef.current.target.y += elevDelta;
            }
          }

          clampCameraPosition(camera.position, viewMode, isCutaway);
          const mx = camera.position.x - prevX;
          const mz = camera.position.z - prevZ;
          controlsRef.current.target.x += mx;
          controlsRef.current.target.z += mz;
          controlsRef.current.update();
        }
      }
      clampCameraPosition(camera.position, viewMode, isCutaway);
    }

    // Update MiniMap telemetry ref (zero re-render)
    camera.getWorldDirection(_dirScratch);
    cameraTelemetryRef.current.x = camera.position.x;
    cameraTelemetryRef.current.y = camera.position.y;
    cameraTelemetryRef.current.z = camera.position.z;
    cameraTelemetryRef.current.yawRad = Math.atan2(_dirScratch.x, -_dirScratch.z);

    const nowGliding = Boolean(glidePathRef.current && glideProgressRef.current < 1);
    if (nowGliding !== wasGlidingRef.current) {
      wasGlidingRef.current = nowGliding;
      onGlidingChange(nowGliding);
    }
  });

  const isIndoors =
    (viewMode === "FLOOR_7_RPT" && !isCutaway) ||
    viewMode === "LOWER_GROUND" ||
    viewMode === "GROUND_LOBBY";
  const maxPolar = viewMode === "FLOOR_7_RPT" && isCutaway ? Math.PI * 0.48 : Math.PI * 0.56;
  const maxDist = isIndoors ? 24 : 165;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!activeCctvId}
      enableDamping
      dampingFactor={0.075}
      minDistance={1.8}
      maxDistance={maxDist}
      minPolarAngle={0.08}
      maxPolarAngle={maxPolar}
    />
  );
}

export function GrhaScene3D({
  activeZone,
  viewMode,
  isDaylight,
  isCutaway,
  simulationActive,
  activeCctvId,
  selectedSeat,
  cameraSnapTick,
  focusSeatTick,
  bookings,
  cameraTelemetryRef,
  onSelectZone,
  onSelectSeat,
  onSelectCctv,
}: GrhaScene3DProps) {
  const [isGliding, setIsGliding] = useState(false);

  // 4-Level Strict Visibility Culling (uses visible={...}, never unmounts -> 0ms switch stutter)
  const cctvFloor = activeCctvId ? CCTV_CAMERAS[activeCctvId].floor : null;
  const isFloor7Cctv = cctvFloor === "FLOOR_7_RPT";
  const isGroundCctv = cctvFloor === "GROUND_LOBBY";
  const isLgCctv = cctvFloor === "LOWER_GROUND";
  const isExtGateCctv = cctvFloor === "EXTERIOR";

  // Floor 7 RPT stays visible from EXTERIOR as a living architectural diorama showcase
  const showFloor7Interior =
    isGliding ||
    viewMode === "FLOOR_7_RPT" ||
    viewMode === "EXTERIOR" ||
    isFloor7Cctv;
  const showFloor7Npcs =
    isGliding || viewMode === "FLOOR_7_RPT" || isFloor7Cctv;
  const showGroundLobby =
    isGliding ||
    viewMode === "GROUND_LOBBY" ||
    viewMode === "EXTERIOR" ||
    isGroundCctv;
  const showLowerGround =
    isGliding || viewMode === "LOWER_GROUND" || isLgCctv;
  const showExteriorMicro =
    isGliding ||
    viewMode === "EXTERIOR" ||
    viewMode === "GROUND_LOBBY" ||
    isCutaway ||
    isExtGateCctv;

  const initialPreset = ZONE_CAMERA_PRESETS[activeZone];

  return (
    <div
      className={`h-full w-full ${activeCctvId ? "cursor-grab active:cursor-grabbing" : ""}`}
      data-testid="grha-bpjstk-3d-canvas"
      data-zone={activeZone}
      data-view-mode={viewMode}
    >
      <Canvas
        shadows
        dpr={[1, 1.25]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDaylight ? 1.04 : 0.94,
        }}
        camera={{
          position: initialPreset.position,
          fov: initialPreset.fov,
          near: 0.16,
          far: 640,
        }}
      >
        <SmartShadowManager
          simulationActive={simulationActive}
          dirtyKey={`${isDaylight}-${isCutaway}-${viewMode}-${activeZone}-${activeCctvId ?? "none"}-${isGliding}`}
        />
        <ExposureCalibrator
          isDaylight={isDaylight}
          viewMode={viewMode}
          activeCctvId={activeCctvId}
        />
        <PerfDiagnosticsBridge
          activeZone={activeZone}
          viewMode={viewMode}
          isDaylight={isDaylight}
          isCutaway={isCutaway}
          simulationActive={simulationActive}
          showExteriorMicro={showExteriorMicro}
          showLowerGround={showLowerGround}
          showGroundLobby={showGroundLobby}
          showFloor7Interior={showFloor7Interior}
          showFloor7Npcs={showFloor7Npcs}
        />
        <GrhaLightingAndIBL
          isDaylight={isDaylight}
          viewMode={viewMode}
          activeCctvId={activeCctvId}
        />

        {/* Tower 12-Floor Envelope (Always visible as building landmark + window mullions) */}
        <GrhaTowerShellMesh
          isDaylight={isDaylight}
          viewMode={viewMode}
          isCutaway={isCutaway}
        />

        {/* Surrounding Roads, Tol Dalam Kota & Skyline Context */}
        <GatotSubrotoCampusMesh isDaylight={isDaylight} />

        {/* Ground Gates, Monument Sign, 56 Parked Cars, 35 Motors, 42 Trees, 8 Stalls & Traffic */}
        <group visible={showExteriorMicro}>
          <GrhaGateAndSignageMesh
            isDaylight={isDaylight}
            simulationActive={simulationActive && showExteriorMicro}
          />
          <ExteriorInstancedAssets
            isDaylight={isDaylight}
            simulationActive={simulationActive && showExteriorMicro}
          />
        </group>

        {/* Lantai LG Interior (Y = -1.20m: Masjid, 4 Lift LG, Wudhu/Toilet Terpisah, Smoking & Akses Dinas) */}
        <group visible={showLowerGround}>
          <LowerGroundMesh
            isDaylight={isDaylight}
            onSelectZone={onSelectZone}
          />
        </group>

        {/* Ground Lobby Interior (Y = +2.40m: 4 Lift, Pelayanan Cabang, Resepsionis, Bank Mandiri KCP) */}
        <group visible={showGroundLobby}>
          <GroundLobbyMesh
            isDaylight={isDaylight}
            onSelectZone={onSelectZone}
          />
        </group>

        {/* Lantai 7 (RPT Tim IT) 1:1 Interior (Visible as live diorama from EXTERIOR!) */}
        <group visible={showFloor7Interior}>
          <Floor7ShellMesh isDaylight={isDaylight} isCutaway={isCutaway} />
          <Floor7LobbyCoreMesh isDaylight={isDaylight} isCutaway={isCutaway} />
          <PsiWorkspacesMesh
            isDaylight={isDaylight}
            isCutaway={isCutaway}
            selectedSeatId={selectedSeat?.id ?? null}
            onSelectSeat={onSelectSeat}
          />
          <ExecutiveOfficesMesh
            bookings={bookings}
            onSelectZone={onSelectZone}
          />
          <SerbagunaPantryMusholaMesh
            bookings={bookings}
            isCutaway={isCutaway}
            onSelectZone={onSelectZone}
          />
          <group visible={showFloor7Npcs}>
            <Floor7CctvAndNpcs
              simulationActive={simulationActive && showFloor7Npcs}
              activeCctvId={activeCctvId}
              onSelectCctv={onSelectCctv}
            />
          </group>
        </group>

        <SpatialCameraRig
          activeZone={activeZone}
          viewMode={viewMode}
          isCutaway={isCutaway}
          activeCctvId={activeCctvId}
          selectedSeat={selectedSeat}
          cameraSnapTick={cameraSnapTick}
          focusSeatTick={focusSeatTick}
          cameraTelemetryRef={cameraTelemetryRef}
          onGlidingChange={setIsGliding}
        />
      </Canvas>
    </div>
  );
}

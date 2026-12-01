"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  CCTV_CAMERAS,
  CctvId,
  FLOOR7_Y,
  ViewFloorMode,
  ZONE_CAMERA_PRESETS,
  ZoneId,
} from "@/data/buildingConfig";
import { DeskSeat } from "@/data/floor7Directory";
import { RoomBooking } from "@/data/roomBookings";
import { clampCameraPosition } from "@/lib/collisionBounds";
import { GrhaTowerShellMesh } from "./GrhaTowerShellMesh";
import { Floor7ShellMesh } from "./Floor7ShellMesh";
import { PsiWorkspacesMesh } from "../floor7/PsiWorkspacesMesh";
import { ExecutiveOfficesMesh } from "../floor7/ExecutiveOfficesMesh";
import { Floor7LobbyCoreMesh } from "../floor7/Floor7LobbyCoreMesh";
import { SerbagunaPantryMusholaMesh } from "../floor7/SerbagunaPantryMusholaMesh";
import { Floor7CctvAndNpcs } from "../floor7/Floor7CctvAndNpcs";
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

function buildSafeGlidePath(rawPoints: THREE.Vector3[], divisions = 80): SafeGlidePath | null {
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

function PerfDiagnosticsBridge() {
  const { gl } = useThree();
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as unknown as { __GRHA_PERF__?: () => Record<string, number> }).__GRHA_PERF__ = () => ({
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      dpr: gl.getPixelRatio(),
    });
  }, [gl]);
  return null;
}

function GrhaLightingAndIBL({
  isDaylight,
  viewMode,
}: {
  isDaylight: boolean;
  viewMode: ViewFloorMode;
}) {
  const insideL7 = viewMode === "FLOOR_7_RPT";
  const bg = isDaylight ? "#d8e2ee" : "#0b1120";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, isDaylight ? 220 : 120, isDaylight ? 520 : 280]} />

      <ambientLight intensity={isDaylight ? 0.62 : 0.34} />
      <hemisphereLight
        args={[
          isDaylight ? "#ffffff" : "#94a3b8",
          isDaylight ? "#64748b" : "#0f172a",
          isDaylight ? 0.72 : 0.4,
        ]}
      />

      <directionalLight
        position={[48, 86, 56]}
        intensity={isDaylight ? 1.45 : 0.85}
        color={isDaylight ? "#fffcf5" : "#e2e8f0"}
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

      {/* Lantai 7 balanced interior architectural fill lights */}
      {insideL7 && (
        <>
          <pointLight position={[-1, FLOOR7_Y + 2.8, -11.5]} intensity={16} distance={24} color="#f8fafc" />
          <pointLight position={[-2.5, FLOOR7_Y + 2.8, 10.5]} intensity={14} distance={22} color="#fffbeb" />
          <pointLight position={[12.0, FLOOR7_Y + 2.8, -2.5]} intensity={14} distance={22} color="#fffbeb" />
        </>
      )}

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDaylight ? 2.4 : 1.4}
          color="#ffffff"
          position={[0, 45, 20]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[32, 32, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.3 : 0.6}
          color="#bae6fd"
          position={[40, 20, 40]}
          rotation={[0, -Math.PI / 4, 0]}
          scale={[40, 24, 1]}
        />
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
    handoffToOrbit(t, p, preset.fov);
  }, [activeZone, cameraSnapTick, handoffToOrbit]);

  const startGlide = useCallback(
    (endPos: THREE.Vector3, endTarget: THREE.Vector3, endFov: number) => {
      const startPos = camera.position.clone();
      const ctrlTarget = controlsRef.current?.target
        ? (controlsRef.current.target as THREE.Vector3).clone()
        : endTarget.clone();

      // If cross-floor jump (Exterior <-> Lantai 7), add slight mid-elevation waypoint outside south glass
      const dist = startPos.distanceTo(endPos);
      if (dist < 0.25) {
        glidePathRef.current = null;
        glideProgressRef.current = 1;
        handoffToOrbit(endTarget, endPos, endFov);
        return;
      }

      const rawPts: THREE.Vector3[] = [startPos];
      if (Math.abs(startPos.y - endPos.y) > 8) {
        rawPts.push(
          new THREE.Vector3(
            (startPos.x + endPos.x) * 0.5,
            Math.max(startPos.y, endPos.y) + 4,
            Math.max(startPos.z, endPos.z) * 0.65,
          ),
        );
      }
      rawPts.push(endPos);

      const path = buildSafeGlidePath(rawPts);
      if (!path) {
        handoffToOrbit(endTarget, endPos, endFov);
        return;
      }

      glidePathRef.current = path;
      glideProgressRef.current = 0;
      glideDurationRef.current = THREE.MathUtils.clamp(dist * 0.032, 0.75, 1.8);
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

    const preset = ZONE_CAMERA_PRESETS[activeZone];
    startGlide(
      new THREE.Vector3(...preset.position),
      new THREE.Vector3(...preset.target),
      preset.fov,
    );
  }, [activeZone, cameraSnapTick, activeCctvId, startGlide]);

  // Trigger seat glide when employee workstation clicked
  useEffect(() => {
    if (activeCctvId || !selectedSeat || focusSeatTick === lastSeatTickRef.current) return;
    lastSeatTickRef.current = focusSeatTick;

    const [sx, , sz] = selectedSeat.localPos;
    const cos = Math.cos(selectedSeat.rotY);
    const sin = Math.sin(selectedSeat.rotY);
    // Offset +1.75m along local chair back, slightly to right so monitor screen is clearly visible
    const offX = 0.45 * cos + 1.75 * sin;
    const offZ = -0.45 * sin + 1.75 * cos;

    const endPos = new THREE.Vector3(sx + offX, FLOOR7_Y + 1.52, sz + offZ);
    clampCameraPosition(endPos, "FLOOR_7_RPT", isCutaway);
    const endTarget = new THREE.Vector3(sx, FLOOR7_Y + 0.96, sz);
    startGlide(endPos, endTarget, 52);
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
      // Cubic smoothstep easing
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
      // Free WASD walk inside active level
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
          const walkSpeed = viewMode === "FLOOR_7_RPT" && !isCutaway ? 4.4 : 11.0;
          _walkDeltaScratch.normalize().multiplyScalar(delta * walkSpeed);
          const prevX = camera.position.x;
          const prevZ = camera.position.z;
          camera.position.x += _walkDeltaScratch.x;
          camera.position.z += _walkDeltaScratch.z;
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

  const maxPolar = viewMode === "FLOOR_7_RPT" && isCutaway ? Math.PI * 0.48 : Math.PI * 0.56;
  const maxDist = viewMode === "FLOOR_7_RPT" && !isCutaway ? 24 : 160;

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

  // Smart Zone Visibility Culling (uses visible={...}, never unmounts -> 0ms switch stutter)
  const isFloor7Cctv =
    activeCctvId === "CAM_L7_LOBBY" ||
    activeCctvId === "CAM_L7_PSI" ||
    activeCctvId === "CAM_L7_SERBAGUNA";
  const isExtGateCctv = activeCctvId === "CAM_EXT_GATE";

  const showFloor7Interior =
    isGliding || viewMode === "FLOOR_7_RPT" || isFloor7Cctv;
  const showExteriorMicro =
    isGliding || viewMode !== "FLOOR_7_RPT" || isCutaway || isExtGateCctv;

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
          toneMappingExposure: isDaylight ? 1.02 : 0.96,
        }}
        camera={{
          position: initialPreset.position,
          fov: initialPreset.fov,
          near: 0.16,
          far: 620,
        }}
      >
        <SmartShadowManager
          simulationActive={simulationActive}
          dirtyKey={`${isDaylight}-${isCutaway}-${viewMode}-${activeZone}-${isGliding}`}
        />
        <PerfDiagnosticsBridge />
        <GrhaLightingAndIBL isDaylight={isDaylight} viewMode={viewMode} />

        {/* Tower 12-Floor Envelope (Always visible as building landmark + window mullions) */}
        <GrhaTowerShellMesh
          isDaylight={isDaylight}
          viewMode={viewMode}
          isCutaway={isCutaway}
        />

        {/* Surrounding Roads, Tol Dalam Kota & Skyline Context (Always visible through L7 glass!) */}
        <GatotSubrotoCampusMesh isDaylight={isDaylight} />

        {/* Ground Gate, Monument Sign, 40 Parked Cars & Moving Traffic (Culled when deep indoors L7) */}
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

        {/* Lantai 7 (RPT Tim IT) 1:1 Interior (Culled when orbiting building exterior) */}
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
          <Floor7CctvAndNpcs
            simulationActive={simulationActive && showFloor7Interior}
            activeCctvId={activeCctvId}
            onSelectCctv={onSelectCctv}
          />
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

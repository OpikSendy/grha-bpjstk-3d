import * as THREE from "three";
import {
  CEILING_H,
  FLOOR7_Y,
  PODIUM_Y,
  TOWER_D,
  TOWER_W,
  ViewFloorMode,
} from "@/data/buildingConfig";

const L7_HALF_X = TOWER_W / 2 - 0.55; // 16.45
const L7_HALF_Z = TOWER_D / 2 - 0.55; // 16.45

// Solid central lift/stair/toilet core: X in [-5.0, +5.0], Z in [-6.0, +1.8]
const CORE_X_MIN = -5.0;
const CORE_X_MAX = 5.0;
const CORE_Z_MIN = -6.0;
const CORE_Z_MAX = 1.8;

/**
 * Returns local exterior ground elevation (m) for elevated podium deck & east/west ramps.
 */
export function getExteriorGroundY(x: number, z: number): number {
  // Elevated podium deck & drop-off forecourt
  if (x >= -22.5 && x <= 23.2 && z >= -20.0 && z <= 27.5) {
    return PODIUM_Y;
  }

  // East ascending concrete ramp (X: +16.6..+22.4, Z: 27.5..38.5)
  if (x >= 16.6 && x <= 22.4 && z > 27.5 && z <= 38.5) {
    const t = 1 - (z - 27.5) / (38.5 - 27.5);
    return THREE.MathUtils.clamp(t, 0, 1) * PODIUM_Y;
  }

  // West descent concrete ramp (X: -25.6..-22.4, Z: 27.5..38.5)
  if (x >= -25.6 && x <= -22.4 && z > 27.5 && z <= 38.5) {
    const t = 1 - (z - 27.5) / (38.5 - 27.5);
    return THREE.MathUtils.clamp(t, 0, 1) * PODIUM_Y;
  }

  return 0;
}

/**
 * Clamps free WASD / Orbit camera position inside valid walkable bounds for Lantai 7 or Exterior.
 */
export function clampCameraPosition(
  pos: THREE.Vector3,
  mode: ViewFloorMode,
  isCutaway: boolean,
): void {
  if (mode === "FLOOR_7_RPT") {
    if (isCutaway) {
      pos.y = THREE.MathUtils.clamp(pos.y, FLOOR7_Y + 4.5, FLOOR7_Y + 58.0);
      return;
    }

    pos.x = THREE.MathUtils.clamp(pos.x, -L7_HALF_X, L7_HALF_X);
    pos.z = THREE.MathUtils.clamp(pos.z, -L7_HALF_Z, L7_HALF_Z);
    pos.y = THREE.MathUtils.clamp(pos.y, FLOOR7_Y + 0.9, FLOOR7_Y + CEILING_H - 0.25);

    // Push camera out of solid Central Core box if overlapping
    if (
      pos.x > CORE_X_MIN &&
      pos.x < CORE_X_MAX &&
      pos.z > CORE_Z_MIN &&
      pos.z < CORE_Z_MAX
    ) {
      const dxMin = Math.abs(pos.x - CORE_X_MIN);
      const dxMax = Math.abs(CORE_X_MAX - pos.x);
      const dzMin = Math.abs(pos.z - CORE_Z_MIN);
      const dzMax = Math.abs(CORE_Z_MAX - pos.z);
      const best = Math.min(dxMin, dxMax, dzMin, dzMax);
      if (best === dxMin) pos.x = CORE_X_MIN;
      else if (best === dxMax) pos.x = CORE_X_MAX;
      else if (best === dzMin) pos.z = CORE_Z_MIN;
      else pos.z = CORE_Z_MAX;
    }
    return;
  }

  // Exterior & Ground Lobby (elevation-aware for podium deck + concrete ramps)
  pos.x = THREE.MathUtils.clamp(pos.x, -120, 120);
  pos.z = THREE.MathUtils.clamp(pos.z, -80, 130);
  const groundY = getExteriorGroundY(pos.x, pos.z);
  pos.y = THREE.MathUtils.clamp(pos.y, groundY + 1.5, 115);
}

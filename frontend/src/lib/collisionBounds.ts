import * as THREE from "three";
import { CEILING_H, FLOOR7_Y, TOWER_D, TOWER_W, ViewFloorMode } from "@/data/buildingConfig";

const L7_HALF_X = TOWER_W / 2 - 0.55; // 16.45
const L7_HALF_Z = TOWER_D / 2 - 0.55; // 16.45

// Solid central lift/stair/toilet core: X in [-5.0, +5.0], Z in [-6.0, +1.8]
const CORE_X_MIN = -5.0;
const CORE_X_MAX = 5.0;
const CORE_Z_MIN = -6.0;
const CORE_Z_MAX = 1.8;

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

  // Exterior & Ground Lobby
  pos.x = THREE.MathUtils.clamp(pos.x, -120, 120);
  pos.z = THREE.MathUtils.clamp(pos.z, -80, 130);
  pos.y = THREE.MathUtils.clamp(pos.y, 1.5, 110);
}

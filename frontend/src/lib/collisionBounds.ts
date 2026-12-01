import * as THREE from "three";
import {
  CEILING_H,
  DROP_OFF_Y,
  FLOOR7_Y,
  GROUND_CEILING_H,
  GROUND_Y,
  LG_CEILING_H,
  LOWER_GROUND_Y,
  TOWER_D,
  TOWER_W,
  ViewFloorMode,
} from "@/data/buildingConfig";

const FLOOR_HALF_X = TOWER_W / 2 - 0.55; // 16.45
const FLOOR_HALF_Z = TOWER_D / 2 - 0.55; // 16.45
const MOTOR_DECK_Y = 0.72;

// Solid central lift/stair/service core footprint across LG, GF & L7
const CORE_X_MIN = -5.0;
const CORE_X_MAX = 5.0;
const CORE_Z_MIN = -6.0;
const CORE_Z_MAX = 1.8;

function pushOutOfCore(pos: THREE.Vector3): void {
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
}

/**
 * Returns local exterior ground elevation (m) across lower parking, drop-off podium,
 * front pedestrian stairs #1 & #2, left wheelchair ramp, vehicle ramps, and raised rear motor deck.
 */
export function getExteriorGroundY(x: number, z: number): number {
  // Ground Lobby threshold apron & front entrance (Z: 17.4..20.0 -> GROUND_Y = +2.40m)
  if (x >= -15.5 && x <= 15.5 && z >= 17.4 && z <= 20.0) {
    return GROUND_Y;
  }

  // Front Pedestrian Stairs #2 (Drop-Off +1.80m -> Ground Lobby +2.40m, Z: 20.0..21.6)
  if (x >= -4.8 && x <= 4.8 && z > 20.0 && z <= 21.6) {
    const t = 1 - (z - 20.0) / 1.6;
    return DROP_OFF_Y + THREE.MathUtils.clamp(t, 0, 1) * (GROUND_Y - DROP_OFF_Y);
  }

  // Left Wheelchair Ramp (-X side, X: -15.5..-5.5, Z: 19.8..22.2 -> slopes +1.80m..+2.40m)
  if (x >= -15.5 && x <= -5.5 && z >= 19.8 && z <= 22.2) {
    const t = (x - -15.5) / 10.0;
    return DROP_OFF_Y + THREE.MathUtils.clamp(t, 0, 1) * (GROUND_Y - DROP_OFF_Y);
  }

  // Elevated Drop-Off Podium Deck (Y = +1.80m)
  if (x >= -22.5 && x <= 23.2 && z >= -20.0 && z <= 27.5) {
    return DROP_OFF_Y;
  }

  // Front Pedestrian Stairs #1 (Parking 0.0 -> Drop-Off +1.80m, X: -6.5..-1.5, Z: 27.5..29.8)
  if (x >= -6.5 && x <= -1.5 && z > 27.5 && z <= 29.8) {
    const t = 1 - (z - 27.5) / 2.3;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // East ascending concrete vehicle ramp (X: +16.6..+22.4, Z: 27.5..38.5)
  if (x >= 16.6 && x <= 22.4 && z > 27.5 && z <= 38.5) {
    const t = 1 - (z - 27.5) / 11.0;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // West descent concrete vehicle ramp (X: -25.6..-22.4, Z: 27.5..38.5)
  if (x >= -25.6 && x <= -22.4 && z > 27.5 && z <= 38.5) {
    const t = 1 - (z - 27.5) / 11.0;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // Raised Rear Motorcycle Parking Deck (X: -15.5..+7.5, Z: -27.6..-20.2 -> Y = +0.72m)
  if (x >= -15.5 && x <= 7.5 && z >= -27.6 && z <= -20.2) {
    return MOTOR_DECK_Y;
  }

  // West Concrete Ramp onto Rear Motorcycle Deck (X: -19.0..-15.5, Z: -27.4..-20.4)
  if (x >= -19.0 && x < -15.5 && z >= -27.4 && z <= -20.4) {
    const t = (x - -19.0) / 3.5;
    return THREE.MathUtils.clamp(t, 0, 1) * MOTOR_DECK_Y;
  }

  // Rear Exterior Steel Staircase & Connector Bridge (X: -18.2..-14.8, Z: -35.8..-32.4)
  if (x >= -18.2 && x <= -14.8 && z >= -35.8 && z <= -32.4) {
    const t = (x - -18.2) / 3.4;
    return THREE.MathUtils.clamp(t, 0, 1) * 1.1;
  }

  return 0;
}

/**
 * Clamps free WASD / Orbit camera position inside valid walkable bounds for all 4 levels.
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

    pos.x = THREE.MathUtils.clamp(pos.x, -FLOOR_HALF_X, FLOOR_HALF_X);
    pos.z = THREE.MathUtils.clamp(pos.z, -FLOOR_HALF_Z, FLOOR_HALF_Z);
    pos.y = THREE.MathUtils.clamp(pos.y, FLOOR7_Y + 0.9, FLOOR7_Y + CEILING_H - 0.25);
    pushOutOfCore(pos);
    return;
  }

  if (mode === "LOWER_GROUND") {
    pos.x = THREE.MathUtils.clamp(pos.x, -FLOOR_HALF_X, FLOOR_HALF_X + 0.4);
    pos.z = THREE.MathUtils.clamp(pos.z, -FLOOR_HALF_Z, FLOOR_HALF_Z);
    pos.y = THREE.MathUtils.clamp(
      pos.y,
      LOWER_GROUND_Y + 0.9,
      LOWER_GROUND_Y + LG_CEILING_H - 0.36,
    );
    pushOutOfCore(pos);
    return;
  }

  if (mode === "GROUND_LOBBY") {
    pos.x = THREE.MathUtils.clamp(pos.x, -FLOOR_HALF_X, FLOOR_HALF_X);
    pos.z = THREE.MathUtils.clamp(pos.z, -FLOOR_HALF_Z, 28.0);
    if (pos.z <= 17.2) {
      pos.y = THREE.MathUtils.clamp(
        pos.y,
        GROUND_Y + 0.9,
        GROUND_Y + GROUND_CEILING_H - 0.35,
      );
      pushOutOfCore(pos);
    } else {
      const groundY = getExteriorGroundY(pos.x, pos.z);
      pos.y = THREE.MathUtils.clamp(pos.y, groundY + 1.4, 24);
    }
    return;
  }

  // Exterior (elevation-aware for podium deck, ramps, front stairs & rear motor deck)
  pos.x = THREE.MathUtils.clamp(pos.x, -120, 120);
  pos.z = THREE.MathUtils.clamp(pos.z, -80, 130);
  const groundY = getExteriorGroundY(pos.x, pos.z);
  pos.y = THREE.MathUtils.clamp(pos.y, groundY + 1.5, 115);
}

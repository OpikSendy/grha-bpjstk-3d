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

  // Main Front Elevated Drop-Off Podium Deck (X: -26.2..+23.2, Z: +17.4..+27.5)
  if (x >= -26.2 && x <= 23.2 && z >= 17.4 && z <= 27.5) {
    return DROP_OFF_Y;
  }

  // East Upper Connector Deck linking Ramp 1 -> Ramp 4 (X: +23.2..+34.2, Z: +22.5..+27.5)
  if (x > 23.2 && x <= 34.2 && z >= 22.5 && z <= 27.5) {
    return DROP_OFF_Y;
  }

  // East Covered Service Bay beneath ACP bridge (X: +17.4..+23.2, Z: +12.0..+17.4)
  if (x >= 17.4 && x <= 23.2 && z >= 12.0 && z <= 17.4) {
    return DROP_OFF_Y;
  }

  // Front Pedestrian Stairs #1 (Parking 0.0 -> Drop-Off +1.80m, X: -6.5..-1.5, Z: 27.5..29.8)
  if (x >= -6.5 && x <= -1.5 && z > 27.5 && z <= 29.8) {
    const t = 1 - (z - 27.5) / 2.3;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // RAMP 1: Tanjakan Menuju Drop-Off (Front-East, X: +16.8..+22.2, Z: 27.5..38.0)
  if (x >= 16.8 && x <= 22.2 && z > 27.5 && z <= 38.0) {
    const t = 1 - (z - 27.5) / 10.5;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // RAMP 2: Turunan Arah Keluar BPJSTK (Front-West, X: -26.0..-22.8, Z: 27.5..37.0)
  if (x >= -26.0 && x <= -22.8 && z > 27.5 && z <= 37.0) {
    const t = 1 - (z - 27.5) / 9.5;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // RAMP 3: Turunan Menuju Area Rokok Samping (Mid-West, X: -23.7..-19.9, Z: 8.4..17.4)
  if (x >= -23.7 && x <= -19.9 && z >= 8.4 && z < 17.4) {
    const t = (z - 8.4) / 9.0;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
  }

  // RAMP 4: Turunan Menuju Masjid & Parkiran Mobil Sisi Kanan (East, X: +28.4..+33.8, Z: 13.0..22.5)
  if (x >= 28.4 && x <= 33.8 && z >= 13.0 && z < 22.5) {
    const t = (z - 13.0) / 9.5;
    return THREE.MathUtils.clamp(t, 0, 1) * DROP_OFF_Y;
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

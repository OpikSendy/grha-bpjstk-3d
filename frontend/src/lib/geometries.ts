import * as THREE from "three";

const geomCache = new Map<string, THREE.BufferGeometry>();
const matCache = new Map<string, THREE.MeshStandardMaterial>();

export function getBeveledPadGeometry(
  w: number,
  h: number,
  d: number,
  radius = 0.05,
  bevel = 0.02,
): THREE.BufferGeometry {
  const key = `pad|${w}|${h}|${d}|${radius}|${bevel}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const r = Math.min(radius, w * 0.45, d * 0.45);
  const hw = w / 2 - bevel;
  const hd = d / 2 - bevel;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const depth = Math.max(0.01, h - bevel * 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.center();
  g.rotateX(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Sloped concrete ramp running along +Z from (z=0, y=height) down to (z=+length, y=0.04).
 * Centered along X in [-width/2, +width/2].
 */
export function getSlopedRampGeometry(
  width: number,
  length: number,
  height: number,
): THREE.BufferGeometry {
  const key = `ramp|${width}|${length}|${height}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(length, 0);
  s.lineTo(length, 0.04);
  s.lineTo(0, height);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: false,
  });
  g.translate(0, 0, -width / 2);
  g.rotateY(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Sloped parapet / cheek wall flanking a ramp along +Z (z=0 top = height + parapetH, z=+length top = parapetH).
 */
export function getSlopedParapetGeometry(
  thickness: number,
  length: number,
  height: number,
  parapetH = 0.52,
): THREE.BufferGeometry {
  const key = `ramp_parapet|${thickness}|${length}|${height}|${parapetH}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(length, 0);
  s.lineTo(length, parapetH);
  s.lineTo(0, height + parapetH);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: false,
  });
  g.translate(0, 0, -thickness / 2);
  g.rotateY(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Chamfered 45-degree octagonal prism centered in XZ, sitting from y=0 to y=height.
 */
export function getChamferedOctagonGeometry(
  width: number,
  depth: number,
  chamfer: number,
  height: number,
): THREE.BufferGeometry {
  const key = `chamfer_oct|${width}|${depth}|${chamfer}|${height}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = width / 2;
  const hd = depth / 2;
  const c = Math.min(chamfer, hw * 0.45, hd * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + c, -hd);
  s.lineTo(hw - c, -hd);
  s.lineTo(hw, -hd + c);
  s.lineTo(hw, hd - c);
  s.lineTo(hw - c, hd);
  s.lineTo(-hw + c, hd);
  s.lineTo(-hw, hd - c);
  s.lineTo(-hw, -hd + c);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: false,
  });
  g.rotateX(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Hollow 45-degree chamfered octagonal ring (for podium cornice belt & rooftop parapet).
 * Sits from y=0 to y=height, centered in XZ.
 */
export function getChamferedRingGeometry(
  width: number,
  depth: number,
  chamfer: number,
  wallThick: number,
  height: number,
): THREE.BufferGeometry {
  const key = `chamfer_ring|${width}|${depth}|${chamfer}|${wallThick}|${height}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = width / 2;
  const hd = depth / 2;
  const c = Math.min(chamfer, hw * 0.45, hd * 0.45);

  const s = new THREE.Shape();
  s.moveTo(-hw + c, -hd);
  s.lineTo(hw - c, -hd);
  s.lineTo(hw, -hd + c);
  s.lineTo(hw, hd - c);
  s.lineTo(hw - c, hd);
  s.lineTo(-hw + c, hd);
  s.lineTo(-hw, hd - c);
  s.lineTo(-hw, -hd + c);
  s.closePath();

  const ihw = Math.max(0.5, hw - wallThick);
  const ihd = Math.max(0.5, hd - wallThick);
  const ic = Math.max(0.2, c - wallThick * 0.4142);

  const hole = new THREE.Path();
  hole.moveTo(-ihw + ic, -ihd);
  hole.lineTo(-ihw, -ihd + ic);
  hole.lineTo(-ihw, ihd - ic);
  hole.lineTo(-ihw + ic, ihd);
  hole.lineTo(ihw - ic, ihd);
  hole.lineTo(ihw, ihd - ic);
  hole.lineTo(ihw, -ihd + ic);
  hole.lineTo(ihw - ic, -ihd);
  hole.closePath();
  s.holes.push(hole);

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: false,
  });
  g.rotateX(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Hollow L-shaped 45-degree chamfered ACP corner pier shell in the (+X, -Z) quadrant
 * (rotate around Y by 0, -PI/2, PI, PI/2 to populate all 4 tower corners cleanly
 * without intruding into Floor 7 interior corner toilets).
 */
export function getChamferedCornerShellGeometry(
  halfOuter: number,
  pierSpan: number,
  chamfer: number,
  wallThick: number,
  height: number,
): THREE.BufferGeometry {
  const key = `corner_shell|${halfOuter}|${pierSpan}|${chamfer}|${wallThick}|${height}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const H = halfOuter;
  const S = halfOuter - pierSpan;
  const C = halfOuter - chamfer;
  const t = wallThick;
  const diagInset = t * 0.4142;

  const s = new THREE.Shape();
  s.moveTo(S, H);
  s.lineTo(S, H - t);
  s.lineTo(C - diagInset, H - t);
  s.lineTo(H - t, C - diagInset);
  s.lineTo(H - t, S);
  s.lineTo(H, S);
  s.lineTo(H, C);
  s.lineTo(C, H);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: false,
  });
  g.rotateX(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Recessed arched ACP crown fascia frame (South & North roof peaks):
 * Creates the signature shallow-arch opening revealing the recessed aqua-teal glass & V-Truss.
 * Local origin at bottom-center (y = 0..height), centered in X & Z.
 */
export function getRecessedCrownFrameGeometry(
  spanW: number,
  height: number,
  jambW = 2.0,
  springY = 2.35,
  archRise = 1.25,
  topCrownRise = 0.72,
  depth = 0.46,
): THREE.BufferGeometry {
  const key = `crown_arch|${spanW}|${height}|${jambW}|${springY}|${archRise}|${topCrownRise}|${depth}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = spanW / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-hw, height);
  s.quadraticCurveTo(0, height + topCrownRise, hw, height);
  s.lineTo(hw, 0);
  s.lineTo(hw - jambW, 0);
  s.lineTo(hw - jambW, springY);
  s.quadraticCurveTo(0, springY + archRise, -hw + jambW, springY);
  s.lineTo(-hw + jambW, 0);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: false,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Monolithic curved-top grey ACP Pylon Sign slab (matching Gatot Subroto street frontage).
 * Local origin at bottom-center (Y: 0..height), centered in X & Z.
 */
export function getCurvedPylonSlabGeometry(
  width = 1.85,
  height = 5.4,
  depth = 0.54,
): THREE.BufferGeometry {
  const key = `curved_pylon_slab_v3|${width}|${height}|${depth}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = width / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, height - 0.55);
  s.quadraticCurveTo(hw * 0.65, height + 0.08, -hw + 0.12, height - 0.14);
  s.quadraticCurveTo(-hw, height - 0.2, -hw, height - 0.36);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 16,
  });
  g.translate(0, 0, -depth / 2);
  geomCache.set(key, g);
  return g;
}

export function getCachedTubeGeometry(
  key: string,
  points: Array<[number, number, number]>,
  radius = 0.015,
  tubularSegments = 20,
): THREE.BufferGeometry {
  const hit = geomCache.get(key);
  if (hit) return hit;

  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    "centripetal",
    0.5,
  );
  const g = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
  geomCache.set(key, g);
  return g;
}

export function getSharedMaterial(
  key: string,
  factory: () => THREE.MeshStandardMaterial,
): THREE.MeshStandardMaterial {
  let m = matCache.get(key);
  if (!m) {
    m = factory();
    matCache.set(key, m);
  }
  return m;
}

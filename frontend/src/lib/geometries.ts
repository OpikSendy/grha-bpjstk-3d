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

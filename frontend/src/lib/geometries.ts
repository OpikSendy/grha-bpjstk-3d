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

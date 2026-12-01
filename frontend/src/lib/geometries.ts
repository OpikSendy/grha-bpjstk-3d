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

export interface BpjsEmblemGeometrySet {
  leafGeo: THREE.BufferGeometry;
  swooshGeo: THREE.BufferGeometry;
  crescentGeo: THREE.BufferGeometry;
}

/**
 * True 3D beveled ExtrudeGeometry set for the official BPJS Ketenagakerjaan emblem:
 * - Left organic green leaf (#39b54a)
 * - Center sweeping lime-yellow ribbon (#d4e119)
 * - Right cyan-blue crescent (#00a8e1)
 * Normalized to height = 1.0m centered at (0, 0), front extrusion along +Z.
 */
export function getBpjsEmblemGeometries(): BpjsEmblemGeometrySet {
  const leafKey = "bpjs_emblem_leaf_v3";
  const swooshKey = "bpjs_emblem_swoosh_v3";
  const crescentKey = "bpjs_emblem_crescent_v3";

  let leafGeo = geomCache.get(leafKey);
  let swooshGeo = geomCache.get(swooshKey);
  let crescentGeo = geomCache.get(crescentKey);

  const extrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.011,
    bevelSegments: 2,
    curveSegments: 24,
  };

  if (!leafGeo) {
    const s = new THREE.Shape();
    s.moveTo(-0.34, -0.37);
    s.bezierCurveTo(-0.62, -0.17, -0.64, 0.34, 0.07, 0.37);
    s.bezierCurveTo(0.05, 0.06, -0.09, -0.22, -0.34, -0.37);
    s.closePath();
    leafGeo = new THREE.ExtrudeGeometry(s, extrudeOpts);
    geomCache.set(leafKey, leafGeo);
  }

  if (!swooshGeo) {
    const s = new THREE.Shape();
    s.moveTo(-0.47, -0.5);
    s.bezierCurveTo(-0.02, -0.32, 0.2, 0.06, 0.21, 0.5);
    s.lineTo(0.33, 0.5);
    s.bezierCurveTo(0.32, 0.02, 0.06, -0.38, -0.47, -0.5);
    s.closePath();
    swooshGeo = new THREE.ExtrudeGeometry(s, extrudeOpts);
    geomCache.set(swooshKey, swooshGeo);
  }

  if (!crescentGeo) {
    const s = new THREE.Shape();
    s.moveTo(-0.12, -0.44);
    s.bezierCurveTo(0.28, -0.48, 0.61, -0.14, 0.45, 0.21);
    s.bezierCurveTo(0.39, -0.11, 0.18, -0.35, -0.12, -0.44);
    s.closePath();
    crescentGeo = new THREE.ExtrudeGeometry(s, extrudeOpts);
    geomCache.set(crescentKey, crescentGeo);
  }

  return { leafGeo, swooshGeo, crescentGeo };
}

/**
 * Thick curved-front (bullnose) architectural drop-off canopy fascia (matching Street View).
 * Local origin at rear-bottom (Z: 0..depth, Y: 0..thickness), centered in X.
 */
export function getBullnoseCanopyGeometry(
  width = 16.0,
  depth = 6.2,
  thickness = 0.62,
): THREE.BufferGeometry {
  const key = `bullnose_canopy_v3|${width}|${depth}|${thickness}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const r = thickness / 2;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(depth - r, 0);
  s.absarc(depth - r, r, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(0, thickness);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: false,
    curveSegments: 16,
  });
  g.translate(0, 0, -width / 2);
  g.rotateY(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Shallow arched canopy roof (used for rear motorcycle parking shelter & east VIP carport).
 * Centered in X & Z, arch springs from y=0 up to y=archRise.
 */
export function getArchedShelterRoofGeometry(
  spanX: number,
  lengthZ: number,
  archRise = 0.55,
  thickness = 0.1,
): THREE.BufferGeometry {
  const key = `arched_shelter_v3|${spanX}|${lengthZ}|${archRise}|${thickness}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = spanX / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.quadraticCurveTo(0, archRise, hw, 0);
  s.lineTo(hw, thickness);
  s.quadraticCurveTo(0, archRise + thickness, -hw, thickness);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: false,
    curveSegments: 18,
  });
  g.translate(0, 0, -lengthZ / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Sculpted curved wave gypsum ceiling soffit for LG Mosque (matching image_9b29a8.jpg).
 * Extruded along Z (lengthZ), curved wave profile across X (widthX).
 */
export function getMosqueCeilingWaveGeometry(
  widthX = 11.2,
  lengthZ = 7.6,
  dropDepth = 0.24,
): THREE.BufferGeometry {
  const key = `mosque_ceiling_wave_v3|${widthX}|${lengthZ}|${dropDepth}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const hw = widthX / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.bezierCurveTo(-hw * 0.55, -dropDepth * 1.15, -hw * 0.12, -dropDepth * 1.1, 0, -dropDepth * 0.45);
  s.bezierCurveTo(hw * 0.25, -dropDepth * 0.95, hw * 0.65, -dropDepth * 0.85, hw, 0);
  s.lineTo(hw, 0.08);
  s.lineTo(-hw, 0.08);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: lengthZ,
    bevelEnabled: false,
    curveSegments: 24,
  });
  g.translate(0, 0, -lengthZ / 2);
  geomCache.set(key, g);
  return g;
}

export function getHiAceBodyGeometry(): THREE.BufferGeometry {
  const key = "hiace_body_v1";
  const hit = geomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-2.45, 0.32);
  s.lineTo(2.45, 0.32);
  s.lineTo(2.5, 0.68);
  s.lineTo(2.38, 1.15);
  s.lineTo(1.85, 1.24);
  s.lineTo(-2.45, 1.26);
  s.lineTo(-2.5, 0.64);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.88,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.94);
  g.rotateY(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

export function getHiAceCabinGeometry(): THREE.BufferGeometry {
  const key = "hiace_cabin_v1";
  const hit = geomCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-2.35, 1.22);
  s.lineTo(1.82, 1.22);
  s.lineTo(1.32, 2.22);
  s.lineTo(-2.22, 2.22);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.86);
  g.rotateY(-Math.PI / 2);
  geomCache.set(key, g);
  return g;
}

/**
 * Sleek tapering skyscraper shaft (matches The Tower by Alam Sutera, Gatot Subroto).
 * Uses BoxGeometry vertex tapering so all 4 facade UVs remain crisp & undistorted.
 * Base sits at y = 0, top sits at y = height.
 */
export function getTaperedSkyscraperGeometry(
  baseW: number,
  baseD: number,
  topW: number,
  topD: number,
  height: number,
): THREE.BufferGeometry {
  const key = `tapered_tower_v4|${baseW}|${baseD}|${topW}|${topD}|${height}`;
  const hit = geomCache.get(key);
  if (hit) return hit;

  const g = new THREE.BoxGeometry(baseW, height, baseD, 1, 12, 1);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rx = topW / baseW;
  const rz = topD / baseD;

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + height / 2) / height;
    const sx = THREE.MathUtils.lerp(1, rx, t);
    const sz = THREE.MathUtils.lerp(1, rz, t);
    pos.setX(i, pos.getX(i) * sx);
    pos.setZ(i, pos.getZ(i) * sz);
  }
  pos.needsUpdate = true;
  g.translate(0, height / 2, 0);
  g.computeVertexNormals();
  geomCache.set(key, g);
  return g;
}

/**
 * Natural drooping EV fast-charger cable curving from SPKLU wallbox into the parked EV SUV.
 */
export function getEvChargingCableGeometry(): THREE.BufferGeometry {
  return getCachedTubeGeometry(
    "ev_spklu_cable_v4",
    [
      [-1.24, 1.05, 0.24],
      [-0.96, 0.56, 0.65],
      [-0.52, 0.48, 1.08],
      [-0.08, 0.72, 1.24],
    ],
    0.028,
    18,
  );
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

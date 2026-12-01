# TRD — Technical Architecture & 60 FPS Standards

## 1. Coordinate System & Elevations
- World Origin `(0, 0, 0)`: Center footprint of main tower at plaza elevation.
- Building orientation: `-Z` = North/Northwest back wing, `+Z` = South/Southwest front facing **Jl. Jend. Gatot Subroto**, `-X` = West/Northwest facing **Jl. Komp. Polri**, `+X` = East/Southeast facing **Graha Unilever / SE Skylight Wing**.
- Tower footprint: `34.0 m × 34.0 m` (`X: -17..+17`, `Z: -17..+17`).
- Vertical levels (`FLOOR_H = 3.8 m`): Ground `y = 0.0`, Lantai 7 `FLOOR7_Y = 26.60 m`, ceiling clear height `3.20 m` (`y_local = 3.20 m`, world `29.80 m`), 12 typical floors (`y = 7.6 .. 45.6`), Crown V-Truss (`y = 45.6 .. 51.8`).
- Ground plaza/parking extends south `Z: +17 .. +56`, Entrance Gate at `Z = +55.5, X = +10`, Jl. Gatot Subroto & Tol Dalam Kota at `Z = +58 .. +92`.

## 2. WebGL 60 FPS Optimization Architecture
- **SmartShadowManager**: `gl.shadowMap.autoUpdate = false`; triggers `needsUpdate = true` only when scene config changes (`dirtyKey`) or every 4 frames (~15 Hz) while `simulationActive === true`.
- **Smart Zone Occlusion Culling**: Uses `<group visible={...}>` instead of unmount so zone switches incur 0 ms stutter:
  - Exterior far/gate traffic & parked cars cull automatically when inspecting interior Lantai 7 rooms (`viewMode === "FLOOR_7_RPT"` and `!isCutaway` and not CCTV/gliding), while tower mullions/nearby trees remain visible through perimeter glass.
  - Micro Lantai 7 workstations/furniture cull when orbiting outside the building (`viewMode === "EXTERIOR"`).
- **GPU Instancing**:
  - Parked cars (42 cars -> ~6 `InstancedMesh`es), tropical trees -> ~4 `InstancedMesh`es, tower facade mullions & spandrels -> 2 `InstancedMesh`es.
  - Lantai 7 PSI workstations (32 seats: desk slabs, white legs, royal-blue/slate dividers, dual monitors, ergonomic chairs) & ceiling MEP (linear LED pendants, round downlights, 4-way AC diffusers, sprinklers) -> dedicated `InstancedMesh` batches.
- **Diagnostics**: `window.__GRHA_PERF__()` exposes `{ drawCalls, triangles, geometries, textures, dpr }`.

# Grha BPJS Ketenagakerjaan — 3D Digital Twin (Gatot Subroto No. 79 + Lantai 7 RPT)

Interactive real-time 3D architectural digital twin & operational workplace explorer for **Grha BPJS Ketenagakerjaan (Kantor Pusat)**, Jl. Jend. Gatot Subroto No. 79, Karet Semanggi, Setiabudi, Jakarta Selatan, featuring:

- **12-Floor Tower + Exterior Gatot Subroto Campus**: Reflective aqua-teal curtain wall, silver ACP piers, iconic curved teal V-truss crown with BPJS Ketenagakerjaan signage, southeast skylight podium, drop-off canopy, Merah Putih flagpole, terracotta *"Grha bpjamsostek"* monument sign, curved green security gate with animated barriers & pylon sign, 42 GPU-instanced parked cars, tropical trees, and Jl. Gatot Subroto / Tol Dalam Kota traffic simulation.
- **Lantai 7 (RPT — Ruang Pengelolaan Teknologi / Tim IT)**: 1:1 procedural interior modeled from real office photos/videos & floorplan:
  - Glossy Calacatta marble Lobby & Security with 3D backlit BPJS logo, backlit ceiling light panel, fluted oak desk, and rattan-pendant wood-slat Lounge.
  - Central Core (4 stainless elevators, left/right fire stairs, 2 core toilets).
  - Open-plan IT Workspaces (`PSI 1`, `PSI 2`, `PSI 3`, `PSI 4`) with grey-and-royal-blue corporate carpet, maple bench desks, blue/grey dividers, T-junction lockable credenzas, twin 65" NOC monitoring TVs, wood-slat TV wall, rolling whiteboard, and Brother printer + mini-fridge corner.
  - Executive Glass Wing (`Asdep 1–4`, `PMK`, `Deputi`), `Meeting Room`, `Deep Room` (light-oak framed partitions with hexagonal frosted privacy film), `Ruang Serbaguna`, `Pantry`, `Mushola & Wudhu`, `Locker Room`, and 3 corner toilets.
- **Interactive Applications**: Clickable Floor 7 SVG MiniMap, Searchable IT Seat Directory (`PSI 1–4`), Room Booking Modal (`Meeting Room`, `Serbaguna`, `Deep Room`), Seamless Camera Glide + WASD Collision Walk, Cutaway Top-Down inspection, Day/Night toggle, and Live CCTV POV.

## Quick Start

```powershell
cd frontend
bun install
bun run dev
```

Open `http://localhost:3006`.

Diagnostics in DevTools Console:
```js
window.__GRHA_PERF__()
```

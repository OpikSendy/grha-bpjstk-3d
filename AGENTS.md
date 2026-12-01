# Grha BPJSTK 3D Digital Twin — Engineering & Multi-Agent Contract

## 1. Tech Stack & Commands
- **Framework**: Next.js 16 (`App Router`, Turbopack, React 19) + Three.js (`@react-three/fiber`, `@react-three/drei`) + Tailwind CSS v4.
- **Runtime**: Bun (`bun install`, `bun run dev` on port `3006`, `bun x tsc --noEmit`).
- **PowerShell rule**: Use `;` (never `&&`) when chaining Windows PowerShell commands.

## 2. File-Ownership Matrix (`/teamwork` / Multi-Agent)
- **Stage A (Structural & Core Data — Lock First)**:
  - `frontend/src/data/buildingConfig.ts`, `floor7Directory.ts`, `roomBookings.ts`
  - `frontend/src/lib/textures.ts`, `geometries.ts`, `collisionBounds.ts`
  - `frontend/src/components/scene/GrhaTowerShellMesh.tsx`, `Floor7ShellMesh.tsx`
- **Stage B1 (Floor 7 IT Workspace Worker)**:
  - `frontend/src/components/floor7/OfficeInstancedFurniture.tsx`
  - `frontend/src/components/floor7/PsiWorkspacesMesh.tsx`
  - `frontend/src/components/floor7/ExecutiveOfficesMesh.tsx`
- **Stage B2 (Floor 7 Hospitality, Core & CCTV Worker)**:
  - `frontend/src/components/floor7/Floor7LobbyCoreMesh.tsx`
  - `frontend/src/components/floor7/SerbagunaPantryMusholaMesh.tsx`
  - `frontend/src/components/floor7/Floor7CctvAndNpcs.tsx`
- **Stage B3 (Exterior Gatot Subroto Worker)**:
  - `frontend/src/components/exterior/GatotSubrotoCampusMesh.tsx`
  - `frontend/src/components/exterior/GrhaGateAndSignageMesh.tsx`
  - `frontend/src/components/exterior/ExteriorInstancedAssets.tsx`
- **Stage C (Integration & UI)**:
  - `frontend/src/components/scene/GrhaScene3D.tsx`
  - `frontend/src/components/ui/TopControlBar.tsx`, `Floor7MiniMap.tsx`, `WorkspaceDirectoryDrawer.tsx`, `RoomBookingModal.tsx`
  - `frontend/src/app/page.tsx`

## 3. Non-Negotiable 3D Performance & Visual Rules
1. **GPU Instancing & Shared Caches**: Repeated workstations, chairs, monitors, ceiling linear pendants, downlights, AC diffusers, parked cars, trees, and facade mullions MUST use `THREE.InstancedMesh` or cached module-level `BufferGeometry`/`CanvasTexture`/`MeshStandardMaterial`.
2. **Zero Allocation Inside `useFrame`**: Never construct `new THREE.Vector3()`, `new THREE.Color()`, or call React `setState` inside `useFrame`.
3. **10mm Anti-Z-Fighting Delta**: Stacked horizontal surfaces (base slab -> carpet -> marble -> rugs/mats) MUST maintain explicit `0.008–0.018 m` vertical offsets; wall signage uses `polygonOffset`.
4. **Cutaway Awareness**: Ceiling slabs, suspended LED pendants, downlights, AC diffusers, and floors >= 8 MUST hide cleanly when `isCutaway === true`.
5. **Authentic Data Only**: All employee directories and room bookings MUST use diverse, realistic Indonesian names (never cliché placeholders).

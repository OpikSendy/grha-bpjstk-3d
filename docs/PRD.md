# PRD — Grha BPJS Ketenagakerjaan 3D Digital Twin (Gatot Subroto + Lantai 7 RPT)

## 1. Product Vision
An interactive 3D architectural & workplace digital twin of **Grha BPJS Ketenagakerjaan (Kantor Pusat)** at Jl. Jend. Gatot Subroto No. 79, Jakarta Selatan, bridging exterior campus visualization with an operational 1:1 interior twin of **Lantai 7 (RPT — Tim IT)**.

## 2. Target Users & Primary Flows
1. **IT Division Staff & Management (Lantai 7 RPT)**:
   - Explore open-plan IT clusters (`PSI 1`, `PSI 2`, `PSI 3`, `PSI 4`), executive offices (`Asdep 1–4`, `PMK`, `Deputi`), and shared rooms.
   - Search employees in the **Direktori Meja IT (PSI 1–4)** and click a person to glide the 3D camera directly to their workstation.
   - View & create reservations for **Meeting Room**, **Ruang Serbaguna**, and **Deep Room**, with instant status updates reflected inside the 3D scene.
2. **Visitors & Facilities / Security Operations**:
   - Inspect building exterior along Jl. Gatot Subroto, entry gate, parking plaza, main ground lobby, and vertical transition via the 4-elevator core to Lantai 7.
   - Monitor live simulated CCTV POVs across Lantai 7 Lobby, PSI IT wing, Ruang Serbaguna, and Exterior Gate.

## 3. Functional Scope (V1)
- Multi-level 3D scene switcher: `Eksterior Gatot Subroto`, `Lobby Dasar`, `Lantai 7 RPT`.
- Full WASD + mouse orbit navigation with solid collision clamping and zero-snap `SafeGlidePath` camera transitions.
- Top-down architectural **Cutaway Mode** (automatically hides floors 8–12 & Lantai 7 ceilings/pendants).
- Day / Night lighting toggle & master Simulation Hidup/Mati toggle.
- Interactive 2D SVG MiniMap synced with 3D camera telemetry.
- Interactive PSI 1–4 Desk Directory & localStorage-backed Room Booking system.

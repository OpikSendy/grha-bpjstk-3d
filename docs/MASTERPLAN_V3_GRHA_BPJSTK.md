# Masterplan V3 — Grha BPJS Ketenagakerjaan 3D Digital Twin (Gatot Subroto No. 79)

Dokumen arsitektur, kontrak elevasi 4-level, spesifikasi siteplan real-world, pipeline aset 3D logo resmi, serta standar performa 60 FPS untuk proyek **Grha BPJSTK 3D Digital Twin** (`Next.js 16 + React 19 + Three.js / React Three Fiber + Bun`).

---

## 1. Kontrak Elevasi Vertikal 4-Level (Single Source of Truth: `buildingConfig.ts`)

| Level / Struktur | Konstanta | Rentang `Y` (m) | Tinggi Ruang | Keterangan |
| :--- | :--- | :---: | :---: | :--- |
| **Lantai LG (Semi-Basement)** | `LOWER_GROUND_Y` | `-1.20 .. +1.74` | `2.94 m` | Masjid Grha BPJSTK, Bank 4 Lift LG, Wudhu/Toilet terpisah Pria & Wanita, Smoking Area, akses Parkir Dinas & Mess. |
| **Pelataran Parkir & Jalan** | — | `0.00` | — | Jl. Gatot Subroto, Tol Dalam Kota, parkir depan, Jl. Komp. Polri, parkir dinas timur. |
| **Dek Parkir Motor Belakang** | `MOTOR_DECK_Y` | `+0.72` | — | Dek paving tinggi beratap lengkung gelap + trench drain + ramp motor & tangga belakang. |
| **Dek Drop-Off Podium** | `DROP_OFF_Y` | `+1.80` | — | Dicapai via Ramp Beton Timur (kendaraan) & Tangga Depan #1 (`0.00 -> +1.80 m`). |
| **Ground Lobby (Lantai Dasar)** | `GROUND_Y` | `+2.40 .. +7.20` | `4.80 m` | Dicapai via Tangga Depan #2 (`+1.80 -> +2.40 m`) & Ramp Kursi Roda sisi kiri (`-X`). |
| **Podium Atas & Sabuk Cornice** | `PODIUM_TOP_Y` | `+7.20 .. +11.40` | `4.20 m` | Mezzanine & sabuk cornice ACP perak *chamfered*. |
| **Lantai Tipikal L3 – L6** | `FLOOR_H = 3.8` | `+11.40 .. +26.60` | `15.20 m` | 4 lantai tipikal berkaca *aqua-teal* 4-bay + 80 sirip ACP samping. |
| **Lantai 7 RPT IT (Terkunci)** | `FLOOR7_Y` | `+26.60 .. +30.40` | `3.80 m` | Interior 1:1 Tim IT (`PSI 1–4`, `Asdep 1–4`, `PMK`, `Deputi`, `Meeting`, `Deep Room`, `Serbaguna`, `Pantry`, `Mushola`, `Locker`), **selalu terlihat dari Eksterior**. |
| **Lantai L8 – L12 & Mahkota** | `TOTAL_FLOORS = 12` | `+30.40 .. +55.60` | `25.20 m` | 5 lantai + pita ACP Logo 3D BPJS + lengkung *recessed* V-Truss + rooftop MEP & 3 cincin tangki. |

**Kontrak Proteksi Sudut *Chamfered* 45°:** Kulit luar ACP menara berukuran `TOWER_OUTER_W = 35.0 m` (`CHAMFER_SIZE = 2.4 m`) memakai *L-shell* berongga `0.34 m`, menyisakan margin aman `0.65 m` dari seluruh toilet pojok Lantai 7 (`TOWER_W = 34.0 m`).

---

## 2. Siteplan Eksterior 360° Real-World (`+Z = Gatot Subroto`, `-X = Jl. Komp. Polri`, `+X = Parkir Dinas`)

* **Sisi Depan (`+Z`):** Dinding monumen terakota beralur berhuruf timbul 3D `"Grha bpjamsostek"`, pagar geser besi hitam ter-instance (tanpa kanopi hijau), palang otomatis dalam, portal pejalan kaki ACP abu, Pylon Sign monolitik lengkung beremblem 3D BPJS, 6 lampu *twin-globe* podium, 6 bonsai pangkas, Tangga #1 & #2, Ramp Kursi Roda sisi kiri, Kanopi *Bullnose* lengkung + 2 pasang tiang V-angled, JPO Gatot Subroto (`X = +33`), dan Halte TransJakarta median beratap putih panjang.
* **Sisi Kanan (`+X`):** Jalur masuk langsung ke **Parkiran Mobil Dinas Operasional & VIP Direksi/Deputi** (carport lengkung + 10 kendaraan dinas/VIP, Masjid eksterior dihapus), **Mess Supir, Satpam & OB** (kanan-belakang beratap pelana), serta **Smoking Area** berkanopi.
* **Sisi Kiri (`-X`, POV dari Jalan Utama):** Urutan melintang real-world: **Kavling & Pos Satpam Samping (`X = -27.8, Z = +40.0`)** -> **Jalan Conblock Jl. Komp. Polri (`X: -36.5..-28.0`)** -> **5 Tenda Pedagang Biru (`X = -38.4`)** -> **Sungai / Kali (`X: -46.8..-40.2`, di belakang tenda)**.
* **Sisi Belakang (`-Z`):** Koridor putar Jl. Komp. Polri dengan 3 tenda pedagang tambahan (`Z = -41.4`), tangga besi luar + papan *Assembly Point* (`X = -16.5, Z = -34.15`) menuju **Dek Parkir Motor (`Y = +0.72 m`, 35 motor instanced)** beratap lengkung gelap.

---

## 3. Arsitektur Interior 3 Lantai Aktif

1. **Lantai LG (`LowerGroundMesh.tsx` + `LgInstancedFurniture.tsx`):**
   * **Masjid Grha BPJSTK:** Menghadap Bank 4 Lift LG; karpet emerald berlis saf merah-emas-biru, plafon gelombang lengkung ber-LED cove biru, pilar tengah & mihrab berlapis *kerawangan* Islami + mimbar kayu gelap, jam jadwal sholat digital LED, dan banner doa.
   * **Sanitasi Terpisah & Akses:** Lorong kanan–kiri menuju Masjid/Lift; **Wudhu Wanita** & **Toilet Wanita berpintu terpisah** di depan-kiri; **Wudhu Pria** & **Toilet Pria terpisah dinding penuh** di belakang; **Smoking Area** & pintu akses menuju Parkir Dinas/Mess di timur.
2. **Ground Lobby (`GroundLobbyMesh.tsx` + `GroundInstancedFurniture.tsx`):**
   * **Foyer & Bank 4 Lift:** Garis pandang langsung ke 4 lift marmer Calacatta, poster pintu lift, jam dinding bundar, lis *wood-slat*, dan `<BpjsLogo3D/>` besar.
   * **Sayap Kanan — Pelayanan Cabang BPJSTK:** Plafon 3 *oculus wood-slat* bulat, fascia putih miring berlogo 3D, dinding hijau `#39b54a`, 4 bilik kaca berbingkai kayu/kuningan bernomor `1–4`, 5 lampu orb, bangku biru-oak, dan TV antrean digital.
   * **Sayap Kiri — Ruang Tunggu, Resepsionis & Bank Mandiri KCP:** 2 bangku bundar besar (`Ø 2.4 m`), meja resepsionis fluted oak-marmer, dan **Bank Mandiri KCP** (fascia `#003d79`/`#f5b800`, 3 loket Teller/CS, serta 3 mesin ATM menyala) di ujung kiri dalam.
3. **Lantai 7 RPT IT (`Floor7ShellMesh.tsx`, `Floor7LobbyCoreMesh.tsx`, `PsiWorkspacesMesh.tsx`, `ExecutiveOfficesMesh.tsx`, `SerbagunaPantryMusholaMesh.tsx`):**
   * 32 workstation IT instanced (`PSI 1–4`), direktori karyawan klik-untuk-fokus, booking real-time (`Meeting Room`, `Deep Room`, `Serbaguna`), dan diorama hidup yang selalu tampak dari eksterior.

---

## 4. Pipeline Aset 3D Logo Resmi (`BpjsLogo3D.tsx`)

* Sumber aset statis: `frontend/public/assets/bpjs-logo.png` (daun hijau `#39b54a`, pita kuning limau `#d4e119`, sabit cyan `#00a8e1`).
* **Hybrid 3D:** 3 kurva emblem di-*extrude* berbevel (`getBpjsEmblemGeometries()`, 3 draw calls), dipadukan dengan tipografi relief 3D berlapis dari aset resmi (tanpa blokir `<Suspense>`).
* Terpasang di: Mahkota Menara Selatan & Utara, Pylon Sign Monolitik, Ground Lobby Lift Hall, Fascia Pelayanan Cabang, dan Dinding Marmer Lobby Lantai 7.

---

## 5. Sistem Kamera, Navigasi 4-Level & Guardrail 60 FPS

* **4 Mode Level + MiniMap Multi-Lantai (`LG` / `GF` / `L7`):** Beralih instan lewat `TopControlBar` atau klik langsung poligon ruangan di `Floor7MiniMap` (`Denah 4L`).
* **7 Feed Live CCTV PTZ (`CAM-01` s.d. `CAM-07`):** `Gerbang Gatot Subroto`, `Ground Lobby`, `Pelayanan Cabang`, `Masjid LG`, `Lobby L7`, `Open Plan PSI`, dan `Ruang Serbaguna L7`.
* **4-Level Strict Visibility Culling:** Menggunakan `visible={...}` tanpa unmount (0 ms stutter). Maksimal 3 `pointLight` aktif hanya pada lantai interior yang sedang dikunjungi (`0 pointLight` di eksterior).
* **Shadow & IBL Budget:** `SmartShadowManager` (`2048x2048`, 15 Hz saat simulasi hidup, 0 Hz saat jeda) + `Environment` terkunci 128px `frames={1}` per toggle Siang/Malam.
* **Target Audit (`window.__GRHA_PERF__()`):**
  * FPS `>= 55 FPS` (`avgFrameMs <= 18.2 ms`)
  * Draw Calls: `<= 750` (Eksterior dengan L7 + GF showcase aktif) | `<= 450` (Lantai LG) | `<= 500` (Ground Lobby & Lantai 7)
  * Zero TypeScript errors (`bun x tsc --noEmit`)

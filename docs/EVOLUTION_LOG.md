# Grha BPJSTK 3D — Autonomous Evolution Log & Guardrails

Dokumen ini menjadi catatan permanen dan panduan kerja untuk siklus **Autonomous Daily Polish** (`auto/daily-polish`) dan **Weekly Merge** (`main`).

---

## 1. Aturan Main Autonomous Polish (Wajib Dibaca Setiap Run)

1. **Branching & Git Workflow:**
   - Seluruh pengembangan harian WAJIB dilakukan di feature branch `auto/daily-polish` (`git checkout auto/daily-polish`).
   - DILARANG mengubah struktur elevasi 4-level yang sudah terkunci (`LOWER_GROUND_Y = -1.2`, `DROP_OFF_Y = 1.8`, `GROUND_Y = 2.4`, `FLOOR7_Y = 26.6`) maupun posisi 4 ramp & tembok batas timur lurus (`X = +29.5`).
   - Setiap kali 1 siklus lolos verifikasi penuh (`bun x tsc --noEmit` + `bun run build`), commit & push ke `origin/auto/daily-polish`, lalu **langsung merge ke `main`** (`git merge --no-ff auto/daily-polish` atau fast-forward) dan `git push origin main` agar kontribusi harian langsung tercatat di grafik GitHub.
2. **Skop 1 Micro-Upgrade Realistis per Run:**
   - Pilih **1 peningkatan terukur** yang belum pernah dikerjakan di tabel Log di bawah.
   - Boleh melakukan riset referensi nyata (`search_web`) untuk detail interior/arsitektur/furnitur kantor modern Jakarta & BUMN (tekstur karpet, pola keramik, perabotan pantry, aksesoris ruang kerja PSI, detail ruang rapat, detail Pelayanan Cabang, detail Masjid LG & Wudhu, atau micro-props eksterior).
   - **Anti AI Slop:** Semua objek harus realistis, proporsional, dan fungsional secara arsitektural.
3. **Guardrail Performa 60 FPS (Wajib):**
   - Objek berulang WAJIB menggunakan `THREE.InstancedMesh` + geometri/material/tekstur ter-cache (`geometries.ts`, `textures.ts`).
   - DILARANG alokasi objek (`new THREE.Vector3()`, `new THREE.Color()`, dll.) atau `setState` di dalam `useFrame`.
   - Jaga offset vertikal `0.008–0.018 m` untuk permukaan bertumpuk (anti Z-fighting) dan `polygonOffset` untuk signage/stiker.
   - DILARANG menambah `pointLight` di eksterior; maksimal 3 `pointLight` per lantai interior.
   - Elemen plafon/gantung Lantai 7 wajib menghormati `isCutaway`.
4. **Hard Verification Gate:**
   - Sebelum commit, WAJIB lolos `cd frontend; bun x tsc --noEmit` dan `bun run build` (PowerShell chaining memakai `;`).
   - Jika gagal dan tidak terselesaikan dalam 2 percobaan, batalkan perubahan (`git checkout -- .`) dan catat kegagalan tanpa melakukan push.

---

## 2. Pool Ide Micro-Improvement (Bebas Dikembangkan & Diperluas)

- **Lantai 7 (RPT IT):** Tekstur & pola karpet tile perkantoran yang lebih detail, aksesoris meja kerja PSI (monitor arm, notebook, mug/tumbler, desk lamp, kabel rapi), detail Pantry (coffee machine, dispenser galon bawah, microwave, rak cangkir, kulkas 2 pintu), detail Ruang Meeting & Deep Room (teleconference bar, meja kaca/kayu ber-power grommet, whiteboard kaca + spidol), detail Mushola & Locker L7.
- **Ground Lobby (GF):** Tekstur karpet/keset foyer, mesin kiosk antrean tiket Pelayanan Cabang, rak brosur BPJSTK, tanaman pot keramik indoor, detail bilik ATM Bank Mandiri (stiker EDC, tempat sampah struk, partisi privasi), detail meja resepsionis (telepon IP, monitor, buku tamu).
- **Lantai LG (Masjid & Serambi):** Tekstur karpet Masjid dengan motif saf & ornamen lebih kaya, rak Al-Qur'an kayu jati, rak sepatu/sandal serambi, detail area Wudhu (keran stainless, pijakan anti-slip, cermin & wastafel toilet), papan pengumuman jadwal Jumat/kajian.
- **Eksterior & Streetscape:** Micro-props realistis (tempat sampah pilah 3 warna, rambu parkir disabilitas & marka zebra cross, detail pos satpam & meja buku tamu, detail halte TransJakarta Widya Chandra 913, detail bangku & tanaman di area merokok/taman samping).

---

## 3. Riwayat Evolusi (`EVOLUTION_LOG`)

| Tanggal | Branch | Commit | Area | Ringkasan Peningkatan & Referensi |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-03 | `main` | *init* | Setup | Inisialisasi Autonomous Daily Polish (`auto/daily-polish`, 2x/hari 09:00 & 14:00 WIB) dan Weekly Merge setiap Minggu 10:00 WIB. |
| 2026-12-03 | `auto/daily-polish` | `7e2a5ad` | Lantai 7 · Karpet | Upgrade `getCorporateCarpetTexture()` menjadi modul karpet tile 50×50 cm *quarter-turn* dengan serat *tufted loop-pile*, variasi tone arang antar ubin, serta aksen garis *royal-blue & teal* bertekstur anyaman (0 draw call tambahan). |
| 2026-12-04 | `auto/daily-polish` | `6116d25` | Ground Lobby · Foyer & Resepsionis | Tambah keset foyer masuk bertekstur coir (`y=+0.022`, 12 mm di atas marmer), rak brosur program BPJSTK (`JHT/JKP/JKK/JKM`), detail meja resepsionis (IP phone, buku tamu, card reader, 2 kursi staf), slot tiket kiosk antrean, dan tekstur daun tropis pada tanaman bangku bundar. |
| 2026-12-04 | `auto/daily-polish` | `6ec8850` | Lantai LG · Masjid & Serambi | Tambah detail rak Al-Qur'an bertingkat beserta mushaf berlis emas, kotak infaq kayu jati-kuningan, 2 rak sepatu/sandal kayu 3-tingkat beralas keset anti-slip di serambi, dan papan jadwal kajian & Khutbah Jumat. |
| 2026-12-06 | `auto/daily-polish` | `ca290a2` | Eksterior · Streetscape & Safety | Tambah marka zebra cross penyeberangan pejalan kaki (`InstancedMesh`, drop-off podium & lorong parkir depan), 4 stasiun tempat sampah pilah 3 warna (Organik/Anorganik/B3), serta 2 cermin cembung lalu lintas (*convex safety mirror*) di tikungan Ramp 4 & Gerbang Samping. |
| 2026-12-07 | `auto/daily-polish` | *pending* | Lantai 7 · Workstation PSI | Tambah 3 aksesoris meja kerja IT tim PSI 1–4 (`InstancedMesh`): alas felt keyboard/mouse (`desk mat`), botol tumbler stainless multi-warna, dan buku catatan kerja (*notebook*) dengan variasi sudut alami (+3 draw call total). |
| 2026-12-07 | `auto/daily-polish` | *pending* | Lantai 7 · Pantry Coffee Corner | Tambah sudut kopi realistis di countertop utara Pantry (`PantryCoffeeCorner`): mesin espresso kantor ber-bean hopper, teko listrik stainless, rak pohon cangkir kayu oak, serta 6 cangkir keramik & 3 stoples kopi/teh/gula bertutup oak (`InstancedMesh`). |

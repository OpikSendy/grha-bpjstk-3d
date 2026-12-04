"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { LOWER_GROUND_Y, TOWER_D, TOWER_W, ZoneId } from "@/data/buildingConfig";
import { getMosqueCeilingWaveGeometry } from "@/lib/geometries";
import {
  createSignTexture,
  getArabicCalligraphyScrollTexture,
  getCalacattaMarbleTexture,
  getDigitalPrayerClockTexture,
  getIslamicKerawanganTexture,
  getLgMosqueCarpetTexture,
  getLightOakTexture,
  getWallClockTexture,
  getWalnutTexture,
} from "@/lib/textures";
import { LgInstancedFurniture } from "./LgInstancedFurniture";

export interface LowerGroundMeshProps {
  isDaylight: boolean;
  onSelectZone?: (zone: ZoneId) => void;
}

const LG_H = 2.94; // World top = -1.20 + 2.94 = +1.74m (6cm clear below Ground Lobby slab underside +1.80m)
const LIFT_X_POSITIONS = [-3.3, -1.1, 1.1, 3.3];

function LgPorcelainToilet({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.16, 0.04]}>
        <cylinderGeometry args={[0.14, 0.11, 0.32, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.35, 0.07]} scale={[0.92, 0.45, 1.18]}>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.56, -0.17]}>
        <boxGeometry args={[0.35, 0.34, 0.15]} />
        <meshStandardMaterial color="#ffffff" roughness={0.16} />
      </mesh>
    </group>
  );
}

/**
 * Phase V3-4 Authentic Lower Ground (Lantai LG, Y = -1.20m) Interior:
 * - Masjid Grha BPJSTK directly facing the 4-Lift Bank:
 *   Emerald carpet w/ ornate red-gold-navy saf bands, sculpted curved wave ceiling w/ blue indirect cove,
 *   central kerawangan-clad pillar + wall clock, arched kerawangan mihrab + dark-wood mimbar,
 *   digital LED prayer schedule clock, dark wood door & framed doa banner (matching image_9b29a8.jpg)
 * - Left & Right wide access corridors linking rear/side access directly to Masjid & 4-Lift Serambi
 * - Front-Left: Women's Wudhu & Women's Toilet with COMPLETELY SEPARATE DOORS
 * - Rear: Men's Wudhu & Men's Toilet separated by full solid wall & independent entries
 * - East Wing: Semi-Ventilated Smoking Lounge + Direct Corridor to East Operational/VIP Parking & Rear Mess
 */
export function LowerGroundMesh({ isDaylight, onSelectZone }: LowerGroundMeshProps) {
  const marbleTex = useMemo(() => getCalacattaMarbleTexture(), []);
  const oakTex = useMemo(() => getLightOakTexture(), []);
  const walnutTex = useMemo(() => getWalnutTexture(), []);
  const mosqueCarpetTex = useMemo(() => getLgMosqueCarpetTexture(), []);
  const kerawanganTex = useMemo(() => getIslamicKerawanganTexture(), []);
  const prayerClockTex = useMemo(() => getDigitalPrayerClockTexture(), []);
  const doaBannerTex = useMemo(() => getArabicCalligraphyScrollTexture(), []);
  const pillarClockTex = useMemo(() => getWallClockTexture(), []);

  const ceilingWaveGeo = useMemo(() => getMosqueCeilingWaveGeometry(11.4, 7.2, 0.24), []);

  const floorLgTex = useMemo(
    () =>
      createSignTexture("LG", {
        width: 128,
        height: 96,
        bg: "#0f172a",
        fg: "#34d399",
        border: "#334155",
        fontSize: 52,
      }),
    [],
  );

  const masjidSignTex = useMemo(
    () =>
      createSignTexture("MASJID GRHA BPJSTK", {
        width: 640,
        height: 128,
        bg: "#064e3b",
        fg: "#fef3c7",
        border: "#d4af37",
        fontSize: 40,
        subText: "LANTAI LG · RUANG SHOLAT UTAMA",
      }),
    [],
  );

  const kajianSignTex = useMemo(
    () =>
      createSignTexture("JADWAL KAJIAN & JUMAT", {
        width: 512,
        height: 256,
        bg: "#064e3b",
        fg: "#fef3c7",
        border: "#d4af37",
        fontSize: 30,
        subText: "SENIN & KAMIS 12:15 · JUMAT 11:55 WIB",
      }),
    [],
  );

  const wudhuWanitaSignTex = useMemo(
    () =>
      createSignTexture("WUDHU WANITA", {
        width: 384,
        height: 112,
        bg: "#0f766e",
        fg: "#ffffff",
        border: "#99f6e4",
        fontSize: 34,
        subText: "PINTU KHUSUS WUDHU",
      }),
    [],
  );

  const toiletWanitaSignTex = useMemo(
    () =>
      createSignTexture("TOILET WANITA", {
        width: 384,
        height: 112,
        bg: "#1e293b",
        fg: "#f8fafc",
        border: "#f472b6",
        fontSize: 34,
        subText: "AKSES TERPISAH",
      }),
    [],
  );

  const wudhuPriaSignTex = useMemo(
    () =>
      createSignTexture("WUDHU PRIA", {
        width: 384,
        height: 112,
        bg: "#0f766e",
        fg: "#ffffff",
        border: "#99f6e4",
        fontSize: 36,
        subText: "AREA BELAKANG",
      }),
    [],
  );

  const toiletPriaSignTex = useMemo(
    () =>
      createSignTexture("TOILET PRIA", {
        width: 384,
        height: 112,
        bg: "#1e293b",
        fg: "#f8fafc",
        border: "#38bdf8",
        fontSize: 36,
        subText: "TERPISAH DARI WUDHU",
      }),
    [],
  );

  const smokingSignTex = useMemo(
    () =>
      createSignTexture("SMOKING AREA · LG", {
        width: 384,
        height: 112,
        bg: "#334155",
        fg: "#fef3c7",
        border: "#f59e0b",
        fontSize: 32,
        subText: "KURSI MEROKOK & VENTILASI",
      }),
    [],
  );

  const eastExitSignTex = useMemo(
    () =>
      createSignTexture("PARKIR MOBIL & LOADING ▶", {
        width: 512,
        height: 112,
        bg: "#14532d",
        fg: "#ffffff",
        border: "#86efac",
        fontSize: 30,
        subText: "PINTU AKSES MASJID · HIACE · MESS",
      }),
    [],
  );

  const wallColor = isDaylight ? "#eae6df" : "#cbd5e1";

  return (
    <group position={[0, LOWER_GROUND_Y, 0]}>
      {/* ==================== 1. LG FLOOR SLAB, PERIMETER ENCLOSURE & CEILING ==================== */}
      {/* Structural Concrete Sub-Slab */}
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[TOWER_W, 0.24, TOWER_D]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.86} />
      </mesh>
      {/* Main LG Light Granite / Marble Corridor & Serambi Floor (y = +0.01) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[TOWER_W - 0.4, TOWER_D - 0.4]} />
        <meshStandardMaterial
          map={marbleTex || undefined}
          color="#f1f5f9"
          roughness={0.22}
          metalness={0.04}
        />
      </mesh>
      {/* LG Perimeter Outer Concrete Walls (X = ±16.8, Z = ±16.8, H = LG_H) */}
      <mesh position={[0, LG_H / 2, 16.8]} receiveShadow>
        <boxGeometry args={[TOWER_W - 0.2, LG_H, 0.24]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, LG_H / 2, -16.8]} receiveShadow>
        <boxGeometry args={[TOWER_W - 0.2, LG_H, 0.24]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      <mesh position={[-16.8, LG_H / 2, 0]} receiveShadow>
        <boxGeometry args={[0.24, LG_H, TOWER_D - 0.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      {/* East Perimeter Wall with Ventilation Louver Cutout at Smoking Lounge & Operational Exit */}
      <mesh position={[16.8, LG_H / 2, -9.8]} receiveShadow>
        <boxGeometry args={[0.24, LG_H, 14.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      <mesh position={[16.8, 0.55, 9.6]} receiveShadow>
        <boxGeometry args={[0.24, 1.1, 14.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      <mesh position={[16.8, 2.0, 9.6]}>
        <boxGeometry args={[0.14, 1.75, 14.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.45} />
      </mesh>

      {/* Main LG Flat Gypsum Ceiling Slab (y = LG_H = 2.94m -> world +1.74m) */}
      <mesh position={[0, LG_H, 0]}>
        <boxGeometry args={[TOWER_W - 0.4, 0.08, TOWER_D - 0.4]} />
        <meshStandardMaterial color="#eef1f4" roughness={0.86} />
      </mesh>

      {/* ==================== 2. CENTRAL CORE: BANK 4 LIFT LG (FACING DIRECTLY TOWARD MASJID) ==================== */}
      <group>
        {/* Solid Core Enclosure (X: -5.2..+5.2, Z: -6.0..+1.5) */}
        <mesh position={[0, LG_H / 2, -2.25]} castShadow receiveShadow>
          <boxGeometry args={[10.4, LG_H, 7.5]} />
          <meshStandardMaterial
            map={marbleTex || undefined}
            color="#f8fafc"
            roughness={0.22}
            metalness={0.04}
          />
        </mesh>

        {/* 4 Brushed Stainless Elevator Doors at Z = +1.52 facing Masjid Entrance (+Z) */}
        {LIFT_X_POSITIONS.map((lx, idx) => (
          <group key={`lglift-${idx}`} position={[lx, 0, 1.52]}>
            <mesh position={[-0.72, 1.15, 0.02]}>
              <boxGeometry args={[0.1, 2.3, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0.72, 1.15, 0.02]}>
              <boxGeometry args={[0.1, 2.3, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 2.27, 0.02]}>
              <boxGeometry args={[1.54, 0.1, 0.08]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[-0.34, 1.11, 0.005]}>
              <boxGeometry args={[0.66, 2.2, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0.34, 1.11, 0.005]}>
              <boxGeometry args={[0.66, 2.2, 0.028]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Digital "LG" Floor Indicator */}
            <mesh position={[0, 2.46, 0.03]}>
              <boxGeometry args={[0.3, 0.16, 0.028]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} />
            </mesh>
            {floorLgTex && (
              <mesh position={[0, 2.46, 0.046]}>
                <planeGeometry args={[0.25, 0.13]} />
                <meshBasicMaterial map={floorLgTex} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* ==================== 3. MASJID GRHA BPJSTK (X: -8.5..+8.5, Z: +6.2..+15.8 — MATCHING image_9b29a8.jpg) ==================== */}
      <group>
        {/* Emerald-Green Prayer Carpet with Ornate Red-Gold-Navy Saf Bands (y = +0.022) */}
        <mesh
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          position={[0, 0.022, 11.0]}
          receiveShadow
        >
          <planeGeometry args={[9.4, 16.8]} />
          <meshStandardMaterial
            map={mosqueCarpetTex || undefined}
            color="#ffffff"
            roughness={0.92}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Mosque Perimeter Partition Walls with Wide Front Entry facing Lift Serambi (Z = +6.2) */}
        {/* North-West Mosque Wall (X: -8.5..-2.6, Z = +6.2) */}
        <mesh position={[-5.55, LG_H / 2, 6.2]} castShadow receiveShadow>
          <boxGeometry args={[5.9, LG_H, 0.18]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        {/* North-East Mosque Wall (X: +2.6..+8.5, Z = +6.2) */}
        <mesh position={[5.55, LG_H / 2, 6.2]} castShadow receiveShadow>
          <boxGeometry args={[5.9, LG_H, 0.18]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        {/* Entrance Arch Header & Mosque Nameplate facing 4-Lift Serambi */}
        <mesh position={[0, 2.66, 6.2]}>
          <boxGeometry args={[5.2, 0.56, 0.22]} />
          <meshStandardMaterial color={wallColor} roughness={0.72} />
        </mesh>
        {masjidSignTex && (
          <mesh
            position={[0, 2.66, 6.08]}
            rotation={[0, Math.PI, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectZone?.("LG_MASJID");
            }}
          >
            <planeGeometry args={[2.9, 0.44]} />
            <meshBasicMaterial map={masjidSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* West Qibla Wall (X = -8.5) & East Mosque Wall (X = +8.5, with secondary corridor doorway) */}
        <mesh position={[-8.5, LG_H / 2, 11.0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, LG_H, 9.6]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[8.5, LG_H / 2, 13.0]} castShadow receiveShadow>
          <boxGeometry args={[0.18, LG_H, 5.6]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[8.5, LG_H / 2, 7.2]} castShadow receiveShadow>
          <boxGeometry args={[0.18, LG_H, 2.0]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>

        {/* Sculpted Curved Wave Dropped Ceiling + Blue Indirect LED Cove Strip (image_9b29a8.jpg) */}
        <mesh
          geometry={ceilingWaveGeo}
          position={[-1.0, LG_H - 0.04, 11.2]}
          receiveShadow
        >
          <meshStandardMaterial color="#f1f5f9" roughness={0.74} />
        </mesh>
        {/* Signature Blue Indirect Ceiling Cove Light Strip tucked above wave */}
        <mesh position={[-4.2, LG_H - 0.14, 11.2]}>
          <boxGeometry args={[0.26, 0.04, 4.6]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#2563eb"
            emissiveIntensity={isDaylight ? 1.35 : 1.95}
          />
        </mesh>

        {/* Central Square Structural Column Clad in Islamic Kerawangan Lattice + Round Wall Clock (image_9b29a8.jpg) */}
        <group position={[-2.9, 0, 11.2]}>
          <mesh position={[0, LG_H / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.28, LG_H, 1.28]} />
            <meshStandardMaterial
              map={kerawanganTex || undefined}
              color="#f8f2e4"
              roughness={0.58}
            />
          </mesh>
          {/* Warm oak corner trim strips */}
          {[
            [-0.64, -0.64],
            [0.64, -0.64],
            [-0.64, 0.64],
            [0.64, 0.64],
          ].map(([cx, cz], ci) => (
            <mesh key={`kcol-${ci}`} position={[cx, LG_H / 2, cz]}>
              <boxGeometry args={[0.06, LG_H, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.48} />
            </mesh>
          ))}
          {/* Round White Mosque Clock mounted high on column face (+X) */}
          {pillarClockTex && (
            <mesh position={[0.655, 2.25, 0]} rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[0.22, 20]} />
              <meshBasicMaterial map={pillarClockTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* Arched Kerawangan Mihrab Niche & Dark-Wood Mimbar on West Qibla Wall (X = -8.35, Z = +11.2) */}
        <group position={[-8.35, 0, 11.2]}>
          {/* Flanking Full-Height Islamic Kerawangan Lattice Panels */}
          <mesh position={[0.04, LG_H / 2, -2.55]} castShadow>
            <boxGeometry args={[0.14, LG_H, 2.45]} />
            <meshStandardMaterial map={kerawanganTex || undefined} color="#f8f2e4" roughness={0.55} />
          </mesh>
          <mesh position={[0.04, LG_H / 2, 2.55]} castShadow>
            <boxGeometry args={[0.14, LG_H, 2.45]} />
            <meshStandardMaterial map={kerawanganTex || undefined} color="#f8f2e4" roughness={0.55} />
          </mesh>
          {/* Upper Arched Kerawangan Fascia Spandrel above Mihrab */}
          <mesh position={[0.04, 2.56, 0]}>
            <boxGeometry args={[0.14, 0.72, 2.7]} />
            <meshStandardMaterial map={kerawanganTex || undefined} color="#f8f2e4" roughness={0.55} />
          </mesh>
          {/* Warm Backlit Cream Mihrab Inner Backwall */}
          <mesh position={[-0.02, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.55, 2.25]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fde68a"
              emissiveIntensity={isDaylight ? 0.32 : 0.65}
              roughness={0.62}
            />
          </mesh>
          {/* Mihrab Warm Cove Light Bar */}
          <mesh position={[0.02, 2.22, 0]}>
            <boxGeometry args={[0.08, 0.04, 2.4]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={1.4} />
          </mesh>

          {/* Dark-Wood Sculpted Hourglass Mimbar Podium + Mic Stand (image_9b29a8.jpg) */}
          <group position={[0.56, 0, 0.08]}>
            <mesh position={[0, 0.06, 0]} castShadow>
              <boxGeometry args={[0.62, 0.12, 0.72]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#3b2214" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0.56, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.16, 0.92, 14]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#452717" roughness={0.42} />
            </mesh>
            <mesh position={[0, 1.06, 0]} rotation={[0, 0, -0.18]} castShadow>
              <boxGeometry args={[0.54, 0.06, 0.76]} />
              <meshStandardMaterial map={walnutTex || undefined} color="#3b2214" roughness={0.38} />
            </mesh>
            {/* Slim Black Microphone Stand beside Mimbar */}
            <mesh position={[-0.1, 0.66, 0.52]}>
              <cylinderGeometry args={[0.012, 0.014, 1.32, 8]} />
              <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        </group>

        {/* Right-of-Mihrab North Mosque Wall Details: Dark Wood Door, Digital Prayer Clock, Lectern & Doa Banner */}
        <group position={[0, 0, 6.32]}>
          {/* Dark Brown Timber Service/Imam Door */}
          <mesh position={[-5.75, 1.08, 0]} castShadow>
            <boxGeometry args={[1.0, 2.16, 0.06]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#4a2b18" roughness={0.46} />
          </mesh>
          {/* Digital LED Prayer Schedule Board ("Jam Jadwal Sholat Digital") */}
          <group position={[-4.05, 2.28, 0.04]}>
            <mesh>
              <boxGeometry args={[1.68, 0.62, 0.05]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} />
            </mesh>
            {prayerClockTex && (
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[1.6, 0.56]} />
                <meshStandardMaterial
                  map={prayerClockTex}
                  emissiveMap={prayerClockTex}
                  emissive="#ffffff"
                  emissiveIntensity={0.85}
                  polygonOffset
                  polygonOffsetFactor={-2}
                />
              </mesh>
            )}
          </group>
          {/* Dark-Wood Imam / Takmir Desk & Chair beneath Digital Clock */}
          <mesh position={[-4.15, 0.44, 0.42]} castShadow>
            <boxGeometry args={[1.05, 0.88, 0.56]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#3b2214" roughness={0.46} />
          </mesh>
          {/* Framed Green-Bordered Arabic Doa Banner */}
          {doaBannerTex && (
            <mesh position={[-7.25, 1.48, 0.03]}>
              <planeGeometry args={[0.92, 1.84]} />
              <meshBasicMaterial map={doaBannerTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>

        {/* Women's Shaf Wooden Privacy Divider Screen (Hijab Shaf) & Detailed Quran Storage Shelf */}
        <group position={[3.6, 0, 13.8]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[5.4, 1.68, 0.06]} />
            <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.71, 0]}>
            <boxGeometry args={[5.46, 0.06, 0.09]} />
            <meshStandardMaterial color="#8c5828" roughness={0.44} />
          </mesh>
        </group>

        {/* Detailed Multi-Tiered Al-Qur'an & Mukena Shelf (X = 7.8, Z = 10.2) */}
        <group position={[7.8, 0, 10.2]}>
          <mesh position={[0.16, 0.68, 0]} castShadow>
            <boxGeometry args={[0.06, 1.36, 2.2]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.5} />
          </mesh>
          {[-1.06, 1.06].map((sz, si) => (
            <mesh key={`qside-${si}`} position={[0, 0.68, sz]} castShadow>
              <boxGeometry args={[0.38, 1.36, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.48} />
            </mesh>
          ))}
          {[0.12, 0.52, 0.92, 1.32].map((sy, yi) => (
            <mesh key={`qsh-${yi}`} position={[0, sy, 0]} castShadow>
              <boxGeometry args={[0.36, 0.04, 2.12]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d6b382" roughness={0.48} />
            </mesh>
          ))}
          {/* Neatly Stacked Al-Qur'an Mushaf Rows */}
          {[0.54, 0.94].map((qy, qi) => (
            <mesh key={`quran-row-${qi}`} position={[-0.02, qy + 0.12, -0.35]}>
              <boxGeometry args={[0.22, 0.22, 1.1]} />
              <meshStandardMaterial color={qi === 0 ? "#065f46" : "#14532d"} roughness={0.62} />
            </mesh>
          ))}
          {/* Gold Trim Spine Accent on Mushaf */}
          {[0.54, 0.94].map((qy, qi) => (
            <mesh key={`quran-gold-${qi}`} position={[-0.135, qy + 0.12, -0.35]}>
              <boxGeometry args={[0.012, 0.18, 1.06]} />
              <meshStandardMaterial color="#d4af37" metalness={0.55} roughness={0.32} />
            </mesh>
          ))}
        </group>

        {/* Teak & Glass Charity / Kotak Infaq Box inside Right Mosque Entry (X = 4.2, Z = 6.6) */}
        <group position={[4.2, 0, 6.6]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.46, 0.88, 0.46]} />
            <meshStandardMaterial map={oakTex || undefined} color="#7c4a21" roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.5, 0.04, 0.5]} />
            <meshStandardMaterial color="#d4af37" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.925, 0]}>
            <boxGeometry args={[0.16, 0.015, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </group>

        {/* 2 Three-Tier Wooden Shoe & Sandal Racks flanking Masjid Entrance in Serambi (Z = 5.78) */}
        {[-5.4, 5.4].map((rx, ri) => (
          <group key={`shoerack-${ri}`} position={[rx, 0, 5.78]}>
            {/* Anti-slip dark rubber mat underneath rack (y = +0.018 -> 8mm above floor 0.01) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
              <planeGeometry args={[1.9, 0.56]} />
              <meshStandardMaterial color="#1e293b" roughness={0.92} />
            </mesh>
            {[-0.86, 0.86].map((px, pi) => (
              <mesh key={`srleg-${pi}`} position={[px, 0.44, 0]} castShadow>
                <boxGeometry args={[0.06, 0.88, 0.36]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.52} />
              </mesh>
            ))}
            {[0.18, 0.48, 0.78].map((sy, yi) => (
              <mesh key={`srshelf-${yi}`} position={[0, sy, 0]} castShadow>
                <boxGeometry args={[1.68, 0.04, 0.34]} />
                <meshStandardMaterial map={oakTex || undefined} color="#caa06b" roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Papan Informasi Jadwal Kajian & Khutbah Jumat on Left Serambi Wall (X = -5.6, Z = 6.08) */}
        {kajianSignTex && (
          <group position={[-5.6, 1.55, 6.06]}>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[1.28, 0.68, 0.04]} />
              <meshStandardMaterial color="#8c5828" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, -0.024]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.18, 0.58]} />
              <meshBasicMaterial map={kajianSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== 4. FRONT-LEFT: WUDHU PEREMPUAN & TOILET PEREMPUAN (PINTU TERPISAH!) ==================== */}
      <group>
        {/* Non-Slip Wet Ceramic Floor covering both Front-Left Wet Rooms (y = +0.018) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.55, 0.018, 9.0]} receiveShadow>
          <planeGeometry args={[4.1, 11.6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.34} />
        </mesh>

        {/* Corridor Partition Wall at X = -12.5 with TWO DISTINCT SEPARATED DOORWAYS */}
        {/* Segment A (South of Women's Wudhu Door, Z: 12.4..14.8) */}
        <mesh position={[-12.5, LG_H / 2, 13.6]} receiveShadow>
          <boxGeometry args={[0.16, LG_H, 2.4]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        {/* Segment B (Between Women's Wudhu Door & Women's Toilet Door, Z: 6.6..10.8) */}
        <mesh position={[-12.5, LG_H / 2, 8.7]} receiveShadow>
          <boxGeometry args={[0.16, LG_H, 4.2]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        {/* Segment C (North of Women's Toilet Door, Z: 3.2..5.0) */}
        <mesh position={[-12.5, LG_H / 2, 4.1]} receiveShadow>
          <boxGeometry args={[0.16, LG_H, 1.8]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>

        {/* FULL SOLID DIVIDER WALL separating Women's Wudhu (Z>8.35) & Women's Toilet (Z<8.35) */}
        <mesh position={[-14.6, LG_H / 2, 8.35]} receiveShadow>
          <boxGeometry args={[4.2, LG_H, 0.18]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        {/* North & South End Walls of Front-Left Wet Block */}
        <mesh position={[-14.6, LG_H / 2, 3.2]} receiveShadow>
          <boxGeometry args={[4.2, LG_H, 0.16]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[-14.6, LG_H / 2, 14.8]} receiveShadow>
          <boxGeometry args={[4.2, LG_H, 0.16]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>

        {/* Door #1 (Z = +11.6): Dedicated Women's Wudhu Entrance + Signage */}
        <mesh position={[-12.5, 2.58, 11.6]}>
          <boxGeometry args={[0.18, 0.72, 1.6]} />
          <meshStandardMaterial color={wallColor} roughness={0.74} />
        </mesh>
        {wudhuWanitaSignTex && (
          <mesh
            position={[-12.4, 2.48, 11.6]}
            rotation={[0, Math.PI / 2, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectZone?.("LG_WUDHU_TOILET");
            }}
          >
            <planeGeometry args={[1.05, 0.32]} />
            <meshBasicMaterial map={wudhuWanitaSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {/* Women's Wudhu Backsplash & Linear Stainless Drain Grate */}
        <mesh position={[-16.4, 0.56, 11.6]}>
          <boxGeometry args={[0.24, 1.12, 5.8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
        </mesh>
        <mesh position={[-15.9, 0.025, 11.6]}>
          <boxGeometry args={[0.18, 0.01, 5.6]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Door #2 (Z = +5.8): Dedicated SEPARATE Women's Toilet Door Leaf + Signage */}
        <mesh position={[-12.5, 2.58, 5.8]}>
          <boxGeometry args={[0.18, 0.72, 1.6]} />
          <meshStandardMaterial color={wallColor} roughness={0.74} />
        </mesh>
        <mesh position={[-12.5, 1.1, 5.8]} castShadow>
          <boxGeometry args={[0.06, 2.2, 1.05]} />
          <meshStandardMaterial map={oakTex || undefined} color="#c69c6d" roughness={0.48} />
        </mesh>
        {toiletWanitaSignTex && (
          <mesh position={[-12.4, 2.48, 5.8]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.05, 0.32]} />
            <meshBasicMaterial map={toiletWanitaSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {/* Women's Toilet Cubicles (2 stalls + vanity mirror) */}
        {[4.3, 5.7].map((tz, ti) => (
          <group key={`wt-${ti}`}>
            <LgPorcelainToilet position={[-15.9, 0, tz]} rotY={Math.PI / 2} />
            <mesh position={[-15.4, 1.05, tz + 0.68]}>
              <boxGeometry args={[1.6, 2.0, 0.04]} />
              <meshStandardMaterial color="#475569" roughness={0.55} />
            </mesh>
          </group>
        ))}
        {/* Women's Toilet Vanity & Mirror */}
        <mesh position={[-14.6, 0.8, 7.9]}>
          <boxGeometry args={[2.2, 0.06, 0.5]} />
          <meshStandardMaterial map={marbleTex || undefined} color="#ffffff" roughness={0.18} />
        </mesh>
        <mesh position={[-14.6, 1.48, 8.18]}>
          <boxGeometry args={[2.0, 0.9, 0.03]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.12} />
        </mesh>
      </group>

      {/* ==================== 5. REAR: WUDHU LAKI-LAKI & TOILET LAKI-LAKI (DIPISAH DINDING PENUH) ==================== */}
      <group>
        {/* Wet Ceramic Tile Floor covering Rear Men's Wudhu & Toilet (y = +0.018) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.6, 0.018, -10.5]} receiveShadow>
          <planeGeometry args={[17.8, 5.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.34} />
        </mesh>

        {/* Back Wall (Z = -13.2) & Solid Separating Wall between Men's Wudhu and Men's Toilet (X = -5.3) */}
        <mesh position={[-3.6, LG_H / 2, -13.2]} receiveShadow>
          <boxGeometry args={[18.0, LG_H, 0.18]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[-5.3, LG_H / 2, -10.5]} receiveShadow>
          <boxGeometry args={[0.18, LG_H, 5.4]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[5.3, LG_H / 2, -10.5]} receiveShadow>
          <boxGeometry args={[0.18, LG_H, 5.4]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[-12.5, LG_H / 2, -10.5]} receiveShadow>
          <boxGeometry args={[0.18, LG_H, 5.4]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>

        {/* Men's Wudhu (Rear Center: X -5.2..+5.2, Z -13.1..-8.0) */}
        <mesh position={[0, 0.56, -13.02]}>
          <boxGeometry args={[10.2, 1.12, 0.24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.025, -12.55]}>
          <boxGeometry args={[9.8, 0.01, 0.18]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Overhead "WUDHU PRIA" Signboard */}
        {wudhuPriaSignTex && (
          <mesh position={[0, 2.52, -7.95]}>
            <planeGeometry args={[1.35, 0.38]} />
            <meshBasicMaterial map={wudhuPriaSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* Men's Toilet (Rear-Left: X -12.4..-5.4, Z -13.1..-7.8) — Separate Enclosed Entry */}
        <mesh position={[-10.8, LG_H / 2, -7.8]} receiveShadow>
          <boxGeometry args={[3.2, LG_H, 0.16]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[-6.7, LG_H / 2, -7.8]} receiveShadow>
          <boxGeometry args={[2.6, LG_H, 0.16]} />
          <meshStandardMaterial color={wallColor} roughness={0.76} />
        </mesh>
        <mesh position={[-8.6, 2.58, -7.8]}>
          <boxGeometry args={[1.4, 0.72, 0.18]} />
          <meshStandardMaterial color={wallColor} roughness={0.74} />
        </mesh>
        {toiletPriaSignTex && (
          <mesh position={[-8.6, 2.48, -7.68]}>
            <planeGeometry args={[1.15, 0.34]} />
            <meshBasicMaterial map={toiletPriaSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {/* Men's Toilet Cubicles + 3 Wall Urinals + Vanity */}
        {[-11.2, -9.8].map((mx, mi) => (
          <group key={`mt-${mi}`}>
            <LgPorcelainToilet position={[mx, 0, -12.45]} rotY={0} />
            <mesh position={[mx + 0.68, 1.05, -11.9]}>
              <boxGeometry args={[0.04, 2.0, 1.55]} />
              <meshStandardMaterial color="#475569" roughness={0.55} />
            </mesh>
          </group>
        ))}
        {[-7.6, -6.8, -6.0].map((ux, ui) => (
          <mesh key={`uri-${ui}`} position={[ux, 0.92, -12.92]}>
            <boxGeometry args={[0.32, 0.58, 0.24]} />
            <meshStandardMaterial color="#ffffff" roughness={0.18} />
          </mesh>
        ))}
        <mesh position={[-6.8, 0.8, -8.25]}>
          <boxGeometry args={[2.1, 0.06, 0.48]} />
          <meshStandardMaterial map={marbleTex || undefined} color="#ffffff" roughness={0.18} />
        </mesh>
      </group>

      {/* ==================== 6. EAST WING: SMOKING AREA & KONEKSI PARKIR DINAS / MESS ==================== */}
      <group>
        {/* Smoking Lounge Glass Partition along X = +12.5 (Z: +4.5..+15.0, keeping smoke clear of Masjid) */}
        <mesh position={[12.5, LG_H / 2, 11.4]}>
          <boxGeometry args={[0.04, LG_H, 7.2]} />
          <meshStandardMaterial
            color="#cbd5e1"
            transparent
            opacity={0.34}
            roughness={0.14}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[12.5, 2.58, 6.6]}>
          <boxGeometry args={[0.14, 0.72, 2.4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {smokingSignTex && (
          <mesh
            position={[12.4, 2.48, 6.6]}
            rotation={[0, -Math.PI / 2, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectZone?.("LG_SMOKING_ACCESS");
            }}
          >
            <planeGeometry args={[1.18, 0.34]} />
            <meshBasicMaterial map={smokingSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* Double Service Exit Doors leading East (+X) to Operational/VIP Parking & North (-Z) to Rear Mess */}
        <group position={[16.65, 0, 7.5]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[0.08, 2.3, 2.1]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.38} />
          </mesh>
          {eastExitSignTex && (
            <mesh position={[-0.06, 2.52, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.85, 0.42]} />
              <meshBasicMaterial map={eastExitSignTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
        </group>
      </group>

      {/* ==================== 7. GPU-INSTANCED LG FIXTURES (14 FAUCETS, BENCHES, ASHTRAYS, 34 DOWNLIGHTS) ==================== */}
      <LgInstancedFurniture isDaylight={isDaylight} />
    </group>
  );
}

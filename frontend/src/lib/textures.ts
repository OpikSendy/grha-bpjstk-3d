import * as THREE from "three";

const texCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function registerTex(
  key: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export function getCalacattaMarbleTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "calacatta_marble_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    g.fillStyle = "#f4f5f7";
    g.fillRect(0, 0, 512, 512);

    // Subtle stone veins matching IMG_0403 Lobby marble
    g.strokeStyle = "rgba(100, 116, 139, 0.24)";
    for (let v = 0; v < 14; v++) {
      g.lineWidth = v % 3 === 0 ? 4.5 : 1.8;
      g.beginPath();
      let x = (v * 73) % 512;
      let y = 0;
      g.moveTo(x, y);
      for (let s = 1; s <= 12; s++) {
        y = (s / 12) * 512;
        x += Math.sin(s * 0.9 + v) * 28 + (v % 2 === 0 ? 12 : -10);
        g.lineTo(x, y);
      }
      g.stroke();
    }

    // Tile grid seams (large slabs)
    g.strokeStyle = "rgba(148, 163, 184, 0.35)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, 254, 254);
    g.strokeRect(256, 1, 255, 254);
    g.strokeRect(1, 256, 254, 255);
    g.strokeRect(256, 256, 255, 255);
  }
  return registerTex(key, c, 3, 3);
}

export function getCorporateCarpetTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "corporate_carpet_modular_weave_v2";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // 4x4 Modular 50x50cm Carpet Tiles (quarter-turn charcoal-slate weave)
    const tileSize = 128;
    const baseTones = ["#494e57", "#4f555f", "#464b54", "#525862"];
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const x0 = tx * tileSize;
        const y0 = ty * tileSize;
        const idx = (ty * 3 + tx * 5) % baseTones.length;
        g.fillStyle = baseTones[idx];
        g.fillRect(x0, y0, tileSize, tileSize);

        // Quarter-turn directional loop-pile striations per tile
        const horizontal = (tx + ty) % 2 === 0;
        for (let s = 0; s < tileSize; s += 3) {
          const hash = ((tx * 31 + ty * 17 + s * 13) & 15) / 15;
          g.fillStyle =
            hash > 0.52
              ? `rgba(255, 255, 255, ${(0.018 + hash * 0.025).toFixed(3)})`
              : `rgba(15, 23, 42, ${(0.03 + (1 - hash) * 0.045).toFixed(3)})`;
          if (horizontal) {
            g.fillRect(x0, y0 + s, tileSize, 1.5);
          } else {
            g.fillRect(x0 + s, y0, 1.5, tileSize);
          }
        }
      }
    }

    // Fine tufted loop-pile micro-speckle across entire sheet
    for (let i = 0; i < 3600; i++) {
      const px = (i * 137 + (i % 13) * 19) % 512;
      const py = (i * 223 + (i % 17) * 11) % 512;
      g.fillStyle =
        i % 3 === 0 ? "rgba(255, 255, 255, 0.035)" : "rgba(15, 23, 42, 0.055)";
      g.fillRect(px, py, 2, 2);
    }

    // Woven royal-blue & subtle teal accent carpet strips (fibrous, not flat rectangles)
    const accentStreaks: Array<[number, number, number, number, string]> = [
      [20, 46, 168, 12, "rgba(37, 99, 235, 0.72)"],
      [204, 118, 184, 11, "rgba(29, 78, 216, 0.68)"],
      [56, 222, 224, 14, "rgba(37, 99, 235, 0.74)"],
      [304, 308, 174, 12, "rgba(14, 116, 144, 0.56)"],
      [38, 410, 196, 11, "rgba(37, 99, 235, 0.7)"],
      [276, 458, 188, 14, "rgba(29, 78, 216, 0.72)"],
    ];
    for (const [bx, by, bw, bh, col] of accentStreaks) {
      g.fillStyle = col;
      g.fillRect(bx, by, bw, bh);
      // Break accent bar with subtle dark weave threads so it blends into pile
      g.fillStyle = "rgba(15, 23, 42, 0.22)";
      for (let fx = bx; fx < bx + bw; fx += 6) {
        g.fillRect(fx, by, 2, bh);
      }
      g.fillStyle = "rgba(56, 189, 248, 0.24)";
      g.fillRect(bx + 14, by + bh, bw * 0.52, 4);
    }

    // Subtle modular tile seam bevels
    g.strokeStyle = "rgba(15, 23, 42, 0.34)";
    g.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += tileSize) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y <= 512; y += tileSize) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  }
  return registerTex(key, c, 8, 8);
}

export function getLightOakTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "light_maple_oak_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 256);
  if (g) {
    g.fillStyle = "#dec094";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      const wave = Math.sin(y * 0.14) * 0.5 + 0.5;
      g.fillStyle = wave > 0.55 ? "rgba(168, 120, 68, 0.14)" : "rgba(255, 245, 225, 0.11)";
      g.fillRect(0, y, 256, 2);
    }
  }
  return registerTex(key, c, 1, 1);
}

export function getWalnutTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "warm_walnut_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 256);
  if (g) {
    g.fillStyle = "#8a5a36";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      const wave = Math.cos(y * 0.18) * 0.5 + 0.5;
      g.fillStyle = wave > 0.5 ? "rgba(45, 24, 12, 0.18)" : "rgba(180, 128, 80, 0.12)";
      g.fillRect(0, y, 256, 2);
    }
  }
  return registerTex(key, c, 1, 1);
}

/**
 * Hexagonal Frosted Privacy Glass Film Texture (alpha-masked, matching MOV & IMG_0410/0412 partitions).
 */
export function getHexagonalFrostedGlassTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "hex_frosted_glass_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // Clear top & bottom architectural glass tint
    g.fillStyle = "rgba(219, 234, 254, 0.16)";
    g.fillRect(0, 0, 512, 512);

    // Middle horizontal frosted privacy band (32% .. 68% height)
    g.fillStyle = "rgba(241, 245, 249, 0.72)";
    g.fillRect(0, 170, 512, 172);

    // Hexagonal outline pattern across the frosted band
    const r = 18;
    const dx = r * 1.732;
    const dy = r * 1.5;
    g.strokeStyle = "rgba(148, 163, 184, 0.78)";
    g.lineWidth = 2.2;
    for (let row = 0; row < 8; row++) {
      const cy = 182 + row * dy;
      if (cy > 334) break;
      const offsetX = row % 2 === 0 ? 0 : dx * 0.5;
      for (let col = -1; col < 18; col++) {
        const cx = col * dx + offsetX;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + r * 0.88 * Math.cos(ang);
          const py = cy + r * 0.88 * Math.sin(ang);
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Silver Aluminum Composite Panel (ACP) cladding texture with clean horizontal & vertical expansion joints.
 * Pass repeatX/Y = 0.25 for world-unit ExtrudeGeometry (1 tile = 4m -> 4x4 1m panels),
 * or custom counts for BoxGeometry faces.
 */
export function getAcpSilverCladdingTexture(
  repeatX = 0.25,
  repeatY = 0.25,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `acp_silver_cladding_v2_${repeatX}_${repeatY}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    g.fillStyle = "#c9d0d7";
    g.fillRect(0, 0, 512, 512);

    const cols = 4;
    const rows = 4;
    const pw = 512 / cols;
    const ph = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const shadeDelta = (((r * 17 + col * 31) % 7) - 3) * 2.5;
        const base = Math.round(202 + shadeDelta);
        g.fillStyle = `rgb(${base}, ${base + 4}, ${base + 8})`;
        g.fillRect(col * pw + 2, r * ph + 2, pw - 4, ph - 4);

        // Subtle anodized top sheen highlight
        g.fillStyle = "rgba(255, 255, 255, 0.14)";
        g.fillRect(col * pw + 2, r * ph + 2, pw - 4, 6);
      }
    }

    // Crisp recessed expansion joints
    g.strokeStyle = "rgba(71, 85, 105, 0.45)";
    g.lineWidth = 3;
    for (let x = 0; x <= 512; x += pw) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y <= 512; y += ph) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
  }
  return registerTex(key, c, repeatX, repeatY);
}

/**
 * Reflective Aqua-Teal Curtain Wall Glazing Texture with interior depth illusion:
 * - Daylight: soft sky/cloud reflection gradient, subtle office interior blinds & dark floor spandrels
 * - Night: deep teal glass with deterministic warm illuminated office window bays
 */
export function getCurtainWallGlassTexture(
  isDaylight: boolean,
  floorRows = 4,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `curtain_wall_glass_v2_${isDaylight ? "day" : "night"}_${floorRows}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // Base reflective aqua-teal gradient
    const grad = g.createLinearGradient(0, 0, 512, 512);
    if (isDaylight) {
      grad.addColorStop(0, "#38939a");
      grad.addColorStop(0.45, "#2b7e86");
      grad.addColorStop(1, "#1f616a");
    } else {
      grad.addColorStop(0, "#12343b");
      grad.addColorStop(0.55, "#0c242a");
      grad.addColorStop(1, "#08181d");
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    const cols = 12;
    const rh = 512 / floorRows;
    const cw = 512 / cols;

    for (let r = 0; r < floorRows; r++) {
      const ry = r * rh;
      // Floor slab opaque spandrel band at bottom 22% of each floor
      g.fillStyle = isDaylight ? "rgba(18, 52, 58, 0.62)" : "rgba(7, 18, 24, 0.88)";
      g.fillRect(0, ry + rh * 0.78, 512, rh * 0.22);

      // Subtle window pane variations & blinds / office lights
      for (let col = 0; col < cols; col++) {
        const hash = (r * 29 + col * 53 + floorRows * 11) % 17;
        const px = col * cw + 3;
        const py = ry + 4;
        const pw = cw - 6;
        const ph = rh * 0.72;

        if (isDaylight) {
          // Soft cloud reflection bands + faint half-drawn office roller blinds
          if (hash <= 4) {
            g.fillStyle = "rgba(186, 230, 253, 0.24)";
            g.fillRect(px, py, pw, ph);
          } else if (hash >= 13) {
            g.fillStyle = "rgba(226, 232, 240, 0.16)";
            g.fillRect(px, py, pw, ph * 0.42);
          }
        } else {
          // Deterministic warm office lights at night
          if (hash === 1 || hash === 5 || hash === 11 || hash === 14) {
            g.fillStyle = hash === 5 ? "rgba(253, 224, 71, 0.42)" : "rgba(254, 243, 199, 0.34)";
            g.fillRect(px, py + 4, pw, ph - 6);
          }
        }
      }

      // Thin horizontal transom highlight
      g.fillStyle = isDaylight ? "rgba(203, 213, 225, 0.32)" : "rgba(51, 65, 85, 0.45)";
      g.fillRect(0, ry, 512, 2);
    }

    // Diagonal daylight sky-cloud reflection sweep matching Street View glass
    if (isDaylight) {
      g.save();
      g.globalAlpha = 0.22;
      const cloudGrad = g.createLinearGradient(0, 60, 512, 420);
      cloudGrad.addColorStop(0, "rgba(255,255,255,0)");
      cloudGrad.addColorStop(0.35, "rgba(224,242,254,0.85)");
      cloudGrad.addColorStop(0.55, "rgba(255,255,255,0.6)");
      cloudGrad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = cloudGrad;
      g.beginPath();
      g.moveTo(40, 0);
      g.lineTo(310, 0);
      g.lineTo(480, 512);
      g.lineTo(180, 512);
      g.closePath();
      g.fill();
      g.restore();
    }

    // Subtle vertical sub-mullion hairlines
    g.strokeStyle = isDaylight ? "rgba(15, 45, 52, 0.34)" : "rgba(15, 23, 42, 0.65)";
    g.lineWidth = 2;
    for (let col = 1; col < cols; col++) {
      const x = col * cw;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
  }
  return registerTex(key, c, 1, 1);
}

/**
 * Emissive window mask for night mode so only lit office bays glow softly.
 */
export function getCurtainWallNightEmissiveTexture(
  floorRows = 4,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `curtain_wall_emissive_v2_${floorRows}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 512, 512);

    const cols = 12;
    const rh = 512 / floorRows;
    const cw = 512 / cols;

    for (let r = 0; r < floorRows; r++) {
      for (let col = 0; col < cols; col++) {
        const hash = (r * 29 + col * 53 + floorRows * 11) % 17;
        if (hash === 1 || hash === 5 || hash === 11 || hash === 14) {
          g.fillStyle = hash === 5 ? "#fde68a" : "#fef3c7";
          g.fillRect(col * cw + 5, r * rh + 8, cw - 10, rh * 0.64);
        }
      }
    }
  }
  return registerTex(key, c, 1, 1);
}

/**
 * Authentic Grha BPJS Ketenagakerjaan Crown Spandrel Logo:
 * Clean silver ACP background with BPJS circular emblem + dark-teal/emerald corporate typography
 * (no dark green box background, matching Street View front & rear facades).
 */
export function getCrownLogoTexture(isDaylight = true): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `crown_bpjs_silver_v2_${isDaylight ? "day" : "night"}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(1024, 192);
  if (g) {
    // Clean silver ACP spandrel panel backdrop
    g.fillStyle = isDaylight ? "#cbd2d9" : "#64748b";
    g.fillRect(0, 0, 1024, 192);

    // Subtle ACP panel vertical seam lines
    g.strokeStyle = "rgba(71, 85, 105, 0.25)";
    g.lineWidth = 2;
    for (let x = 128; x < 1024; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 192);
      g.stroke();
    }

    // BPJS Ketenagakerjaan circular emblem (left of typography)
    const ex = 236;
    const ey = 96;
    g.lineWidth = 14;
    g.strokeStyle = "#15803d";
    g.beginPath();
    g.arc(ex, ey, 46, 0, Math.PI * 2);
    g.stroke();

    g.lineWidth = 10;
    g.strokeStyle = "#eab308";
    g.beginPath();
    g.arc(ex, ey, 30, -Math.PI * 0.3, Math.PI * 0.85);
    g.stroke();

    g.lineWidth = 8;
    g.strokeStyle = "#0284c7";
    g.beginPath();
    g.arc(ex, ey, 18, 0, Math.PI * 2);
    g.stroke();

    // Corporate typography
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillStyle = isDaylight ? "#0f4c5c" : "#f8fafc";
    g.font = '800 58px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("BPJS", 306, 78);

    g.fillStyle = isDaylight ? "#146c43" : "#86efac";
    g.font = '700 44px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Ketenagakerjaan", 468, 78);

    g.fillStyle = isDaylight ? "#334155" : "#e2e8f0";
    g.font = '600 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("GRHA BPJAMSOSTEK · KANTOR PUSAT", 308, 134);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

const BPJS_LOGO_ASSET_URL = "/assets/bpjs-logo.png";

function drawProceduralBpjsWordmark(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: "color" | "depth" | "light",
): void {
  g.clearRect(0, 0, w, h);
  g.textAlign = "left";
  g.textBaseline = "middle";

  const bpjsColor =
    mode === "depth" ? "#263646" : mode === "light" ? "#86efac" : "#39b54a";
  const subColor =
    mode === "depth" ? "#1e2c3a" : mode === "light" ? "#f8fafc" : "#00a8e1";

  g.fillStyle = bpjsColor;
  g.font = '800 132px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  g.fillText("BPJS", 14, h * 0.34);

  g.fillStyle = subColor;
  g.font = '700 102px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  g.fillText("Ketenagakerjaan", 14, h * 0.76, w - 28);
}

/**
 * Loads the cropped right-side official typography ("BPJS / Ketenagakerjaan") directly from
 * `/assets/bpjs-logo.png` into a cached CanvasTexture (instant fallback on frame 0, 0 Suspense block).
 * Supports "color" (official green/cyan), "depth" (extrusion side shade), and "light" (dark-surface variant).
 */
export function getBpjsOfficialWordmarkTexture(
  mode: "color" | "depth" | "light" = "color",
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `bpjs_official_wordmark_v3_${mode}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const w = 1024;
  const h = 320;
  const [c, g] = makeCanvas(w, h);
  if (g) {
    drawProceduralBpjsWordmark(g, w, h, mode);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);

  if (typeof Image !== "undefined" && g) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      // Crop typography region (X: 31.8% .. 100% of full horizontal logo)
      const sx = Math.floor(img.naturalWidth * 0.318);
      const sw = img.naturalWidth - sx;
      const sh = img.naturalHeight;

      g.clearRect(0, 0, w, h);
      g.drawImage(img, sx, 0, sw, sh, 8, 12, w - 16, h - 24);

      // Auto-strip solid white background if present, and tint for "depth" / "light" modes
      try {
        const imgData = g.getImageData(0, 0, w, h);
        const d = imgData.data;
        const hasWhiteBg = d[3] > 200 && d[0] > 240 && d[1] > 240 && d[2] > 240;

        if (hasWhiteBg || mode !== "color") {
          for (let i = 0; i < d.length; i += 4) {
            const a = d[i + 3];
            if (a < 20) continue;
            const r = d[i];
            const gr = d[i + 1];
            const b = d[i + 2];

            if (hasWhiteBg && r > 238 && gr > 238 && b > 238) {
              d[i + 3] = 0;
              continue;
            }
            if (mode === "depth") {
              d[i] = Math.round(r * 0.38);
              d[i + 1] = Math.round(gr * 0.42);
              d[i + 2] = Math.round(b * 0.46);
            } else if (mode === "light") {
              // Brighten slightly for dark backgrounds while preserving green/cyan identity
              d[i] = Math.min(255, Math.round(r * 1.15 + 32));
              d[i + 1] = Math.min(255, Math.round(gr * 1.15 + 32));
              d[i + 2] = Math.min(255, Math.round(b * 1.12 + 32));
            }
          }
          g.putImageData(imgData, 0, 0);
        }
      } catch {
        // Keep clean drawn image if canvas readback is restricted
      }

      tex.needsUpdate = true;
    };
    img.src = BPJS_LOGO_ASSET_URL;
  }

  return tex;
}

/**
 * Full horizontal official BPJS Ketenagakerjaan logo loaded from `/assets/bpjs-logo.png`
 * (for flat signage, digital screens, and service counter backdrops).
 */
export function getBpjsFullLogoTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "bpjs_official_full_logo_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const w = 1024;
  const h = 256;
  const [c, g] = makeCanvas(w, h);
  if (g) {
    drawProceduralBpjsWordmark(g, w, h, "color");
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);

  if (typeof Image !== "undefined" && g) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      g.clearRect(0, 0, w, h);
      const scale = Math.min((w - 24) / img.naturalWidth, (h - 24) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      g.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      tex.needsUpdate = true;
    };
    img.src = BPJS_LOGO_ASSET_URL;
  }

  return tex;
}

/**
 * Grooved horizontal terracotta masonry/cladding texture for the "Grha bpjamsostek" monument wall.
 */
export function getTerracottaGroovedTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "terracotta_grooved_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 256);
  if (g) {
    g.fillStyle = "#b5693d";
    g.fillRect(0, 0, 512, 256);

    const slatH = 16;
    for (let y = 0; y < 256; y += slatH) {
      const variation = (((y / slatH) * 13) % 5) - 2;
      const r = Math.min(255, Math.max(0, 181 + variation * 4));
      const gr = Math.min(255, Math.max(0, 105 + variation * 3));
      const b = Math.min(255, Math.max(0, 61 + variation * 2));
      g.fillStyle = `rgb(${r}, ${gr}, ${b})`;
      g.fillRect(0, y, 512, slatH - 3);

      // Subtle top bevel highlight & dark recessed horizontal shadow groove
      g.fillStyle = "rgba(255, 224, 194, 0.16)";
      g.fillRect(0, y, 512, 2);
      g.fillStyle = "rgba(67, 29, 12, 0.55)";
      g.fillRect(0, y + slatH - 3, 512, 3);
    }

    // Subtle vertical staggered joint lines
    g.strokeStyle = "rgba(67, 29, 12, 0.2)";
    g.lineWidth = 2;
    for (let row = 0; row < 16; row++) {
      const offset = (row % 2) * 64;
      for (let x = offset; x < 512; x += 128) {
        g.beginPath();
        g.moveTo(x, row * slatH);
        g.lineTo(x, (row + 1) * slatH);
        g.stroke();
      }
    }
  }
  return registerTex(key, c, 4, 1);
}

/**
 * High-res transparent alpha-cutout typography texture stacked into physical 3D relief lettering.
 */
export function getReliefLetteringTexture(
  text: string,
  colorHex = "#ffffff",
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `relief_lettering_v3|${text}|${colorHex}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(1024, 192);
  if (g) {
    g.clearRect(0, 0, 1024, 192);
    g.fillStyle = colorHex;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '800 108px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText(text, 512, 98, 976);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Curved monolithic BPJS Ketenagakerjaan Pylon Sign graphic panel (white emblem header,
 * vibrant emerald center, angled yellow-blue corporate swoosh at base).
 */
/**
 * Curved monolithic BPJS Ketenagakerjaan Pylon Sign graphic panel:
 * Clean curved white upper header (hosts real 3D extruded emblem), official #39b54a green center,
 * and angled #00a8e1 cyan + #d4e119 lime-yellow ribbons at base.
 */
export function getMonolithPylonPanelTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "bpjs_monolith_pylon_panel_v4";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(384, 1024);
  if (g) {
    // Official BPJS green body
    g.fillStyle = "#39b54a";
    g.fillRect(0, 0, 384, 1024);

    // Clean sweeping white upper header curve (true 3D emblem mounts over this zone)
    g.fillStyle = "#f8fafc";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(384, 0);
    g.lineTo(384, 260);
    g.quadraticCurveTo(192, 340, 0, 300);
    g.closePath();
    g.fill();

    // Subtle lime accent divider curve beneath white header
    g.strokeStyle = "#d4e119";
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(0, 304);
    g.quadraticCurveTo(192, 344, 384, 264);
    g.stroke();

    // Bold white corporate typography in green center
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '800 58px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("BPJS", 192, 425);
    g.font = '700 33px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Ketenagakerjaan", 192, 482);

    g.fillStyle = "rgba(255,255,255,0.48)";
    g.fillRect(58, 530, 268, 3);

    g.fillStyle = "#ecfdf5";
    g.font = '700 25px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KANTOR PUSAT", 192, 586);
    g.font = '600 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Grha bpjamsostek", 192, 626);

    // Sweeping lower cyan-blue & lime-yellow diagonal ribbons
    g.fillStyle = "#00a8e1";
    g.beginPath();
    g.moveTo(0, 775);
    g.quadraticCurveTo(192, 710, 384, 650);
    g.lineTo(384, 845);
    g.quadraticCurveTo(192, 905, 0, 945);
    g.closePath();
    g.fill();

    g.fillStyle = "#d4e119";
    g.beginPath();
    g.moveTo(0, 920);
    g.quadraticCurveTo(192, 875, 384, 810);
    g.lineTo(384, 1024);
    g.lineTo(0, 1024);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Green HSE "Assembly Point" safety muster sign mounted on the rear perimeter wall (Jl. Komp. Polri).
 */
export function getAssemblyPointSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "assembly_point_sign_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 256);
  if (g) {
    g.fillStyle = "#15803d";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#f8fafc";
    g.lineWidth = 8;
    g.strokeRect(10, 10, 236, 236);

    // 4 inward corner arrows
    g.fillStyle = "#f8fafc";
    const corners: Array<[number, number, number, number]> = [
      [34, 34, 1, 1],
      [222, 34, -1, 1],
      [34, 166, 1, -1],
      [222, 166, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + dx * 28, cy + dy * 10);
      g.lineTo(cx + dx * 10, cy + dy * 28);
      g.closePath();
      g.fill();
    }

    // Center stylized standing figures
    for (const px of [98, 128, 158]) {
      g.beginPath();
      g.arc(px, 84, 10, 0, Math.PI * 2);
      g.fill();
      g.fillRect(px - 10, 98, 20, 44);
    }

    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = '800 32px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("Assembly", 128, 188);
    g.fillText("Point", 128, 222);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Round white architectural wall clock mounted between Lift 2 & 3 on Ground Lobby marble wall.
 */
export function getWallClockTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "ground_lobby_wall_clock_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 256);
  if (g) {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#f8fafc";
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = "#94a3b8";
    g.lineWidth = 8;
    g.stroke();

    // 12 hour markers
    for (let h = 0; h < 12; h++) {
      const ang = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const rIn = h % 3 === 0 ? 88 : 98;
      g.strokeStyle = "#1e293b";
      g.lineWidth = h % 3 === 0 ? 5 : 2.5;
      g.beginPath();
      g.moveTo(128 + Math.cos(ang) * rIn, 128 + Math.sin(ang) * rIn);
      g.lineTo(128 + Math.cos(ang) * 110, 128 + Math.sin(ang) * 110);
      g.stroke();
    }

    // Hour & minute hands (~10:10 corporate aesthetic)
    g.strokeStyle = "#0f172a";
    g.lineCap = "round";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(86, 98);
    g.stroke();

    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(182, 86);
    g.stroke();

    g.fillStyle = "#0f172a";
    g.beginPath();
    g.arc(128, 128, 7, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Corporate blue-cyan elevator door graphic poster matching Ground Lobby Lift Bank photo.
 */
export function getLiftPosterTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "ground_lift_poster_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 384);
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, "#1d4ed8");
    grad.addColorStop(0.55, "#0284c7");
    grad.addColorStop(1, "#0f4c81");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 384);

    // Subtle corporate green-yellow bottom ribbon
    g.fillStyle = "#39b54a";
    g.fillRect(0, 344, 256, 40);
    g.fillStyle = "#d4e119";
    g.fillRect(0, 336, 256, 10);

    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.font = '800 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KERJA KERAS", 128, 86);
    g.fillText("BEBAS CEMAS", 128, 118);

    g.fillStyle = "rgba(255,255,255,0.22)";
    g.beginPath();
    g.arc(128, 224, 58, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "#ecfdf5";
    g.font = '700 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("BPJS Ketenagakerjaan", 128, 368);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Digital queue display TV screen for Ruang Pelayanan Cabang BPJSTK.
 */
export function getPelayananQueueTvTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "pelayanan_queue_tv_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 288);
  if (g) {
    g.fillStyle = "#e0f2fe";
    g.fillRect(0, 0, 512, 288);

    // Header bar
    g.fillStyle = "#0284c7";
    g.fillRect(0, 0, 512, 52);
    g.fillStyle = "#ffffff";
    g.font = '800 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("ANTRIAN PELAYANAN CABANG · GRHA", 20, 34);

    // Active ticket box (right)
    g.fillStyle = "#0ea5e9";
    g.fillRect(280, 68, 214, 196);
    g.fillStyle = "#e0f2fe";
    g.textAlign = "center";
    g.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("NOMOR ANTRIAN", 387, 108);
    g.fillStyle = "#ffffff";
    g.font = '800 68px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("A018", 387, 178);
    g.fillStyle = "#fef08a";
    g.font = '700 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("LOKET 2 · JHT", 387, 234);

    // Left counter list
    g.textAlign = "left";
    const rows = [
      ["LOKET 1", "A017", "#39b54a"],
      ["LOKET 2", "A018", "#0284c7"],
      ["LOKET 3", "B009", "#15803d"],
      ["LOKET 4", "C004", "#0369a1"],
    ];
    rows.forEach(([loket, num, col], i) => {
      const y = 68 + i * 50;
      g.fillStyle = "#ffffff";
      g.fillRect(18, y, 246, 42);
      g.fillStyle = col;
      g.fillRect(18, y, 10, 42);
      g.fillStyle = "#0f172a";
      g.font = '700 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      g.fillText(loket, 40, y + 27);
      g.fillStyle = col;
      g.font = '800 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      g.fillText(num, 176, y + 28);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Bank Mandiri KCP storefront fascia texture (signature #003d79 navy blue + #f5b800 golden ribbon).
 */
export function getMandiriFasciaTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "bank_mandiri_kcp_fascia_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(1024, 192);
  if (g) {
    g.fillStyle = "#003d79";
    g.fillRect(0, 0, 1024, 192);

    // Signature golden ribbon swoosh
    g.fillStyle = "#f5b800";
    g.beginPath();
    g.moveTo(0, 152);
    g.quadraticCurveTo(360, 118, 1024, 48);
    g.lineTo(1024, 88);
    g.quadraticCurveTo(360, 148, 0, 178);
    g.closePath();
    g.fill();

    // Bold lowercase "mandiri" corporate wordmark
    g.fillStyle = "#ffffff";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = '800 84px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("mandiri", 58, 86);

    g.fillStyle = "#fde68a";
    g.font = '700 28px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KCP GRHA BPJS KETENAGAKERJAAN · ATM CENTER", 420, 138);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Authentic Grha BPJSTK LG Mosque Carpet Texture:
 * Deep emerald green plush base with ornate red-gold-navy horizontal saf bands (matching image_9b29a8.jpg).
 */
export function getLgMosqueCarpetTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "lg_mosque_emerald_red_carpet_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // Rich emerald-teal mosque carpet base
    g.fillStyle = "#0e6b54";
    g.fillRect(0, 0, 512, 512);

    // Subtle woven plush micro-texture
    for (let y = 0; y < 512; y += 3) {
      const h = (y * 29) & 15;
      g.fillStyle = h > 8 ? "rgba(255,255,255,0.035)" : "rgba(4, 52, 40, 0.14)";
      g.fillRect(0, y, 512, 2);
    }

    // 2 ornate horizontal saf border strips running parallel to Qibla wall (rotated via UVs)
    const bandYs = [108, 364];
    for (const by of bandYs) {
      // Deep navy outer pinstripe borders
      g.fillStyle = "#172554";
      g.fillRect(0, by - 4, 512, 5);
      g.fillRect(0, by + 35, 512, 5);

      // Crimson red ornate band body
      g.fillStyle = "#991b1b";
      g.fillRect(0, by + 1, 512, 34);

      // Repeating champagne-gold & amber floral/geometric diamond motifs inside the red band
      for (let x = 0; x < 512; x += 32) {
        g.fillStyle = "#f59e0b";
        g.beginPath();
        g.moveTo(x + 16, by + 5);
        g.lineTo(x + 28, by + 18);
        g.lineTo(x + 16, by + 31);
        g.lineTo(x + 4, by + 18);
        g.closePath();
        g.fill();

        g.fillStyle = "#fef08a";
        g.beginPath();
        g.arc(x + 16, by + 18, 4.5, 0, Math.PI * 2);
        g.fill();

        g.fillStyle = "#065f46";
        g.fillRect(x, by + 15, 4, 6);
      }
    }
  }
  return registerTex(key, c, 3.5, 3.5);
}

/**
 * Warm cream & champagne-gold Islamic geometric kerawangan (arabesque lattice) cladding texture
 * for the LG Mosque square column & arched mihrab flanking walls (matching image_9b29a8.jpg).
 */
export function getIslamicKerawanganTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "lg_mosque_kerawangan_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // Recessed warm bronze-taupe shadow backing
    g.fillStyle = "#7c674d";
    g.fillRect(0, 0, 512, 512);

    const step = 64;
    g.strokeStyle = "#f2e7d3";
    g.lineWidth = 6.5;

    for (let row = -1; row <= 8; row++) {
      for (let col = -1; col <= 8; col++) {
        const cx = col * step + (row % 2 === 0 ? 0 : step / 2);
        const cy = row * step;

        // 8-pointed interlocking Islamic star / floral arabesque medallion
        g.beginPath();
        for (let k = 0; k < 8; k++) {
          const a1 = (k / 8) * Math.PI * 2;
          const a2 = ((k + 0.5) / 8) * Math.PI * 2;
          const x1 = cx + Math.cos(a1) * 28;
          const y1 = cy + Math.sin(a1) * 28;
          const x2 = cx + Math.cos(a2) * 14;
          const y2 = cy + Math.sin(a2) * 14;
          if (k === 0) g.moveTo(x1, y1);
          else g.lineTo(x1, y1);
          g.lineTo(x2, y2);
        }
        g.closePath();
        g.stroke();

        // Center cream filigree dot
        g.fillStyle = "#efe3cc";
        g.beginPath();
        g.arc(cx, cy, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Subtle warm oak vertical panel seam border
    g.strokeStyle = "#d4be96";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 502, 502);
  }
  return registerTex(key, c, 2, 2);
}

/**
 * Digital LED Mosque Prayer Times Clock ("Jam Jadwal Sholat Digital") matching image_9b29a8.jpg.
 */
export function getDigitalPrayerClockTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "lg_mosque_digital_prayer_clock_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 192);
  if (g) {
    g.fillStyle = "#090d14";
    g.fillRect(0, 0, 512, 192);
    g.strokeStyle = "#334155";
    g.lineWidth = 6;
    g.strokeRect(4, 4, 504, 184);

    // Top row: Live Green LED Clock + Date
    g.fillStyle = "#22c55e";
    g.textAlign = "left";
    g.font = '800 54px "Consolas", "Courier New", monospace';
    g.fillText("11:46", 28, 66);

    g.fillStyle = "#38bdf8";
    g.textAlign = "right";
    g.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("MASJID GRHA BPJSTK · LG", 484, 42);
    g.fillStyle = "#facc15";
    g.font = '600 18px "Consolas", monospace';
    g.fillText("SELASA · 21 JUMADIL AKHIR", 484, 70);

    // 5 Prayer Time Columns (Shubuh, Dzuhur, Ashar, Maghrib, Isya)
    const times = [
      ["SHUBUH", "04:08"],
      ["DZUHUR", "11:48"],
      ["ASHAR", "15:14"],
      ["MAGHRIB", "17:58"],
      ["ISYA", "19:12"],
    ];
    times.forEach(([lbl, val], i) => {
      const bx = 18 + i * 96;
      g.fillStyle = "#111827";
      g.fillRect(bx, 88, 88, 62);
      g.fillStyle = "#94a3b8";
      g.textAlign = "center";
      g.font = '700 13px "Segoe UI", sans-serif';
      g.fillText(lbl, bx + 44, 108);
      g.fillStyle = i === 1 ? "#facc15" : "#ef4444";
      g.font = '800 22px "Consolas", monospace';
      g.fillText(val, bx + 44, 138);
    });

    // Bottom green running text bar
    g.fillStyle = "#14532d";
    g.fillRect(14, 158, 484, 22);
    g.fillStyle = "#bbf7d0";
    g.textAlign = "center";
    g.font = '700 14px "Consolas", monospace';
    g.fillText("LURUSKAN DAN RAPATKAN SHAF · MATIKAN NADA DERING HP", 256, 174);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Framed green-gold Mosque prayer / dzikir wall banner matching right edge of image_9b29a8.jpg.
 */
export function getArabicCalligraphyScrollTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "lg_mosque_doa_banner_v3";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 512);
  if (g) {
    g.fillStyle = "#14532d";
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#f8f4e8";
    g.fillRect(18, 18, 220, 476);

    g.strokeStyle = "#b4834c";
    g.lineWidth = 6;
    g.strokeRect(26, 26, 204, 460);

    // Ornamental arch header
    g.fillStyle = "#15803d";
    g.beginPath();
    g.arc(128, 86, 46, Math.PI, 0);
    g.fill();

    g.fillStyle = "#f8fafc";
    g.textAlign = "center";
    g.font = '700 16px "Segoe UI", sans-serif';
    g.fillText("DZIKIR & DOA", 128, 78);

    // Stylized horizontal calligraphy lines
    g.fillStyle = "#1e293b";
    for (let row = 0; row < 12; row++) {
      const y = 128 + row * 28;
      const lineW = row % 3 === 0 ? 154 : 132;
      g.fillRect(128 - lineW / 2, y, lineW, 6);
      g.fillStyle = "#64748b";
      g.fillRect(128 - (lineW - 24) / 2, y + 11, lineW - 24, 3);
      g.fillStyle = "#1e293b";
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export interface SignTextureOptions {
  width?: number;
  height?: number;
  bg?: string;
  fg?: string;
  border?: string;
  fontSize?: number;
  subText?: string;
}

/**
 * Procedural dappled tropical leaf canopy texture so instanced shade trees & bonsais
 * read as textured foliage rather than smooth flat spheres (0 extra draw calls).
 */
export function getFoliageCanopyTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "tropical_foliage_canopy_v4";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 256);
  if (g) {
    g.fillStyle = "#b8cbb2";
    g.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 650; i++) {
      const x = (i * 97 + (i % 7) * 19) % 256;
      const y = (i * 151 + (i % 11) * 13) % 256;
      const rx = 5 + (i % 7);
      const ry = 3 + (i % 4);
      const rot = ((i * 43) % 314) / 100;
      const tone = i % 3;
      g.fillStyle =
        tone === 0
          ? "rgba(255, 255, 255, 0.34)"
          : tone === 1
            ? "rgba(35, 65, 32, 0.38)"
            : "rgba(180, 215, 165, 0.28)";
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fill();
    }
  }
  return registerTex(key, c, 2, 2);
}

/**
 * Iconic Widya Chandra / Gatot Subroto roadside LED Videotron Billboard texture.
 */
export function getVideotronBillboardTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "gatot_subroto_videotron_v4";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 256);
  if (g) {
    const grad = g.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, "#0c4a6e");
    grad.addColorStop(0.55, "#0369a1");
    grad.addColorStop(1, "#14532d");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);

    g.fillStyle = "rgba(57, 181, 74, 0.38)";
    g.beginPath();
    g.moveTo(0, 256);
    g.quadraticCurveTo(220, 120, 512, 160);
    g.lineTo(512, 256);
    g.closePath();
    g.fill();

    g.fillStyle = "#d4e119";
    g.fillRect(28, 30, 14, 196);

    g.textAlign = "left";
    g.fillStyle = "#bae6fd";
    g.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KORIDOR BISNIS GATOT SUBROTO · JAKARTA SELATAN", 58, 66);

    g.fillStyle = "#ffffff";
    g.font = '800 44px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("KERJA KERAS", 58, 128);
    g.fillStyle = "#fde047";
    g.fillText("BEBAS CEMAS", 58, 180);

    g.fillStyle = "#ecfdf5";
    g.font = '600 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText("BPJS KETENAGAKERJAAN · WIDYA CHANDRA LED", 58, 222);

    g.fillStyle = "rgba(0, 0, 0, 0.14)";
    for (let y = 0; y < 256; y += 6) {
      g.fillRect(0, y, 512, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/**
 * Procedural ribbed charcoal entrance coir mat texture for Ground Lobby foyer.
 */
export function getEntranceMatTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "gf_entrance_coir_mat_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 256);
  if (g) {
    // Matte dark rubber outer bezel
    g.fillStyle = "#111827";
    g.fillRect(0, 0, 512, 256);

    // Charcoal ribbed coir interior
    g.fillStyle = "#272c35";
    g.fillRect(14, 14, 484, 228);

    // Horizontal dirt-trapping ribbed grooves
    for (let y = 18; y < 238; y += 6) {
      g.fillStyle = y % 12 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.28)";
      g.fillRect(16, y, 480, 3);
    }

    // Subtle corporate emerald border stripe
    g.strokeStyle = "rgba(20, 108, 67, 0.72)";
    g.lineWidth = 4;
    g.strokeRect(24, 24, 464, 208);
  }
  return registerTex(key, c, 1, 1);
}

/**
 * BPJS Ketenagakerjaan program brochure rack display texture (JHT, JKP, JKK, JKM).
 */
export function getBrochureStandTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = "gf_brochure_stand_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(256, 512);
  if (g) {
    g.fillStyle = "#f8fafc";
    g.fillRect(0, 0, 256, 512);

    // Header band
    g.fillStyle = "#146c43";
    g.fillRect(0, 0, 256, 68);
    g.fillStyle = "#ffffff";
    g.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.textAlign = "center";
    g.fillText("PROGRAM BPJSTK", 128, 42);

    // 4 Colorful Program Leaflets (JHT, JKP, JKK, JKM) in 2x2 pockets
    const cards: Array<[number, number, string, string]> = [
      [20, 96, "#0284c7", "JHT"],
      [136, 96, "#16a34a", "JKP"],
      [20, 286, "#d97706", "JKK"],
      [136, 286, "#0f766e", "JKM"],
    ];
    for (const [x, y, color, label] of cards) {
      g.fillStyle = "#e2e8f0";
      g.fillRect(x, y + 118, 100, 14);
      g.fillStyle = color;
      g.fillRect(x + 6, y, 88, 122);
      g.fillStyle = "rgba(255,255,255,0.88)";
      g.fillRect(x + 14, y + 54, 72, 8);
      g.fillRect(x + 14, y + 70, 56, 6);
      g.fillStyle = "#ffffff";
      g.font = '800 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      g.fillText(label, x + 50, y + 38);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export function createSignTexture(
  text: string,
  opts: SignTextureOptions = {},
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const {
    width = 512,
    height = 128,
    bg = "#0f172a",
    fg = "#f8fafc",
    border = "",
    fontSize = 44,
    subText = "",
  } = opts;

  const key = `sign|${text}|${width}|${height}|${bg}|${fg}|${border}|${fontSize}|${subText}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(width, height);
  if (g) {
    if (bg === "transparent") {
      g.clearRect(0, 0, width, height);
    } else {
      g.fillStyle = bg;
      g.fillRect(0, 0, width, height);
    }
    if (border) {
      g.strokeStyle = border;
      g.lineWidth = Math.max(4, height * 0.045);
      g.strokeRect(4, 4, width - 8, height - 8);
    }
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    g.fillText(text, width / 2, subText ? height * 0.38 : height / 2, width - 32);

    if (subText) {
      g.font = `500 ${Math.round(fontSize * 0.56)}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
      g.fillStyle = "#cbd5e1";
      g.fillText(subText, width / 2, height * 0.72, width - 32);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export function createNocDashboardTexture(
  title: string,
  accent = "#10b981",
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `noc|${title}|${accent}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 288);
  if (g) {
    g.fillStyle = "#09111f";
    g.fillRect(0, 0, 512, 288);
    g.fillStyle = "#111c32";
    g.fillRect(0, 0, 512, 38);
    g.fillStyle = accent;
    g.fillRect(14, 11, 10, 16);
    g.fillStyle = "#f1f5f9";
    g.font = `700 18px "Segoe UI", sans-serif`;
    g.fillText(title, 34, 25);

    // Simulated metric cards
    const cards = [
      ["API UPTIME", "99.98%", "#10b981"],
      ["TPS CORE", "1,480/s", "#38bdf8"],
      ["P99 LATENCY", "18 ms", "#f59e0b"],
    ];
    cards.forEach(([lbl, val, col], idx) => {
      const cx = 16 + idx * 164;
      g.fillStyle = "#132038";
      g.fillRect(cx, 52, 152, 68);
      g.fillStyle = "#94a3b8";
      g.font = `600 12px "Segoe UI", sans-serif`;
      g.fillText(lbl, cx + 12, 74);
      g.fillStyle = col;
      g.font = `700 24px "Segoe UI", sans-serif`;
      g.fillText(val, cx + 12, 104);
    });

    // Time-series graph area
    g.fillStyle = "#111c32";
    g.fillRect(16, 134, 480, 136);
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= 460; x += 20) {
      const py = 225 - Math.sin(x * 0.04) * 26 - ((x * 7) % 19);
      if (x === 0) g.moveTo(26 + x, py);
      else g.lineTo(26 + x, py);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

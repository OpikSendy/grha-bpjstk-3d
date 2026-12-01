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
  const key = "corporate_carpet_blue_streaks_v1";
  const hit = texCache.get(key);
  if (hit) return hit;

  const [c, g] = makeCanvas(512, 512);
  if (g) {
    // Charcoal-grey carpet base matching IMG_0410 / IMG_0412
    g.fillStyle = "#4d525a";
    g.fillRect(0, 0, 512, 512);

    // Subtle woven tile striations
    for (let y = 0; y < 512; y += 4) {
      const h = (y * 37) & 31;
      g.fillStyle = h > 16 ? "rgba(255,255,255,0.045)" : "rgba(15,23,42,0.075)";
      g.fillRect(0, y, 512, 2);
    }

    // Linear royal-blue accent carpet tiles
    const blueStreaks = [
      [24, 48, 160, 14],
      [210, 120, 180, 12],
      [60, 224, 220, 16],
      [310, 310, 170, 14],
      [42, 412, 190, 12],
      [280, 460, 185, 16],
    ];
    for (const [bx, by, bw, bh] of blueStreaks) {
      g.fillStyle = "#2563eb";
      g.fillRect(bx, by, bw, bh);
      g.fillStyle = "#1d4ed8";
      g.fillRect(bx + 18, by + bh, bw * 0.55, 6);
    }

    // Fine carpet tile borders
    g.strokeStyle = "rgba(15, 23, 42, 0.28)";
    g.lineWidth = 1.5;
    for (let x = 0; x < 512; x += 128) {
      for (let y = 0; y < 512; y += 128) {
        g.strokeRect(x, y, 128, 128);
      }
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

export interface SignTextureOptions {
  width?: number;
  height?: number;
  bg?: string;
  fg?: string;
  border?: string;
  fontSize?: number;
  subText?: string;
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

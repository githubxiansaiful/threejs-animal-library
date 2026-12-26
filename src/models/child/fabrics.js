// Player wardrobe patterns adapted from natural-villege/game/player/outfits.ts.
import * as T from 'three';

export const playerOutfits = [
  {
    id: "classic",
    name: "Classic Village Tee",
    detail: "Golden tee, navy shorts & sandals",
    swatch: ["#efa31d", "#23435b"],
  },
  {
    id: "bunny-tee",
    name: "Lime Graphic Tee",
    detail: "Lime bunny tee, denim shorts & sneakers",
    swatch: ["#9bd929", "#7da4cc"],
  },
  {
    id: "navy-suit",
    name: "Formal Navy Suit",
    detail: "Navy blazer, white shirt, bow tie & shades",
    swatch: ["#1a2d4a", "#f5f7fa"],
  },
  {
    id: "elephant-shirt",
    name: "Teal Elephant Shirt",
    detail: "Elephant-print shirt, white shorts & shades",
    swatch: ["#00999e", "#9e5ea8"],
  },
];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;

function makeDataTex(
  w,
  h,
  paint,
) {
  const data = new Uint8Array(w * h * 4);
  for (let j = 0, k = 0; j < h; j++) {
    const v = j / (h - 1);
    for (let i = 0; i < w; i++) {
      const [r, g, b] = paint(i / (w - 1), v, i, j);
      data[k++] = clamp(Math.round(r), 0, 255);
      data[k++] = clamp(Math.round(g), 0, 255);
      data[k++] = clamp(Math.round(b), 0, 255);
      data[k++] = 255;
    }
  }
  const tex = new T.DataTexture(data, w, h, T.RGBAFormat);
  tex.flipY = false;
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function bunnyTeeTexture() {
  return makeDataTex(512, 256, (u, v, i, j) => {
    // Base bright lime green cotton jersey
    const grain = Math.sin(i * 1.7) * Math.cos(j * 1.7) * 4;
    let r = 156 + grain,
      g = 217 + grain,
      b = 42 + grain * 0.5;
    // Front chest maps around u = 0.5 (the UV seam runs along the back)
    const x = (u - 0.5) * 3.1; // centered on front chest
    const y = (v - 0.48) * 1.9; // +y up, -y down
    if (Math.abs(x) < 0.72 && Math.abs(y) < 0.78) {
      // Bold black stylized "B" body
      const stem = x > -0.24 && x < -0.02 && y > -0.42 && y < 0.32;
      const lowerLoop =
        Math.hypot((x - 0.04) / 0.29, (y + 0.22) / 0.22) < 1 &&
        !(Math.hypot((x - 0.03) / 0.13, (y + 0.22) / 0.10) < 1);
      const upperLoop =
        Math.hypot((x - 0.02) / 0.24, (y - 0.10) / 0.20) < 1;
      const serif = x > -0.34 && x < -0.18 && y > -0.44 && y < -0.34;
      // White bunny head & two tall ears emerging above the B!
      const headD = Math.hypot(x / 0.16, (y - 0.05) / 0.13);
      const leftEarX = (x + 0.16) * 0.85 + (y - 0.30) * 0.52;
      const leftEarY = -(x + 0.16) * 0.52 + (y - 0.30) * 0.85;
      const leftEarD = Math.hypot(leftEarX / 0.075, leftEarY / 0.24);
      const rightEarX = (x - 0.14) * 0.90 - (y - 0.29) * 0.42;
      const rightEarY = (x - 0.14) * 0.42 + (y - 0.29) * 0.90;
      const rightEarD = Math.hypot(rightEarX / 0.075, rightEarY / 0.23);
      const whiteHole = Math.abs(x - 0.03) < 0.10 && Math.abs(y + 0.22) < 0.085;
      const inWhite = headD < 0.88 || leftEarD < 0.82 || rightEarD < 0.82 || whiteHole;
      const inOutline =
        headD < 1.08 || leftEarD < 1.04 || rightEarD < 1.04 || stem || lowerLoop || upperLoop || serif;
      if (inWhite) {
        r = 248;
        g = 249;
        b = 246;
      } else if (inOutline) {
        r = 22;
        g = 24;
        b = 22;
      }
    }
    return [r, g, b];
  });
}

// Procedural repeating purple-and-white elephant print on turquoise teal (matching his-dress3.webp)
function elephantShirtTexture() {
  return makeDataTex(512, 256, (u, v, i, j) => {
    const grain = Math.sin(i * 1.9) * Math.cos(j * 1.9) * 3.5;
    let r = 0 + grain,
      g = 152 + grain,
      b = 158 + grain;
    // Staggered repeating tile grid of cute little purple-bodied elephants with white outlines
    const rows = 5,
      cols = 6;
    const row = Math.floor(v * rows);
    const tx = ((u * cols + (row % 2) * 0.5) % 1) - 0.5;
    const ty = ((v * rows) % 1) - 0.5;
    // Body oval + head + curled trunk + two legs + floppy ear
    const body = Math.hypot((tx - 0.05) / 0.26, (ty - 0.02) / 0.17);
    const head = Math.hypot((tx + 0.20) / 0.14, (ty - 0.05) / 0.14);
    const leg1 = Math.abs(tx - 0.14) < 0.065 && ty < -0.05 && ty > -0.26;
    const leg2 = Math.abs(tx + 0.06) < 0.065 && ty < -0.05 && ty > -0.26;
    const trunk = Math.hypot((tx + 0.34) / 0.075, (ty + 0.02) / 0.12);
    const inPurple = body < 0.82;
    const inWhite = body < 1.04 || head < 1.04 || leg1 || leg2 || trunk < 0.95;
    if (inPurple) {
      r = 162 + grain;
      g = 96 + grain;
      b = 172 + grain;
    } else if (inWhite) {
      r = 244;
      g = 246;
      b = 248;
    }
    // Center button placket & white buttons on front (-Z -> u ~ 0.5)
    const cx = Math.abs(u - 0.5);
    if (cx < 0.022) {
      r = mix(r, 0, 0.22);
      g = mix(g, 134, 0.22);
      b = mix(b, 140, 0.22);
      for (const bv of [0.22, 0.44, 0.66, 0.84]) {
        if (Math.hypot((u - 0.5) * 1.8, (v - bv) * 1.4) < 0.022) {
          r = 248;
          g = 250;
          b = 252;
        }
      }
    }
    return [r, g, b];
  });
}

// Procedural navy open blazer over crisp white buttoned dress shirt (matching his-dress2.webp)
function navySuitTexture() {
  return makeDataTex(512, 256, (u, v, i, j) => {
    const weave = Math.sin(i * 1.9) * Math.cos(j * 1.9) * 3;
    // Rich tailored dark navy wool suiting
    let r = 27 + weave,
      g = 46 + weave,
      b = 75 + weave;
    // Front center is u = 0.5; white dress shirt shows through open blazer V-front!
    const dx = Math.abs(u - 0.5);
    // Smooth V-opening wider at waist & mid-chest, tapering to collar at top (v = 1)
    const openHalf = 0.055 + 0.042 * (1 - v) + 0.012 * Math.sin(v * Math.PI);
    const lapelOuter = openHalf + 0.036 * (0.4 + 0.6 * v);
    if (dx < openHalf) {
      // Crisp white cotton dress shirt
      r = 245 + weave * 0.5;
      g = 247 + weave * 0.5;
      b = 250 + weave * 0.5;
      // Subtle center placket + pearlescent buttons
      if (dx < 0.011) {
        r = 235;
        g = 238;
        b = 243;
      }
      for (const bv of [0.22, 0.40, 0.58, 0.74]) {
        if (Math.hypot((u - 0.5) * 2.1, (v - bv) * 1.5) < 0.022) {
          r = 216;
          g = 222;
          b = 230;
        }
      }
    } else if (dx < lapelOuter) {
      // Slightly deeper navy tailored blazer lapel with subtle satin sheen edge
      const edge = Math.abs(dx - openHalf) < 0.008 ? 1 : 0;
      r = edge ? 18 : 21 + weave;
      g = edge ? 32 : 37 + weave;
      b = edge ? 54 : 62 + weave;
    }
    // Subtle lower side flap pocket lines on blazer front
    if (dx > 0.13 && dx < 0.22 && Math.abs(v - 0.24) < 0.022) {
      r = 17;
      g = 30;
      b = 51;
    }
    return [r, g, b];
  });
}

// Procedural emerald-teal handloom cotton saree texture with fine slub & gold zari stripes (character-mother-sareee.webp)
function denimTexture() {
  return makeDataTex(64, 64, (u, v, i, j) => {
    const twill = Math.sin((i + j) * 1.9) * 7 + Math.cos((i - j) * 2.4) * 3;
    let r = 124 + twill,
      g = 162 + twill,
      b = 203 + twill;
    // Subtle distressed white horizontal fray patch on front of thigh (u ~ 0.5)
    if (Math.abs(u - 0.5) < 0.14 && Math.abs(v - 0.46) < 0.10) {
      const fray = 0.5 + 0.5 * Math.sin(j * 3.1);
      r = mix(r, 236, fray * 0.78);
      g = mix(g, 240, fray * 0.78);
      b = mix(b, 245, fray * 0.78);
    }
    return [r, g, b];
  });
}

// Procedural black-and-white checkered ankle sock texture
function checkerSockTexture() {
  return makeDataTex(64, 64, (u, v) => {
    const cx = Math.floor(u * 10) % 2;
    const cy = Math.floor(v * 6) % 2;
    if (v > 0.86) return [242, 243, 245]; // crisp white ribbed sock cuff
    return (cx ^ cy) ? [26, 28, 32] : [244, 245, 247];
  });
}

export const fabrics = { bunnyTeeTexture, elephantShirtTexture, navySuitTexture, denimTexture, checkerSockTexture };

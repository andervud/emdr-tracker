import { clamp } from "./math";

export function normalizeHexColor(value, fallback) {
  const v = String(value || "").trim();
  const short = /^#([0-9a-fA-F]{3})$/;
  const full = /^#([0-9a-fA-F]{6})$/;
  if (full.test(v)) return v.toLowerCase();
  if (short.test(v)) {
    const m = v.match(short);
    if (!m) return fallback;
    const [r, g, b] = m[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function tintHex(hex, factor) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const tint = (c) => {
    const delta = factor >= 0 ? (255 - c) * factor : c * factor;
    return clamp(Math.round(c + delta), 0, 255);
  };
  const r = tint(rgb.r);
  const g = tint(rgb.g);
  const b = tint(rgb.b);
  const toHex = (c) => c.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex) {
  const normalized = normalizeHexColor(hex, null);
  if (!normalized) return null;
  const m = normalized.match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return null;
  const int = parseInt(m[1], 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

export function hexToRgba(hex, alpha = 1) {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(255,255,255,${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

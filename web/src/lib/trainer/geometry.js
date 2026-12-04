export function computeAnchors(w, h, radius) {
  const pad = Math.max(8, radius + 2);
  const midY = h * 0.5;
  const map = new Map();
  map.set(0, { x: pad, y: midY });
  map.set(1, { x: pad, y: h - pad });
  map.set(2, { x: w - pad, y: h - pad });
  map.set(3, { x: w - pad, y: midY });
  map.set(4, { x: w - pad, y: pad });
  map.set(5, { x: pad, y: pad });
  return map;
}

import { clampPointId } from "./normalize";

export function buildWaypoints(pathIds, anchors) {
  const pts = [];
  if (!Array.isArray(pathIds) || !anchors) return pts;
  for (const id of pathIds) {
    const safeId = clampPointId(id);
    const anchor = anchors.get(safeId);
    if (!anchor) continue;
    pts.push({ id: safeId, x: anchor.x, y: anchor.y });
  }
  return pts.length >= 2 ? pts : [];
}

export function getFigure8Params(w, h, radius) {
  const pad = Math.max(12, radius + 8);
  const a = Math.max(40, w / 2 - pad);
  const b = Math.max(60, h - pad * 2);
  return { cx: w * 0.5, cy: h * 0.5, a, b };
}

export function getFigure8Point(t, params) {
  const { cx, cy, a, b } = params;
  return {
    x: cx + a * Math.sin(t),
    y: cy + (b * 0.5) * Math.sin(2 * t),
  };
}

export function getCircleParams(w, h, radius) {
  const pad = Math.max(12, radius + 8);
  const maxR = Math.min(w, h) / 2 - pad;
  const r = maxR > 2 ? maxR : Math.max(10, Math.min(w, h) * 0.25);
  if (!Number.isFinite(r) || r <= 0) return null;
  return { cx: w * 0.5, cy: h * 0.5, r };
}

export function getCircleAngle(t) {
  return t - Math.PI / 2;
}

export function getArcParams(w, h, radius, side) {
  const pad = Math.max(12, radius + 8);
  const maxR = Math.min(w / 2 - pad, h / 2 - pad);
  const r = maxR > 2 ? maxR : Math.max(10, Math.min(w, h) * 0.25);
  if (!Number.isFinite(r) || r <= 0) return null;
  const cy = h * 0.5;
  const cx = side === "left" ? pad + r : w - pad - r;
  if (side === "left") {
    return { cx, cy, r, start: Math.PI / 2, end: Math.PI * 1.5 };
  }
  return { cx, cy, r, start: -Math.PI / 2, end: Math.PI / 2 };
}

export function getOrbitPoint(t, params) {
  return {
    x: params.cx + params.r * Math.cos(t),
    y: params.cy + params.r * Math.sin(t),
  };
}

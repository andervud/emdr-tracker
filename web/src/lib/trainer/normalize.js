import { clamp } from "./math";

export function normalizeRepeatCount(value, fallback = null) {
  const next = Math.round(Number(value));
  if (!Number.isFinite(next)) return fallback;
  return clamp(next, 1, 999);
}

export function normalizeRepeatMode(value) {
  if (value === "count" || value === "infinite" || value === "timer") return value;
  return null;
}

export function normalizeSwitchInterval(value, fallback = null) {
  const normalized = String(value ?? "").replace(",", ".");
  const next = Number.parseFloat(normalized);
  if (!Number.isFinite(next)) return fallback;
  if (next <= 0) return 0;
  return Math.min(next, 999);
}

export function clampPointId(n) {
  const id = Math.round(n);
  if (id < 0) return 0;
  if (id > 5) return 5;
  return id;
}

export function normalizeLinePair(value) {
  if (!Array.isArray(value) || value.length < 2) return null;
  const from = clampPointId(Number(value[0]));
  const to = clampPointId(Number(value[1]));
  if (!Number.isFinite(from) || !Number.isFinite(to) || from === to) return null;
  return [from, to];
}

export function getLineKey(pair) {
  const normalized = normalizeLinePair(pair);
  if (!normalized) return "line:0-3";
  const a = Math.min(normalized[0], normalized[1]);
  const b = Math.max(normalized[0], normalized[1]);
  return `line:${a}-${b}`;
}

export function samePair(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  const a1 = normalizeLinePair(a);
  const b1 = normalizeLinePair(b);
  if (!a1 || !b1) return false;
  return (a1[0] === b1[0] && a1[1] === b1[1]) || (a1[0] === b1[1] && a1[1] === b1[0]);
}

export function parseRoute(text) {
  const cleaned = String(text || "")
    .replace(/[→>-]/g, " ")
    .replace(/[;,|]+/g, " ")
    .trim();

  const nums = cleaned
    ? cleaned
        .split(/\s+/g)
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n))
        .map((n) => clampPointId(n))
    : [];

  const path = nums.filter((n) => Number.isInteger(n));
  if (path.length < 2) return { ok: false, path: [0, 3] };
  return { ok: true, path };
}

export function formatShortDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

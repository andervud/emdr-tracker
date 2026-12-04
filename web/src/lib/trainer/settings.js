import { clamp } from "./math";
import { normalizeHexColor } from "./color";
import { clampPointId, normalizeRepeatCount, normalizeRepeatMode, normalizeSwitchInterval } from "./normalize";
import { readLocalStorage, writeLocalStorage, readWindowName, writeWindowName } from "./storage";

export function createSettingsController({
  config,
  ui,
  hasRouteUi,
  ensureRepeatMode,
  normalizeSelectedDirs,
  normalizeSelectedModes,
  settingsKey,
  settingsFallbackKey,
}) {
  let saveTimer = 0;

  function scheduleSave() {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      saveTimer = 0;
      persistSettings();
    }, 200);
  }

  function persistSettings() {
    const routePresetValue = hasRouteUi ? ui.routePreset.value : "route5";
    const customRouteValue = hasRouteUi ? ui.customRoute.value : "";
    const payload = {
      v: 2,
      mode: config.mode,
      path: Array.isArray(config.path) ? config.path.slice(0, 24) : [0, 3],
      selectedDirs: Array.isArray(config.selectedDirs)
        ? config.selectedDirs.map((pair) => (Array.isArray(pair) ? pair.slice(0, 2) : pair))
        : [],
      selectedModes: Array.isArray(config.selectedModes) ? config.selectedModes.slice(0, 12) : [],
      repeat: config.repeat,
      repeatMode: ensureRepeatMode(),
      repeatCount: config.repeatCount,
      repeatInfinite: config.repeatMode !== "count",
      switchIntervalMin: config.switchIntervalMin,
      speed: config.speed,
      radius: config.radius,
      edgeHold: config.edgeHold,
      ball3d: config.ball3d,
      bgColor: config.bgColor,
      ballColor: config.ballColor,
      sound: config.sound,
      volume: config.volume,
      routePreset: routePresetValue,
      customRoute: customRouteValue,
    };
    writeSettings(payload);
  }

  function loadSettings() {
    return readSettings();
  }

  function applyStoredSettings(stored) {
    if (!stored || typeof stored !== "object") return;
    const mode =
      stored.mode === "route" ||
      stored.mode === "figure8" ||
      stored.mode === "circle" ||
      stored.mode === "arc-left" ||
      stored.mode === "arc-right"
        ? stored.mode
        : "line";
    config.mode = mode;

    if (Array.isArray(stored.path) && stored.path.length >= 2) {
      config.path = stored.path.map(clampPointId);
    }
    if (Array.isArray(stored.selectedDirs)) {
      config.selectedDirs = normalizeSelectedDirs(stored.selectedDirs);
    }
    if (Array.isArray(stored.selectedModes)) {
      config.selectedModes = normalizeSelectedModes(stored.selectedModes);
    }

    config.repeat = stored.repeat === "loop" ? "loop" : "pingpong";

    if (Number.isFinite(stored.speed)) {
      const SPEED_STEPS = [800, 1100, 1400];
      const raw = Number(stored.speed);
      config.speed = SPEED_STEPS.reduce((prev, curr) =>
        Math.abs(curr - raw) < Math.abs(prev - raw) ? curr : prev
      );
    }
    if (Number.isFinite(stored.radius)) {
      const RADIUS_STEPS = [30, 40, 50];
      const raw = Number(stored.radius);
      config.radius = RADIUS_STEPS.reduce((prev, curr) =>
        Math.abs(curr - raw) < Math.abs(prev - raw) ? curr : prev
      );
    }
    if (Number.isFinite(stored.edgeHold)) config.edgeHold = Number(stored.edgeHold) > 0 ? 120 : 0;

    if (typeof stored.ball3d === "boolean") config.ball3d = stored.ball3d;

    if (typeof stored.bgColor === "string") config.bgColor = normalizeHexColor(stored.bgColor, config.bgColor);
    if (typeof stored.ballColor === "string") config.ballColor = normalizeHexColor(stored.ballColor, config.ballColor);

    if (typeof stored.sound === "boolean") config.sound = stored.sound;
    if (Number.isFinite(stored.volume)) config.volume = clamp(Number(stored.volume), 0, 100);
    if (stored.repeatCount !== undefined) config.repeatCount = normalizeRepeatCount(stored.repeatCount, config.repeatCount);
    if (stored.switchIntervalMin !== undefined) {
      config.switchIntervalMin = normalizeSwitchInterval(stored.switchIntervalMin, config.switchIntervalMin);
    }

    const storedMode = normalizeRepeatMode(stored.repeatMode);
    if (storedMode) {
      config.repeatMode = storedMode;
    } else if (typeof stored.repeatInfinite === "boolean") {
      if (config.switchIntervalMin > 0) config.repeatMode = "timer";
      else config.repeatMode = stored.repeatInfinite ? "infinite" : "count";
    }
    ensureRepeatMode();
  }

  function readSettings() {
    const fromStorage = readLocalStorage(settingsKey);
    if (fromStorage) return fromStorage;
    return readWindowName(settingsFallbackKey);
  }

  function writeSettings(payload) {
    if (writeLocalStorage(settingsKey, payload)) return;
    writeWindowName(settingsFallbackKey, payload);
  }

  return {
    scheduleSave,
    persistSettings,
    loadSettings,
    applyStoredSettings,
  };
}

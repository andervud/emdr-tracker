import { clampPointId, normalizeLinePair, getLineKey, samePair } from "./normalize";

export function createSelectionController({ config, ui, accessState, specialModes, freeLinePair }) {
  const SPECIAL_MODES = Array.isArray(specialModes) ? specialModes : [];
  const FREE_LINE_PAIR = Array.isArray(freeLinePair) ? freeLinePair : [0, 3];

  function isSpecialMode(mode) {
    return SPECIAL_MODES.includes(mode);
  }

  function isPairSelected(list, pair) {
    return Array.isArray(list) && list.some((entry) => samePair(entry, pair));
  }

  function getAvailableLinePairs() {
    const allPairs = ui.dirButtons
      .filter((btn) => btn.dataset.from && btn.dataset.to)
      .map((btn) => [clampPointId(Number(btn.dataset.from)), clampPointId(Number(btn.dataset.to))]);
    if (accessState.hasAccess === false) {
      return allPairs.filter((pair) => samePair(pair, FREE_LINE_PAIR));
    }
    return allPairs;
  }

  function normalizeSelectedDirs(value) {
    if (!Array.isArray(value)) return [];
    const available = getAvailableLinePairs();
    const out = [];
    for (const entry of value) {
      const pair = normalizeLinePair(entry);
      if (!pair) continue;
      if (!available.some((candidate) => samePair(candidate, pair))) continue;
      if (out.some((candidate) => samePair(candidate, pair))) continue;
      out.push(pair);
    }
    return out;
  }

  function normalizeSelectedModes(value) {
    if (accessState.hasAccess === false) return [];
    if (!Array.isArray(value)) return [];
    const out = [];
    for (const entry of value) {
      if (!SPECIAL_MODES.includes(entry)) continue;
      if (out.includes(entry)) continue;
      out.push(entry);
    }
    return out;
  }

  function ensureSelectedDirs(opts = {}) {
    const { allowEmpty = false } = opts;
    const available = getAvailableLinePairs();
    let next = normalizeSelectedDirs(config.selectedDirs);
    const activePair = normalizeLinePair(config.path);
    if (!allowEmpty) {
      if (!next.length && activePair) next = [activePair];
      if (!next.length && available.length) next = [available[0]];
      if (config.mode === "line" && activePair && !next.some((candidate) => samePair(candidate, activePair))) {
        next = [activePair].concat(next);
      }
    }
    config.selectedDirs = next.map((pair) => pair.slice());
    return config.selectedDirs;
  }

  function ensureSelectedModes(opts = {}) {
    const { allowEmpty = false } = opts;
    let next = normalizeSelectedModes(config.selectedModes);
    if (!allowEmpty && isSpecialMode(config.mode) && !next.includes(config.mode)) {
      next = [config.mode].concat(next);
    }
    config.selectedModes = next.slice();
    return config.selectedModes;
  }

  function getSelectedMovements(opts = {}) {
    const { allowEmpty = false } = opts;
    const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    const out = [];
    for (const btn of ui.dirButtons) {
      const mode = btn.dataset.mode;
      if (mode) {
        if (selectedModes.includes(mode)) {
          out.push({ type: "mode", mode, key: mode });
        }
        continue;
      }
      const from = clampPointId(Number(btn.dataset.from));
      const to = clampPointId(Number(btn.dataset.to));
      if (!Number.isFinite(from) || !Number.isFinite(to)) continue;
      const pair = [from, to];
      if (isPairSelected(selectedDirs, pair)) {
        out.push({ type: "line", pair, key: getLineKey(pair) });
      }
    }
    if (allowEmpty || out.length) return out;
    if (isSpecialMode(config.mode)) return [{ type: "mode", mode: config.mode, key: config.mode }];
    if (config.mode === "line") {
      const pair = normalizeLinePair(config.path) || [0, 3];
      return [{ type: "line", pair, key: getLineKey(pair) }];
    }
    return out;
  }

  function markActiveDirection() {
    const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    for (const btn of ui.dirButtons) {
      const mode = btn.dataset.mode;
      if (mode) {
        const isSelected = selectedModes.includes(mode);
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
        continue;
      }
      const from = clampPointId(Number(btn.dataset.from));
      const to = clampPointId(Number(btn.dataset.to));
      const isSelected = isPairSelected(selectedDirs, [from, to]);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }
  }

  function isCenterLineButton(btn) {
    if (!btn.dataset.from || !btn.dataset.to) return false;
    const from = clampPointId(Number(btn.dataset.from));
    const to = clampPointId(Number(btn.dataset.to));
    return samePair([from, to], FREE_LINE_PAIR);
  }

  return {
    isSpecialMode,
    isPairSelected,
    normalizeSelectedDirs,
    normalizeSelectedModes,
    ensureSelectedDirs,
    ensureSelectedModes,
    getSelectedMovements,
    markActiveDirection,
    isCenterLineButton,
  };
}

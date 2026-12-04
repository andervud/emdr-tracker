import { getLineKey, normalizeRepeatCount, normalizeRepeatMode, normalizeSwitchInterval } from "./normalize";

export function createRepeatController({
  config,
  runtime,
  ui,
  isSpecialMode,
  getSelectedMovements,
  ensureSelectedDirs,
  ensureSelectedModes,
  setLineDirection,
  setSpecialMode,
}) {
  let onStop = null;

  function setOnStop(fn) {
    onStop = fn;
  }
  function getCurrentRepeatKey() {
    if (config.mode === "figure8") return "figure8";
    if (config.mode === "circle") return "circle";
    if (config.mode === "arc-left") return "arc-left";
    if (config.mode === "arc-right") return "arc-right";
    if (config.mode === "route") return "route";
    return getLineKey(config.path);
  }

  function getRepeatCount(key) {
    return runtime.repeatCounts.get(key) || 0;
  }

  function setRepeatCount(key, count) {
    runtime.repeatCounts.set(key, count);
  }

  function bumpRepeatCount(key, delta) {
    const next = getRepeatCount(key) + delta;
    runtime.repeatCounts.set(key, next);
    return next;
  }

  function resetRepeatCounts() {
    runtime.repeatCounts.clear();
  }

  function getCurrentRepeatCount() {
    const key = getCurrentRepeatKey();
    return getRepeatCount(key);
  }

  function ensureRepeatMode() {
    let mode = normalizeRepeatMode(config.repeatMode);
    if (!mode) {
      if (config.switchIntervalMin > 0) mode = "timer";
      else if (config.repeatInfinite) mode = "infinite";
      else mode = "count";
    }
    config.repeatMode = mode;
    config.repeatInfinite = mode !== "count";
    return mode;
  }

  function setRepeatMode(mode, opts = {}) {
    const { save = true } = opts;
    const next = normalizeRepeatMode(mode) || "count";
    if (config.repeatMode === next) {
      syncRepeatUi();
      return;
    }
    config.repeatMode = next;
    config.repeatInfinite = next !== "count";
    syncRepeatUi();
    syncSwitchIntervalUi();
    if (save) scheduleSave?.();
  }

  function syncRepeatUi() {
    const next = normalizeRepeatCount(config.repeatCount, 24);
    const mode = ensureRepeatMode();
    config.repeatCount = next;
    ui.repeatCount.value = String(config.repeatCount);
    ui.repeatCount.disabled = false;
    ui.switchInterval.disabled = false;
    ui.repeatSegment.dataset.active = mode;
    ui.repeatInfinity.setAttribute("aria-pressed", mode === "infinite" ? "true" : "false");
  }

  function syncSwitchIntervalUi() {
    const next = normalizeSwitchInterval(config.switchIntervalMin, 0);
    config.switchIntervalMin = next;
    ui.switchInterval.value = config.switchIntervalMin ? String(config.switchIntervalMin) : "0";
  }

  function getRepeatLimit() {
    const mode = ensureRepeatMode();
    if (mode !== "count") return Infinity;
    return normalizeRepeatCount(config.repeatCount, 24);
  }

  function areSelectedMovementsComplete(limit) {
    if (!Number.isFinite(limit)) return false;
    const keys = getSelectedMovements({ allowEmpty: true }).map((entry) => entry.key);
    if (!keys.length) return false;
    return keys.every((key) => getRepeatCount(key) >= limit);
  }

  function maybeSwitchFromCompletedDirection() {
    const limit = getRepeatLimit();
    if (!Number.isFinite(limit)) return;
    if (config.mode !== "line" && !isSpecialMode(config.mode)) return;
    const selected = getSelectedMovements({ allowEmpty: true });
    if (selected.length < 2) return;
    if (!isCurrentDirectionComplete(limit)) return;
    if (areSelectedMovementsComplete(limit)) return;
    const nextEntry = getNextIncompleteSelectedMovement(selected, getCurrentRepeatKey(), limit);
    if (!nextEntry) return;
    if (nextEntry.type === "line") {
      const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
      setLineDirection(nextEntry.pair, {
        resetRepeats: false,
        save: false,
        selectedDirs,
        resetTimer: true,
      });
      return;
    }
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    setSpecialMode(nextEntry.mode, {
      resetRepeats: false,
      save: false,
      selectedModes,
      resetTimer: true,
    });
  }

  function getNextIncompleteSelectedMovement(selected, currentKey, limit) {
    if (!Number.isFinite(limit)) return null;
    if (!selected.length) return null;
    const currentIdx = selected.findIndex((entry) => entry.key === currentKey);
    const startIdx = currentIdx === -1 ? -1 : currentIdx;
    const len = selected.length;
    for (let offset = 1; offset <= len; offset += 1) {
      const idx = (startIdx + offset) % len;
      const entry = selected[idx];
      if (getRepeatCount(entry.key) < limit) return entry;
    }
    return null;
  }

  function isRepeatLimitReached() {
    const limit = getRepeatLimit();
    if (!Number.isFinite(limit)) return false;
    if (config.mode === "line" || isSpecialMode(config.mode)) {
      if (getSelectedMovements({ allowEmpty: true }).length > 1) {
        return areSelectedMovementsComplete(limit);
      }
    }
    return getRepeatCount(getCurrentRepeatKey()) >= limit;
  }

  function stopDueToRepeatLimit() {
    if (onStop) onStop();
  }

  function isCurrentDirectionComplete(limit = getRepeatLimit()) {
    if (!Number.isFinite(limit)) return false;
    return getRepeatCount(getCurrentRepeatKey()) >= limit;
  }

  function maybeAdvanceRepeat(count = 1) {
    if (!Number.isFinite(count) || count <= 0) return false;
    const limit = getRepeatLimit();
    if (!Number.isFinite(limit)) return false;
    const key = getCurrentRepeatKey();
    const nextCount = bumpRepeatCount(key, count);
    if (nextCount >= limit) setRepeatCount(key, limit);

    if (config.mode === "line" || isSpecialMode(config.mode)) {
      const selected = getSelectedMovements({ allowEmpty: true });
      if (selected.length > 1) {
        if (areSelectedMovementsComplete(limit)) {
          stopDueToRepeatLimit();
          return true;
        }
        if (nextCount >= limit) {
          const nextEntry = getNextIncompleteSelectedMovement(selected, key, limit);
          if (nextEntry?.type === "line") {
            const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
            setLineDirection(nextEntry.pair, {
              resetRepeats: false,
              save: false,
              selectedDirs,
              resetTimer: true,
            });
          } else if (nextEntry?.type === "mode") {
            const selectedModes = ensureSelectedModes({ allowEmpty: true });
            setSpecialMode(nextEntry.mode, {
              resetRepeats: false,
              save: false,
              selectedModes,
              resetTimer: true,
            });
          }
        }
        return false;
      }
    }

    if (nextCount >= limit) {
      stopDueToRepeatLimit();
      return true;
    }
    return false;
  }

  function maybeCompleteRepeat(nextIdx, repeat, len) {
    if (len < 2) return false;
    if (repeat === "loop") {
      if (nextIdx === 0) {
        if (maybeAdvanceRepeat(1)) return true;
        return maybeConsumePendingAutoSwitch();
      }
      return false;
    }
    if (nextIdx === 0 && runtime.step === -1) {
      if (maybeAdvanceRepeat(1)) return true;
      return maybeConsumePendingAutoSwitch();
    }
    return false;
  }

  function getSwitchIntervalMs() {
    if (ensureRepeatMode() !== "timer") return 0;
    const minutes = normalizeSwitchInterval(config.switchIntervalMin, 0);
    return minutes > 0 ? minutes * 60000 : 0;
  }

  function resetAutoSwitchTimer() {
    runtime.nextSwitchAt = 0;
    runtime.pendingAutoSwitch = false;
  }

  function maybeAutoSwitch(now) {
    const intervalMs = getSwitchIntervalMs();
    if (!intervalMs) {
      runtime.nextSwitchAt = 0;
      runtime.pendingAutoSwitch = false;
      return;
    }
    if (runtime.pendingAutoSwitch) return;
    if (!runtime.nextSwitchAt) {
      runtime.nextSwitchAt = now + intervalMs;
      return;
    }
    if (runtime.nextSwitchAt && now >= runtime.nextSwitchAt) {
      runtime.pendingAutoSwitch = true;
      runtime.nextSwitchAt = 0;
    }
  }

  function autoSwitchMovement() {
    if (config.mode !== "line" && !isSpecialMode(config.mode)) return;
    const selected = getSelectedMovements({ allowEmpty: true });
    if (selected.length < 2) return;
    const limit = getRepeatLimit();
    let nextEntry = null;
    if (Number.isFinite(limit)) {
      nextEntry = getNextIncompleteSelectedMovement(selected, getCurrentRepeatKey(), limit);
      if (!nextEntry) {
        if (areSelectedMovementsComplete(limit)) stopDueToRepeatLimit();
        return;
      }
    } else {
      const currentIdx = selected.findIndex((entry) => entry.key === getCurrentRepeatKey());
      const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % selected.length;
      nextEntry = selected[nextIdx];
    }
    if (nextEntry.type === "line") {
      const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
      setLineDirection(nextEntry.pair, { resetRepeats: false, save: false, selectedDirs });
      return;
    }
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    setSpecialMode(nextEntry.mode, { resetRepeats: false, save: false, selectedModes });
  }

  function maybeConsumePendingAutoSwitch() {
    if (!runtime.pendingAutoSwitch) return false;
    runtime.pendingAutoSwitch = false;
    autoSwitchMovement();
    return true;
  }

  let scheduleSave = null;
  function setScheduleSave(fn) {
    scheduleSave = fn;
  }

  return {
    setOnStop,
    setScheduleSave,
    getCurrentRepeatKey,
    getRepeatCount,
    setRepeatCount,
    bumpRepeatCount,
    resetRepeatCounts,
    getCurrentRepeatCount,
    ensureRepeatMode,
    setRepeatMode,
    syncRepeatUi,
    syncSwitchIntervalUi,
    getRepeatLimit,
    isRepeatLimitReached,
    isCurrentDirectionComplete,
    maybeAdvanceRepeat,
    maybeCompleteRepeat,
    getSwitchIntervalMs,
    resetAutoSwitchTimer,
    maybeAutoSwitch,
    maybeConsumePendingAutoSwitch,
    maybeSwitchFromCompletedDirection,
  };
}

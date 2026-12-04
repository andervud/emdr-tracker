import { createAudioEngine } from "./audio";
import { mustGetEl, isTypingTarget } from "./dom";
import { normalizeHexColor } from "./color";
import {
  computeAnchors,
  buildWaypoints,
  getFigure8Params,
  getFigure8Point,
  getCircleParams,
  getCircleAngle,
  getArcParams,
  getOrbitPoint,
} from "./geometry";
import { createStageRenderer } from "./render";
import { createMotionController } from "./motion";
import { createAccessController } from "./access";
import { createRepeatController } from "./repeat";
import { createSelectionController } from "./selection";
import { createSettingsController } from "./settings";
import { createAppStateController } from "./app-state";
import {
  normalizeRepeatCount,
  normalizeSwitchInterval,
  clampPointId,
  normalizeLinePair,
  samePair,
} from "./normalize";
import { createConfig, createRuntime } from "./state";

export function initTrainer({ localPreview = false } = {}) {
  if (typeof window === "undefined") return;
  if (window.__emdrTrainerInit) return;
  window.__emdrTrainerInit = true;

  const SETTINGS_KEY = "emdr.settings.v2";
  const SETTINGS_FALLBACK_KEY = "emdr.settings.fallback.v2";
  const SPECIAL_MODES = ["figure8", "arc-left", "arc-right", "circle"];
  const FREE_LINE_PAIR = [0, 3];
  const SPEED_STEPS = [800, 1100, 1400];
  const accessState = { hasAccess: null, paidUntil: null };

  const app = mustGetEl("#app");
  const canvas = mustGetEl("#stage");
  const stageWrap = mustGetEl("#stageWrap");
  const statusEl = mustGetEl("#status");

  const ui = {
    btnToggle: mustGetEl("#btnToggle"),
    btnFullscreen: mustGetEl("#btnFullscreen"),
    btnBack: mustGetEl("#btnBack"),
    btnBackDrawer: mustGetEl("#btnBackDrawer"),

    backdrop: mustGetEl("#backdrop"),
    drawer: mustGetEl("#drawer"),
    btnClose: mustGetEl("#btnClose"),
    fsNote: mustGetEl("#fsNote"),

    dirButtons: Array.from(document.querySelectorAll(".dirBtn")),

    repeatSegment: mustGetEl("#repeatSegment"),
    repeatCountWrap: mustGetEl("#repeatCountWrap"),
    repeatTimerWrap: mustGetEl("#repeatTimerWrap"),
    repeatCount: mustGetEl("#repeatCount"),
    repeatInfinity: mustGetEl("#repeatInfinity"),
    switchInterval: mustGetEl("#switchInterval"),

    speedGroup: mustGetEl("#speedGroup"),
    speedButtons: Array.from(document.querySelectorAll("#speedGroup .toggleBtn")),
    radiusGroup: mustGetEl("#radiusGroup"),
    radiusButtons: Array.from(document.querySelectorAll("#radiusGroup .toggleBtn")),
    edgeHold: mustGetEl("#edgeHold"),
    ball3d: mustGetEl("#ball3d"),
    bgColor: mustGetEl("#bgColor"),
    ballColor: mustGetEl("#ballColor"),
    colorPresetButtons: Array.from(document.querySelectorAll(".colorPresetBtn")),

    sound: mustGetEl("#sound"),
    volume: mustGetEl("#volume"),
    volumeOut: mustGetEl("#volumeOut"),
    btnTestSound: mustGetEl("#btnTestSound"),

    pauseHint: mustGetEl("#pauseHint"),
  };
  const hasLanding = false;

  const renderStage = createStageRenderer(canvas, stageWrap);
  let frameId = null;
  let lastTs = null;

  const audio = createAudioEngine();

  const config = createConfig();

  const selection = createSelectionController({
    config,
    ui,
    accessState,
    specialModes: SPECIAL_MODES,
    freeLinePair: FREE_LINE_PAIR,
  });
  const {
    isSpecialMode,
    isPairSelected,
    normalizeSelectedDirs,
    normalizeSelectedModes,
    ensureSelectedDirs,
    ensureSelectedModes,
    getSelectedMovements,
    markActiveDirection,
    isCenterLineButton,
  } = selection;

  const runtime = createRuntime();
  const repeat = createRepeatController({
    config,
    runtime,
    ui,
    isSpecialMode,
    getSelectedMovements,
    ensureSelectedDirs,
    ensureSelectedModes,
    setLineDirection,
    setSpecialMode,
  });
  const {
    setOnStop,
    getCurrentRepeatKey,
    resetRepeatCounts,
    getCurrentRepeatCount,
    ensureRepeatMode,
    setRepeatMode,
    syncRepeatUi,
    syncSwitchIntervalUi,
    getRepeatLimit,
    isRepeatLimitReached,
    maybeAdvanceRepeat,
    maybeCompleteRepeat,
    resetAutoSwitchTimer,
    maybeAutoSwitch,
    maybeConsumePendingAutoSwitch,
    maybeSwitchFromCompletedDirection,
  } = repeat;

  const settings = createSettingsController({
    config,
    ui,
    hasRouteUi: false,
    ensureRepeatMode,
    normalizeSelectedDirs,
    normalizeSelectedModes,
    settingsKey: SETTINGS_KEY,
    settingsFallbackKey: SETTINGS_FALLBACK_KEY,
  });
  const { scheduleSave, loadSettings, applyStoredSettings, persistSettings } = settings;
  repeat.setScheduleSave(scheduleSave);

  const appState = createAppStateController({
    config,
    runtime,
    ui,
    statusEl,
    app,
    audio,
    hasLanding,
    resize,
    resetMotion,
    draw,
    syncFrameLoop,
    resetRepeatCounts,
    resetAutoSwitchTimer,
    getRepeatLimit,
    getCurrentRepeatCount,
    isRepeatLimitReached,
    maybeSwitchFromCompletedDirection,
  });
  const {
    openDrawer,
    closeDrawer,
    openApp,
    closeApp,
    toggleRunningFromGesture,
    setRunning,
    ensureFullscreenFromGesture,
    updateFullscreenState,
    updateStatus,
    showPauseHint,
    handleFullscreenChange,
    handleVisibilityChange,
  } = appState;
  setOnStop(() => {
    setRunning(false);
    openDrawer();
  });

  const access = createAccessController({
    accessState,
    config,
    ui,
    localPreview: localPreview && ["http://127.0.0.1:3101", "http://localhost:3101"].includes(window.location.origin),
    FREE_LINE_PAIR,
    setLineDirection,
    isCenterLineButton,
  });
  const { hasPremiumAccess, fetchAccessState, enforceFreeMode } = access;

  const storedSettings = loadSettings();
  const storedHasSelectedDirs = Boolean(storedSettings && Array.isArray(storedSettings.selectedDirs));
  const storedHasSelectedModes = Boolean(storedSettings && Array.isArray(storedSettings.selectedModes));
  if (storedSettings) {
    applyStoredSettings(storedSettings);
  } else {
    // All paths are ready to cycle on a first run; the dot starts on the centre line.
    config.selectedDirs = normalizeSelectedDirs(
      ui.dirButtons.filter(btn => !btn.dataset.mode && !btn.disabled)
        .map(btn => [Number(btn.dataset.from), Number(btn.dataset.to)])
    );
    config.selectedModes = normalizeSelectedModes(SPECIAL_MODES);
  }
  if (config.mode === "route") {
    config.mode = "line";
    config.repeat = "pingpong";
  }
  if (!storedHasSelectedDirs && !normalizeSelectedDirs(config.selectedDirs).length) {
    const activePair = normalizeLinePair(config.path);
    if (activePair) config.selectedDirs = [activePair];
  }
  if (isSpecialMode(config.mode) && !storedHasSelectedModes && !normalizeSelectedModes(config.selectedModes).length) {
    config.selectedModes = [config.mode];
  }

  const motion = createMotionController({
    config,
    runtime,
    audio,
    stageWrap,
    renderStage,
    computeAnchors,
    buildWaypoints,
    getFigure8Params,
    getFigure8Point,
    getCircleParams,
    getCircleAngle,
    getArcParams,
    getOrbitPoint,
    maybeAdvanceRepeat,
    maybeCompleteRepeat,
    maybeConsumePendingAutoSwitch,
  });
  const { resize: resizeCore, resetMotion: resetMotionCore, stepMotion: stepMotionCore, draw: drawCore } = motion;

  initUi();
  resize();
  applyDirectionFromConfig(true);
  resetMotion(true);
  openApp();
  updateFullscreenState();
  updateStatus();
  draw();
  fetchAccessState();
  window.addEventListener("pageshow", () => {
    fetchAccessState();
  });

  function initUi() {
    ui.btnBack.addEventListener("click", closeApp);
    ui.btnBackDrawer.addEventListener("click", closeApp);
    // Оставляем элементы в DOM для плавной анимации (скрываем через CSS-классы).
    ui.drawer.hidden = false;
    ui.backdrop.hidden = false;

    ui.btnToggle.addEventListener("click", toggleRunningFromGesture);
    ui.btnFullscreen.addEventListener("click", ensureFullscreenFromGesture);

    ui.btnClose.addEventListener("click", closeDrawer);
    ui.backdrop.addEventListener("click", closeDrawer);

    ui.dirButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        if (mode) {
          const selected = normalizeSelectedModes(config.selectedModes).slice();
          const alreadySelected = selected.includes(mode);
          const nextSelected = alreadySelected ? selected.filter((entry) => entry !== mode) : selected.concat(mode);
          const activeMode = nextSelected.includes(mode)
            ? mode
            : nextSelected.includes(config.mode)
              ? config.mode
              : nextSelected[0];
          if (isSpecialMode(activeMode)) {
            setSpecialMode(activeMode, { selectedModes: nextSelected });
          } else {
            config.selectedModes = normalizeSelectedModes(nextSelected);
            if (isSpecialMode(config.mode)) {
              const lines = ensureSelectedDirs({ allowEmpty: true });
              setLineDirection(lines[0] || FREE_LINE_PAIR, { selectedDirs: lines });
              return;
            }
            markActiveDirection();
            updateStatus();
            draw();
            scheduleSave();
          }
          return;
        }
        const from = clampPointId(Number(btn.dataset.from));
        const to = clampPointId(Number(btn.dataset.to));
        const pair = [from, to];
        const selected = normalizeSelectedDirs(config.selectedDirs).map((entry) => entry.slice());
        let nextSelected = selected;
        const alreadySelected = isPairSelected(selected, pair);

        if (alreadySelected) {
          nextSelected = selected.filter((entry) => !samePair(entry, pair));
        } else {
          nextSelected = selected.concat([pair]);
        }

        const currentPair = normalizeLinePair(config.path) || pair;
        const activePair = isPairSelected(nextSelected, pair)
          ? pair
          : isPairSelected(nextSelected, currentPair)
            ? currentPair
            : nextSelected[0] || currentPair;
        setLineDirection(activePair, { selectedDirs: nextSelected });
      });
    });

    ui.repeatCountWrap.addEventListener("click", () => {
      setRepeatMode("count");
      ui.repeatCount.focus({ preventScroll: true });
    });
    ui.repeatCount.addEventListener("focus", () => {
      setRepeatMode("count");
    });
    ui.repeatCount.addEventListener("input", () => {
      applyRepeatCountChange(ui.repeatCount.value);
    });
    ui.repeatCount.addEventListener("blur", () => {
      syncRepeatUi();
    });
    ui.repeatInfinity.addEventListener("click", () => {
      setRepeatMode("infinite");
    });
    ui.repeatTimerWrap.addEventListener("click", () => {
      setRepeatMode("timer");
      ui.switchInterval.focus({ preventScroll: true });
    });
    ui.switchInterval.addEventListener("focus", () => {
      setRepeatMode("timer");
    });
    ui.switchInterval.addEventListener("input", () => {
      setRepeatMode("timer", { save: false });
      const next = normalizeSwitchInterval(ui.switchInterval.value);
      if (!Number.isFinite(next)) return;
      config.switchIntervalMin = next;
      ui.switchInterval.value = config.switchIntervalMin ? String(config.switchIntervalMin) : "0";
      resetAutoSwitchTimer();
      syncSwitchIntervalUi();
      scheduleSave();
    });
    ui.switchInterval.addEventListener("blur", () => {
      syncSwitchIntervalUi();
    });

    ui.speedButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setSpeed(Number(btn.dataset.value));
      });
    });

    ui.radiusButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        config.radius = Number(btn.dataset.value);
        syncRadiusButtons();
        resize();
        resetMotion(false);
        draw();
        scheduleSave();
      });
    });

    ui.edgeHold.addEventListener("change", () => {
      config.edgeHold = ui.edgeHold.checked ? 120 : 0;
      scheduleSave();
    });

    ui.ball3d.addEventListener("change", () => {
      config.ball3d = ui.ball3d.checked;
      draw();
      scheduleSave();
    });
    ui.bgColor.addEventListener("input", () => {
      config.bgColor = normalizeHexColor(ui.bgColor.value, config.bgColor);
      ui.bgColor.value = config.bgColor;
      syncColorPresets();
      draw();
      scheduleSave();
    });
    ui.ballColor.addEventListener("input", () => {
      config.ballColor = normalizeHexColor(ui.ballColor.value, config.ballColor);
      ui.ballColor.value = config.ballColor;
      syncColorPresets();
      draw();
      scheduleSave();
    });

    ui.colorPresetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const bg = btn.dataset.bg;
        const ball = btn.dataset.ball;
        if (!bg || !ball) return;
        config.bgColor = normalizeHexColor(bg, config.bgColor);
        config.ballColor = normalizeHexColor(ball, config.ballColor);
        ui.bgColor.value = config.bgColor;
        ui.ballColor.value = config.ballColor;
        syncColorPresets();
        draw();
        scheduleSave();
      });
    });

    ui.sound.addEventListener("change", () => {
      config.sound = ui.sound.checked;
      if (config.sound) audio.ensure({ requireGesture: true }).catch(() => {});
      updateStatus();
      scheduleSave();
    });
    ui.volume.addEventListener("input", () => {
      config.volume = Number(ui.volume.value);
      ui.volumeOut.textContent = `${config.volume}%`;
      updateStatus();
      scheduleSave();
    });
    const testStatus = mustGetEl("#soundTestStatus");
    let lastTest = "";
    const showTestStatus = (message) => {
      lastTest = message;
      testStatus.textContent = message ? tr(message) : "";
    };
    window.addEventListener("emdr-language", () => showTestStatus(lastTest));
    ui.volume.addEventListener("input", () => showTestStatus(""));
    ui.btnTestSound.addEventListener("click", async () => {
      if (config.volume === 0) {
        showTestStatus("Громкость 0%. Прибавьте её и повторите тест.");
        return;
      }
      ui.btnTestSound.disabled = true;
      showTestStatus("");
      try {
        const ready = await audio.ensure({ requireGesture: true, timeoutMs: 1200 });
        const played = ready && audio.hit(config.volume / 100);
        showTestStatus(played
          ? "Тестовый сигнал отправлен. Если его не слышно, проверьте, не выключен ли звук у вкладки."
          : "Браузер не запустил звук. Откройте файл в отдельной вкладке и повторите тест.");
      } finally {
        ui.btnTestSound.disabled = false;
      }
    });

    document.addEventListener("mousemove", () => {
      showPauseHint();
    });

    window.addEventListener("beforeunload", () => {
      persistSettings();
    });

    window.addEventListener("resize", () => {
      resize();
      resetMotion(false);
      draw();
    });

    document.addEventListener("keydown", (e) => {
      if (isTypingTarget(e.target)) return;
      const key = String(e.key || "").toLowerCase();
      const code = String(e.code || "");
      const isArrowUp = key === "arrowup" || key === "up";
      const isArrowDown = key === "arrowdown" || key === "down";
      const isRepeatBracket = code === "BracketLeft" || code === "BracketRight";
      if (key === "escape" && document.body.classList.contains("isAppOpen")) {
        e.preventDefault();
        closeApp();
        return;
      }
      if (key === " " || e.code === "Space") {
        e.preventDefault();
        toggleRunningFromGesture();
        return;
      }
      if (isArrowUp) {
        e.preventDefault();
        const idx = SPEED_STEPS.indexOf(config.speed);
        if (idx < SPEED_STEPS.length - 1) setSpeed(SPEED_STEPS[idx + 1]);
        return;
      }
      if (isArrowDown) {
        e.preventDefault();
        const idx = SPEED_STEPS.indexOf(config.speed);
        if (idx > 0) setSpeed(SPEED_STEPS[idx - 1]);
        return;
      }
      if (isRepeatBracket) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const delta = code === "BracketLeft" ? -step : step;
        applyRepeatCountChange(config.repeatCount + delta);
        return;
      }
      if (key === "tab") {
        e.preventDefault();
        cycleDirection(e.shiftKey ? -1 : 1);
        return;
      }
      if (key === "r") resetMotion(true);
      if (key === "f") ensureFullscreenFromGesture();
    });

    document.addEventListener("fullscreenchange", () => {
      handleFullscreenChange();
    });

    document.addEventListener("visibilitychange", () => {
      handleVisibilityChange();
    });

    // Начальные значения UI
    ui.sound.checked = config.sound;
    ui.volume.value = String(config.volume);
    ui.ball3d.checked = config.ball3d;
    ui.bgColor.value = config.bgColor;
    ui.ballColor.value = config.ballColor;
    syncColorPresets();
    syncSpeedButtons();
    syncRadiusButtons();
    ui.edgeHold.checked = config.edgeHold > 0;
    ui.volumeOut.textContent = `${config.volume}%`;
    ui.repeatCount.value = String(config.repeatCount);
    ui.switchInterval.value = config.switchIntervalMin ? String(config.switchIntervalMin) : "0";
    syncRepeatUi();
    syncSwitchIntervalUi();

    markActiveDirection();
  }


  function setSpeed(nextSpeed) {
    const closest = SPEED_STEPS.reduce((prev, curr) =>
      Math.abs(curr - nextSpeed) < Math.abs(prev - nextSpeed) ? curr : prev
    );
    config.speed = closest;
    syncSpeedButtons();
    updateStatus();
    scheduleSave();
  }

  function syncSpeedButtons() {
    ui.speedButtons.forEach((btn) => {
      btn.classList.toggle("isActive", Number(btn.dataset.value) === config.speed);
    });
  }

  function syncRadiusButtons() {
    ui.radiusButtons.forEach((btn) => {
      btn.classList.toggle("isActive", Number(btn.dataset.value) === config.radius);
    });
  }

  function applyRepeatCountChange(value, opts = {}) {
    const { save = true } = opts;
    setRepeatMode("count", { save: false });
    const next = normalizeRepeatCount(value);
    if (!Number.isFinite(next)) return;
    config.repeatCount = next;
    ui.repeatCount.value = String(config.repeatCount);
    updateStatus();
    if (save) scheduleSave();
  }

  function setLineDirection(pair, opts = {}) {
    const { resetRepeats = true, save = true, selectedDirs = null, resetTimer = false } = opts;
    const nextPair = normalizeLinePair(pair) || normalizeLinePair(config.path) || [0, 3];
    config.mode = "line";
    config.repeat = "pingpong";
    config.path = nextPair;
    if (selectedDirs) config.selectedDirs = normalizeSelectedDirs(selectedDirs);
    if (resetTimer) resetAutoSwitchTimer();
    markActiveDirection();
    resize();
    resetMotion(resetRepeats);
    updateStatus();
    draw();
    if (save) scheduleSave();
  }

  function setSpecialMode(mode, opts = {}) {
    const { resetRepeats = true, save = true, selectedModes = null, resetTimer = false } = opts;
    if (!isSpecialMode(mode)) return;
    if (!hasPremiumAccess()) {
      enforceFreeMode({ resetRepeats, save: false });
      return;
    }
    config.mode = mode;
    config.repeat = mode === "circle" || mode === "figure8" ? "loop" : "pingpong";
    if (selectedModes) config.selectedModes = normalizeSelectedModes(selectedModes);
    if (resetTimer) resetAutoSwitchTimer();
    markActiveDirection();
    resize();
    resetMotion(resetRepeats);
    updateStatus();
    draw();
    if (save) scheduleSave();
  }

  function applyDirectionFromConfig(reset) {
    if (config.mode !== "line") return;
    if (!Array.isArray(config.path) || config.path.length < 2) config.path = [0, 3];
    config.path = [clampPointId(config.path[0]), clampPointId(config.path[1])];
    markActiveDirection();
    resize();
    if (reset) resetMotion(true);
    draw();
  }

  function cycleDirection(delta, opts = {}) {
    const { resetRepeats = true, save = true } = opts;
    const selected = getSelectedMovements({ allowEmpty: true });
    if (!selected.length) return;
    const currentKey = getCurrentRepeatKey();
    const currentIdx = selected.findIndex((entry) => entry.key === currentKey);
    const nextIdx =
      currentIdx === -1
        ? delta > 0
          ? 0
          : selected.length - 1
        : (currentIdx + delta + selected.length) % selected.length;
    const nextEntry = selected[nextIdx];
    if (nextEntry.key === currentKey && selected.length < 2) return;
    if (nextEntry.type === "line") {
      const selectedDirs = ensureSelectedDirs({ allowEmpty: true });
      setLineDirection(nextEntry.pair, { resetRepeats, save, selectedDirs });
      return;
    }
    const selectedModes = ensureSelectedModes({ allowEmpty: true });
    setSpecialMode(nextEntry.mode, { resetRepeats, save, selectedModes });
  }

  function resize() {
    resizeCore();
  }

  function resetMotion(hard) {
    resetMotionCore(hard);
    if (hard) {
      runtime.lastHitAt = 0;
      resetRepeatCounts();
      resetAutoSwitchTimer();
    }
    updateStatus();
    draw();
  }

  function syncFrameLoop() {
    if (!runtime.running) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = lastTs = null;
    } else if (frameId === null) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick(ts) {
    frameId = null;
    if (!runtime.running) return;

    // Follow display frames, but keep the speed in pixels per second.
    const dt = lastTs === null ? 0 : Math.min(0.05, Math.max(0, ts - lastTs) / 1000);
    lastTs = ts;
    maybeAutoSwitch(ts);
    stepMotionCore(dt);
    draw();
    syncFrameLoop();
  }
  function draw() {
    drawCore();
  }

  function syncColorPresets() {
    const bg = config.bgColor.toLowerCase();
    const ball = config.ballColor.toLowerCase();
    ui.colorPresetButtons.forEach((btn) => {
      const presetBg = (btn.dataset.bg || "").toLowerCase();
      const presetBall = (btn.dataset.ball || "").toLowerCase();
      const isMatch = presetBg === bg && presetBall === ball;
      btn.classList.toggle("isActive", isMatch);
    });
  }


}

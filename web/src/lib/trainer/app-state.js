export function createAppStateController({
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
}) {
  let wakeLock = null;
  let wakeLockRequest = null;
  const pauseHint = { timer: 0 };

  function openDrawer() {
    document.body.classList.add("isDrawerOpen");
  }

  function closeDrawer() {
    document.body.classList.remove("isDrawerOpen");
  }

  function openApp() {
    document.body.classList.add("isAppOpen");
    openDrawer();
    resize();
    resetRepeatCounts();
    resetMotion(false);
    draw();
    ui.btnToggle.focus({ preventScroll: true });
  }

  function closeApp() {
    if (!hasLanding) {
      window.location.href = "/";
      return;
    }
    if (!document.body.classList.contains("isAppOpen")) return;
    setRunning(false);
    closeDrawer();
    hidePauseHint();
    document.body.classList.remove("isAppOpen");
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function toggleRunningFromGesture() {
    if (runtime.running) {
      setRunning(false);
      openDrawer();
      return;
    }

    if (isRepeatLimitReached()) resetMotion(true);
    maybeSwitchFromCompletedDirection();

    closeDrawer();
    // Start audio before fullscreen consumes the browser's user activation.
    if (config.sound) void audio.ensure({ requireGesture: true });
    ensureFullscreenFromGesture();
    setRunning(true);
  }

  function setRunning(running) {
    runtime.running = running;
    document.body.classList.toggle("isRunning", running);
    ui.btnToggle.textContent = running ? "Пауза" : "Пробел";
    updateStatus();
    hidePauseHint();
    syncWakeLock();
    if (running) {
      resetAutoSwitchTimer();
    } else {
      runtime.nextSwitchAt = 0;
    }
    syncFrameLoop();
  }

  function ensureFullscreenFromGesture() {
    if (document.fullscreenElement) return;
    const req = app.requestFullscreen?.bind(app) || document.documentElement.requestFullscreen?.bind(document.documentElement);
    if (!req) return;
    req().catch(() => {});
  }

  function syncWakeLock() {
    const shouldHold =
      runtime.running && Boolean(document.fullscreenElement) && document.visibilityState === "visible";
    if (shouldHold) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }

  function requestWakeLock() {
    if (!("wakeLock" in navigator) || wakeLock) return;
    const pending = navigator.wakeLock.request("screen");
    wakeLockRequest = pending;
    pending
      .then((lock) => {
        if (wakeLockRequest !== pending) {
          lock.release().catch(() => {});
          return;
        }
        wakeLock = lock;
        wakeLock.addEventListener("release", () => {
          if (wakeLock === lock) wakeLock = null;
        });
      })
      .catch(() => {
        if (wakeLockRequest === pending) wakeLockRequest = null;
      });
  }

  function releaseWakeLock() {
    if (wakeLock) {
      const lock = wakeLock;
      wakeLock = null;
      lock.release().catch(() => {});
    }
    wakeLockRequest = null;
  }

  function updateFullscreenState() {
    const isFs = Boolean(document.fullscreenElement);
    document.body.classList.toggle("isFullscreen", isFs);
    const hint = "Настройки доступны на паузе. Нажмите «Пробел», чтобы продолжить.";
    ui.fsNote.textContent = isFs
      ? `Полноэкранный режим: включён. ${hint}`
      : `Полноэкранный режим: выключен (включите через кнопку «Полный экран»). ${hint}`;
    syncWakeLock();
  }

  function updateStatus() {
    const running = runtime.running ? "Идёт" : "Пауза";
    let scheme = "";
    if (config.mode === "line") {
      scheme = `линия ${config.path[0]}↔${config.path[1]}`;
    } else if (config.mode === "figure8") {
      scheme = "восьмёрка (∞)";
    } else if (config.mode === "circle") {
      scheme = "полный круг";
    } else if (config.mode === "arc-left") {
      scheme = "полукруг слева";
    } else if (config.mode === "arc-right") {
      scheme = "полукруг справа";
    } else {
      scheme = `маршрут (${runtime.waypoints.length || config.path.length} точек)`;
    }
    const sound = config.sound ? `звук ${config.volume}%` : "звук выкл.";
    const repeatLimit = getRepeatLimit();
    const repeatDone = Number.isFinite(repeatLimit) ? getCurrentRepeatCount() : 0;
    const repeatLabel = Number.isFinite(repeatLimit)
      ? `повторы ${Math.min(repeatDone, repeatLimit)}/${repeatLimit}`
      : "повторы ∞";
    statusEl.textContent = `${running} · ${scheme} · ${sound} · ${repeatLabel}`;
  }

  function showPauseHint() {
    if (runtime.running) return;
    if (document.body.classList.contains("showPauseHint")) return;
    document.body.classList.add("showPauseHint");
    if (pauseHint.timer) window.clearTimeout(pauseHint.timer);
    pauseHint.timer = window.setTimeout(() => {
      if (!runtime.running) document.body.classList.remove("showPauseHint");
      pauseHint.timer = 0;
    }, 1200);
  }

  function hidePauseHint() {
    if (pauseHint.timer) window.clearTimeout(pauseHint.timer);
    pauseHint.timer = 0;
    document.body.classList.remove("showPauseHint");
  }

  function handleFullscreenChange() {
    updateFullscreenState();
    if (runtime.running && !document.fullscreenElement) {
      setRunning(false);
      openDrawer();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden && runtime.running) {
      setRunning(false);
      openDrawer();
    }
  }

  return {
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
    hidePauseHint,
    handleFullscreenChange,
    handleVisibilityChange,
  };
}

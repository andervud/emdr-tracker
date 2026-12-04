export function createMotionController({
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
}) {
  let curve;

  function updateCurve() {
    const { w, h } = runtime;
    const { mode, radius } = config;
    if (mode === "figure8") curve = getFigure8Params(w, h, radius);
    else if (mode === "circle") curve = getCircleParams(w, h, radius);
    else if (mode === "arc-left" || mode === "arc-right") {
      curve = getArcParams(w, h, radius, mode === "arc-left" ? "left" : "right");
    } else curve = null;
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();

    runtime.w = Math.max(1, rect.width);
    runtime.h = Math.max(1, rect.height);

    runtime.anchors = computeAnchors(runtime.w, runtime.h, config.radius);
    runtime.waypoints = buildWaypoints(config.path, runtime.anchors);
  }

  function resetMotion(hard) {
    updateCurve();
    runtime.idx = 0;
    runtime.step = 1;
    runtime.t = 0;
    runtime.holdUntil = 0;
    runtime.waypoints = buildWaypoints(config.path, runtime.anchors);
    if (config.mode === "figure8") {
      runtime.figureT = 0;
      const params = curve;
      const start = getFigure8Point(0, params);
      runtime.ball.x = start.x;
      runtime.ball.y = start.y;
    } else if (config.mode === "circle") {
      runtime.orbitT = 0;
      runtime.orbitDir = 1;
      const params = curve;
      if (params) {
        const start = getOrbitPoint(getCircleAngle(runtime.orbitT), params);
        runtime.ball.x = start.x;
        runtime.ball.y = start.y;
      } else {
        runtime.ball.x = runtime.w / 2;
        runtime.ball.y = runtime.h / 2;
      }
    } else if (config.mode === "arc-left" || config.mode === "arc-right") {
      runtime.orbitDir = 1;
      const params = curve;
      if (params) {
        runtime.orbitT = params.start;
        const start = getOrbitPoint(runtime.orbitT, params);
        runtime.ball.x = start.x;
        runtime.ball.y = start.y;
      } else {
        runtime.orbitT = 0;
        runtime.ball.x = runtime.w / 2;
        runtime.ball.y = runtime.h / 2;
      }
    } else if (config.mode === "route") {
      runtime.idx = 0;
      runtime.step = 1;
      runtime.t = 0;
      const first = runtime.waypoints[0];
      if (first) {
        runtime.ball.x = first.x;
        runtime.ball.y = first.y;
      } else {
        runtime.ball.x = runtime.w / 2;
        runtime.ball.y = runtime.h / 2;
      }
    } else {
      const pair = Array.isArray(config.path) ? config.path : [0, 3];
      const from = runtime.anchors.get(pair[0]);
      if (from) {
        runtime.ball.x = from.x;
        runtime.ball.y = from.y;
      } else {
        runtime.ball.x = runtime.w / 2;
        runtime.ball.y = runtime.h / 2;
      }
    }

    if (hard) {
      runtime.lastHitAt = 0;
      runtime.holdUntil = 0;
    }
  }

  function stepMotion(dt) {
    if (config.mode === "figure8") {
      stepMotionFigure8(dt);
      return;
    }
    if (config.mode === "circle") {
      stepMotionCircle(dt);
      return;
    }
    if (config.mode === "arc-left" || config.mode === "arc-right") {
      stepMotionArc(dt);
      return;
    }
    const waypoints = runtime.waypoints;
    if (waypoints.length < 2) return;

    if (runtime.holdUntil && performance.now() < runtime.holdUntil) return;
    runtime.holdUntil = 0;

    // В линии всегда "туда-обратно", в маршруте зависит от repeat.
    const repeat = config.mode === "route" ? config.repeat : "pingpong";

    let remaining = dt;
    while (remaining > 0) {
      if (repeat === "pingpong") {
        if (runtime.idx <= 0) runtime.step = 1;
        if (runtime.idx >= waypoints.length - 1) runtime.step = -1;
      } else {
        runtime.step = 1;
      }

      const from = waypoints[runtime.idx];
      const nextIdx = getNextIdx(runtime.idx, waypoints.length, runtime.step, repeat);
      const to = waypoints[nextIdx];

      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.max(1, Math.hypot(dx, dy));

      const maxAdvance = config.speed * remaining;
      const remainingDist = (1 - runtime.t) * dist;

      if (maxAdvance >= remainingDist) {
        runtime.ball.x = to.x;
        runtime.ball.y = to.y;
        runtime.idx = nextIdx;
        runtime.t = 0;
        remaining -= remainingDist / config.speed;
        maybeHit(to);
        if (maybeCompleteRepeat(nextIdx, repeat, waypoints.length)) return;
        if (config.edgeHold > 0 && isBoundaryPoint(to, runtime.w, runtime.h, config.radius)) {
          runtime.holdUntil = performance.now() + config.edgeHold;
          break;
        }
        continue;
      }

      runtime.t += maxAdvance / dist;
      runtime.ball.x = from.x + dx * runtime.t;
      runtime.ball.y = from.y + dy * runtime.t;
      remaining = 0;
    }
  }

  function draw() {
    renderStage(config, runtime.ball);
  }

  function stepMotionFigure8(dt) {
    const params = curve;
    const { a, b } = params;
    let t = runtime.figureT || 0;
    const dx = a * Math.cos(t);
    const dy = b * Math.cos(2 * t);
    const mag = Math.max(1, Math.hypot(dx, dy));
    const previousHalf = Math.floor((t + Math.PI / 2) / Math.PI);
    t += (config.speed * dt) / mag;
    if (Math.floor((t + Math.PI / 2) / Math.PI) !== previousHalf) maybeHit();
    const twoPi = Math.PI * 2;
    let laps = 0;
    if (t >= twoPi) {
      laps = Math.floor(t / twoPi);
      t -= laps * twoPi;
    }
    runtime.figureT = t;
    const pt = getFigure8Point(t, params);
    runtime.ball.x = pt.x;
    runtime.ball.y = pt.y;
    if (laps > 0 && maybeAdvanceRepeat(laps)) return;
    if (laps > 0 && maybeConsumePendingAutoSwitch()) return;
  }

  function stepMotionCircle(dt) {
    const params = curve;
    if (!params) return;
    const r = params.r;
    if (!Number.isFinite(r) || r <= 0) return;
    let t = runtime.orbitT || 0;
    const step = (config.speed * dt) / r;
    const previousHalf = Math.floor((t + Math.PI / 2) / Math.PI);
    t += step;
    if (Math.floor((t + Math.PI / 2) / Math.PI) !== previousHalf) maybeHit();
    const twoPi = Math.PI * 2;
    let laps = 0;
    if (t >= twoPi) {
      laps = Math.floor(t / twoPi);
      t -= laps * twoPi;
    }
    runtime.orbitT = t;
    const pt = getOrbitPoint(getCircleAngle(t), params);
    runtime.ball.x = pt.x;
    runtime.ball.y = pt.y;
    if (laps > 0 && maybeAdvanceRepeat(laps)) return;
    if (laps > 0 && maybeConsumePendingAutoSwitch()) return;
  }

  function stepMotionArc(dt) {
    const params = curve;
    if (!params) return;
    const r = params.r;
    if (!Number.isFinite(r) || r <= 0) return;

    if (runtime.holdUntil && performance.now() < runtime.holdUntil) return;
    runtime.holdUntil = 0;

    let t = Number.isFinite(runtime.orbitT) ? runtime.orbitT : params.start;
    let dir = runtime.orbitDir || 1;
    const step = (config.speed * dt) / r;
    t += step * dir;

    let reversed = false;
    if (t > params.end) {
      t = params.end;
      reversed = true;
    } else if (t < params.start) {
      t = params.start;
      reversed = true;
    }

    runtime.orbitT = t;
    const pt = getOrbitPoint(t, params);
    runtime.ball.x = pt.x;
    runtime.ball.y = pt.y;

    if (reversed) {
      runtime.orbitDir = -dir;
      maybeHit();
      if (config.edgeHold > 0) runtime.holdUntil = performance.now() + config.edgeHold;
      if (dir === -1 && t === params.start) {
        if (maybeAdvanceRepeat(1)) return;
        if (maybeConsumePendingAutoSwitch()) return;
      }
    }
  }

  function getNextIdx(idx, len, step, repeat) {
    if (repeat === "loop") {
      const next = idx + 1;
      return next >= len ? 0 : next;
    }
    return idx + step;
  }

  function maybeHit(pt) {
    const now = performance.now();
    if (now - runtime.lastHitAt < 35) return; // анти-дребезг по кадрам
    runtime.lastHitAt = now;

    if (!config.sound) return;
    if (pt && !isBoundaryPoint(pt, runtime.w, runtime.h, config.radius)) return;
    audio.hit(config.volume / 100);
  }

  function isBoundaryPoint(pt, w, h, radius) {
    // anchors стоят не в 0px, а на pad = radius+2 — поэтому eps должен быть >= pad.
    const eps = Math.max(8, radius + 3);
    const left = pt.x <= eps;
    const right = pt.x >= w - eps;
    const top = pt.y <= eps;
    const bottom = pt.y >= h - eps;
    return left || right || top || bottom;
  }

  return {
    resize,
    resetMotion,
    stepMotion,
    draw,
  };
}

export function createConfig() {
  return {
    mode: "line", // line | route | figure8 | arc-left | arc-right | circle
    path: [0, 3],
    selectedDirs: [],
    selectedModes: [],
    repeat: "pingpong", // pingpong | loop (только для route)
    repeatMode: "count", // count | infinite | timer
    repeatCount: 24,
    repeatInfinite: false,
    switchIntervalMin: 0,
    speed: 800, // px/s (steps: 800, 1100, 1400)
    radius: 30, // px (steps: 30, 40, 50)
    edgeHold: 120, // ms (0 or 120)
    ball3d: true,
    bgColor: "#101716",
    ballColor: "#f0c58a",
    sound: true,
    volume: 35, // 0..100
  };
}

export function createRuntime() {
  return {
    running: false,
    w: 0,
    h: 0,
    anchors: new Map(),
    waypoints: [],
    idx: 0,
    step: 1,
    t: 0,
    ball: { x: 0, y: 0 },
    lastHitAt: 0,
    repeatCounts: new Map(),
    figureT: 0,
    orbitT: 0,
    orbitDir: 1,
    holdUntil: 0,
    nextSwitchAt: 0,
    pendingAutoSwitch: false,
  };
}

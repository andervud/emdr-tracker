import { tintHex, hexToRgba } from "./color";

// Only the small ball bitmap is painted; the background is a static CSS color.
export function createStageRenderer(canvas, stageWrap) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D не поддерживается.");

  let cached = {};
  let lastX;
  let lastY;
  let background;

  return function render(config, { x, y }) {
    const { radius, ballColor, ball3d, bgColor } = config;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const center = radius + 1; // Room for the stroke at any scale.
    const size = center * 2;

    if (background !== bgColor) {
      stageWrap.style.backgroundColor = bgColor;
      background = bgColor;
    }
    if (radius !== cached.radius || ballColor !== cached.ballColor ||
        ball3d !== cached.ball3d || dpr !== cached.dpr) {
      canvas.width = canvas.height = Math.round(size * dpr);
      canvas.style.width = canvas.style.height = `${size}px`;
      const scale = canvas.width / size;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawBall(ctx, config, center, center, radius);
      cached = { radius, ballColor, ball3d, dpr };
      lastX = lastY = undefined;
    }
    if (x !== lastX || y !== lastY) {
      canvas.style.transform = `translate3d(${x - center}px, ${y - center}px, 0)`;
      lastX = x;
      lastY = y;
    }
  };
}

function drawBall(ctx, { ballColor, ball3d }, x, y, r) {
  const base = ballColor;
  const light = tintHex(base, 0.3);
  const mid = tintHex(base, 0);
  const tail = tintHex(base, -0.25);

  ctx.save();
  ctx.shadowColor = "transparent"; // убираем размытие/шлейф при движении
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);

  if (ball3d) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
    g.addColorStop(0, hexToRgba(light, 0.98));
    g.addColorStop(0.45, hexToRgba(mid, 0.95));
    g.addColorStop(1, hexToRgba(tail, 0.82));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = hexToRgba(mid, 0.95);
  }

  ctx.fill();
  ctx.strokeStyle = hexToRgba(light, 0.25);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

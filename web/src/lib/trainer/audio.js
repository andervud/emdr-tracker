export function createAudioEngine() {
  let ctx = null;

  return {
    async ensure({ requireGesture = false, timeoutMs = 1200 } = {}) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      if (ctx?.state === "closed") ctx = null;
      let timer;
      try {
        if (!ctx) {
          const activation = navigator.userActivation;
          if (requireGesture && activation && !activation.isActive && !activation.hasBeenActive) return false;
          ctx = new Context();
        }
        const current = ctx;
        if (current.state !== "running") {
          await Promise.race([
            current.resume(),
            new Promise(resolve => { timer = window.setTimeout(resolve, timeoutMs); }),
          ]);
        }
        return ctx === current && current.state === "running";
      } catch {
        return false;
      } finally {
        if (timer !== undefined) window.clearTimeout(timer);
      }
    },

    hit(volume01) {
      const volume = Number.isFinite(volume01) ? Math.min(1, Math.max(0, volume01)) : 0;
      if (!ctx || ctx.state !== "running" || volume === 0) return false;

      const now = ctx.currentTime;
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();

      tone.type = "triangle";
      tone.frequency.setValueAtTime(740, now);
      tone.frequency.exponentialRampToValueAtTime(480, now + 0.075);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.5 * volume + 0.0001, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      tone.connect(gain);
      gain.connect(ctx.destination);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
      tone.start(now);
      tone.stop(now + 0.13);
      return true;
    },
  };
}

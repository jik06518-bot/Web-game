import { cfg } from "../save/profile";
let ctx: AudioContext | undefined,
  beat = 0,
  scene = 0;
export function track(id: number) {
  scene = id;
}
function tone(
  hz: number,
  end: number,
  len: number,
  amp: number,
  type: OscillatorType = "sine",
) {
  if (!ctx || !cfg.sound || !amp) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    now = ctx.currentTime;
  o.type = type;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(end, now + len);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(amp, now + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, now + len);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(now + len);
}
export function audio() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    setInterval(() => {
      if (!cfg.sound || document.hidden || scene < 0) return;
      let n = beat++,
        v = cfg.music * 0.001,
        b = scene > 1 ? 2 : 1,
        root =
          [110, 87.31, 130.81, 98][(n >> 4) % 4] * (scene === 3 ? 0.75 : 1);
      if (n % 4 === 0) tone(root, root, 1, v * 1.1, "triangle");
      if (n % (4 / b) === 0) {
        const f = root * [2, 3, 4, 5, 6, 5, 4, 3][((n * b) / 4) % 8];
        tone(f, f, 0.78, v, "sine");
      }
      if (scene >= 2 && n % 4 === 0) tone(155, 35, 0.23, v * 3);
      if (scene >= 2 && n % 4 === 2) tone(920, 50, 0.09, v * 0.46, "sawtooth");
      if (n % 16 === 0) tone(180, 200, 2.1, cfg.ambient * 0.00032, "triangle");
    }, 143);
  }
  if (ctx.state === "suspended") void ctx.resume();
}
export function fx(id: string) {
  const v = cfg.sfx * 0.002;
  switch (id) {
    case "hit":
      tone(262, 33, 0.21, v * 2, "triangle");
      tone(490, 51, 0.1, v * 0.8, "sawtooth");
      break;
    case "beam":
      tone(1190, 45, 0.54, v, "sawtooth");
      tone(246, 30, 0.56, v * 2);
      break;
    case "orb":
      tone(910, 130, 0.18, v, "triangle");
      break;
    case "boost":
      tone(66, 490, 0.31, v * 0.5, "sawtooth");
      break;
    case "charge":
      tone(100, 820, 1.36, v * 0.67, "triangle");
      break;
    case "form":
      tone(145, 1190, 0.62, v, "triangle");
      tone(60, 30, 0.66, v * 2);
      break;
    case "clear":
      for (const f of [440, 554, 659, 880]) tone(f, f, 1.4, v * 0.57);
      break;
    default:
      tone(520, 970, 0.092, v * 0.55);
  }
}

// A single Web Audio buffer for ground contacts and combat foley. One-shot
// source nodes are disposable. The decoded recording is shared across maps.
let samples: AudioBuffer | undefined;
let loading: Promise<void> | undefined;
export function prepareFoley() {
  if (!ctx || !cfg.sound) return;
  const audio = ctx;
  return (loading ??= fetch("./assets/foley.wav")
    .then(async (r) => {
      if (!r.ok) throw Error("Foley unavailable");
      samples = await audio.decodeAudioData(await r.arrayBuffer());
    })
    .catch(() => {
      loading = undefined;
    }));
}
function clip(index: number, volume: number, pitch = 1, pan = 0) {
  if (!ctx || !cfg.sound || !cfg.sfx || !samples || ctx.state !== "running")
    return false;
  const player = ctx.createBufferSource(),
    gain = ctx.createGain();
  player.buffer = samples;
  player.playbackRate.value = pitch;
  gain.gain.value = cfg.sfx * 0.01 * volume;
  player.connect(gain);
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    gain.connect(p).connect(ctx.destination);
  } else gain.connect(ctx.destination);
  // A buffer offset is in seconds of original material, independent of playback speed.
  player.start(0, index * 0.4, 0.398);
  return true;
}
let stepIndex = 0,
  hitIndex = 0;
export function footfall(side: number, speed: number, heavy: boolean) {
  if (!side || speed < 0.4) return;
  stepIndex = (stepIndex + 1) % 4;
  const intensity = Math.min(speed / 7, 1);
  clip(
    stepIndex,
    0.25 + 0.24 * intensity,
    (heavy ? 0.74 : 0.93) + 0.09 * intensity + side * 0.025,
    -side * 0.12,
  );
}
export function strikeSound(
  impact:
    "hit" | "block" | "catch" | "heavy" | "weapon" | "swish" | "slash" | "dash",
) {
  switch (impact) {
    case "swish":
      clip(10, 0.47, 1.94);
      return;
    case "dash":
      clip(10, 0.61, 1.35);
      return;
    case "slash":
      clip(11, 0.49, 1.36);
      return;
    case "catch":
      clip(12, 0.21, 1.3);
      clip(9, 0.51, 1.07);
      return;
    case "weapon":
      clip(8, 0.33, 0.93);
      break;
    case "block":
      if (clip(7, 0.47, 1.2)) return;
      break;
    case "heavy":
      if (clip(6, 0.78, 0.88)) {
        tone(108, 43, 0.16, cfg.sfx * 0.0014);
        return;
      }
      break;
  }
  if (!clip(4 + (++hitIndex % 2), 0.68, 1.04)) fx("hit");
}

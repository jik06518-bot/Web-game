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

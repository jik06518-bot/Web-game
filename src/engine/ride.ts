// Adapted from Leonxlnx/Strada src/chassis.js (MIT, 2026 Leonxlnx and
// Strada contributors). Flat streets use a bicycle model instead of a spline.
import { MathUtils as M, Vector3 } from "three";
const setup = [
  { height: 0.465, aero: 0.000143, spring: 1, lock: 0.487 },
  { height: 0.412, aero: 0.000196, spring: 1.115, lock: 0.441 },
  { height: 0.528, aero: 0.000089, spring: 0.873, lock: 0.524 },
];
class Spring {
  x = 0;
  v = 0;
  step(
    target: number,
    k: number,
    d: number,
    rate: number,
    dt: number,
    limit: number,
  ) {
    k *= rate * rate;
    d *= rate;
    const freq = Math.sqrt(k - d * d),
      env = Math.exp(-d * dt);
    const c = env * Math.cos(freq * dt),
      q = (env * Math.sin(freq * dt)) / freq;
    const x = this.x - target;
    const next = target + (c + d * q) * x + q * this.v;
    this.v = (c - d * q) * this.v - k * q * x;
    this.x = M.clamp(next, -limit, limit);
    if (this.x !== next && this.v * next > 0) this.v = 0;
    return this.x;
  }
}
export class Ride {
  readonly pose = new Vector3();
  private rack = 0;
  private pitch = new Spring();
  private roll = new Spring();
  private heave = new Spring();
  constructor(
    private model: number,
    readonly wheelbase: number,
  ) {}
  reset() {
    for (const spring of [this.pitch, this.roll, this.heave])
      spring.x = spring.v = 0;
    this.pose.setScalar(0);
    this.rack = 0;
  }
  steer(input: number, speed: number, dt: number) {
    const limit = setup[this.model].lock / (1 + speed * speed * 0.0025);
    this.rack = M.damp(
      this.rack,
      input * limit,
      Math.abs(input) < 0.02 ? 16 : 12,
      dt,
    );
    return this.rack;
  }
  step(ax: number, ay: number, speed: number, dt: number) {
    // Local +Z points forward in Astral, the inverse of the STR1 camera basis.
    const { height, spring: rate, aero } = setup[this.model];
    this.pose.set(
      this.pitch.step(
        M.clamp(-ax * height * 0.00621, -0.033, 0.048),
        338,
        13,
        rate,
        dt,
        0.075,
      ),
      this.roll.step(
        M.clamp(ay * height * 0.00581, -0.072, 0.072),
        302,
        12,
        rate,
        dt,
        0.126,
      ),
      this.heave.step(
        -Math.min(0.014, (0.013 * aero * speed * speed) / (rate * rate)),
        248,
        9.5,
        rate,
        dt,
        0.046,
      ),
    );
  }
}

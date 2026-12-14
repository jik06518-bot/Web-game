import { MathUtils as M, type Vector3 } from "three";

// Times are in simulation seconds, independent of input polling and rendering.
export class JumpWindow {
  grace = 0;
  queued = 0;
  second = true;
  reset() {
    this.grace = this.queued = 0;
    this.second = true;
  }
  step(ground: boolean, pressed: boolean, dt: number) {
    if (ground) {
      this.second = true;
      this.grace = 0.095;
    } else this.grace = Math.max(0, this.grace - dt);
    this.queued = pressed ? 0.12 : Math.max(0, this.queued - dt);
    if (!this.queued || (!this.grace && !this.second)) return 0;
    const launch = this.grace ? 9 : 8.2;
    if (!this.grace) this.second = false;
    this.queued = this.grace = 0;
    return launch;
  }
}

// A vector acceleration budget also bounds diagonal starts and direction reversals.
export function steerVelocity(
  v: Vector3,
  dir: Vector3,
  speed: number,
  ground: boolean,
  flight: boolean,
  dt: number,
) {
  const x = dir.x * speed - v.x,
    z = dir.z * speed - v.z;
  const braking = !dir.lengthSq() || x * v.x + z * v.z < 0;
  const acceleration = flight ? 122 : !ground ? 28 : braking ? 105 : 73;
  const rate = flight
    ? 9
    : ground
      ? braking
        ? 26
        : 20
      : dir.lengthSq()
        ? 6
        : 1.65;
  const alpha = Math.min(
    1 - Math.exp(-rate * dt),
    (acceleration * dt) / (Math.hypot(x, z) || 1),
  );
  v.x += x * alpha;
  v.z += z * alpha;
  if (!dir.lengthSq() && v.x * v.x + v.z * v.z < 0.0025) v.x = v.z = 0;
}

type MotorState = {
  v: Vector3;
  ground: boolean;
  flight: boolean;
  impact: number;
  impactAge: number;
};
export function gravity(a: MotorState, dt: number) {
  if (!a.flight) a.v.y = Math.max(-48, a.v.y - 24 * dt);
}

// Both collision backends feed contact into the same animation envelope.
// An ordinary landing must not interrupt attacks or consume the next jump.
export function contact(a: MotorState, grounded: boolean, atCeiling: boolean) {
  if (atCeiling) a.v.y = Math.min(0, a.v.y);
  if (grounded && !a.ground && !a.flight && a.v.y < -3) {
    a.impactAge = 0;
    a.impact = M.clamp((-a.v.y - 3) / 16, 0, 1);
  }
  a.ground = grounded;
  if (grounded) a.v.y = Math.max(0, a.v.y);
}

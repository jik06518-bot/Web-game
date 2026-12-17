import type { Fighter } from "../characters/fighter";

// A projectile can outlive a weapon swap, a parry or the chain that fired it.
// Only the exact same run of attacks on the same opponent may earn credit.
export type Sequence = { target: Fighter; gear: number; job: number };
export const linkTime = 0.96;

export class GroundChain {
  private sequence?: Sequence;
  queued = false;
  hits = 0;
  remaining = 0;
  get ready() {
    return this.hits === 2;
  }
  clear() {
    this.queued = false;
    this.sequence = undefined;
    this.hits = this.remaining = 0;
  }
  valid(a: Fighter, b: Fighter | null, seq?: Sequence) {
    return (
      !!seq &&
      seq.target === b &&
      seq.job === a.job &&
      seq.gear === a.gear &&
      !a.dead &&
      !a.stun &&
      !a.flight &&
      a.ground &&
      !a.wall &&
      !b.dead &&
      b.ground &&
      !b.flight
    );
  }
  advance(a: Fighter, b: Fighter | null, dt: number) {
    if (!this.sequence) return;
    if (
      !this.valid(a, b, this.sequence) ||
      (this.hits && (this.remaining -= dt) <= 0)
    )
      this.clear();
  }
  start(a: Fighter, b: Fighter) {
    this.advance(a, b, 0);
    const seq = this.sequence ?? { target: b, gear: a.gear, job: a.job };
    if (this.valid(a, b, seq)) return (this.sequence = seq);
  }
  contact(
    a: Fighter,
    b: Fighter | null,
    seq: Sequence | undefined,
    landed: boolean,
  ) {
    if (!seq || seq !== this.sequence) return;
    if (!landed || !this.valid(a, b, seq)) return this.clear();
    this.hits = Math.min(2, this.hits + 1);
    this.remaining = linkTime;
  }
  consume(a: Fighter, b: Fighter | null) {
    this.advance(a, b, 0);
    if (!this.ready) return;
    const seq = this.sequence;
    this.clear();
    return seq;
  }
}

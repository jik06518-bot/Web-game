export class FixedClock {
  private accumulated = 0;
  readonly interval = 1 / 60;
  reset() {
    this.accumulated = 0;
  }
  advance(elapsed: number, step: (dt: number) => void) {
    this.accumulated += Math.min(0.1, Math.max(0, elapsed));
    while (this.accumulated >= this.interval) {
      step(this.interval);
      this.accumulated -= this.interval;
    }
  }
}

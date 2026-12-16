import { Vector2 } from "three";
export class Controls {
  active = false;
  down = new Set<string>();
  queue = new Map<string, number>();
  stick = new Vector2();
  move = new Vector2();
  camera = new Vector2();
  keys = new Set<string>();
  pad = new Set<string>();
  hold(k: string) {
    return this.down.has(k) || this.pad.has(k);
  }
  press(k: string) {
    if (!this.down.has(k)) this.queue.set(k, performance.now() + 280);
    this.down.add(k);
  }
  // Menus consume edges once per frame, even when shader compilation stalls it.
  menuKey(k: string) {
    return this.queue.delete(k);
  }
  tap(k: string) {
    const valid = (this.queue.get(k) || 0) >= performance.now();
    this.queue.delete(k);
    return valid;
  }
  reset() {
    this.down.clear();
    this.queue.clear();
    this.pad.clear();
    this.stick.set(0, 0);
    this.move.set(0, 0);
    this.camera.set(0, 0);
  }
  private pause: () => void;
  constructor(canvas: HTMLCanvasElement, pause: () => void) {
    this.pause = pause;
    window.addEventListener("keydown", (e) => {
      if (!this.active || e.repeat || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (e.code === "Escape") pause();
      else this.press(e.code);
    });
    window.addEventListener("keyup", (e) => this.down.delete(e.code));
    window.addEventListener("blur", () => {
      if (this.active) pause();
    });
    canvas.oncontextmenu = (e) => e.preventDefault();
    let drag = false;
    canvas.onpointerdown = (e) => {
      if (!this.active) return;
      canvas.setPointerCapture(e.pointerId);
      drag = false;
    };
    canvas.onpointermove = (e) => {
      if (this.active && canvas.hasPointerCapture(e.pointerId)) {
        this.camera.x += e.movementX * 0.005;
        this.camera.y += e.movementY * 0.004;
        if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) drag = true;
      }
    };
    canvas.onpointerup = (e) => {
      if (this.active && !drag && e.pointerType === "mouse") {
        const k = e.button === 2 ? "KeyK" : "KeyJ";
        this.press(k);
        this.down.delete(k);
      }
    };
  }
  bind(ui: HTMLElement) {
    ui.querySelectorAll<HTMLElement>("[data-k]").forEach((el) => {
      const key = el.dataset.k!;
      const track = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        this.stick
          .set(
            ((e.clientX - r.left) * 2) / r.width - 1,
            ((e.clientY - r.top) * 2) / r.height - 1,
          )
          .clampLength(0, 1);
        el.style.setProperty("--x", this.stick.x * 75 + "%");
        el.style.setProperty("--y", this.stick.y * 75 + "%");
      };
      el.onpointerdown = (e) => {
        if (!this.active) return;
        e.preventDefault();
        if (key === "pause") {
          this.pause();
          return;
        }
        el.setPointerCapture(e.pointerId);
        el.classList.add("pressed");
        if (key === "stick") track(e);
        else this.press(key);
      };
      el.onpointermove = (e) => {
        if (key === "stick" && el.hasPointerCapture(e.pointerId)) track(e);
      };
      el.onlostpointercapture = () => {
        this.down.delete(key);
        el.classList.remove("pressed");
        if (key === "stick") {
          this.stick.set(0, 0);
          el.style.cssText = "";
        }
      };
    });
  }
  poll(dt: number) {
    const p = navigator.getGamepads?.()[0];
    const pad = new Set<string>();
    const axis = (i: number) =>
      p && Math.abs(p.axes[i]) > 0.17 ? p.axes[i] : 0;
    if (p) {
      this.camera.x += axis(2) * dt * 3;
      this.camera.y += axis(3) * dt * 2;
      [
        "Space",
        "KeyZ",
        "KeyJ",
        "KeyK",
        "KeyQ",
        "KeyL",
        "KeyV",
        "KeyE",
        "KeyG",
        "Escape",
        "ShiftLeft",
        "KeyT",
        "KeyR",
        "KeyX",
        "KeyF",
        "KeyC",
      ].forEach((key, i) => {
        if (p.buttons[i]?.pressed) {
          if (!this.pad.has(key)) this.queue.set(key, performance.now() + 280);
          pad.add(key);
        }
      });
    }
    this.pad = pad;
    this.move.copy(this.stick);
    this.move.x +=
      axis(0) + Number(this.hold("KeyD")) - Number(this.hold("KeyA"));
    this.move.y +=
      axis(1) + Number(this.hold("KeyS")) - Number(this.hold("KeyW"));
    this.move.clampLength(0, 1);
  }
}

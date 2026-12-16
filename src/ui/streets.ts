import { avenues, bridges, clockCity as bounds, places } from "../world/layout";
import { solids } from "../physics/map";
import type { Location } from "../world/routes";
import { blocks } from "../world/blocks";

export const left = bounds.west - 7,
  top = bounds.north - 7,
  width = bounds.east - left + 7,
  height = bounds.south - top + 7;
const scale = 4;
type Pen = CanvasRenderingContext2D;

function line(
  c: Pen,
  x: number,
  z: number,
  X: number,
  Z: number,
  w: number,
  color: string,
) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, z);
  c.lineTo(X, Z);
  c.stroke();
}
function circle(c: Pen, x: number, z: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, z, r, 0, Math.PI * 2);
  c.fill();
}
function route(c: Pen, path: Location[], stroke: string, w: number) {
  c.lineJoin = "round";
  c.lineCap = "round";
  c.lineWidth = w;
  c.strokeStyle = stroke;
  c.beginPath();
  path.forEach(({ x, z }, i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)));
  c.stroke();
}

/** Cache the real street footprint for the radar. No canvas is read back from WebGL. */
export class Streets {
  private paper = document.createElement("canvas");
  constructor() {
    const canvas = this.paper;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const c = canvas.getContext("2d")!;
    c.scale(scale, scale);
    c.translate(-left, -top);
    c.fillStyle = "#122e48";
    c.fillRect(left, top, width, height);
    c.fillStyle = "#225172";
    c.fillRect(-125, -106, 290, 222);
    c.fillStyle = "#192e48";
    c.fillRect(-124, -105, 288, 220);
    for (let i = 0; i < width; i += 12)
      line(c, left + i, top, left + i, top + height, 0.23, "#315372");
    for (let i = 0; i < height; i += 12)
      line(c, left, top + i, left + width, top + i, 0.23, "#315372");
    c.fillStyle = "#254f55";
    c.fillRect(-124, -26, 22, 64);
    c.fillRect(-27, 62, 18, 24);
    c.fillRect(85, -83, 44, 28);
    c.fillStyle = "#287eb0";
    c.fillRect(left, -37, width, 10);
    line(c, left, -31, left + width, -31, 0.4, "#78d2df");
    for (const o of solids) {
      if (o.base || o.y < 2 || o.w < 1.1 || o.d < 1.1) continue;
      c.fillStyle = "#37516a";
      c.fillRect(o.x - o.w, o.z - o.d, o.w * 2, o.d * 2);
      line(c, o.x - o.w, o.z - o.d, o.x + o.w, o.z - o.d, 0.63, "#597891");
    }
    for (const { x, z, w, d, district } of blocks) {
      c.fillStyle = ["#38716e", "#475d8d", "#396586", "#6b526d"][district];
      c.fillRect(x - w / 2, z - d / 2, w, d);
      line(c, x - w / 2, z - d / 2, x + w / 2, z - d / 2, 0.67, "#83a0be");
    }
    for (const x of bridges) line(c, x, -38, x, -26, 12, "#8ac3ce");
    c.lineCap = "round";
    for (const [w, col] of [
      [8.9, "#142335"],
      [6.1, "#517493"],
      [0.56, "#8ba8bd"],
    ] as const)
      for (const [x, z, X, Z] of avenues) line(c, x, z, X, Z, w, col);
    for (const [x, z, r] of [
      [36, 0, 6],
      [116, -74, 10],
      [23, 83, 9],
      [-115, 8, 7],
      [155, -21, 4],
      [0, -62, 5],
    ]) {
      circle(c, x, z, r, "#6791a6");
      circle(c, x, z, r * 0.84, "#223a57");
      circle(c, x, z, r * 0.5, "#5b839d");
    }
    c.fillStyle = "#2a5771";
    c.fillRect(146, -16, 18, 14);
    for (const [x, z] of [
      [0, 38],
      [0, -49],
    ]) {
      circle(c, x, z, 2.4, "#be94ff");
      circle(c, x, z, 1.3, "#122e48");
    }
  }
  minimap(c: Pen, p: Location, path: Location[]) {
    c.save();
    c.scale(1.43, 1.43);
    c.translate(-p.x, -p.z);
    c.drawImage(this.paper, left, top, width, height);
    for (const goal of places) circle(c, goal.x, goal.z, 2.7, goal.color);
    if (path.length > 1) {
      route(c, path, "#092a4e", 5.2);
      route(c, path, "#ffdf45", 2.72);
    }
    c.restore();
  }
  overview(
    canvas: HTMLCanvasElement,
    p: Location,
    yaw: number,
    path: Location[],
  ) {
    canvas.width = this.paper.width;
    canvas.height = this.paper.height;
    const c = canvas.getContext("2d")!;
    c.drawImage(this.paper, 0, 0);
    c.scale(scale, scale);
    c.translate(-left, -top);
    if (path.length > 1) {
      route(c, path, "#121c3b", 5);
      route(c, path, "#ffda48", 2.9);
    }
    c.translate(p.x, p.z);
    c.rotate(-yaw);
    circle(c, 0, 0, 7.3, "#80fff959");
    circle(c, 0, 0, 5.1, "#092542");
    c.beginPath();
    c.moveTo(0, -6.8);
    c.lineTo(3.9, 3.8);
    c.lineTo(0, 2.1);
    c.lineTo(-3.9, 3.8);
    c.closePath();
    c.fillStyle = "#50fff5";
    c.fill();
  }
}

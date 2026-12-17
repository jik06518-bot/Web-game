import * as T from "three";
import type { RoadCar } from "./roadcar";
import { Verona } from "./verona";
import { Vehicle } from "./fleet.ts";
import { blocked, bounds } from "../physics/map";
import { includes, onBridge } from "../world/layout";
import type { Fighter } from "../characters/fighter";
import type { Controls } from "../input/controls";
import type { Follow } from "../camera/follow";
import { t } from "../save/profile";

export class Garage {
  cars: RoadCar[] = [];
  active?: RoadCar;
  speed = 0;
  near = false;
  constructor(
    scene: T.Scene,
    private ward: boolean,
    private foundry: boolean,
  ) {
    const spots = ward
      ? [
          [4, 12],
          [-5, -21],
          [32, -7],
        ]
      : [
          [4, 9],
          [-8, -7],
          [12, 30],
        ];
    if (ward && !foundry)
      spots.push([-92, 15], [133, -3], [86, -62], [-6.3, 64]);
    for (const [x, z] of spots) {
      const types = foundry
        ? [2, 7, 1]
        : ward
          ? [5, 3, 0, 1, 7, 2, 4]
          : [0, 1, 2];
      const spot = this.cars.length;
      const sports = foundry ? [1] : ward ? [2, -1, -1, 0, 1] : [0];
      const m =
        sports[spot] >= 0 ? new Verona(sports[spot]) : new Vehicle(types[spot]);
      m.rotation.y = Math.PI;
      m.position.set(x, 0, z);
      this.cars.push(m);
      scene.add(m);
    }
  }
  dispose() {
    for (const car of this.cars) car.dispose();
    this.cars.length = 0;
    this.active = undefined;
  }
  use(p: Fighter, interact: boolean, cam: Follow) {
    this.near = false;
    if (this.active) {
      if (interact) {
        const car = this.active;
        for (const x of [-2, 2, 3, -3]) {
          const out = car.localToWorld(new T.Vector3(x, 0, 0));
          if (blocked(out)) continue;
          p.p.copy(out);
          p.root.visible = true;
          cam.driving = false;
          this.active = undefined;
          car.roll(car.motion.x, 0, false);
          if (car instanceof Verona) car.ride.reset();
          this.speed = 0;
          p.v.setScalar(0);
          break;
        }
      }
      return true;
    }
    const car = this.cars.find((c) => c.position.distanceTo(p.p) < 3.15);
    if (!car || p.wall) return false;
    this.near = true;
    if (!interact) return false;
    this.active = car;
    p.root.visible = false;
    p.flight = p.guard = false;
    p.charge = p.timer = 0;
    p.strike = false;
    cam.driving = true;
    cam.locked = false;
    cam.manual = 0;
    cam.pitch = 0.24;
    return true;
  }
  drive(p: Fighter, i: Controls, cam: Follow, dt: number) {
    const car = this.active!;
    if (i.camera.lengthSq()) {
      cam.steer(i.camera.x, i.camera.y);
      i.camera.set(0, 0);
    }
    const previous = this.speed;
    const throttle = -i.move.y;
    const brake = i.hold("Space");
    const target = brake ? 0 : throttle * (throttle > 0 ? 24 : 9);
    this.speed = T.MathUtils.damp(
      this.speed,
      target,
      brake ? 10 : throttle ? 2 : 3.1,
      dt,
    );
    const sports = car instanceof Verona;
    const steering = sports
      ? car.ride.steer(-i.move.x, this.speed, dt)
      : T.MathUtils.damp(car.motion.y, -i.move.x * 0.48, 13, dt);
    const yaw = sports
      ? (this.speed * Math.tan(steering)) / car.ride.wheelbase
      : -i.move.x *
        Math.sign(this.speed) *
        Math.min(2.4, Math.abs(this.speed) * 0.49);
    const angle = car.rotation.y + yaw * dt;
    const v = new T.Vector3(Math.sin(angle), 0, Math.cos(angle)).multiplyScalar(
      this.speed,
    );
    const pos = car.position.clone().addScaledVector(v, dt);
    const reach = car.halfLength - 0.12;
    const valid = [-reach, 0, reach].every((z) =>
      [-0.94, 0.94].every((x) => {
        const test = new T.Vector3(x, 0, z)
          .applyAxisAngle(new T.Vector3(0, 1, 0), angle)
          .add(pos);
        return (
          !blocked(test) &&
          includes(bounds(), test.x, test.z, 1.35) &&
          (!this.ward || this.foundry || onBridge(test.x, test.z)) &&
          !this.cars.some((other) => {
            if (other === car) return false;
            const dx = test.x - other.position.x,
              dz = test.z - other.position.z;
            if (Math.abs(dx) > 2.7 || Math.abs(dz) > 2.7) return false;
            const c = Math.cos(other.rotation.y),
              s = Math.sin(other.rotation.y);
            return (
              Math.abs(dx * c - dz * s) < 1.07 &&
              Math.abs(dx * s + dz * c) < other.halfLength
            );
          })
        );
      }),
    );
    if (valid) {
      car.position.copy(pos);
      car.rotation.y = angle;
    } else {
      this.speed *= -0.14;
      v.setScalar(0);
      cam.shake = 0.1;
    }
    car.roll(
      car.motion.x + (valid ? this.speed * dt : 0),
      steering,
      brake || !valid || this.speed * throttle < -1,
    );
    if (sports)
      car.ride.step(
        (this.speed - previous) / dt,
        yaw * this.speed,
        this.speed,
        dt,
      );
    p.p.copy(car.position);
    p.root.rotation.y = car.rotation.y;
    p.v.copy(v);
  }
  get prompt() {
    return this.active
      ? (this.active instanceof Verona ? this.active.name + " · " : "") +
          Math.round(Math.abs(this.speed) * 3.6) +
          t(
            " km/h · G Exit · Space Brake",
            " کیلومتر/ساعت · G خروج · فاصله ترمز",
          )
      : this.near
        ? t("G • Drive", "G • سوار شو")
        : "";
  }
}

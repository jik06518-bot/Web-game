import * as T from "three";
import { Vehicle } from "./fleet.ts";

type Waypoint = readonly [x: number, z: number];

/** Equal arc-length spacing with separate lanes for each direction. */
export function laneTraffic(
  scene: T.Scene,
  lanes: readonly (readonly Waypoint[])[],
  carsPerLane: number,
  first = 0,
) {
  const traffic = lanes.map((lane, laneIndex) => {
    const segments = lane
      .slice(0, -1)
      .map(([x, z], i) => {
        const [toX, toZ] = lane[i + 1];
        return {
          x,
          z,
          dx: toX - x,
          dz: toZ - z,
          length: Math.hypot(toX - x, toZ - z),
        };
      })
      .filter((segment) => segment.length > 0);
    const length = segments.reduce((sum, segment) => sum + segment.length, 0);
    const cars = Array.from({ length: carsPerLane }, (_, i) => {
      const car = new Vehicle(first + laneIndex * carsPerLane + i);
      scene.add(car);
      return car;
    });
    return { segments, length, cars };
  });
  return (time: number, camera?: T.Camera) => {
    for (const { segments, length, cars } of traffic) {
      // Leave space at each end before recycling a car into the opposite edge.
      const period = length + 12;
      cars.forEach((car, index) => {
        let distance =
          ((time * 7 + (period * index) / cars.length) % period) - 6;
        car.visible = distance >= 0 && distance < length;
        if (!car.visible) return;
        for (const segment of segments) {
          if (distance < segment.length) {
            const progress = distance / segment.length;
            car.position.set(
              segment.x + segment.dx * progress,
              0,
              segment.z + segment.dz * progress,
            );
            if (
              camera &&
              camera.position.distanceToSquared(car.position) > 92 * 92
            ) {
              car.visible = false;
              break;
            }
            car.rotation.y = Math.atan2(segment.dx, segment.dz);
            car.roll(time * 7, 0, false);
            break;
          }
          distance -= segment.length;
        }
      });
    }
  };
}

/** One-way local loop with a lower corner speed shared by all vehicles. */
export function loopTraffic(scene: T.Scene, corners: readonly Waypoint[]) {
  const curve = new T.CatmullRomCurve3(
    corners.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
    "catmullrom",
    0.3,
  );
  const samples = 160;
  const length = curve.getLength();
  const elapsed = [0];
  const points = curve.getSpacedPoints(samples);
  const a = new T.Vector3();
  const b = new T.Vector3();
  for (let i = 1; i <= samples; i++) {
    a.subVectors(points[i], points[i - 1]).normalize();
    b.subVectors(points[(i % samples) + 1], points[i % samples]).normalize();
    const speed = 7 - Math.min(3.2, a.angleTo(b) * 11);
    elapsed.push(elapsed[i - 1] + length / samples / speed);
  }
  const period = elapsed[samples];
  const tangent = new T.Vector3();
  const cars = [7, 6, 4].map((id) => new Vehicle(id));
  scene.add(...cars);
  return (time: number) =>
    cars.forEach((car, index) => {
      const t = time + (index * period) / cars.length;
      const clock = t % period;
      const next = elapsed.findIndex((mark) => mark > clock);
      const mix =
        (clock - elapsed[next - 1]) / (elapsed[next] - elapsed[next - 1]);
      const progress = (next - 1 + mix) / samples;
      curve.getPointAt(progress, car.position);
      curve.getTangentAt(progress, tangent);
      car.rotation.y = Math.atan2(tangent.x, tangent.z);
      curve.getTangentAt((progress + 2 / length) % 1, a);
      const turn = Math.atan2(
        a.x * tangent.z - a.z * tangent.x,
        a.dot(tangent),
      );
      car.roll(
        (Math.floor(t / period) + progress) * length,
        T.MathUtils.clamp(turn, -0.5, 0.5),
        Math.abs(turn) > 0.29,
      );
    });
}

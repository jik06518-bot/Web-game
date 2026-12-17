import { clockCity, type Bounds } from "../world/layout.ts";
import R from "@dimforge/rapier3d-compat";
import * as T from "three";

import { solids } from "../physics/map.ts";
const ready = R.init();
type MotorActor = {
  p: T.Vector3;
  v: T.Vector3;
  wall: unknown;
  flight: boolean;
  ground: boolean;
  busy: boolean;
  act(key: string, duration: number): void;
};
export async function districtPhysics(
  scene: T.Scene,
  footprints = solids,
  props = true,
  limits: Bounds = clockCity,
) {
  await ready;
  const world = new R.World({ x: 0, y: -24, z: 0 });
  world.createCollider(
    R.ColliderDesc.cuboid(
      (limits.east - limits.west) * 0.5 + 2,
      1,
      (limits.south - limits.north) * 0.5 + 2,
    ).setTranslation(
      (limits.west + limits.east) * 0.5,
      -1,
      (limits.south + limits.north) * 0.5,
    ),
  );
  for (const b of footprints) {
    const base = b.base ?? 0;
    const box = R.ColliderDesc.cuboid(
      b.w,
      (b.y - base) / 2,
      b.d,
    ).setTranslation(b.x, (b.y + base) / 2, b.z);
    if (b.yaw)
      box.setRotation({
        x: 0,
        y: Math.sin(b.yaw / 2),
        z: 0,
        w: Math.cos(b.yaw / 2),
      });
    world.createCollider(box);
  }
  const capsule = world.createCollider(
    R.ColliderDesc.capsule(0.63, 0.29).setTranslation(0, 0.92, 13),
  );
  const controller = world.createCharacterController(0.012);
  controller.setCharacterMass(65);
  controller.setApplyImpulsesToDynamicBodies(true);
  controller.enableSnapToGround(0.19);
  controller.enableAutostep(0.21, 0.23, false);
  const shape = new T.BoxGeometry(1, 1, 1),
    wood = new T.MeshStandardMaterial({ color: 0xb26a40 }),
    band = new T.MeshStandardMaterial({ color: 0x493245 });
  const spots = [
    [-6, 1],
    [-6, 2.1],
    [-5, 1],
    [-40, -6],
    [5, -20],
    [4, -20],
  ];
  const boxes = (props ? spots : []).map(([x, z]) => {
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(x, 0.54, z)
        .setCcdEnabled(true)
        .setLinearDamping(0.55),
    );
    world.createCollider(
      R.ColliderDesc.cuboid(0.5, 0.5, 0.5).setDensity(12),
      body,
    );
    const mesh = new T.Mesh(shape, wood);
    mesh.castShadow = true;
    for (const side of [-0.35, 0.35]) {
      const stripe = new T.Mesh(shape, band);
      stripe.scale.set(1.02, 0.09, 1.02);
      stripe.position.y = side;
      mesh.add(stripe);
    }
    scene.add(mesh);
    return { body, mesh };
  });
  world.step();
  return {
    limits,
    step(p: MotorActor, dt: number) {
      const pos = p.p;
      capsule.setTranslation({ x: pos.x, y: pos.y + 0.92, z: pos.z });
      if (!p.wall) {
        if (!p.flight) p.v.y -= 24 * dt;
        controller.computeColliderMovement(
          capsule,
          p.v.clone().multiplyScalar(dt),
        );
        const v = controller.computedMovement();
        pos.set(
          T.MathUtils.clamp(pos.x + v.x, limits.west, limits.east),
          T.MathUtils.clamp(pos.y + v.y, 0, 86),
          T.MathUtils.clamp(pos.z + v.z, limits.north, limits.south),
        );
        p.ground = controller.computedGrounded() || pos.y < 0.018;
        if (p.ground && p.v.y < 0) {
          if (p.v.y < -14 && !p.busy) p.act("land", 0.21);
          p.v.y = 0;
        }
      }
      capsule.setTranslation({ x: pos.x, y: pos.y + 0.92, z: pos.z });
      world.timestep = dt;
      world.step();
      for (const { body, mesh } of boxes) {
        mesh.position.copy(body.translation());
        mesh.quaternion.copy(body.rotation());
      }
    },
    dispose() {
      world.free();
      for (const { mesh } of boxes) mesh.removeFromParent();
      shape.dispose();
      wood.dispose();
      band.dispose();
    },
  };
}

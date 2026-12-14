import { gravity, contact } from "./locomotion.ts";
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
  impact: number;
  impactAge: number;
};
export async function districtPhysics(
  scene: T.Scene,
  footprints = solids,
  props = true,
) {
  await ready;
  const world = new R.World({ x: 0, y: -24, z: 0 });
  world.createCollider(
    R.ColliderDesc.cuboid(112, 1, 120).setTranslation(0, -1, -10),
  );
  for (const b of footprints)
    world.createCollider(
      R.ColliderDesc.cuboid(b.w, b.y / 2, b.d).setTranslation(
        b.x,
        b.y / 2,
        b.z,
      ),
    );
  const capsule = world.createCollider(
    R.ColliderDesc.capsule(0.63, 0.29).setTranslation(0, 0.92, 13),
  );
  const controller = world.createCharacterController(0.012);
  controller.setCharacterMass(65);
  controller.setApplyImpulsesToDynamicBodies(true);
  controller.enableSnapToGround(0.12);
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
    step(p: MotorActor, dt: number) {
      const pos = p.p;
      capsule.setTranslation({ x: pos.x, y: pos.y + 0.92, z: pos.z });
      if (!p.wall) {
        gravity(p, dt);
        controller.computeColliderMovement(
          capsule,
          p.v.clone().multiplyScalar(dt),
        );
        const v = controller.computedMovement();
        pos.set(
          T.MathUtils.clamp(pos.x + v.x, -72, 72),
          T.MathUtils.clamp(pos.y + v.y, 0, 86),
          T.MathUtils.clamp(pos.z + v.z, -89, 49),
        );
        // A blocked character should not run in place or store wall-normal speed.
        // Project out inward motion only. Feeding separation offsets back into
        // velocity across frames would bleed off sideways momentum.
        for (let i = 0; i < controller.numComputedCollisions(); i++) {
          const n = controller.computedCollision(i)?.normal1;
          if (!n || Math.abs(n.y) > 0.2) continue;
          const inward =
            Math.min(0, n.x * p.v.x + n.z * p.v.z) / (n.x * n.x + n.z * n.z);
          p.v.x -= n.x * inward;
          p.v.z -= n.z * inward;
        }
        if (Math.abs(pos.x) >= 72) p.v.x = 0;
        if (pos.z <= -89 || pos.z >= 49) p.v.z = 0;
        contact(p, controller.computedGrounded() || pos.y < 0.018, pos.y >= 86);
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

import { Group, Mesh, MeshBasicMaterial, TorusGeometry, Vector3 } from "three";
import { t } from "../save/profile";

export type District = 1 | 10 | 11;
export const districtName = (id: District) =>
  id === 1
    ? t("Astral Bay", "خلیج اختری")
    : id === 10
      ? t("Clock City", "شهر ساعت")
      : t("Foundry Quarter", "محلهٔ ریخته‌گری");

type Gate = { to: District; position: Vector3 };
export const gates: Record<District, readonly Gate[]> = {
  1: [{ to: 10, position: new Vector3(0, 0, 24) }],
  10: [
    { to: 1, position: new Vector3(0, 0, 38) },
    { to: 11, position: new Vector3(0, 0, -49) },
  ],
  11: [{ to: 10, position: new Vector3(0, 0, 23) }],
};

export function gateAt(mode: number, position: Vector3) {
  return gates[mode as District]?.find(
    (gate) => gate.position.distanceTo(position) < 3.2,
  );
}

export function gateArrival(from: number, to: District) {
  const exit = gates[to].find((gate) => gate.to === from);
  return exit?.position
    .clone()
    .add(new Vector3(0, 0, exit.position.z > 0 ? -5 : 5));
}

export function gateMarkers(mode: number) {
  const group = new Group();
  const geometry = new TorusGeometry(2.4, 0.13, 8, 40);
  const material = new MeshBasicMaterial({ color: 0x78edff });
  for (const gate of gates[mode as District] ?? []) {
    const ring = new Mesh(geometry, material);
    ring.position.copy(gate.position);
    ring.position.y += 2.45;
    group.add(ring);
  }
  return {
    group,
    dispose() {
      group.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}

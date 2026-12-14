import * as T from "three";
import { solids } from "../physics/map";
import { loopTraffic } from "../engine/traffic";

export function buildFoundry(scene: T.Scene) {
  scene.background = new T.Color(0xe4c3a6);
  scene.fog = new T.Fog(0xe4c3a6, 40, 100);
  const key = new T.DirectionalLight(0xffe6c6, 2.2);
  key.position.set(-20, 33, 17);
  scene.add(key, new T.HemisphereLight(0xffe6d3, 0x4b5369, 2));

  const geometry = new T.BoxGeometry();
  const batches = new Map<number, T.Matrix4[]>();
  const transform = new T.Object3D();
  const mesh = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) => {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    if (!batches.has(color)) batches.set(color, []);
    batches.get(color)!.push(transform.matrix.clone());
  };
  mesh(0, -0.5, -12, 144, 1, 150, 0x726f76);
  mesh(0, 0.015, -11, 12, 0.03, 130, 0x343d49);
  mesh(0, 0.02, -10, 126, 0.03, 9, 0x343d49);
  for (let z = -64; z < 44; z += 5)
    mesh(0, 0.045, z, 0.13, 0.02, 2.6, 0xffc98d);
  for (const side of [-1, 1]) {
    for (const [index, z] of [-53, -32, 6, 31].entries()) {
      const x = side * (19 + (index % 2) * 4);
      const h = 8 + index * 2;
      mesh(x, h / 2, z, 17, h, 12, index % 2 ? 0x955852 : 0x675969);
      mesh(x, h + 0.24, z, 17.4, 0.5, 12.4, 0x373c50);
      mesh(x + side * 4, h + 2.6, z - 3, 2.5, 5, 2.5, 0x584756);
      for (let i = -2; i < 3; i++)
        mesh(x + i * 2.7, h * 0.67, z + 6.03, 1.8, 1.2, 0.06, 0xf2bc73);
      solids.push({ x, z, y: h + 0.49, w: 8.5, d: 6 });
    }
  }
  mesh(0, 0.02, -20, 19, 0.035, 18, 0x343d49);
  for (const [color, matrices] of batches) {
    const batch = new T.InstancedMesh(
      geometry,
      new T.MeshLambertMaterial({ color }),
      matrices.length,
    );
    matrices.forEach((matrix, index) => batch.setMatrixAt(index, matrix));
    scene.add(batch);
  }
  const traffic = loopTraffic(scene, [
    [-7, -13],
    [7, -13],
    [7, -26],
    [-7, -26],
  ]);
  return (time: number, _camera: T.Camera, _dusk: boolean) => traffic(time);
}

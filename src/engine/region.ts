import { DirectionalLight, InstancedMesh, Mesh, Points, Texture } from "three";
import { Material } from "three";
import type { BufferGeometry, Object3D } from "three";

export function disposeRegion(region: Object3D) {
  region.removeFromParent();
  const materials = new Set<Material>();
  const geometry = new Set<BufferGeometry>();
  const textures = new Set<Texture>();
  region.traverse((object) => {
    if (object instanceof Mesh || object instanceof Points) {
      geometry.add(object.geometry);
      for (const material of [object.material].flat()) materials.add(material);
    }
    if (object instanceof InstancedMesh) object.dispose();
    if (object instanceof DirectionalLight) object.shadow.dispose();
  });
  for (const item of region.userData.chunkResources ?? []) {
    if (item instanceof Material) materials.add(item);
    else geometry.add(item);
  }
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value);
    }
    if ("uniforms" in material)
      for (const uniform of Object.values(
        material.uniforms as Record<string, { value: unknown }>,
      ))
        if (uniform.value instanceof Texture) textures.add(uniform.value);
    material.dispose();
  }
  for (const item of geometry) item.dispose();
  for (const item of textures) item.dispose();
}

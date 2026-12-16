import { NodeIO } from "@gltf-transform/core";
import { dedup, prune, resample } from "@gltf-transform/functions";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { validateBytes } from "gltf-validator";
const io = new NodeIO();
const output = "dist-optimized";
await mkdir(output, { recursive: true });
const manifest = JSON.parse(await readFile("ASSET_MANIFEST.json", "utf8"));
const report = [];
const apply = process.argv.includes("--apply");
const candidates = [];
function inspect(doc) {
  const root = doc.getRoot();
  return {
    joints: root.listSkins().map((s) => s.listJoints().map((j) => j.getName())),
    animations: root.listAnimations().map((a) => a.getName()),
    targets: root
      .listMeshes()
      .flatMap((m) => m.listPrimitives().map((p) => p.listTargets().length)),
  };
}
for (const { files, license } of manifest.assets) {
  for (const file of files ?? []) {
    // The vehicle library is already packed and has its own deterministic build.
    if (!file.endsWith(".glb") || file === "public/assets/fleet.glb") continue;
    if (!license.includes("CC0")) throw Error("Review " + file);
    const raw = await readFile(file);
    const doc = await io.readBinary(raw);
    const before = inspect(doc);
    await doc.transform(
      dedup({ propertyTypes: ["Accessor", "Texture", "Material"] }),
      prune({ keepAttributes: true, keepLeaves: true }),
      resample(),
    );
    if (JSON.stringify(before) !== JSON.stringify(inspect(doc)))
      throw Error("Rig or animation changed in " + file);
    const bytes = await io.writeBinary(doc);
    const { issues } = await validateBytes(bytes);
    if (issues.numErrors) throw Error("Validation failed " + file);
    const selected = bytes.length < raw.length ? bytes : raw;
    await writeFile(output + "/" + file.split("/").pop(), selected);
    report.push({
      file,
      before: raw.length,
      after: selected.length,
      clips: before.animations.length,
    });
    if (apply && bytes.length < raw.length) candidates.push({ file, bytes });
  }
}
console.table(report);
await writeFile(output + "/sizes.json", JSON.stringify(report, null, 2));

// Apply only after every candidate has passed the structural and validator checks.
for (const { file, bytes } of candidates) await writeFile(file, bytes);

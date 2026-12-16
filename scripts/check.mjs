import { readFileSync } from "node:fs";
import validator from "gltf-validator";
for (const model of [
  "knight",
  "mage",
  "barbarian",
  "robot",
  "kael",
  "ryn",
  "sora",
  "mira",
  "lyra",
  "nell",
  "fleet",
]) {
  const report = await validator.validateBytes(
    new Uint8Array(readFileSync("public/assets/" + model + ".glb")),
  );
  console.log(
    model,
    report.issues.numErrors,
    "errors",
    report.issues.numWarnings,
    "warnings",
  );
  if (report.issues.numErrors) {
    console.log(report.issues.messages.slice(0, 3));
    process.exitCode = 1;
  }
}

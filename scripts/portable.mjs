import { build } from "vite";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
// Generate a self-contained download without modifying the hosted build.
const url = (name, mime) =>
  "data:" +
  mime +
  ";base64," +
  readFileSync("public/" + name).toString("base64");
const models = Object.fromEntries(
  [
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
  ].map((k) => [k, url("assets/" + k + ".glb", "model/gltf-binary")]),
);
const result = await build({
  mode: "portable",
  build: {
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
  plugins: [
    {
      name: "portable-assets",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith("/world/frost.ts"))
          return code.replace(
            "./assets/frost.bin",
            url("assets/frost.bin", "application/octet-stream"),
          );
        if (id.endsWith("/audio/sound.ts"))
          return code.replace(
            "./assets/foley.wav",
            url("assets/foley.wav", "audio/wav"),
          );
        if (id.endsWith("/animation/library.ts"))
          return code.replace(
            "./assets/actions.bin",
            url("assets/actions.bin", "application/octet-stream"),
          );
        if (id.endsWith("/characters/fighter.ts"))
          return code.replace(
            /"\.\/assets\/"\s*\+\s*name\s*\+\s*"\.glb"/,
            "(" + JSON.stringify(models) + ")[name]",
          );
        if (id.endsWith("/engine/verona.ts"))
          return code.replace(
            "./assets/verona.bin",
            url("assets/verona.bin", "application/octet-stream"),
          );
        if (id.endsWith("/engine/fleet.ts"))
          return code.replace(
            "./assets/fleet.glb",
            url("assets/fleet.glb", "model/gltf-binary"),
          );
        if (id.endsWith("/world/sky.ts"))
          return code.replace(
            "./assets/sky.webp",
            url("assets/sky.webp", "image/webp"),
          );
      },
    },
  ],
});
const output = (Array.isArray(result) ? result[0] : result).output;
const chunks = output.filter((x) => x.type === "chunk");
if (chunks.length !== 1) throw Error("Portable runtime must be a single chunk");
const js = chunks[0].code.replaceAll(
  "./licenses.txt",
  url("licenses.txt", "text/plain"),
);
const css = output
  .find((x) => x.fileName.endsWith(".css"))
  .source.replaceAll(
    "../assets/hero.webp",
    url("assets/hero.webp", "image/webp"),
  );
const html = readFileSync("index.html", "utf8")
  .replace(/<link[^>]+>/g, "")
  .replace(
    "</head>",
    () =>
      '<link rel="icon" href="' +
      url("star.svg", "image/svg+xml") +
      '"><style>' +
      css +
      "</style></head>",
  )
  .replace(
    /<script.*<\/script>/,
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
if (
  !html.includes("data:model/gltf-binary") ||
  html.includes("hero.webp") ||
  html.includes("./assets/verona.bin") ||
  html.includes("./assets/foley.wav")
)
  throw Error("Assets missing");
mkdirSync("release", { recursive: true });
writeFileSync("release/Astral-Break.html", html);

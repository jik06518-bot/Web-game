import { relative } from "node:path";
import { fileURLToPath } from "node:url";
// Cache only the emitted game files. Never intercept unrelated paths on a shared origin.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const root = new URL("../dist/", import.meta.url);
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map((x) =>
    relative(fileURLToPath(root), x.parentPath + "/" + x.name)
      .split("\\")
      .join("/"),
  )
  .sort();
const digest = createHash("sha256");
for (const file of files)
  digest.update(file).update(readFileSync(new URL(file, root)));
const version = digest.digest("hex").slice(0, 16);
writeFileSync(
  new URL("sw.js", root),
  `
const prefix="astral-break:"+self.registration.scope+":"
const name=prefix+"${version}"
const files=${JSON.stringify(files)}.map(x=>new URL(x,self.registration.scope).href)
self.addEventListener("install",event=>event.waitUntil(caches.open(name).then(c=>c.addAll(files))))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return
 const url=event.request.url===self.registration.scope?new URL("index.html",self.registration.scope).href:event.request.url
 if(files.includes(url))event.respondWith(caches.open(name).then(async c=>(await c.match(url))||fetch(event.request)))
})
`,
);
console.log(files.length, "offline files", version);

import { relative } from "node:path";
import { fileURLToPath } from "node:url";
// Cache only the emitted game files. Never intercept unrelated paths on a shared origin.
import { createHash } from "node:crypto";
import {
  copyFileSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
const root = new URL("../dist/", import.meta.url);
// This alternate entry is outside the URL lists of 0.4.x and 0.5.0 workers.
// It starts the new build on the same origin even with an old offline tab open.
copyFileSync(new URL("index.html", root), new URL("play.html", root));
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
const entry=new URL("index.html",self.registration.scope).href
const alternate=new URL("play.html",self.registration.scope).href
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(url=>new Request(url,{cache:"reload"})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
async function serve(request,url,navigate){
 const cache=await caches.open(name)
 const hit=await cache.match(url)
 if(!navigate && request.cache!=="reload" && hit)return hit
 try{
   const response=await fetch(request,{cache:navigate?"no-cache":"reload"})
   if(!response.ok && hit)return hit
   if(!navigate && response.status===200)await cache.put(url,response.clone()).catch(()=>{})
   return response
 }catch(error){
   if(hit)return hit
   throw error
 }
}
self.addEventListener("fetch",event=>{
 const request=event.request
 if(request.method!=="GET")return
 let url=request.url
 const navigate=request.mode==="navigate"
 if(navigate){
   const path=new URL(url)
   path.search=""
   url=path.href===self.registration.scope?entry:path.href
   if(url!==entry&&url!==alternate)return
 }
 if(files.includes(url))event.respondWith(serve(request,url,navigate))
})
`,
);
console.log(files.length, "offline files", version);

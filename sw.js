
const prefix="astral-break:"+self.registration.scope+":"
const name=prefix+"1aa7678703cc64b1"
const files=["assets/BufferGeometryUtils-Dl6nhwB5.js","assets/GLTFLoader-Bnifg181.js","assets/anton-latin-400-normal-AUNGEG_V.woff","assets/anton-latin-400-normal-Byf51wtH.woff2","assets/barbarian.glb","assets/barlow-condensed-latin-700-italic-B90Hg2GM.woff","assets/barlow-condensed-latin-700-italic-DjyOzRJ7.woff2","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/bay-VivT3zti.js","assets/game-RsG4xEt-.css","assets/game-bQqDUUw_.js","assets/garden-CePerGd1.js","assets/hero.webp","assets/index-FqCHYI5C.js","assets/index-qo1nKisj.css","assets/kael.glb","assets/knight.glb","assets/lyra.glb","assets/mage.glb","assets/mira.glb","assets/nell.glb","assets/photo-DE7sJxy9.js","assets/physics-f3ZV6_tA.js","assets/pose-CMhmwVWH.js","assets/robot.glb","assets/ryn.glb","assets/silver-JYnvQXZH.js","assets/sky.webp","assets/sora.glb","assets/vazirmatn-arabic-wght-normal-Cafbb7Zc.woff2","assets/vazirmatn-latin-ext-wght-normal-tDTa1Fj6.woff2","assets/vazirmatn-latin-wght-normal-BFexNX-K.woff2","assets/ward-CGtTUZYE.js","icon192.png","icon512.png","index.html","licenses.txt","manifest.webmanifest","star.svg"].map(x=>new URL(x,self.registration.scope).href)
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

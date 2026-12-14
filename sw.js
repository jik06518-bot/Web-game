
const prefix="astral-break:"+self.registration.scope+":"
const name=prefix+"9e4db94ca4b56a4a"
const files=["assets/BufferGeometryUtils-BLkD4FeA.js","assets/GLTFLoader-BeoyEcyY.js","assets/anton-latin-400-normal-AUNGEG_V.woff","assets/anton-latin-400-normal-Byf51wtH.woff2","assets/barbarian.glb","assets/barlow-condensed-latin-700-italic-B90Hg2GM.woff","assets/barlow-condensed-latin-700-italic-DjyOzRJ7.woff2","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/bay-r6VD4VOZ.js","assets/foundry-Btmv2U3G.js","assets/game-BZ3_2re4.css","assets/game-CM3SZV8z.js","assets/garden-Dp9sKLja.js","assets/hero.webp","assets/index-DAImGjF0.js","assets/index-qo1nKisj.css","assets/kael.glb","assets/knight.glb","assets/lyra.glb","assets/mage.glb","assets/mira.glb","assets/nell.glb","assets/photo-BD5pNA1p.js","assets/physics-PyVWp2LF.js","assets/pose-8ZCOoalM.js","assets/robot.glb","assets/ryn.glb","assets/silver-DoI-GKz2.js","assets/sky.webp","assets/sora.glb","assets/vazirmatn-arabic-wght-normal-Cafbb7Zc.woff2","assets/vazirmatn-latin-ext-wght-normal-tDTa1Fj6.woff2","assets/vazirmatn-latin-wght-normal-BFexNX-K.woff2","assets/ward-BkGmvonO.js","icon192.png","icon512.png","index.html","licenses.txt","manifest.webmanifest","star.svg"].map(x=>new URL(x,self.registration.scope).href)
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


const prefix="astral-break:"+self.registration.scope+":"
const name=prefix+"4d0304b4b74fb2a1"
const files=["assets/GLTFLoader-BIYghrWh.js","assets/actions.bin","assets/anton-latin-400-normal-AUNGEG_V.woff","assets/anton-latin-400-normal-Byf51wtH.woff2","assets/barbarian.glb","assets/barlow-condensed-latin-700-italic-B90Hg2GM.woff","assets/barlow-condensed-latin-700-italic-DjyOzRJ7.woff2","assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/bay-CTgO64qv.js","assets/canal-DtWw23IX.js","assets/fleet.glb","assets/foley.wav","assets/foundry-DAIrSQGy.js","assets/frost-D6ktRXzG.js","assets/frost.bin","assets/game-C6O7BG3Y.js","assets/game-CSpl_KVs.css","assets/garden-HmZeqYGp.js","assets/hero.webp","assets/index-DaDMvfcf.js","assets/index-DoIWu2P-.css","assets/kael.glb","assets/knight.glb","assets/lyra.glb","assets/mage.glb","assets/mira.glb","assets/nell.glb","assets/photo-CoRob7JL.js","assets/physics-13MzJEtx.js","assets/pose-DARIHNY-.js","assets/robot.glb","assets/ryn.glb","assets/scenery-Ctk2qmPG.js","assets/silver-Ccv6Ysq-.js","assets/sky.webp","assets/sora.glb","assets/traffic-CS8I-SRp.js","assets/vazirmatn-arabic-wght-normal-Cafbb7Zc.woff2","assets/vazirmatn-latin-ext-wght-normal-tDTa1Fj6.woff2","assets/vazirmatn-latin-wght-normal-BFexNX-K.woff2","assets/verona.bin","assets/ward-ChVksK-M.js","icon192.png","icon512.png","index.html","licenses.txt","manifest.webmanifest","star.svg"].map(x=>new URL(x,self.registration.scope).href)
self.addEventListener("install",event=>event.waitUntil(caches.open(name).then(c=>c.addAll(files))))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return
 const request=new URL(event.request.url)
 // A release link can have a version query to bypass the previous worker.
 // Cache just this scope's own entry page under the same canonical URL.
 if(event.request.mode==="navigate"){
   request.search=""
   if(request.href===self.registration.scope)request.pathname+="index.html"
 }
 const url=request.href
 if(files.includes(url))event.respondWith(caches.open(name).then(async c=>(await c.match(url))||fetch(event.request)))
})

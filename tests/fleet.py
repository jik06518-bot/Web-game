"""Inspect the eleven actual runtime materials from both sides in a quiet WebGL studio."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.getenv("SHOT_DIR", "/tmp/astral/garage"))
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    p = browser.new_page(viewport=dict(width=480, height=306))
    p.on("console", lambda message: errors.append(message.text[:900]) if message.type == "error" else None)
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.goto(os.getenv("DEV_URL", "http://localhost:5173/"))
    count = p.evaluate("""async()=>{
      const {prepareFleet,Vehicle,liveries}=await import('/src/engine/fleet.ts');
      const {prepareVerona,Verona,veronas}=await import('/src/engine/verona.ts');
      const T=await import('/node_modules/three/build/three.module.js');
      await Promise.all([prepareFleet(),prepareVerona()]);
      const renderer=new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      renderer.setSize(480,306);
      document.body.replaceChildren(renderer.domElement);
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,480/306,.05,80);
      scene.background=new T.Color(0x96bdd2);
      const sun=new T.DirectionalLight(0xffecc9,2.25);
      scene.add(new T.HemisphereLight(0xe0f2ff,0xc7bddf,2.0),sun);
      let car;
      window.frame=(i,rear,far)=>{
        car?.dispose();
        car=i<8?new Vehicle(i):new Verona(i-8);scene.add(car);
        if(i>=8){
          const low=car.geometry;
          cam.position.set(6,2,3);
          car.clearView(cam);
          const hi=car.geometry;
          if(hi===low || hi.index.count>150000 || low.index.count>33000)throw Error('LOD budget');
          for(const [g,expected] of [[hi,18],[low,14]]){
            if(g.boundingBox.min.y<-.01 || g.boundingBox.max.y>1.35 || Math.abs(g.boundingBox.max.z-2.27)>.1)
              throw Error('bad dimensions');
            const tags=new Set();
            for(let k=0;k<g.attributes.part.count;k++) tags.add(g.attributes.part.getX(k));
            if(tags.size<expected)throw Error('surface tags');
            const index=g.index.array;
            if(index.some(j=>j>=g.attributes.position.count))throw Error('index out of range');
          }
          cam.position.set(19,3,10);
          car.clearView(cam);
          if(car.geometry!==low)throw Error('Distant car kept the full mesh');
          if(!far)car.clearView(cam,true);
          for(let n=0;n<30;n++)car.ride.step(-11,9,13,1/60);
          if(!(car.ride.pose.x>0 && car.ride.pose.y>0))throw Error('suspension');
          car.ride.reset();
        }
        if(i>=8)cam.position.set(-4.45,2.1,rear?-4.1:4.1);
        else cam.position.set(-5.6,3.94,rear?-5.2:5.2);
        sun.position.set(-4,6,3);
        cam.lookAt(0,i>=8?.63:.96,0);car.roll(rear?1.8:0,rear?.25:0,rear);
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==2)throw Error('Unexpected car draw cost');
        return car.name;
      };
      return liveries.length+veronas.length;
    }""")
    assert count == 11
    for i in range(count):
        for view in (("front", "rear", "far") if i>=8 else ("front", "rear")):
            name = p.evaluate("([i,rear,far])=>frame(i,rear,far)", [i, view == "rear", view=="far"])
            p.screenshot(path=out / f"{view}-{i}-{name}.jpg", quality=95)
            assert not errors, errors
    browser.close()
print("PASS eleven bodies, twenty-five WebGL renders including wheel steering and brakes")

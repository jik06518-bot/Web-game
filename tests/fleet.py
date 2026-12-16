"""Inspect the eight actual runtime materials from both sides in a quiet WebGL studio."""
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
      const T=await import('/node_modules/three/build/three.module.js');
      await prepareFleet();
      const renderer=new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      renderer.setSize(480,306);
      document.body.replaceChildren(renderer.domElement);
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,480/306,.05,80);
      scene.background=new T.Color(0x96bdd2);
      const sun=new T.DirectionalLight(0xffecc9,2.25);
      scene.add(new T.HemisphereLight(0xe0f2ff,0xc7bddf,2.0),sun);
      let car;
      window.frame=(i,rear)=>{
        car?.dispose();
        car=new Vehicle(i);scene.add(car);
        cam.position.set(-5.6,3.94,rear?-5.2:5.2);
        sun.position.set(-4,6,3);
        cam.lookAt(0,.96,0);car.roll(rear?1.8:0,rear?.25:0,rear);
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==2)throw Error('Unexpected car draw cost');
        return car.name;
      };
      return liveries.length;
    }""")
    assert count == 8
    for i in range(count):
        for view in ("front", "rear"):
            name = p.evaluate("([i,rear])=>frame(i,rear)", [i, view == "rear"])
            p.screenshot(path=out / f"{view}-{i}-{name}.jpg", quality=95)
            assert not errors, errors
    browser.close()
print("PASS eight bodies, sixteen WebGL renders including wheel steering and brakes")

import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { Game } from "../core/game";
import { t } from "../save/profile";
import { Fighter } from "../characters/fighter";
import { pose } from "../animation/pose";

// Use a separate pose rig. The paused animation mixer, timer and hit window
// must survive a portrait session, including for non-humanoid companions.
export function studioPhoto(g: Game, modal: HTMLElement, exit: () => void) {
  const { renderer, scene, p } = g,
    cam = g.camera.cam.clone(),
    canvas = renderer.domElement;
  const hud = g.hud.get("hud");
  hud.hidden = true;
  const orbit = new OrbitControls(cam, canvas);
  orbit.target.copy(g.camera.focus);
  orbit.minDistance = 0.65;
  orbit.maxDistance = 100;
  orbit.update();
  let stand: Fighter | undefined,
    composer: EffectComposer | undefined,
    depth: BokehPass | undefined;
  const isDriving = !!g.garage?.active;
  modal.innerHTML = `<div id="photo"><button id="leave">${t("Back", "بازگشت")}</button>
 <label>${t("Lens", "زاویه")}<input id="lens" type="range" min="18" max="90" value="${cam.fov}"></label>
 <select aria-label="${t("Filter", "فیلتر")}" id="filter"><option value="none">${t("Natural", "طبیعی")}</option><option value="sepia(.46) saturate(1.3)">${t("Amber", "کهربا")}</option><option value="grayscale(1) contrast(1.2)">${t("Noir", "سیاه و سفید")}</option><option value="hue-rotate(26deg) contrast(1.12)">${t("Iris", "زنبق")}</option></select>
 <select id="pose" aria-label="${t("Pose", "ژست")}" ${isDriving ? "disabled" : ""}><option value="">${t("Freeze", "لحظهٔ فعلی")}</option><option value="win">${t("Victory", "پیروزی")}</option><option value="burst">${t("Power", "قدرت")}</option><option value="right">${t("Strike", "ضربه")}</option></select>
 <label><input id="depth" type="checkbox">${t("Focus", "فوکوس")}</label>
 <button id="capture">${t("Save PNG", "ذخیرهٔ عکس")}</button></div>`;
  const get = (id: string) => modal.querySelector<HTMLInputElement>("#" + id)!;
  const draw = () => {
    if (get("depth").checked) {
      if (!composer) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, cam));
        depth = new BokehPass(scene, cam, {
          focus: orbit.getDistance(),
          aperture: 0.002,
          maxblur: 0.009,
        });
        composer.addPass(depth);
        composer.addPass(new OutputPass());
      }
      depth!.materialBokeh.uniforms.focus.value = orbit.getDistance();
      composer.render();
    } else renderer.render(scene, cam);
  };
  const resize = () => {
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    composer?.setSize(innerWidth, innerHeight);
    draw();
  };
  window.addEventListener("resize", resize);
  orbit.addEventListener("change", draw);
  orbit.listenToKeyEvents(window);
  get("lens").oninput = () => {
    cam.fov = +get("lens").value;
    cam.updateProjectionMatrix();
    draw();
  };
  get("depth").onchange = draw;
  get("filter").onchange = () => {
    canvas.style.filter = get("filter").value;
    draw();
  };
  const clear = () => {
    g.remove(stand);
    stand = undefined;
    p.root.visible = !isDriving;
  };
  get("pose").onchange = () => {
    clear();
    const key = get("pose").value;
    if (key) {
      stand = new Fighter(p.id, false, false, p.job, p.gear, p.look);
      stand.p.copy(p.p);
      stand.root.quaternion.copy(p.root.quaternion);
      stand.setForm(p.form);
      stand.act(key, 0.72, 0.26);
      stand.timer = 0.46;
      scene.add(stand.root);
      for (let i = 0; i < 16; i++) pose(stand, g.time, 1 / 60);
      p.root.visible = false;
    }
    draw();
  };
  get("capture").onclick = () => {
    draw();
    const img = document.createElement("canvas");
    img.width = canvas.width;
    img.height = canvas.height;
    const ctx = img.getContext("2d")!;
    ctx.filter = get("filter").value;
    ctx.drawImage(canvas, 0, 0);
    img.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.download = "Astral-Break.png";
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    });
  };
  const close = () => {
    clear();
    canvas.style.filter = "";
    hud.hidden = false;
    window.removeEventListener("resize", resize);
    orbit.dispose();
    composer?.passes.forEach((p) => p.dispose());
    composer?.dispose();
    renderer.render(scene, g.camera.cam);
    exit();
  };
  get("leave").onclick = close;
  draw();
}

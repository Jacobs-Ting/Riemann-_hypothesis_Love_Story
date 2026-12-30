import * as T from "three";
import { person, box, ball } from "./model.js";
import { animate } from "./animate.js";

export function prepare(m, id, k, p) {
  if (p && id === "family")
    ball(p.body, "#dc846f", 0, 0.72, 0.2, 0.32, 0.32, 0.32);
  if (p && k === "sign") {
    box(p.root, "#e5ad43", 0.52, 0.46, 0, 0.51, 0.86, 0.45);
    box(p.root, "#477589", 0.52, 0.45, 0, 0.13, 0.88, 0.46);
  }
  if (p && ["lights", "metro"].includes(id))
    box(p.body, "#ba3643", 0, 1.13, 0, 0.64, 0.16, 0.56, 0.075);
  if (id === "hanoi" || id === "viet") {
    const inset = new T.Scene();
    inset.background = new T.Color("#ffdab8");
    inset.add(new T.HemisphereLight(0xfff2dc, 0xffdcc1, 2.6));
    const guest = person(inset, 0, 0, true, "#da7958");
    const cam = new T.OrthographicCamera(-0.86, 0.86, 0.83, -0.83, 0.1, 12);
    cam.position.set(0, 1.49, 4);
    m.inset = { guest, inset, cam };
  }
}
export function direct(m, p, k, t, walk, ctrl, dt) {
  if (!m.motion) return;
  if (!ctrl.locked) m.elapsed += dt;
  for (let fn of m.motion) fn(t);
  if (m.call) {
    let minutes = Math.min(311, Math.floor(m.elapsed * 2.5));
    if (minutes >= 297) m.activity[1] = "睡著";
    let clock = document.querySelector("#clock");
    if (clock)
      clock.textContent =
        String((19 + Math.floor(minutes / 60)) % 24).padStart(2, "0") +
        ":" +
        String(minutes % 60).padStart(2, "0") +
        "　" +
        m.activity.join("　／　");
  }
  if (m.joined) {
    let boy = m.boy;
    boy.root.position.copy(p.root.position);
    boy.root.position.x += 1.02;
    animate(boy, t, walk, false, false);
    animate(p, t, walk, false, false);
    for (let [a, s] of [
      [p, 1],
      [boy, -1],
    ]) {
      a.root.rotation.y = walk && Math.cos(p.root.rotation.y) < 0 ? Math.PI : 0;
      let side = s * Math.sign(Math.cos(a.root.rotation.y)),
        arm = a.limbs[side > 0 ? 1 : 0][0];
      for (let [other] of a.limbs) other.rotation.z = 0;
      arm.rotation.z = side * 0.75;
      arm.rotation.x = -0.1;
    }
  }
  if (k === "movie" && ctrl.line >= 5) {
    m.screen.visible = ctrl.line < 6;
    m.credits.visible = !m.screen.visible;
    for (let [i, a] of m.actors.entries())
      if (ctrl.line > 5 || i === 0 || t - ctrl.spokenAt > 1.8) {
        a.head.rotation.z = i ? 0.23 : -0.23;
        a.head.rotation.x = 0.19;
        for (let eye of a.eyes) eye.scale.y = 0.006;
      }
  }
  if (m.cups) for (let c of m.cups) c.visible = ctrl.line === 5;
  if (k === "taste" && ctrl.line === 5)
    for (let a of m.actors) a.limbs[1][0].rotation.x = -2.37;
  if (k === "honest" && ctrl.talk) {
    p.head.rotation.x = 0.28;
    m.boy.head.rotation.z = 0.12;
  }
  if (k === "sign" && ctrl.talk) {
    p.root.rotation.y = Math.PI;
    p.root.position.x = 1.15;
  }
}
export function insetView(m, renderer, t) {
  if (!m.inset) return;
  let { guest, inset, cam } = m.inset;
  animate(guest, t, false, true, false);
  const side = Math.min(innerWidth * 0.17, innerHeight * 0.22);
  renderer.setScissorTest(true);
  renderer.setScissor(18, 20, side, side);
  renderer.setViewport(18, 20, side, side);
  renderer.render(inset, cam);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
}

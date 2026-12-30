import { place } from "./places.js";
import { male, indexOfKey } from "./story.js";
import { prepare, direct, insetView } from "./direction.js";

const firstCam = new T.PerspectiveCamera(68, 1, 0.04, 70);
export function current() {
  return map;
}
export function lens() {
  controls.lens = !controls.lens;
  if (controls.lens) {
    const [x, z] = map.landmark,
      a = player.root.position;
    yaw = Math.atan2(a.x - x, a.z - z);
  } else yaw = 0.15;
  return controls.lens;
}
import * as T from "three";
import { room } from "./scene.js";
import { animate } from "./animate.js";
import { clear, route } from "./path.js";
export async function loadModel(url) {
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  return (await new GLTFLoader().loadAsync(url)).scene;
}
const canvas = document.querySelector("#world"),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100),
  keys = new Set();
let beforeSeat,
  map,
  player,
  hero,
  yaw,
  zoom,
  drag,
  path = [],
  pending,
  previous = 0,
  stage;
export const controls = {
  locked: true,
  typing: false,
  talk: false,
  quality: 1.5,
};
export function load(id, key, seat, pos) {
  map?.owned?.forEach((item) => item.dispose());
  controls.lens = false;
  controls.line = 0;
  map?.scene.traverse((o) => {
    o.shadow?.dispose();
    if (o.geometry?.type === "TorusGeometry") o.geometry.dispose();
  });
  beforeSeat = null;
  let later = indexOfKey(key) >= 15;
  map = later ? place(id, key) : room(id, key, seat);
  if (pos && !clear(map.blocks, ...pos)) pos = null;
  hero = id === "title";
  stage = key;
  player =
    hero || key === "debug" || (later && !map.walking)
      ? null
      : map.actor(
          ...(pos || [0, 3.35]),
          id !== "boy" && !male(key),
          id === "boy" || male(key)
            ? "#477589"
            : id === "office"
              ? "#d78a54"
              : id === "meet"
                ? "#e56655"
                : "#dc846f",
        );
  if (later) prepare(map, id, key, player);
  path = [];
  pending = null;
  yaw = hero ? 0.22 : map.call ? 0 : later ? 0.12 : 0.31;
  zoom = 1;
  resize();
  frame(performance.now(), true);
  return map.spots;
}
export function position() {
  return (
    beforeSeat ||
    (player ? [player.root.position.x, player.root.position.z] : null)
  );
}
export function sitAtDesk() {
  if (!player || beforeSeat) return;
  beforeSeat = position();
  const cafe = stage === "open";
  player.root.position.set(
    cafe ? map.spots.open[0] - 0.58 : -2,
    0,
    cafe ? 0.31 : -0.51,
  );
  player.root.rotation.y = cafe ? 0.32 : Math.PI;
  player.sit = true;
}
export function go(point, done) {
  if (!player) return done?.();
  path = route(map.blocks, ...position(), point);
  pending = done;
}
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, controls.quality));
  renderer.setSize(innerWidth, innerHeight, false);
}
window.addEventListener("resize", resize);
window.addEventListener("keydown", (e) => keys.add(e.code));
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => keys.clear());
canvas.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY, 0];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag && !hero && !controls.locked) {
    let delta = e.clientX - drag[0];
    if (!map.call)
      yaw = controls.lens
        ? yaw - delta * 0.008
        : T.MathUtils.clamp(yaw - delta * 0.008, -1.03, 1.38);
    drag[0] = e.clientX;
    drag[2] += Math.abs(delta);
  }
};
canvas.onpointerup = (e) => {
  let d = drag;
  drag = null;
  if (!d || hero || controls.locked || d[2] > 5) return;
  if (controls.lens) return;
  let r = new T.Raycaster();
  r.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    camera,
  );
  let hit = r.intersectObjects(map.scene.children, true)[0]?.point;
  if (hit) controls.pick(hit.x, hit.z);
};
canvas.onwheel = (e) => {
  if (!hero) zoom = T.MathUtils.clamp(zoom + e.deltaY * 0.001, 0.49, 1.54);
};
function frame(now, first = false) {
  let dt = Math.min(0.05, (now - previous) / 1000),
    t = now / 1000;
  previous = now;
  let walk = false,
    s = Math.sin(yaw),
    c = Math.cos(yaw);
  if (player && !controls.locked) {
    let p = player.root.position,
      k = (a, b) => Number(keys.has(a) || keys.has(b)),
      u = k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft"),
      v = k("KeyS", "ArrowDown") - k("KeyW", "ArrowUp");
    let x = u * c + v * s,
      z = v * c - u * s;
    if (u || v) {
      path = [];
      pending = null;
    } else if (path.length) {
      x = path[0][0] - p.x;
      z = path[0][1] - p.z;
      if (Math.hypot(x, z) <= dt * 4) path.shift();
    } else if (pending) {
      let f = pending;
      pending = null;
      f();
    }
    let len = Math.hypot(x, z);
    if (len) {
      let m = Math.min(1, (dt * 4) / len);
      if (clear(map.blocks, p.x + x * m, p.z)) p.x += x * m;
      if (clear(map.blocks, p.x, p.z + z * m)) p.z += z * m;
      player.root.rotation.y = Math.atan2(x, z);
      walk = true;
    }
  }
  for (let [i, a] of map.actors.entries())
    animate(
      a,
      t + i * 0.48,
      a === player && walk,
      controls.talk &&
        (a === player ||
          (stage === "debug" && i === 1) ||
          (controls.speaker === "亦豪" && a === map.boy) ||
          (controls.speaker === "宇臻" && a === map.girl)),
      hero ||
        (controls.typing && a === player) ||
        (stage === "debug" && i === 0),
    );
  if (stage === "debug") {
    let arm = map.actors[0].limbs[1][0];
    arm.rotation.z = controls.push ? 1.62 + 0.12 * Math.sin(t * 8) : 0;
    if (controls.push) arm.rotation.x = -0.2;
  }
  direct(map, player, stage, t, walk, controls, dt);
  let aspect = innerWidth / innerHeight,
    close = stage === "debug",
    h = hero
      ? Math.max(4.6, 7.3 / aspect)
      : close
        ? 5.4 * zoom
        : Math.max(10.9, 16 / aspect) * zoom;
  let target = hero
    ? new T.Vector3(-1.52, 1.36, 0)
    : close
      ? new T.Vector3(map.spots.debug[0], 0.94, 1)
      : new T.Vector3(0, 0.67, 0);
  if (player) target.lerp(player.root.position, Math.max(0.12, 1 - zoom));
  if (map.motion) {
    if (stage === "stroll" && player && player.root.position.x > 5.45)
      player.root.position.x = 5.45;
    if (!player) {
      target.set(...map.focus);
      h =
        Math.max(map.height, map.call ? 13.6 / aspect : 7.6 / aspect) *
        (map.call ? 1 : zoom);
    } else if (map.joined) h *= 0.73 + 0.27 * Math.min(1, map.elapsed / 7);
    else if (stage === "street" && controls.talk) {
      target.set(0, 1.33, -1.5);
      h = 8.5;
    } else if (stage === "sign" && controls.talk) {
      target.set(0, 1.53, -0.4);
      h = 6.6;
    }
  }
  Object.assign(camera, {
    left: (-h * aspect) / 2,
    right: (h * aspect) / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  camera.position
    .copy(target)
    .add(
      new T.Vector3(
        s,
        hero
          ? 0.29
          : map.motion && !player
            ? 0.235
            : close
              ? 0.5
              : map.street
                ? 0.74
                : 0.97,
        c,
      ).multiplyScalar(22),
    );
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  if (controls.lens && player) {
    firstCam.aspect = aspect;
    firstCam.fov = Math.min(120, (stage === "church" ? 98 : 81) * zoom);
    firstCam.updateProjectionMatrix();
    firstCam.position.copy(player.root.position);
    firstCam.position.y = 1.64;
    firstCam.lookAt(
      firstCam.position.x - s,
      stage === "lake" ? 1.49 : stage === "church" ? 1.96 : 1.77,
      firstCam.position.z - c,
    );
    player.root.visible = false;
    renderer.render(map.scene, firstCam);
    player.root.visible = true;
  } else renderer.render(map.scene, camera);
  insetView(map, renderer, t);
  for (let mark of document.querySelectorAll(".mark")) {
    if (!map.spots[mark.dataset.id]) continue;
    if (map.motion && (!player || controls.lens || map.joined)) {
      mark.style.left = "50%";
      mark.style.top = "77%";
      continue;
    }
    let [x, z] = map.spots[mark.dataset.id],
      p = new T.Vector3(x, Number(mark.dataset.height), z).project(camera);
    mark.style.left = T.MathUtils.clamp((1 + p.x) * 50, 14, 86) + "%";
    mark.style.top = T.MathUtils.clamp((1 - p.y) * 50, 26, 85) + "%";
  }
  if (!first) {
    controls.update?.();
    requestAnimationFrame(frame);
  }
}
requestAnimationFrame(frame);

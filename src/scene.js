import * as T from "three";
import { box, ball, group, cyl, mug, person } from "./model.js";
export function room(id, stage, seat = 0) {
  let scene = new T.Scene(),
    actors = [],
    blocks = [],
    spots = {},
    hero = id === "title",
    meet = id === "meet",
    cafe = hero || id === "cafe",
    office = id === "office",
    boy = id === "boy",
    wood = "#a65e39",
    oak = "#e5a463",
    cream = "#fff1ce",
    green = "#59875e",
    pink = "#d96d55",
    blue = "#477589";
  const block = (x, z, w, d) => blocks.push([x, z, w / 2 + 0.31, d / 2 + 0.31]);
  function actor(x, z, g, c, s = false, angle = 0) {
    let a = person(scene, x, z, g, c, s);
    a.root.rotation.y = angle;
    actors.push(a);
    return a;
  }
  function plant(x, y, z, k = 1) {
    let p = group(scene, x, y, z);
    p.scale.setScalar(k);
    cyl(p, "#c66642", 0, 0.22, 0, 0.55, 0.44);
    cyl(p, "#ee9865", 0, 0.42, 0, 0.59, 0.09);
    for (let i = 0; i < 9; i++) {
      let g = group(p);
      g.rotation.y = i * 2.4;
      ball(
        g,
        [green, "#82ac54", "#347862"][i % 3],
        0,
        0.69 + i * 0.046,
        0.24,
        0.14,
        0.44,
        0.083,
      ).rotation.x = 0.95 - i * 0.085;
    }
  }
  function chair(x, z, angle = 0) {
    let p = group(scene, x, 0, z);
    p.rotation.y = angle;
    box(p, wood, 0, 0.415, 0, 0.8, 0.13, 0.71);
    box(p, "#749787", 0, 0.51, 0, 0.77, 0.13, 0.69);
    box(p, wood, 0, 0.85, -0.31, 0.8, 0.82, 0.105);
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        box(p, wood, s * 0.3, 0.2, j * 0.24, 0.085, 0.4, 0.085);
    block(x, z, 0.8, 0.7);
  }
  function table(x, z, w = 2.4, d = 1) {
    box(scene, oak, x, 0.78, z, w, 0.15, d, 0.07);
    block(x, z, w, d);
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        box(
          scene,
          wood,
          x + s * (w / 2 - 0.14),
          0.36,
          z + j * (d / 2 - 0.13),
          0.105,
          0.74,
          0.105,
        );
  }
  function laptop(x, z, angle = 0) {
    let p = group(scene, x, 0.875, z);
    p.rotation.y = angle;
    box(p, "#56535b", 0, 0, 0, 1, 0.046, 0.61);
    let l = group(p, 0, 0.01, 0.29);
    l.rotation.x = 0.19;
    if (cafe) l.scale.y = 0.71;
    box(l, "#89848a", 0, 0.342, 0, 1, 0.69, 0.055);
    box(l, "#26354c", 0, 0.34, -0.033, 0.93, 0.61, 0.014);
    for (let i = 0; i < 6; i++)
      box(
        l,
        i % 2 ? cream : "#7be0bf",
        -0.08,
        0.14 + i * 0.08,
        -0.044,
        0.47 + 0.23 * Math.cos(i),
        0.02,
        0.01,
      );
    ball(l, cream, 0, 0.346, 0.035, 0.069, 0.067, 0.01);
  }
  scene.background = new T.Color("#f6dfc3");
  scene.add(new T.HemisphereLight(0xfff4e6, 0xffd5be, 1.86));
  let sun = new T.DirectionalLight(0xffedd1, 2.15);
  sun.position.set(4, 9, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -10,
    right: 10,
    bottom: -10,
    top: 10,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.022;
  scene.add(sun);
  for (let i = 0; i < 20; i++)
    box(
      scene,
      i % 2 ? "#dfaa79" : "#e9b984",
      0,
      -0.14,
      -4.75 + i * 0.5,
      14,
      0.28,
      0.498,
      0.015,
    );
  box(
    scene,
    cafe ? "#f6c482" : boy ? "#9bbbbd" : "#f3d2aa",
    0,
    2.5,
    -5,
    14,
    5,
    0.18,
  );
  box(scene, cream, -7, 2, -0.1, 0.16, 4, 10);
  box(scene, wood, 0, 0.14, -4.84, 14, 0.28, 0.12);
  for (let x of [-4.6, 0, 4.6]) {
    box(scene, "#ade1e5", x, 2.8, -4.85, 3.86, 3.42, 0.07);
    for (let i = 0; i < 12; i++)
      ball(
        scene,
        ["#92bc6d", "#c0d779", "#74a674"][i % 3],
        x - 1.54 + i * 0.28,
        1.58 + 0.35 * Math.sin(i + x),
        -4.77,
        0.42,
        0.64,
        0.09,
      );
    for (let j of [-1, 0, 1])
      box(scene, wood, x + j * 1.96, 2.8, -4.62, 0.106, 3.62, 0.15);
    for (let j of [1.1, 3.56, 4.54])
      box(scene, wood, x, j, -4.6, 4.07, 0.106, 0.18);
    box(scene, oak, x, 1.05, -4.53, 4.26, 0.145, 0.54);
    plant(x + 1.36, 1.13, -4.45, 0.67);
  }
  for (let x of [-5, -2, 1.7, 5]) {
    cyl(scene, wood, x, 4.59, -1.65, 0.031, 2.3);
    cyl(scene, "#de873c", x, 3.53, -1.65, 0.85, 0.32).rotation.x = Math.PI;
    ball(scene, "#fff4ae", x, 3.37, -1.65, 0.248, 0.18, 0.248);
  }
  plant(-6.2, 0, -3.93, 1.68);
  block(-6.2, -3.93, 1, 1);
  function pair(x, z) {
    chair(x - 0.56, z - 0.88);
    chair(x + 0.56, z - 0.88);
    actor(x - 0.56, z - 0.88, true, pink, true, 0.24);
    actor(x + 0.56, z - 0.88, false, blue, true, -0.27);
    laptop(x, z - 0.04);
    mug(scene, x - 0.94, 0.86, z, cream);
    mug(scene, x + 0.94, 0.86, z, "#8bbaa4");
  }
  if (cafe) {
    box(scene, "#44675b", -1, 0.61, -3.37, 9, 1.22, 1.15);
    box(scene, wood, -1, 1.26, -3.37, 9.3, 0.16, 1.32);
    block(-1, -3.37, 9.3, 1.32);
    for (let i = 0; i < 18; i++)
      box(scene, oak, -5.28 + i * 0.5, 0.6, -2.79, 0.025, 1.12, 0.02);
    for (let x of [-4, -3.45, -2.9, 1, 1.58, 2.16]) {
      cyl(scene, x < 0 ? "#985333" : cream, x, 1.62, -3.38, 0.43, 0.55);
      cyl(scene, wood, x, 1.92, -3.38, 0.46, 0.077);
    }
    box(scene, "#544543", -1.12, 1.75, -3.38, 1.48, 0.82, 0.67);
    box(scene, "#c59768", -1.12, 1.88, -3.02, 1.39, 0.23, 0.09);
    for (let x of [-1.46, -0.85]) mug(scene, x, 1.34, -2.96);
    plant(3, 1.34, -3.35);
    plant(5, 0, -2, 1.9);
    block(5, -2, 1, 1);
    for (let x of hero ? [0] : [-3, 2]) {
      let z = hero ? 0.62 : 1.25;
      table(x, z, 3.35, 1.35);
      if (hero || (stage === "debug" && x === (seat ? 2 : -3))) pair(x, z);
      else {
        chair(x - 0.58, z - 0.94);
        chair(x + 0.58, z - 0.94);
        if (stage === "open" && x === (seat ? 2 : -3)) laptop(x, z);
      }
      plant(x + 1.39, 0.86, z - 0.33, 0.52);
    }
    if (hero) {
      plant(-3.42, 0, 0.54, 1.65);
      plant(2.57, 0, 1.74, 1.26);
    } else {
      actor(-4, -2, true, green);
      block(-4, -2, 0.55, 0.55);
      spots = {
        seat: [-3, 1.25],
        seat2: [2, 1.25],
        coffee: [-4, -2],
        open: [seat ? 2 : -3, 1.25],
        debug: [seat ? 2 : -3, 1.25],
      };
    }
  } else if (meet) {
    for (let i = 0; i < 8; i++) {
      let x = (i % 4) * 2.92 - 4.38,
        z = i < 4 ? -2.4 : 2;
      table(x, z, 1.42, 1);
      box(scene, cream, x, 0.878, z, 0.48, 0.025, 0.34);
      for (let s of [-1, 1]) {
        let px = x + s * 1.02;
        chair(px, z, (s * -Math.PI) / 2);
        if (i === 6 && (stage === "corner" ? s > 0 : s < 0)) continue;
        actor(
          px,
          z,
          s < 0,
          [green, pink, blue, "#d89b42"][(i + (s > 0 ? 2 : 0)) % 4],
          true,
          -s * 1.35,
        );
      }
    }
    actor(-5.9, 0, true, pink);
    block(-5.9, 0, 0.6, 0.6);
    if (stage === "corner") {
      actor(5.98, -0.19, false, blue, false, -1.2);
      block(5.98, -0.19, 0.56, 0.56);
    }
    spots = { chat: [-1.46, 2], card: [1.46, 2], corner: [5.98, -0.19] };
  } else {
    table(-2, -1.46, 2.9, 1.28);
    laptop(-2, -1.66, Math.PI);
    chair(-2, -0.51, Math.PI);
    plant(-3.12, 0.86, -1.85, 0.56);
    mug(scene, -0.94, 0.86, -1.5);
    if (office) {
      for (let x of [2.7, -4.5]) {
        let z = x > 0 ? -1.7 : 2.5;
        table(x, z);
        laptop(x, z, Math.PI);
        chair(x, z + 0.94, Math.PI);
      }
      actor(2.08, 0.43, true, green);
      block(2.08, 0.43, 0.55, 0.55);
      box(scene, wood, 5.88, 1.54, -4.42, 1.85, 3.08, 0.21);
      ball(scene, cream, 5.32, 1.44, -4.26, 0.093);
      block(5.88, -4.42, 1.85, 0.35);
      spots = { work: [-2, -1.62], hui: [2.08, 0.43], home: [5.88, -4.16] };
    } else {
      box(scene, cream, 3, 0.38, -1.8, 3, 0.76, 4, 0.19);
      box(scene, boy ? blue : pink, 3, 0.8, -1.13, 3.05, 0.32, 2.76, 0.15);
      block(3, -1.8, 3, 4);
      box(scene, cream, 3, 0.875, -3.18, 1.82, 0.27, 0.86, 0.13);
      box(scene, boy ? "#739799" : "#e99979", 0, 0.018, 1.84, 5, 0.034, 2.63);
      table(4, 2.44, 1.4);
      box(scene, "#383647", 4, 0.89, 2.44, 0.29, 0.07, 0.55);
      box(scene, "#99dfcc", 4, 0.931, 2.44, 0.24, 0.01, 0.47);
      spots = {
        pc: [-2, -1.62],
        zeros: [-2, -1.62],
        invite: [4, 2.44],
        send: [4, 2.44],
        reply: [4, 2.44],
      };
    }
  }
  return { scene, actors, spots, blocks, actor };
}

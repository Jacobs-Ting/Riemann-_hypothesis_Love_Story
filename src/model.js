import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const group = (p, x = 0, y = 0, z = 0) => {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
};
const mats = new Map(),
  shapes = new Map();
function mesh(p, geo, c, x, y, z) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  let m = new T.Mesh(geo, mats.get(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
export function box(p, c, x, y, z, w, h, d, r = 0.04) {
  let k = [w, h, d, r].join();
  if (!shapes.has(k))
    shapes.set(
      k,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    );
  return mesh(p, shapes.get(k), c, x, y, z);
}
const sphere = new T.SphereGeometry(1, 24, 16),
  tube = new T.CylinderGeometry(0.5, 0.45, 1, 32);
export function ball(p, c, x, y, z, w, h = w, d = w) {
  let m = mesh(p, sphere, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function cyl(p, c, x, y, z, w, h) {
  let m = mesh(p, tube, c, x, y, z);
  m.scale.set(w, h, w);
  return m;
}
export function mug(p, x, y, z, c = "#fcf1db") {
  cyl(p, c, x, y + 0.14, z, 0.31, 0.28);
  cyl(p, "#663523", x, y + 0.28, z, 0.27, 0.01);
  ball(p, c, x + 0.15, y + 0.15, z, 0.09, 0.09, 0.04);
}
export function person(p, x, z, girl, shirt, sit = false) {
  let root = group(p, x, 0, z),
    body = group(root, 0, sit ? -0.12 : 0),
    head = group(body, 0, 1.58),
    skin = "#ffceb0",
    hair = girl ? "#653427" : "#362525",
    limbs = [],
    eyes = [];
  ball(head, skin, 0, 0, 0, 0.485, 0.465, 0.45);
  ball(head, hair, 0, 0.145, -0.08, 0.53, 0.47, 0.49);
  if (girl) {
    box(head, hair, 0, -0.12, -0.23, 1.035, 1, 0.62, 0.29);
    ball(head, hair, 0.37, 0.36, -0.32, 0.29);
  }
  for (let s of [-1, 1]) {
    ball(head, skin, s * 0.46, -0.04, 0, 0.105, 0.13, 0.09);
    ball(
      head,
      hair,
      s * 0.434,
      girl ? -0.07 : 0.09,
      0.16,
      0.103,
      girl ? 0.49 : 0.24,
      0.165,
    );
    let eye = ball(
      head,
      "#321d1d",
      s * 0.187,
      -0.044,
      0.417,
      0.043,
      0.068,
      0.029,
    );
    eyes.push(eye);
    ball(eye, "white", -0.22, 0.38, 0.87, 0.23, 0.17, 0.2);
    ball(
      head,
      "#f28d82",
      s * 0.293,
      -0.134,
      0.344,
      0.082,
      0.038,
      0.035,
    ).rotation.y = s * 0.63;
    ball(head, hair, s * 0.19, 0.075, 0.412, 0.067, 0.014, 0.016).rotation.z =
      s * 0.11;
    if (!girl) {
      let rim = new T.Mesh(
        new T.TorusGeometry(0.142, 0.012, 8, 32),
        mats.get(hair),
      );
      head.add(rim);
      rim.position.set(s * 0.185, -0.035, 0.465);
    }
    let arm = group(body, s * 0.257, 0.96, 0),
      leg = group(body, s * 0.128, 0.59);
    ball(arm, shirt, 0, -0.145, 0, 0.106, 0.23, 0.112);
    ball(arm, skin, 0, -0.367, 0, 0.094, 0.115, 0.096);
    cyl(leg, "#394355", 0, -0.23, 0, 0.208, 0.47);
    box(leg, "#663a2c", 0, -0.49, 0.045, 0.235, 0.18, 0.345, 0.08);
    if (sit) {
      leg.rotation.x = -1.34;
      arm.rotation.x = -1.25;
    }
    limbs.push([arm, leg, s]);
  }
  if (!girl) box(head, hair, 0, -0.02, 0.465, 0.09, 0.019, 0.02);
  for (let i = -2; i <= 2; i++) {
    let a = i * 0.16;
    ball(
      head,
      hair,
      a,
      0.31 - 0.035 * Math.abs(i),
      0.342 - a * a,
      0.14,
      0.238 + (i === -2 ? 0.074 : 0),
      0.105,
    ).rotation.z = girl ? -0.68 : 0.58;
  }
  if (girl) {
    ball(head, "#ffc860", -0.427, 0.144, 0.325, 0.055);
    ball(head, "#fff1c8", -0.384, 0.21, 0.34, 0.048);
  }
  let mouth = ball(head, "#913f39", 0, -0.166, 0.423, 0.054, 0.019, 0.014);
  ball(body, shirt, 0, 0.833, 0, 0.308, 0.387, 0.233);
  if (girl) cyl(body, "#984135", 0, 0.586, 0, 0.621, 0.25).rotation.x = Math.PI;
  for (let s of [-1, 1])
    ball(body, "#fff3d8", s * 0.078, 1.083, 0.151, 0.096, 0.066, 0.054);
  for (let i = 0; i < 3; i++)
    ball(body, "#ebbb78", 0, 0.975 - i * 0.112, 0.228, 0.022);
  return { root, head, limbs, mouth, eyes, body, sit };
}

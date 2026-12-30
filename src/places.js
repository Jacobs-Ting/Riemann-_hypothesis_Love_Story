import * as T from "three";
import { box, ball, cyl, group, person, mug } from "./model.js";
import { save } from "./save.js";
export function place(id, k) {
  const scene = new T.Scene(),
    actors = [],
    blocks = [],
    spots = {},
    owned = [],
    motion = [];
  const peach = "#df8168",
    blue = "#477589",
    white = "#fff7df",
    wood = "#995736",
    gold = "#ffbd50",
    green = "#427764",
    ink = "#253451",
    rose = "#ff91af";
  const night = [
    "lights",
    "dinner",
    "korea",
    "cinema",
    "call",
    "hotel",
    "metro",
  ].includes(id);
  const street = ["lights", "korea", "metro", "hanoi"].includes(id),
    wed = id === "wedding",
    family = id === "family",
    call = id === "call",
    walking = [
      "shift",
      "street",
      "dial",
      "ticket",
      "bag",
      "sign",
      "church",
      "opera",
      "lake",
      "honest",
      "hand",
      "stroll",
      "decorate",
      "balloon",
    ].includes(k);
  const color = save.theme || peach;
  const m = {
    scene,
    actors,
    blocks,
    spots,
    owned,
    motion,
    walking,
    call,
    street,
    activity: ["工作", "工作"],
    elapsed: 0,
    focus: [0, 1.3, 0],
    height: 5.7,
  };
  const b = (...a) => box(scene, ...a),
    o = (...a) => ball(scene, ...a);
  function solid(x, z, w, d) {
    blocks.push([x, z, w / 2 + 0.32, d / 2 + 0.32]);
  }
  function actor(x, z, g, c, s = false, r = 0) {
    let a = person(scene, x, z, g, c, s);
    a.root.rotation.y = r;
    actors.push(a);
    return a;
  }
  m.actor = actor;
  function label(text, x, y, z, w, h, bg = ink, fg = white) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round((1024 * h) / w);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, canvas.height);
    ctx.fillStyle = fg;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.font =
      "bold " +
      Math.min(canvas.height * 0.68, 930 / text.length) +
      "px sans-serif";
    ctx.fillText(text, 512, canvas.height / 2, 976);
    let tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    let plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex }),
    );
    plane.position.set(x, y, z);
    scene.add(plane);
    owned.push(tex, plane.geometry, plane.material);
    return plane;
  }
  function glow(x, y, z, c = gold, r = 0.068) {
    let a = o(c, x, y, z, r);
    a.material = lamp(c);
    return a;
  }
  const lamps = new Map();
  function lamp(c) {
    if (!lamps.has(c)) {
      let mat = new T.MeshBasicMaterial({ color: c });
      lamps.set(c, mat);
      owned.push(mat);
    }
    return lamps.get(c);
  }
  function fest(x, y, z, w) {
    for (let i = 0; i <= 24; i++)
      glow(
        x + w * (i / 24 - 0.5),
        y - 0.43 * Math.abs(Math.sin((i * Math.PI) / 12)),
        z,
        i % 3 ? gold : white,
      );
  }
  function tree(x, z) {
    cyl(scene, wood, x, 1, z, 0.31, 2);
    for (let i = 0; i < 3; i++) {
      let geo = new T.ConeGeometry(1.32 - i * 0.22, 2.18, 12),
        mesh = new T.Mesh(
          geo,
          new T.MeshStandardMaterial({
            color: ["#185450", "#237064", "#39937d"][i],
          }),
        );
      mesh.position.set(x, 1.69 + i * 0.85, z);
      scene.add(mesh);
      owned.push(geo, mesh.material);
      for (let j = 0; j < 16; j++) {
        let a = (j * Math.PI) / 8,
          r = 1.13 - i * 0.21;
        glow(
          x + Math.sin(a) * r,
          1 + i * 0.85 + 0.12 * Math.cos(3 * a),
          z + r * Math.cos(a),
          j % 2 ? gold : "#ff8c69",
          0.09,
        );
      }
    }
    glow(x, 4.46, z, gold, 0.2);
    solid(x, z, 2.36, 2.36);
  }
  function seat(x, z, c = green) {
    b(c, x, 0.3, z, 0.92, 0.5, 0.86, 0.12);
    b(c, x, 0.85, z - 0.38, 0.92, 1, 0.2, 0.1);
  }
  function sofa(x, z, c) {
    b(c, x, 0.3, z, 3.55, 0.53, 1.15, 0.2);
    b(c, x, 1, z - 0.5, 3.55, 1.37, 0.3, 0.15);
    for (let s of [-1, 1]) b(c, x + 1.59, 0.66, z, 0.36, 0.75, 1.24, 0.15);
    solid(x, z, 3.55, 1.26);
  }
  function table(x, z, w = 3) {
    b("#e6ab71", x, 0.75, z, w, 0.15, 1.16);
    for (let s of [-1, 1])
      b(wood, x + s * (w / 2 - 0.17), 0.37, z, 0.16, 0.74, 0.82);
    solid(x, z, w, 1.16);
  }
  function pc(x, z) {
    b(ink, x, 0.86, z, 1, 0.055, 0.5);
    b("#747d91", x, 1.09, z + 0.22, 1, 0.49, 0.054);
    o(white, x, 1.09, z + 0.26, 0.06, 0.06, 0.02);
  }
  function pair(x = 0, z = 0, sit = false, gap = 0.57) {
    m.girl = actor(
      x - gap,
      z,
      true,
      wed ? white : family ? "#e5989a" : id === "dinner" ? "#b73440" : peach,
      sit,
      0.24,
    );
    m.boy = actor(x + gap, z, false, wed ? ink : blue, sit, -0.24);
    if (wed || id === "studio") dress(m.girl, wed ? white : "#84c8bc");
    if (wed) {
      let skirt = new T.Mesh(
        new T.CylinderGeometry(0.29, 0.53, 0.77, 32),
        new T.MeshStandardMaterial({ color: white }),
      );
      skirt.position.y = 0.42;
      m.girl.body.add(skirt);
      owned.push(skirt.geometry, skirt.material);
      for (let i = -2; i <= 2; i++)
        ball(
          m.girl.head,
          i % 2 ? color : white,
          0.13 * i,
          0.596 - 0.018 * i * i,
          0.12,
          0.078,
        );
      for (let s of [-1, 1])
        ball(m.boy.body, ink, 0.068 * s, 1.052, 0.218, 0.079, 0.056, 0.044);
    }
    if (family) oBelly(m.girl);
  }
  function dress(a, c) {
    cyl(a.body, c, 0, 0.53, 0, 0.69, 0.94).rotation.x = Math.PI;
    for (let i = 0; i < 4; i++)
      ball(a.body, gold, 0.1, 0.39 + i * 0.12, 0.33, 0.023);
  }
  function oBelly(a) {
    ball(a.body, "#e5989a", 0, 0.73, 0.2, 0.32, 0.32, 0.32);
  }
  function guests(z) {
    for (let s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        let x = (2.32 + i * 1.1) * s;
        seat(x, z);
        let guest = actor(
          x,
          z,
          i === 0,
          i ? (s > 0 ? "#a27568" : "#836599") : green,
          true,
          -s * 0.48,
        );
        if (i === 0) {
          ball(guest.head, green, 0, 0.49, 0.18, 0.49, 0.16, 0.32);
          ball(guest.head, gold, 0.28, 0.52, 0.42, 0.08);
        } else {
          ball(guest.head, "#524137", 0, 0.51, 0, 0.55, 0.16, 0.49);
          ball(guest.head, "#524137", 0, 0.42, 0.36, 0.51, 0.046, 0.32);
        }
        solid(x, z, 1, 1);
      }
  }
  function balloons(x, z, c) {
    for (let i = 0; i < 5; i++) {
      let X = x + Math.cos(i * 2.5) * 0.54,
        Y = 2.55 + i * 0.27;
      b(white, X, Y / 2, z, 0.013, Y, 0.013);
      let a = o(i % 3 ? c : white, X, Y, z, 0.36, 0.46, 0.36);
      motion.push((t) => (a.position.y = Y + 0.065 * Math.sin(t * 2 + i)));
    }
  }
  scene.background = new T.Color(night ? "#202949" : "#f8dfc0");
  scene.add(
    new T.HemisphereLight(
      night ? 0xd9dbff : 0xfff6ed,
      0xffd9b7,
      night ? 1.26 : 1.85,
    ),
  );
  let sun = new T.DirectionalLight(0xffe1bb, night ? 1.55 : 2.04);
  sun.position.set(3, 9, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  for (let i = 0; i < 20; i++)
    b(
      street
        ? (night ? ["#45506b", "#49566e"] : ["#dfbc92", "#eac59e"])[i % 2]
        : night
          ? "#694846"
          : i % 2
            ? "#e9b881"
            : "#e4ad79",
      0,
      -0.11,
      -4.75 + i * 0.5,
      14,
      0.22,
      0.5,
      0.008,
    );
  if (!street) {
    b(night ? ink : wed ? "#eedbcc" : "#eac69b", 0, 2.63, -4.8, 14, 5.3, 0.22);
    for (let x of [-5.2, -2.6, 0, 2.6, 5.2]) {
      b(wood, x, 2.56, -4.62, 2.33, 3.45, 0.11);
      b(night ? "#334268" : "#9fd3da", x, 2.56, -4.53, 2.11, 3.2, 0.1);
      b(wood, x, 2.56, -4.43, 0.07, 3.2, 0.1);
      b(wood, x, 2.79, -4.43, 2.11, 0.07, 0.1);
    }
    fest(0, 4.54, -4.1, 13);
  }
  spots[k] = [0, 0];
  if (street) {
    for (let i = 0; i < 5; i++) {
      let x = (i - 2) * 2.76;
      b(
        night ? ["#713f49", "#345275", "#824f52"][i % 3] : "#ffe0a7",
        x,
        2,
        -4.2,
        2.73,
        4,
        1.5,
      );
      for (let j of [-1, 1]) {
        b(
          night ? "#ffce86" : "#57938e",
          x + j * 0.58,
          2.97,
          -3.42,
          0.79,
          1.22,
          0.09,
        );
        b(ink, x + j * 0.58, 1, -3.4, 1, 1.9, 0.1);
      }
      b(i % 2 ? peach : green, x, 2.12, -3.15, 2.72, 0.16, 0.82).rotation.x =
        0.26;
    }
    solid(0, -4, 14, 2.25);
    if (night) fest(0, 3.9, -2.81, 13);
    if (id === "hanoi") {
      for (let x of [-5.67, -3.55]) {
        b("#a18e81", x, 2.59, -2.57, 1.14, 5.18, 1.3);
        for (let j of [1.2, 3.1, 4.56]) b(ink, x, j, -1.89, 0.48, 1, 0.1);
        b(white, x, 5.5, -2.54, 0.09, 0.72, 0.1);
        b(white, x, 5.6, -2.54, 0.46, 0.09, 0.1);
      }
      b("#bca395", -4.61, 1.85, -2.61, 1.45, 3.7, 1.42);
      o(ink, -4.61, 2.74, -1.87, 0.43, 0.43, 0.07);
      b(wood, -4.61, 0.91, -1.87, 0.95, 1.82, 0.11);
      solid(-4.61, -2.52, 3.34, 1.51);
      b("#ffd585", 3.87, 1.71, -2.55, 5.3, 3.42, 1.46);
      b("#39837c", 3.87, 3.55, -2.52, 5.6, 0.45, 1.94);
      for (let i = 0; i < 7; i++)
        cyl(scene, white, 1.55 + i * 0.77, 1.44, -1.62, 0.32, 2.88);
      label("NHÀ HÁT LỚN", 3.87, 3, -1.37, 4.97, 0.56, white, wood);
      solid(3.86, -2.37, 5.45, 2.01);
      o("#51b9b6", -4.45, 0.01, 2.78, 2.48, 0.07, 1.96);
      solid(-4.45, 2.78, 4.45, 3.35);
      for (let j = 0; j < 2; j++) {
        let a = actor(
          -1.29 + j * 1.05,
          1.82,
          true,
          j ? white : rose,
          false,
          0.53,
        );
        dress(a, j ? white : rose);
        a.limbs[1][0].rotation.z = 2;
        box(a.limbs[1][0], ink, 0, -0.5, 0, 0.19, 0.32, 0.06);
      }
      solid(-0.78, 1.82, 1.9, 0.65);
      m.landmark = {
        church: [-4.6, -2.02],
        opera: [3.83, -1.84],
        lake: [-1.76, 1.92],
      }[k];
      Object.assign(spots, {
        church: [-4.61, 0.39],
        opera: [3.83, 2.17],
        lake: [1.44, 3.12],
      });
      for (let i = 0; i < 3; i++) {
        b(
          "#e9d3ad",
          -4.7,
          0.26 + i * 0.43,
          2.92,
          1.01 - 0.18 * i,
          0.42,
          0.75 - 0.13 * i,
        );
        b(
          "#777e71",
          -4.7,
          0.48 + i * 0.43,
          2.92,
          1.16 - 0.18 * i,
          0.08,
          0.84 - 0.14 * i,
        );
        for (let s of [-1, 1])
          b(
            ink,
            -4.7 + s * 0.17,
            0.22 + i * 0.43,
            3.31 - 0.065 * i,
            0.13,
            0.23,
            0.024,
          );
      }
      for (let i = 0; i < 8; i++)
        o(
          "#95e1cf",
          -3.95 + 1.32 * Math.cos(i),
          0.083,
          2.8 + 1.26 * Math.sin(i),
          0.22,
          0.014,
          0.038,
        );
      m.focus = [0, 1.34, 0];
    } else if (id === "korea") {
      for (let i = -2; i <= 2; i++)
        label(
          ["김밥", "치킨", "떡볶이", "서울", "카페"][i + 2],
          i * 2.76,
          2.25,
          -2.66,
          2.49,
          0.67,
          i % 2 ? peach : green,
        );
      spots[k] = [-2.4, -1.6];
    } else {
      label(
        id === "metro" ? "捷運　M　入口" : "信義區　·　松高路",
        0,
        2.45,
        -2.68,
        3.51,
        0.68,
        green,
      );
      if (id === "lights") {
        tree(-4.58, -1.55);
        tree(5.08, -1.5);
      }
      for (let s of [-1, 1]) {
        actor(s * 5.5, 1.45, s > 0, green, false, -s * 0.9);
        solid(s * 5.5, 1.45, 0.71, 0.71);
      }
      if (k !== "stroll") {
        m.boy = actor(1.28, -0.31, false, blue, false, -0.36);
        solid(1.28, -0.31, 0.53, 0.53);
        spots[k] = [1.28, -0.31];
      } else {
        m.boy = actor(1.02, 0, false, blue);
        spots[k] = [-3.6, 2.75];
        m.joined = true;
        solid(6.98, 0, 0.19, 10);
        blocks.forEach((a) => {
          a[0] -= 0.52;
          a[2] += 0.52;
        });
      }
    }
  } else if (call) {
    m.height = 5.85;
    m.focus = [0, 1.45, 0];
    b(white, 0, 2.31, 0, 0.09, 5, 9);
    for (let j = 0; j < 2; j++) {
      let x = j ? 3.17 : -3.17;
      sofa(x, -0.29, j ? blue : green);
      table(x, 0.73);
      pc(x, 0.7);
      mug(scene, x + 0.94, 0.83, 0.75);
      let a = actor(x, -0.27, !j, j ? blue : peach, true);
      if (j) {
        m.boy = a;
        b(white, x + 2, 0.35, -2.55, 1.81, 0.7, 3.29);
        b(blue, x + 2, 0.74, -2, 1.83, 0.16, 2.32);
        b(white, x + 2, 0.84, -3.75, 1.28, 0.27, 0.68);
      } else {
        m.girl = a;
        for (let i = 0; i < 4; i++) {
          b(wood, -5.69, 0.53 + i * 0.83, -2.66, 1.9, 0.12, 0.52);
          for (let j = 0; j < 6; j++)
            b(
              [green, peach, gold][j % 3],
              -6.43 + 0.25 * j,
              0.92 + i * 0.83,
              -2.62,
              0.21,
              0.62,
              0.38,
            );
        }
      }
      let cloth = box(a.body, white, 0, 0.86, 0.39, 0.73, 0.32, 0.07);
      let cup = group(a.body, 0.22, 1.02, 0.39);
      mug(cup, 0, 0, 0);
      label(j ? "越南　·　北寧" : "台灣　·　家裡", x, 3, -2.45, 3.25, 0.57);
      motion.push((t) => {
        let act = m.activity[j];
        cloth.visible = act === "摺衣服";
        cup.visible = act === "喝水";
        a.head.rotation.x =
          act === "睡著"
            ? 0.62
            : act === "抬頭"
              ? -0.18
              : act === "查資料"
                ? 0.29
                : 0.12;
        a.head.rotation.y =
          act === "查資料"
            ? 0.31 * Math.sin(t * 2)
            : act === "抬頭"
              ? j
                ? -0.45
                : 0.45
              : 0;
        for (let [arm, , s] of a.limbs)
          arm.rotation.x =
            act === "睡著"
              ? -0.2
              : act === "喝水"
                ? -2.27
                : -1.47 + 0.23 * Math.sin(t * 5 + s);
        if (act === "睡著") for (let e of a.eyes) e.scale.y = 0.006;
        if (cloth.visible) cloth.scale.x = 0.8 + 0.2 * Math.cos(t * 4);
      });
    }
  } else if (id === "factory" || id === "hotel") {
    label(
      id === "hotel" ? "BẮC NINH　·　旅館" : "BẮC NINH　 /　生產管理",
      0,
      3.55,
      -3.87,
      5.5,
      0.79,
    );
    for (let x of [-3, 2.8]) {
      if (id === "hotel" && x > 0) {
        b(white, x, 0.42, -1, 3, 0.84, 4);
        b(blue, x, 0.86, -0.39, 3, 0.3, 2.8);
        b(white, x, 1, -2.36, 1.7, 0.36, 0.81);
        solid(x, -1, 3, 4);
        continue;
      }
      table(x, -1);
      pc(x, -1);
      mug(scene, x + 0.86, 0.84, -1);
      seat(x, -2);
      solid(x, -2, 1, 1);
      if (x > 0) actor(x, -2, false, green, true);
    }
    spots[k] = [-3, -0.76];
    if (k === "ticket")
      label("CI792　HAN → TPE", -3, 1.69, -1, 2.9, 0.61, white, blue);
  } else if (id === "belt" || id === "arrivals") {
    label("桃園國際機場　｜　入境 ARRIVALS", 0, 3.67, -3.81, 8, 0.85);
    if (id === "belt") {
      b(ink, 0, 0.36, -1, 10, 0.72, 1.92);
      solid(0, -1, 10, 1.92);
      for (let i = -4; i <= 4; i++) b("#586779", i, 0.75, -1, 0.94, 0.1, 1.82);
      for (let i of [-3, 0, 3]) {
        b(i ? peach : gold, i, 1.2, -1, 0.97, 0.79, 0.65, 0.13);
        b(i ? white : blue, i, 1.2, -1, 0.15, 0.81, 0.68);
      }
      spots[k] = [0, -0.61];
    } else {
      let sis = actor(0, -1, true, green),
        girl = actor(-1.13, -1, true, peach);
      for (let s of [-1, 1]) actor(2.56 * s, -1, s > 0, gold);
      let sign = label(
        "恭喜姐夫光榮回國！",
        0,
        2.64,
        -0.7,
        4.8,
        0.86,
        white,
        "#bd342f",
      );
      motion.push((t) => {
        sign.rotation.z = 0.085 * Math.sin(t * 6);
        sign.position.y = 2.68 + 0.15 * Math.sin(t * 5);
        girl.limbs[1][0].rotation.z = 2.43;
        girl.head.rotation.x = 0.32;
        for (let [arm, , s] of sis.limbs) arm.rotation.z = s * 2.92;
      });
      b(blue, 0, 0.78, -0.38, 7, 0.09, 0.11);
      solid(0, -1, 7, 1.34);
      spots[k] = [0, -0.35];
    }
  } else if (id === "cinema") {
    b(ink, 0, 2, -3, 12, 5, 0.2);
    m.screen = label("午後場　·　即將開映", 0, 2.46, -2.8, 4.4, 0.57);
    m.credits = label("散場　·　謝謝觀賞", 0, 2.46, -2.79, 4.4, 0.57);
    m.credits.visible = false;
    for (let j = -3; j < 3; j++) seat(j * 1.14 + 0.57, 0, "#aa344f");
    pair(0, 0, true);
    m.height = 4.73;
  } else if (wed || id === "proposal" || id === "studio") {
    b("#b43546", 0, 0.022, 1.27, 2.12, 0.038, 7.31);
    guests(-1.24);
    pair(0, 0, false, k === "ring" ? 0.46 : 0.55);
    if (wed) {
      b(ink, 0, 2.47, -3.8, 6.1, 4.46, 0.2);
      b(white, 0, 2.46, -3.67, 0.025, 3.31, 0.03);
      b(white, 0, 2.25, -3.65, 5.57, 0.026, 0.03);
      for (let y of [1.01, 1.26, 1.58, 2.92, 3.24, 3.49])
        glow(0, y, -3.58, gold, 0.075);
      label("ζ(s)  =  0     ·     Re(s) = 1/2", 0, 4.07, -3.56, 4.9, 0.55);
      m.height = 6.85;
      m.focus = [0, 1.68, -0.36];
    } else
      label(
        id === "studio" ? "ÁO DÀI　·　紀念寫真" : "宇臻　♡　亦豪",
        0,
        3.24,
        -2.65,
        5.6,
        0.84,
        peach,
      );
    for (let side of [-1, 1])
      for (let i = 0; i < 13; i++) {
        let x = side * (2.09 + 0.13 * Math.sin(i)),
          y = 0.22 + i * 0.3;
        o(green, x, y, -0.57, 0.25, 0.24, 0.12);
        o(i % 2 ? color : white, x, y, -0.4, 0.16);
        o(gold, x, y, -0.25, 0.063);
      }
    if (k === "ring") {
      m.girl.root.rotation.y = 1.19;
      m.boy.root.rotation.y = -1.19;
      let jewel = new T.Mesh(
        new T.TorusGeometry(0.076, 0.023, 8, 24),
        lamp(gold),
      );
      scene.add(jewel);
      owned.push(jewel.geometry);
      motion.push((t) => {
        jewel.position.set(0.11 * Math.sin(t * 2), 1, 0.4);
        m.girl.limbs[0][0].rotation.x = m.boy.limbs[1][0].rotation.x = -1.71;
      });
    }
  } else if (family) {
    sofa(0, -1, save.fabric || green);
    table(0, 0.51);
    b("#505565", 0, 0.871, 0.56, 1.13, 0.076, 0.69);
    mug(scene, 1, 0.84, 0.66);
    if (walking) {
      m.boy = actor(2.15, -1, false, blue);
      solid(2.15, -1, 0.64, 0.6);
      spots[k] = k === "decorate" ? [0, -0.34] : [-3.46, 0.42];
      b(peach, -3.46, 0.44, 0.42, 1, 0.88, 1);
      solid(-3.46, 0.42, 1, 1);
    } else {
      pair(0, -1, k === "sofa", k === "sofa" ? 0.48 : 0.56);
      if (k === "reveal") guests(-0.52);
      m.focus = [0, 1.28, -0.42];
      motion.push((t) => {
        m.girl.limbs[1][0].rotation.x = -1.06 + 0.09 * Math.sin(t * 3);
        m.girl.limbs[1][0].rotation.z = -0.56;
        if (k === "sofa") {
          m.girl.head.rotation.z = -0.18;
          m.boy.head.rotation.z = 0.15;
        }
      });
    }
    if (k === "reveal") {
      for (let i = 0; i < 36; i++) {
        let piece = b(
          [rose, gold, white][i % 3],
          Math.sin(i * 34) * 4,
          4,
          Math.cos(i * 13),
          0.09,
          0.15,
          0.016,
        );
        motion.push((t) => {
          piece.position.y = 4.6 - ((t * 1.1 + i * 0.72) % 4.5);
          piece.rotation.z = i + t * 3;
        });
      }
    }
    if (!walking) {
      balloons(-2.1, -1.72, rose);
      balloons(2.1, -1.72, rose);
    }
  } else {
    const names = {
      roast: "手沖咖啡　·　今日淺焙",
      noodles: "巷仔口　·　乾麵",
      bbq: "치킨　·　北寧",
      viet: "CÀ PHÊ　·　HÀ NỘI",
      welcome: "歡迎亦豪回來",
      dinner: "耶誕夜　·　信義區",
    };
    label(
      names[id],
      0,
      3.08,
      -2.95,
      5.68,
      0.77,
      id === "dinner" ? "#942e41" : green,
    );
    if (id === "dinner") tree(-3.1, -1);
    if (["welcome", "bbq"].includes(id)) {
      guests(-0.46);
      m.height = 6.5;
    }
    seat(-0.57, 0);
    seat(0.57, 0);
    table(0, 1.01);
    if (["viet", "bbq"].includes(id)) m.boy = actor(0, 0, false, blue, true);
    else pair(0, 0, true);
    for (let s of [-1, 1]) {
      mug(scene, s * 1.12, 0.83, 1);
      if (!["roast", "viet"].includes(id)) {
        cyl(scene, white, s * 0.53, 0.93, 1, 0.71, 0.22);
        for (let i = 0; i < 7; i++)
          o(
            i % 2 ? gold : peach,
            s * 0.53 + 0.21 * Math.sin(i),
            1.06,
            1 + 0.2 * Math.cos(i),
            0.094,
          );
      }
    }
    if (id === "roast") {
      m.cups = [m.girl, m.boy].map((a) => {
        let cup = group(a.body, 0.23, 1.01, 0.39);
        cup.scale.setScalar(0.78);
        mug(cup, 0, 0, 0);
        return cup;
      });
    }
    if (id === "welcome")
      motion.push((t) => {
        actors[1].limbs[1][0].rotation.z = 1.7 + 0.23 * Math.cos(5 * t);
        m.girl.head.rotation.x = 0.26;
      });
  }
  return m;
}

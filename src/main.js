import { musicSettings } from "./music.js";
import {
  story,
  chapters,
  diary,
  starts,
  indexOfKey,
  male,
  keepsakes,
} from "./story.js";
import { save, persist, click, photo, download } from "./save.js";
import {
  controls as ctrl,
  load,
  go,
  position,
  sitAtDesk,
  current,
  lens,
} from "./world.js";
import { notes, lab } from "./math.js";
const main = document.querySelector("main"),
  layer = document.querySelector("#layer");
const icons = {
  play: "M6 3L20 12 6 21Z",
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  photo: "M3 4H21V20H3ZM3 17L9 11L14 16L17 13L21 17M16 8h1",
  phone: "M6 2H18V22H6ZM11 19H13",
  pause: "M8 5V19M16 5V19",
  list: "M4 5H20M4 12H20M4 19H20",
  camera: "M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
  math: "M19 6V3H5L13 12L5 21H19V18",
};
const icon = (k) =>
  k ? '<svg viewBox="0 0 24 24"><path d="' + icons[k] + '"/></svg>' : "";
const btn = (id, label, k = "", css = "") =>
  '<button class="' +
  css +
  '" data-action="' +
  id +
  '">' +
  icon(k) +
  label +
  "</button>";
let step,
  spots,
  line = 0,
  playing = false,
  modal = "",
  lastRoom,
  targets;
if (save.max === 15 && save.i === 14 && !save.version) {
  save.i = 15;
  save.pos = null;
}
save.version = 2;
ctrl.quality = save.quality;
const choices = {
  taste: ["這杯好像有點酸？", "嗯……很有咖啡的味道。", "我老實說，我喝不出來。"],
  movie: ["愛情喜劇", "太空冒險", "推理懸疑"],
  palette: ["蜜桃橙", "鼠尾草綠", "薰衣草紫"],
  decorate: ["暖橘沙發", "森林綠沙發", "丁香紫沙發"],
};
const colors = ["#ef8868", "#65967c", "#ad8bcb"];
let caller = 0,
  diaryPage = 0;
function extra(id, k) {
  if (id === "call")
    return (
      '<div class="callBar"><b id="clock">19:00</b><br>' +
      btn("switch", "操作宇臻 ⇄") +
      ["工作", "摺衣服", "查資料", "喝水", "抬頭"]
        .map((v, i) => btn("life" + i, v))
        .join("") +
      "</div>"
    );
  if (id === "hanoi")
    return (
      '<div class="lens">' + btn("lens", "第一人稱攝影", "camera") + "</div>"
    );
  return "";
}
function journal() {
  let pages = diary.filter(
    (_, i) =>
      save.max >=
      ["corner", "debug", "night", "party", "stroll", "portrait", "sofa"].map(
        (k) => indexOfKey(k) + 1,
      )[i],
  );
  if (!pages.length)
    return panel("diary", "<h2>宇臻的秘密日記</h2>完成第二章後解鎖。");
  diaryPage = Math.max(0, Math.min(diaryPage, pages.length - 1));
  let [t, body] = pages[diaryPage],
    pic = save.photos.find((p) => p.ch === [1, 2, 4, 5, 6, 7, 8][diaryPage]);
  panel(
    "diary",
    '<div class="journal"><small>陳宇臻　·　秘密日記　' +
      (diaryPage + 1) +
      " / " +
      pages.length +
      "</small><h2>ζ　" +
      t +
      "</h2><p>" +
      body +
      "</p>" +
      (pic ? '<img src="' + pic.url + '">' : "") +
      "<p>ζ(½ + it) = 0</p></div>" +
      btn("prev", "上一頁") +
      btn("forward", "下一頁"),
  );
}
function epilogue() {
  playing = false;
  ctrl.locked = true;
  ctrl.talk = false;
  line = 0;
  main.innerHTML =
    '<div class="ending"><h2>我們的生活，已經不止黎曼猜想了。</h2>' +
    btn("memories", "翻開回憶相簿") +
    "</div>";
}
function close() {
  modal = "";
  layer.innerHTML = "";
  ctrl.locked = !playing || !!line;
}
function panel(id, html, back = "close", label = "返回") {
  modal = id;
  ctrl.locked = true;
  layer.innerHTML =
    '<div class="shade"><article>' +
    html +
    "<footer>" +
    btn(back, label) +
    "</footer></article></div>";
}
function title() {
  playing = false;
  line = 0;
  close();
  lastRoom = null;
  ctrl.talk = ctrl.typing = ctrl.push = false;
  main.replaceChildren();
  load("title");
  main.innerHTML =
    '<nav><div class="logo"><span>✦</span>ζ (s)<span>✦</span></div><h1>黎曼與我們</h1><div class="sub">小小幸福世界</div>' +
    btn("start", save.started ? "繼續故事" : "開始故事", "play", "primary") +
    btn("chapters", "章節選擇", "list") +
    btn("diary", "秘密日記", "book") +
    btn("album", "回憶相簿", "photo") +
    btn("math", "數學小教室", "math") +
    '<a href="./story.html" target="_blank">' +
    icon("book") +
    '原著小說</a></nav><div class="tools">' +
    btn("settings", "設定") +
    '</div><div class="caption">☕　週六午後　·　星巴克</div>';
}
function enter(resume = false) {
  playing = true;
  line = 0;
  close();
  ctrl.talk = ctrl.push = ctrl.typing = false;
  step = story[save.i];
  let [ch, id, key, label] = step;
  caller = 0;
  let pos = resume
    ? save.pos
    : key === "stroll"
      ? [0.22, -0.31]
      : lastRoom === id
        ? position()
        : null;
  if (key === "corner" && pos && pos[0] > 5) pos = null;
  spots = load(id, key, save.seat, pos);
  lastRoom = id;
  save.pos = position();
  save.started = true;
  persist();
  targets = key === "seat" ? ["seat", "seat2"] : [key];
  main.innerHTML =
    '<div class="task"><small>第 ' +
    (ch + 1) +
    " 章　" +
    chapters[ch] +
    "　·　" +
    (id === "boy" || male(key) ? "劉亦豪" : "陳宇臻") +
    "</small><strong>" +
    label +
    '</strong></div><div class="tools">' +
    btn("phone", " 手機", "phone") +
    btn("snap", " 拍照", "camera") +
    btn("pause", " 暫停", "pause") +
    "</div>" +
    targets
      .map(
        (k) =>
          '<button class="mark" data-action="walk" data-id="' +
          k +
          '" data-height="' +
          (k === "debug"
            ? 2.27
            : ["hui", "coffee", "corner"].includes(k)
              ? 2.28
              : 1.35) +
          '">' +
          (k === "night"
            ? "陪到深夜"
            : k === "stroll"
              ? "結束散步"
              : k === "seat2"
                ? "右桌"
                : k === "seat"
                  ? "左桌"
                  : label) +
          "</button>",
      )
      .join("") +
    '<div class="hint"></div>' +
    extra(id, key);
}
function distance(k) {
  let p = position();
  return p ? Math.hypot(p[0] - spots[k][0], p[1] - spots[k][1]) : 0;
}
const nearest = () =>
  targets.slice().sort((a, b) => distance(a) - distance(b))[0];
ctrl.update = () => {
  if (playing && !line) {
    let h = document.querySelector(".hint"),
      msg =
        step[2] === "night"
          ? "Tab 切換角色　·　想休息時點上方按鈕"
          : step[2] === "stroll"
            ? "自由散步　·　拖曳旋轉，滾輪縮放"
            : ctrl.lens
              ? "拖曳取景　·　按拍照保存，點提示分享"
              : distance(nearest()) < 1.95
                ? "E　" + step[3]
                : "WASD 移動　·　點擊提示前往　·　拖曳旋轉　·　滾輪縮放";
    if (h && h.innerText !== msg) h.textContent = msg;
  }
};
function walk(k) {
  if (ctrl.locked) return;
  if (k === "stroll" || ctrl.lens) return interact(k);
  go(spots[k], () => {
    if (distance(k) < 1.95) interact(k);
  });
}
ctrl.pick = (x, z) => {
  let k = targets.find((k) => Math.hypot(x - spots[k][0], z - spots[k][1]) < 1);
  if (k) return walk(k);
  if (
    step[1] === "meet" &&
    Math.abs(Math.abs(x) - 1.46) > 0.79 &&
    Math.abs(z - (z < -1 ? -2.4 : 2)) < 0.75
  ) {
    let text =
      x < 0
        ? "我每個週末都去河邊騎腳踏車。妳呢？"
        : "主持人說每個人要準備一張卡，我想了一整晚耶。";
    return panel("guest", "<h2>鄰桌的參加者</h2>" + text);
  }
  go([x, z]);
};
function interact(k) {
  if (choices[k])
    return panel(
      "choice",
      "<h2>" +
        step[3] +
        "</h2>" +
        choices[k].map((v, i) => btn("choice" + i, v)).join(""),
    );
  if (k === "night") {
    current().elapsed = 124;
    current().activity[1] = "睡著";
    main.querySelector(".callBar")?.remove();
  }
  if (step[1] === "hanoi" && !ctrl.lens) lens();

  if (k === "seat" || k === "seat2") save.seat = Number(k === "seat2");
  if (["pc", "work", "open", "zeros"].includes(k)) sitAtDesk();
  if (k === "zeros") return panel("zeros", notes, "begin", "繼續故事");
  if (k === "coffee")
    return panel(
      "coffee",
      "<h2>今天想喝什麼？</h2>" +
        ["拿鐵", "美式咖啡", "卡布奇諾"].map((x) => btn("drink", x)).join(""),
      "begin",
      "請店員推薦",
    );
  begin();
}
function begin() {
  line = 4;
  close();
  show();
}
function show() {
  let [name, msg] = step[line].split("｜"),
    k = step[2];
  ctrl.line = line;
  ctrl.spokenAt = performance.now() / 1000;
  ctrl.speaker = name;
  ctrl.locked = true;
  ctrl.talk = true;
  if (k === "taste" && line === 5) msg = choices.taste[save.taste || 0];
  if (k === "movie" && line === 4)
    msg = "我們選了" + choices.movie[save.movie || 0] + "。" + msg;
  if (k === "movie" && line === 5) current().elapsed = 0;
  ctrl.typing = ["pc", "work", "open"].includes(k);
  ctrl.push = k === "debug" && line === 5;
  if (k === "coffee") msg = "一杯" + (save.drink || "拿鐵") + "，請慢用。";
  main.querySelectorAll(".hint,.mark,.talk,.lens").forEach((n) => n.remove());
  main.insertAdjacentHTML(
    "beforeend",
    '<button class="talk" data-action="next"><b>' +
      name +
      (["send", "reply", "invite"].includes(k) ? "　·　手機訊息" : "") +
      "</b><br>" +
      msg +
      "<small>空白鍵 或 點擊繼續　▾</small></button>",
  );
}
function next() {
  if (line === 4 && step[2] === "debug") {
    panel(
      "lab",
      '<h2>一起 Debug</h2>簡化教學模型，並非 ζ 函數實算或猜想證明。增加項數，把相位調到 0，觀察橘線如何靠近綠色參考線。<canvas width="460" height="170"></canvas>截斷項數 <input type="range" min="1" max="60" value="2"><br>相位對齊 <input type="range" min="-15" max="15" value="12"><br><output></output><br>' +
        btn("advance", "套用調整", "", "primary"),
      "advance",
      "跳過示意",
    );
    lab();
    return;
  }
  if (line === 4 && step[2] === "card")
    return panel(
      "card",
      "<h2>1 + 2 + 3 + … = −1/12？</h2>" + btn("explain", "看看數學說明"),
      "advance",
      "聽他說下去",
    );
  advance();
}
function advance() {
  close();
  if (++line < step.length) return show();
  let i = save.i;
  if (
    keepsakes[step[2]] &&
    !save.photos.some((p) => p.label === keepsakes[step[2]])
  )
    photo(step[0], keepsakes[step[2]], true);
  save.max = Math.max(save.max, i + 1);
  if (i === story.length - 1) {
    save.pos = null;
    persist();
    return epilogue();
  }
  save.i++;
  enter();
}
function menu(a, b) {
  if (a?.startsWith("choice")) {
    const i = +a.at(-1),
      k = step[2];
    if (k === "palette" || k === "decorate") {
      save[k === "palette" ? "theme" : "fabric"] = colors[i];
      spots = load(step[1], k, save.seat, position());
    } else save[k] = i;

    persist();
    return begin();
  }
  if (a?.startsWith("life")) {
    const m = current();
    if (caller !== 1 || m.elapsed < 119) m.activity[caller] = b.textContent;
    m.elapsed = Math.min(124, m.elapsed + 9);
    return;
  }
  switch (a) {
    case "lens":
      b.textContent = lens() ? "回到街景" : "第一人稱攝影";
      return;
    case "switch":
      caller = 1 - caller;
      document.querySelector("[data-action=switch]").textContent = caller
        ? "操作亦豪 ⇄"
        : "操作宇臻 ⇄";
      return;
    case "memories":
      title();
      return menu("album");
    case "prev":
      diaryPage--;
      return journal();
    case "forward":
      diaryPage++;
      return journal();
    case "start":
      return enter(true);
    case "title":
      return title();
    case "close":
      return close();
    case "next":
      return next();
    case "begin":
      return begin();
    case "advance":
      return advance();
    case "drink":
      save.drink = b.innerText;
      return begin();
    case "walk":
      return walk(b.dataset.id);
    case "math":
      return panel(a, notes);
    case "explain":
      return panel(a, notes, "advance", "回到聯誼");
    case "snap":
      photo(step[0], step[3]);
      return menu("album");
    case "album":
      return panel(
        a,
        "<h2>回憶相簿</h2>" +
          (save.photos
            .slice()
            .sort((a, b) => a.ch - b.ch)
            .map(
              (p) =>
                "<p>第 " +
                (p.ch + 1) +
                " 章　" +
                p.label +
                '</p><img src="' +
                p.url +
                '">' +
                btn("download", "下載 PNG"),
            )
            .join("") || "旅途中按下拍照，收藏第一張回憶。"),
      );
    case "download":
      return download(b.previousElementSibling);
    case "diary":
      diaryPage = 0;
      return journal();
    case "revisit":
      return panel(
        "revisit",
        "<h2>重訪場景</h2><p>從選取的事件重新開始，可自由旋轉鏡頭拍照。</p>" +
          chapters
            .map(
              (title, ch) =>
                "<h3>" +
                title +
                "</h3>" +
                story
                  .map(([n, , , label], i) =>
                    n === ch ? btn("scene" + i, label) : "",
                  )
                  .join(""),
            )
            .join(""),
        "chapters",
        "返回章節",
      );
    case "chapters":
      return panel(
        a,
        "<h2>章節選擇</h2>" +
          (save.max === story.length
            ? btn("revisit", "重訪場景", "camera")
            : "") +
          chapters
            .map(
              (t, i) =>
                "<p>" +
                (save.max >= starts[i]
                  ? btn("replay" + i, "第 " + (i + 1) + " 章　" + t)
                  : "尚未解鎖　" + t) +
                "</p>",
            )
            .join("") +
          "<small>重玩將更新目前進度，保留日記與相片。</small>",
      );
    case "phone":
      return panel(
        a,
        "<h2>訊息</h2>" +
          [
            5,
            9,
            10,
            ...["supper", "street", "chicken", "dial", "ticket"].map(
              indexOfKey,
            ),
          ]
            .filter((i) => save.max > i)
            .map((i) =>
              story[i]
                .slice(4)
                .filter((s) => !s.includes("（"))
                .map(
                  (s) =>
                    '<p class="bubble ' +
                    (s.startsWith("宇") ? "mine" : "") +
                    '">' +
                    s +
                    "</p>",
                )
                .join(""),
            )
            .join("") +
          (save.max >= 9
            ? "<b>聯絡人　劉亦豪 · 陳宇臻</b>"
            : save.max < 6
              ? "還沒有新訊息。"
              : "") +
          (save.max >= 11 ? "<p>週六 15:00　星巴克</p>" : "") +
          (save.max > indexOfKey("ticket")
            ? "<p>登機證　CI792　河內 → 桃園</p>"
            : save.max > indexOfKey("shift")
              ? "<p>返台倒數　" +
                Math.max(1, 90 - (save.max - indexOfKey("shift") - 1) * 10) +
                " 天</p>"
              : "") +
          save.photos
            .filter((p) =>
              [
                "北寧街景",
                "還劍湖",
                "河內國家戲劇院",
                "聖約瑟夫大教堂",
                "年糕炸雞",
              ].includes(p.label),
            )
            .map(
              (p) => "<p>已分享　" + p.label + '</p><img src="' + p.url + '">',
            )
            .join("") +
          btn("album", "相簿"),
      );
    case "pause":
      save.pos = position();
      persist();
      return panel(
        a,
        "<h2>休息一下</h2>進度已儲存<p>" +
          btn("settings", "設定") +
          btn("title", "主選單") +
          "</p>",
        "close",
        "繼續遊戲",
      );
    case "settings":
      panel(
        a,
        '<h2>設定</h2>音效音量 <input type="range" min="0" max="1" step=".1" value="' +
          save.volume +
          '"><p>畫質　' +
          btn("low", "省電") +
          btn("high", "細緻") +
          "</p><small>對話由玩家點擊推進。</small>",
      );
      document.querySelector("article h2").after(musicSettings());
      document.querySelector("article > input").oninput = (e) => {
        save.volume = +e.target.value;
        persist();
      };
      return;
    case "low":
    case "high":
      ctrl.quality = save.quality = a === "low" ? 0.8 : 1.7;
      persist();
      window.dispatchEvent(new Event("resize"));
      return close();
    default:
      if (a.startsWith("scene") && save.max === story.length) {
        save.i = Number(a.slice(5));
        lastRoom = null;
        return enter();
      }
      if (a.startsWith("replay")) {
        save.i = starts[+a.at(-1)];
        lastRoom = null;
        enter();
      }
  }
}
document.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    click();
    menu(b.dataset.action, b);
  }
};
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Escape") {
    if (modal) document.querySelector("footer button").click();
    else if (playing) menu("pause");
    return;
  }
  if (!playing || modal) return;
  if (e.code === "Tab" && step[2] === "night" && !line) {
    e.preventDefault();
    return menu("switch");
  }
  if (e.code === "Space") {
    e.preventDefault();
    if (line) next();
  }
  if (
    e.code === "KeyE" &&
    !line &&
    (distance(nearest()) < 1.95 || step[2] === "stroll" || ctrl.lens)
  )
    interact(nearest());
});
window.addEventListener("pagehide", () => {
  if (playing) {
    save.pos = position();
    persist();
  }
});
title();

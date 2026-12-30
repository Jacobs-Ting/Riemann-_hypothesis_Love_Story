import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err);
    console.error(err);
  });
  await p.goto(pathToFileURL("index.html").href);
  await p.waitForSelector("nav");
  assert.match(await p.locator("nav a").getAttribute("href"), /^blob:/);
  const settings = p.locator("[data-action=settings]");
  const mute = p.locator("[data-action=musicMute]");
  await settings.click();
  await p.waitForFunction(() => {
    const audio = document.querySelector("audio");
    return audio.loop && audio.currentTime > 0.1 && audio.duration > 178;
  });
  await p.locator("article section input").fill("0.22");
  await mute.click();
  assert(await p.locator("audio").evaluate(a => a.muted && a.paused));
  await p.reload();
  await settings.click();
  assert(await p.locator("audio").evaluate(a => a.muted && a.volume === 0.22));
  await mute.click();
  await p.waitForFunction(() => document.querySelector("audio").currentTime > 0.1);
  await p.locator("[data-action=close]").click();
  await p.locator("[data-action=start]").click();
  assert(await p.locator("audio").evaluate(a => !a.paused && !a.muted));
  await p.waitForSelector(".task");
  assert.match(await p.locator(".task").innerText(), /普通的上班族/);
  await p.locator("[data-action=snap]").click();
  await p.waitForSelector("article img");
  let file = p.waitForEvent("download");
  await p.locator("[data-action=download]").click();
  assert.match((await file).suggestedFilename(), /png$/);
  await p.locator("[data-action=close]").click();
  await p.locator("[data-action=pause]").click();
  await p.locator("[data-action=title]").click();
  await p.waitForSelector("nav");
  assert.deepEqual(errors, []);
  console.log("Offline PASS");
} finally {
  await browser.close();
}

import source from "../assets/audio/午後的兩杯拿鐵.mp3";
import { save, persist } from "./save.js";

const music = document.createElement("audio");
music.loop = true;
music.preload = "none";
music.src = source;
music.volume = save.musicVolume ?? 0.35;
music.muted = save.musicMuted ?? false;
document.body.append(music);

let started = false;
function play() {
  if (!started || document.hidden || music.muted || !music.paused) return;
  music.play().catch(() => {
    // A browser may require a fresh user gesture after restoring a tab.
    started = false;
  });
}
function start() {
  if (!started) {
    started = true;
    play();
  }
}
window.addEventListener("click", start, true);
window.addEventListener("keydown", start, true);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) music.pause();
  else play();
});

export function musicSettings() {
  const container = document.createElement("section");
  container.innerHTML = '<small>背景音樂　·　午後的兩杯拿鐵</small><label>音樂音量 <input type="range" min="0" max="1" step=".01"></label> <button type="button" data-action="musicMute"></button>';
  const slider = container.querySelector("input");
  const toggle = container.querySelector("button");
  const refresh = () => {
    slider.value = music.volume;
    toggle.textContent = music.muted ? "開啟音樂" : "音樂靜音";
  };
  slider.oninput = () => {
    save.musicVolume = music.volume = Number(slider.value);
    save.musicMuted = music.muted = false;
    play();
    refresh();
    persist();
  };
  toggle.onclick = () => {
    save.musicMuted = music.muted = !music.muted;
    if (music.muted) music.pause();
    else play();
    refresh();
    persist();
  };
  refresh();
  return container;
}

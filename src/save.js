const key = "riemann-v1";
export const save = JSON.parse(localStorage.getItem(key) || "null") || {
  i: 0,
  max: 0,
  photos: [],
  seat: 0,
  volume: 0.3,
  quality: 1.5,
};
export function persist() {
  // Keep story progress writable when browser storage is almost full.
  for (;;) {
    try {
      localStorage.setItem(key, JSON.stringify(save));
      return;
    } catch (error) {
      if (error.name !== "QuotaExceededError" || save.photos.length < 2)
        throw error;
      const at = save.photos.findLastIndex((p) => !p.storyPhoto);
      save.photos.splice(at > 0 ? at : save.photos.length - 1, 1);
    }
  }
}
export function photo(ch, label, storyPhoto = false) {
  let c = document.createElement("canvas");
  c.width = Math.min(800, Math.floor((800 * innerWidth) / innerHeight));
  c.height = (c.width * innerHeight) / innerWidth;
  c.getContext("2d").drawImage(
    document.querySelector("#world"),
    0,
    0,
    c.width,
    c.height,
  );
  save.photos.unshift({
    ch,
    label,
    storyPhoto,
    url: c.toDataURL("image/jpeg", 0.82),
  });
  if (save.photos.filter((p) => !p.storyPhoto).length > 20)
    save.photos.splice(
      save.photos.findLastIndex((p) => !p.storyPhoto),
      1,
    );
  persist();
}
export function download(img) {
  let c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext("2d").drawImage(img, 0, 0);
  let a = document.createElement("a");
  a.download = "小小幸福世界.png";
  a.href = c.toDataURL();
  a.click();
}
let audio;
export function click() {
  if (!save.volume) return;
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = 660;
  g.gain.value = save.volume * 0.07;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.09);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.1);
}
